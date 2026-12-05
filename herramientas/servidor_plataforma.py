#!/usr/bin/env python3
"""Servidor de REFERENCIA de la plataforma STEAM para el Invernadero Tycoon 3D (v2.6).

Sirve el juego y una API mínima que muestra lo que la plataforma real debe hacer del lado del servidor:
  - Sesión autenticada (cookie HttpOnly): la identidad del alumno sale de aquí, no de la dirección.
  - Autorización en el servidor: un docente solo ve a los alumnos de SUS grupos; un alumno, solo lo suyo.
  - Guardado central con revisión (If-Match → 409 si otra copia ganó) e historial.
  - Eventos sin duplicar (por id) y envíos idempotentes (Idempotency-Key).
  - Entregas versionadas e inmutables: el servidor recalcula el SHA-256 y devuelve un recibo.
  - Evaluaciones del docente por alumno.
ES SOLO PARA DESARROLLO Y PRUEBAS EN EL AULA: guarda todo en archivos JSON y las cuentas de ejemplo están en
herramientas/datos_demo/usuarios.ejemplo.json. La plataforma real debe implementar el mismo contrato
(docs/integracion-plataforma.md) con su propia base de datos y su propio inicio de sesión.

Uso:  py herramientas/servidor_plataforma.py --puerto 8770     y abrir http://localhost:8770
"""
import argparse, hashlib, hmac, http.server, json, os, re, secrets, threading, time, urllib.parse
from datetime import datetime, timezone

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)                                   # carpeta invernadero/
DATOS = os.path.join(AQUI, "datos_servidor")
EJEMPLO = os.path.join(AQUI, "datos_demo", "usuarios.ejemplo.json")
PROYECTO = "invernadero-tycoon-steam"
PERMITIDO = ("index.html", "css/", "js/", "vendor/", "assets/", "datos/", "manifest.json", "lecciones.json", "objectives.json", "rubrics.json", "telemetry.schema.json")
CANDADO = threading.RLock()
SESIONES = {}                                                  # token -> {usuario, expira}
DURACION_SESION = 8 * 3600

def ahora(): return datetime.now(timezone.utc).isoformat(timespec="seconds")
def leer(ruta, defecto):
    try:
        with open(ruta, encoding="utf-8") as f: return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError): return defecto
def escribir(ruta, datos):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    tmp = ruta + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f: json.dump(datos, f, ensure_ascii=False)
    os.replace(tmp, ruta)                                     # escritura atómica

# ---- cuentas: las claves de ejemplo se guardan en memoria solo como hash PBKDF2 ----
def hash_clave(clave, sal): return hashlib.pbkdf2_hmac("sha256", clave.encode(), sal, 120_000)
USUARIOS = {}
for u in leer(EJEMPLO, {"usuarios": []})["usuarios"]:
    sal = secrets.token_bytes(16)
    USUARIOS[u["id"]] = {"id": u["id"], "nombre": u.get("nombre", u["id"]), "rol": u["rol"], "grupos": u.get("grupos", []), "grupo": u.get("grupo"),
                         "sal": sal, "hash": hash_clave(u["clave"], sal)}
def publico(u): return {"id": u["id"], "nombre": u["nombre"], "rol": u["rol"]}
def alumnos_de(docente): return [u for u in USUARIOS.values() if u["rol"] == "alumno" and u.get("grupo") in docente["grupos"]]
def puede_ver(usuario, alumno_id):
    """Regla de autorización (en el servidor): el alumno se ve a sí mismo; el docente, a los alumnos de sus grupos."""
    if usuario["rol"] == "alumno": return usuario["id"] == alumno_id
    if usuario["rol"] == "docente": return any(a["id"] == alumno_id for a in alumnos_de(usuario))
    return False

def archivo_alumno(aid):
    if not re.fullmatch(r"[A-Za-z0-9._-]{1,64}", aid): raise ValueError("id inválido")
    return os.path.join(DATOS, "alumnos", aid + ".json")
def datos_alumno(aid): return leer(archivo_alumno(aid), {"guardado": None, "historial": [], "eventos": {}, "entregas": [], "evaluacion": None})
def idem_leer(): return leer(os.path.join(DATOS, "idempotencia.json"), {})
def idem_guardar(d): escribir(os.path.join(DATOS, "idempotencia.json"), d)

class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=RAIZ, **k)
    def log_message(self, fmt, *args): pass

    # ---- utilidades ----
    def enviar(self, estado, datos=None, cabeceras=None):
        cuerpo = b"" if datos is None else json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(estado)
        self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Cache-Control", "no-store")
        for k, v in (cabeceras or {}).items(): self.send_header(k, v)
        self.send_header("Content-Length", str(len(cuerpo))); self.end_headers(); self.wfile.write(cuerpo)
    def cuerpo(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 6 * 1024 * 1024: raise ValueError("cuerpo demasiado grande")
        return json.loads(self.rfile.read(n) or b"null") if n else None
    def usuario(self):
        c = self.headers.get("Cookie") or ""
        m = re.search(r"(?:^|;\s*)sesion_inv=([A-Za-z0-9_-]+)", c)
        if not m: return None
        s = SESIONES.get(m.group(1))
        if not s or s["expira"] < time.time(): return None
        return USUARIOS.get(s["usuario"])

    # ---- archivos del juego ----
    def do_GET(self):
        ruta = urllib.parse.urlparse(self.path).path
        if ruta.startswith("/api/"): return self.api("GET", ruta)
        if ruta == "/config/plataforma.js":                    # la plataforma inyecta su configuración
            js = 'window.INV_PLATAFORMA = { api: "/api", proyecto: "%s", login: "/login.html" };' % PROYECTO
            b = js.encode(); self.send_response(200); self.send_header("Content-Type", "text/javascript; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if ruta == "/login.html":
            self.path = "/herramientas/login.html"; return super().do_GET()
        limpio = ruta.lstrip("/") or "index.html"
        if ".." in limpio or not limpio.startswith(PERMITIDO): return self.enviar(404, {"error": "no encontrado"})
        return super().do_GET()
    def do_POST(self): return self.api("POST", urllib.parse.urlparse(self.path).path)
    def do_PUT(self): return self.api("PUT", urllib.parse.urlparse(self.path).path)

    # ---- API ----
    def api(self, metodo, ruta):
        try:
            with CANDADO: return self._api(metodo, ruta)
        except ValueError as e: return self.enviar(400, {"error": str(e)})
        except Exception as e:
            print("Error:", repr(e)); return self.enviar(500, {"error": "error del servidor"})

    def idempotente(self, u, hacer):
        """Ejecuta «hacer» una sola vez por (usuario, Idempotency-Key); si la clave se repite, devuelve la misma respuesta."""
        clave = self.headers.get("Idempotency-Key")
        if not clave or not re.fullmatch(r"[A-Za-z0-9._-]{8,80}", clave): return self.enviar(400, {"error": "falta Idempotency-Key válida"})
        d = idem_leer(); k = u["id"] + "|" + clave
        if k in d: estado, resp = d[k]; return self.enviar(estado, resp, {"Idempotent-Replayed": "true"})
        estado, resp = hacer(clave)
        if estado < 500: d[k] = [estado, resp]; idem_guardar(d)
        return self.enviar(estado, resp)

    def _api(self, metodo, ruta):
        if metodo == "POST" and ruta == "/api/login":
            b = self.cuerpo() or {}; u = USUARIOS.get(str(b.get("usuario", "")))
            if not u or not hmac.compare_digest(hash_clave(str(b.get("clave", "")), u["sal"]), u["hash"]): return self.enviar(401, {"error": "usuario o clave incorrectos"})
            t = secrets.token_urlsafe(32); SESIONES[t] = {"usuario": u["id"], "expira": time.time() + DURACION_SESION}
            return self.enviar(200, {"usuario": publico(u)}, {"Set-Cookie": f"sesion_inv={t}; HttpOnly; SameSite=Lax; Path=/; Max-Age={DURACION_SESION}"})
        if metodo == "POST" and ruta == "/api/logout":
            return self.enviar(200, {"ok": True}, {"Set-Cookie": "sesion_inv=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"})
        u = self.usuario()
        if not u: return self.enviar(401, {"error": "sin sesión"})
        if metodo == "GET" and ruta == "/api/sesion": return self.enviar(200, {"usuario": publico(u)})

        # --- alumno: su propio guardado ---
        m = re.fullmatch(r"/api/proyectos/([a-z0-9-]+)/guardado", ruta)
        if m:
            if m.group(1) != PROYECTO or u["rol"] != "alumno": return self.enviar(403, {"error": "solo el alumno guarda su proyecto"})
            d = datos_alumno(u["id"])
            if metodo == "GET": return self.enviar(200, d["guardado"]) if d["guardado"] else self.enviar(404, {"error": "sin guardado"})
            if metodo == "PUT":
                b = self.cuerpo()
                if not isinstance(b, dict) or b.get("esquema") != "plataforma.guardado-proyecto/1" or not isinstance(b.get("estado"), dict): return self.enviar(422, {"error": "no cumple el contrato de guardado"})
                if b.get("alumno") != u["id"]: return self.enviar(403, {"error": "el guardado es de otro alumno"})
                actual = d["guardado"]["revision"] if d["guardado"] else 0
                si = self.headers.get("If-Match")
                if si is None or int(si) != actual:              # otra copia ganó: se devuelve la del servidor
                    return self.enviar(409, d["guardado"] or {"revision": 0})
                d["guardado"] = {"revision": actual + 1, "contenido": b, "actualizado": ahora(), "dispositivo": b.get("dispositivo")}
                d["historial"] = (d["historial"] + [{"revision": actual + 1, "actualizado": ahora(), "dispositivo": b.get("dispositivo"), "resumen": b.get("resumen")}])[-20:]
                escribir(archivo_alumno(u["id"]), d); return self.enviar(200, {"revision": actual + 1})
        if metodo == "GET" and ruta == f"/api/proyectos/{PROYECTO}/evaluacion":
            return self.enviar(200, datos_alumno(u["id"]).get("evaluacion") or {})

        # --- eventos de telemetría: sin duplicar, solo del propio alumno ---
        if metodo == "POST" and ruta == "/api/eventos":
            if u["rol"] != "alumno": return self.enviar(403, {"error": "solo alumnos envían eventos"})
            def hacer(_):
                b = self.cuerpo() or {}; d = datos_alumno(u["id"]); ac = du = re_ = 0
                for ev in (b.get("eventos") or [])[:1000]:
                    if not isinstance(ev, dict) or not isinstance(ev.get("id"), str) or ev.get("alumno") != u["id"]: re_ += 1; continue
                    if ev["id"] in d["eventos"]: du += 1; continue
                    d["eventos"][ev["id"]] = ev; ac += 1
                escribir(archivo_alumno(u["id"]), d); return 200, {"aceptados": ac, "duplicados": du, "rechazados": re_}
            return self.idempotente(u, hacer)

        # --- entregas versionadas e inmutables, con recibo ---
        if metodo == "POST" and ruta == "/api/entregas":
            if u["rol"] != "alumno": return self.enviar(403, {"error": "solo alumnos entregan"})
            def hacer(clave):
                b = self.cuerpo() or {}; texto = b.get("contenido_texto")
                if not isinstance(texto, str) or b.get("id") != clave: return 422, {"error": "entrega incompleta"}
                h = hashlib.sha256(texto.encode("utf-8")).hexdigest()
                if h != b.get("hash"): return 422, {"error": "el hash no coincide con el contenido"}
                if json.loads(texto).get("alumno") != u["id"]: return 403, {"error": "la entrega es de otro alumno"}
                d = datos_alumno(u["id"])
                e = {"id": clave, "version": len(d["entregas"]) + 1, "fase": str(b.get("fase", ""))[:10], "version_alumno": b.get("version"), "hash": h, "recibida_en": ahora(), "contenido_texto": texto}
                d["entregas"].append(e); escribir(archivo_alumno(u["id"]), d)
                return 201, {k: e[k] for k in ("id", "version", "fase", "hash", "recibida_en")}
            return self.idempotente(u, hacer)

        # --- docente: solo sus alumnos (autorización en el servidor) ---
        if metodo == "GET" and ruta == "/api/docente/alumnos":
            if u["rol"] != "docente": return self.enviar(403, {"error": "solo docentes"})
            lista = []
            for a in alumnos_de(u):
                g = datos_alumno(a["id"])["guardado"]
                lista.append({"id": a["id"], "nombre": a["nombre"], "grupo": a["grupo"], "resumen": g["contenido"].get("resumen") if g else None, "actualizado": g["actualizado"] if g else None})
            return self.enviar(200, {"alumnos": lista})
        m = re.fullmatch(r"/api/alumnos/([A-Za-z0-9._-]{1,64})/(guardado|entregas|evaluacion|eventos)", ruta)
        if m:
            aid, que = m.groups()
            if aid not in USUARIOS or not puede_ver(u, aid): return self.enviar(403, {"error": "no autorizado para este alumno"})
            d = datos_alumno(aid)
            if metodo == "GET" and que == "guardado": return self.enviar(200, d["guardado"]) if d["guardado"] else self.enviar(404, {"error": "sin guardado"})
            if metodo == "GET" and que == "entregas": return self.enviar(200, {"entregas": [{k: e[k] for k in ("id", "version", "fase", "hash", "recibida_en")} for e in d["entregas"]]})
            if metodo == "GET" and que == "eventos": return self.enviar(200, {"eventos": list(d["eventos"].values())})
            if metodo == "GET" and que == "evaluacion": return self.enviar(200, d.get("evaluacion") or {})
            if metodo == "PUT" and que == "evaluacion":
                if u["rol"] != "docente": return self.enviar(403, {"error": "solo el docente evalúa"})
                def hacer(_):
                    b = self.cuerpo() or {}; d2 = datos_alumno(aid)
                    d2["evaluacion"] = {"criterios": b.get("criterios", {}), "lecciones": b.get("lecciones", {}), "entrega": b.get("entrega"), "docente": u["id"], "fecha": ahora()}
                    escribir(archivo_alumno(aid), d2); return 200, {"ok": True}
                return self.idempotente(u, hacer)
        m = re.fullmatch(r"/api/entregas/([A-Za-z0-9._-]{8,80})", ruta)
        if m and metodo == "GET":
            for aid in USUARIOS:
                for e in datos_alumno(aid)["entregas"] if USUARIOS[aid]["rol"] == "alumno" else []:
                    if e["id"] == m.group(1):
                        if not puede_ver(u, aid): return self.enviar(403, {"error": "no autorizado"})
                        return self.enviar(200, e)
            return self.enviar(404, {"error": "entrega no encontrada"})
        return self.enviar(404, {"error": "ruta desconocida"})

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--puerto", type=int, default=8770); a = ap.parse_args()
    print(f"Plataforma de referencia en http://localhost:{a.puerto}  (cuentas de ejemplo: {os.path.relpath(EJEMPLO)})")
    http.server.ThreadingHTTPServer(("127.0.0.1", a.puerto), Manejador).serve_forever()
