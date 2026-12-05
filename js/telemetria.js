/* Invernadero Tycoon 3D · js/telemetria.js
   TELEMETRÍA: cada acción importante del estudiante se registra como un evento estandarizado
   (formato en telemetry.schema.json). Antes de guardarlo se valida contra el esquema:
   - que existan los campos obligatorios del tipo;
   - v2.4: el TIPO de cada campo (string, number, integer, boolean, array, object, null), los valores permitidos (enum),
     los RANGOS (minimum / maximum), el largo máximo de los textos y los objetos anidados.
   Si algo no cumple, en su lugar se registra un evento «error» que dice qué falló.
   Los eventos se guardan con la partida (js/guardado.js). Los de EVALUACIÓN (fases, lecciones, intentos, programas,
   piezas, siembras, cosechas…) se conservan aunque haya muchos; los de diagnóstico (errores, riego automático) se recortan.
   Otros scripts pueden escuchar: window.addEventListener("inv:telemetria", (e) => e.detail)
   Uso: Telemetria.emitir("objeto_colocado", { paso: 1, piezas: ["cimiento"], orden_correcto: true }) */
"use strict";
const Telemetria = (() => {
  const esquema = window.INV_DATOS.telemetria;
  const TIPOS = esquema.properties.tipo.enum, REGLAS = {};
  esquema.allOf.forEach((r) => { const t = r.if.properties.tipo; (t.const ? [t.const] : t.enum).forEach((x) => (REGLAS[x] = r.then.properties.datos || {})); });
  const params = new URLSearchParams(location.search);
  // identidad: en modo local sale de ?alumno=ID; con la plataforma la fija la SESIÓN autenticada (PLATAFORMA → identificar)
  let alumno = (params.get("alumno") || "anonimo").slice(0, 64), autenticado = false;
  let sesion = Math.random().toString(36).slice(2, 10), t0 = performance.now(), n = 0;
  const eventos = [];

  /* ---- validación de un valor contra una regla del esquema (subconjunto de JSON Schema) ---- */
  const tipoDe = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v);
  function revisar(v, regla, ruta) {
    if (!regla) return null;
    if (regla.type) {
      const permitidos = [].concat(regla.type), t = tipoDe(v);
      const ok = permitidos.includes(t) || (t === "integer" && permitidos.includes("number"));
      if (!ok) return `${ruta} debe ser ${permitidos.join(" o ")} y es ${t}`;
      if (typeof v === "number" && !Number.isFinite(v)) return `${ruta} no es un número válido`;
    }
    if (regla.enum && !regla.enum.includes(v)) return `${ruta} vale «${String(v).slice(0, 30)}», no está entre ${regla.enum.join(", ")}`;
    if (typeof v === "number") {
      if (regla.minimum != null && v < regla.minimum) return `${ruta} = ${v} es menor que ${regla.minimum}`;
      if (regla.maximum != null && v > regla.maximum) return `${ruta} = ${v} es mayor que ${regla.maximum}`;
    }
    if (typeof v === "string" && regla.maxLength != null && v.length > regla.maxLength) return `${ruta} pasa de ${regla.maxLength} caracteres`;
    if (Array.isArray(v)) {
      if (regla.maxItems != null && v.length > regla.maxItems) return `${ruta} tiene más de ${regla.maxItems} elementos`;
      if (regla.items) for (let i = 0; i < v.length; i++) { const p = revisar(v[i], regla.items, `${ruta}[${i}]`); if (p) return p; }
    }
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const faltan = (regla.required || []).filter((k) => !(k in v));
      if (faltan.length) return `faltan campos en ${ruta}: ${faltan.join(", ")}`;
      for (const [k, r] of Object.entries(regla.properties || {})) if (k in v) { const p = revisar(v[k], r, `${ruta}.${k}`); if (p) return p; }
    }
    return null;
  }
  function validar(tipo, datos) {
    if (!TIPOS.includes(tipo)) return `tipo desconocido «${tipo}»`;
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) return `los datos de ${tipo} deben ser un objeto`;
    return revisar(datos, Object.assign({ type: "object" }, REGLAS[tipo]), tipo);
  }
  // fase STEAM activa (STEAM puede no existir todavía mientras se cargan los scripts)
  const faseActiva = () => { try { return STEAM.faseActual(); } catch (e) { return null; } };

  /* ---- eventos de evaluación: se conservan; los de diagnóstico se recortan ---- */
  const esEvaluacion = (ev) => !(ev.tipo === "error" || ev.tipo === "leccion_abierta" || (ev.tipo === "riego_aplicado" && ev.datos && ["arduino", "programa"].includes(ev.datos.metodo)));
  const MAX_MEMORIA = 6000;
  function recortar() {
    while (eventos.length > MAX_MEMORIA) {
      const i = eventos.findIndex((e) => !esEvaluacion(e));      // primero se quita el diagnóstico más viejo
      eventos.splice(i >= 0 ? i : 0, 1);
    }
  }
  function emitir(tipo, datos = {}) {
    const problema = validar(tipo, datos);
    if (problema) { console.warn("[telemetría]", problema); if (tipo !== "error") return emitir("error", { mensaje: problema.slice(0, 200), origen: "telemetria" }); }
    const ev = { v: 1, id: `${sesion}-${++n}`, tipo, ts: new Date().toISOString(), t_ms: Math.round(performance.now() - t0), sesion, alumno,
      fase: faseActiva(), datos };
    eventos.push(ev); recortar();
    window.dispatchEvent(new CustomEvent("inv:telemetria", { detail: ev }));
    return ev;
  }
  // ¿Este objeto parece un evento guardado válido? (se usa al recuperar o importar una partida)
  function eventoValido(ev) {
    return !!ev && typeof ev === "object" && TIPOS.includes(ev.tipo) && typeof ev.id === "string" && ev.id.length < 40 && typeof ev.alumno === "string" && ev.alumno.length <= 64
      && typeof ev.ts === "string" && ev.ts.length < 40 && Number.isFinite(ev.t_ms) && !validar(ev.tipo, ev.datos);
  }
  // Lo que se guarda con la partida: TODOS los de evaluación (hasta 4000) y los últimos 300 de diagnóstico
  function paraGuardar() {
    const ev = eventos.filter(esEvaluacion).slice(-4000), diag = eventos.filter((e) => !esEvaluacion(e)).slice(-300);
    const ids = new Set(ev.concat(diag).map((e) => e.id));
    return eventos.filter((e) => ids.has(e.id));                  // en su orden original
  }
  // Partida nueva: se vacía la memoria y empieza otra sesión
  function reiniciar() { eventos.length = 0; sesion = Math.random().toString(36).slice(2, 10); t0 = performance.now(); n = 0; }

  // los errores de JavaScript también se registran (sirven para depurar en el aula)
  window.addEventListener("error", (e) => { try { emitir("error", { mensaje: String(e.message).slice(0, 200), origen: ((e.filename || "").split("/").pop() + ":" + e.lineno).slice(0, 120) }); } catch (_) {} });
  function identificar(id) { alumno = String(id).slice(0, 64); autenticado = true; eventos.forEach((e) => { if (e.sesion === sesion) e.alumno = alumno; }); }
  return { emitir, eventos, get alumno() { return alumno; }, get autenticado() { return autenticado; }, identificar, get sesion() { return sesion; }, TIPOS, validar, eventoValido, esEvaluacion, paraGuardar, reiniciar,
    contar: (tipo) => eventos.filter((e) => e.tipo === tipo).length };
})();
