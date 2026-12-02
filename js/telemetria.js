/* Invernadero Tycoon 3D · js/telemetria.js
   TELEMETRÍA: cada acción importante del estudiante se registra como un evento estandarizado
   (formato en telemetry.schema.json). Se validan los campos obligatorios de cada tipo; si falta
   alguno se registra un evento «error» en su lugar.
   Los eventos viven en memoria (Telemetria.eventos); el guardado llegará en el siguiente paso.
   Otros scripts pueden escuchar: window.addEventListener("inv:telemetria", (e) => e.detail)
   Uso: Telemetria.emitir("objeto_colocado", { paso: 1, piezas: ["cimiento"], orden_correcto: true }) */
"use strict";
const Telemetria = (() => {
  const esquema = window.INV_DATOS.telemetria;
  const TIPOS = esquema.properties.tipo.enum, REQUERIDOS = {};
  esquema.allOf.forEach((r) => { const t = r.if.properties.tipo; (t.const ? [t.const] : t.enum).forEach((x) => (REQUERIDOS[x] = r.then.properties.datos.required || [])); });
  const params = new URLSearchParams(location.search);
  const alumno = (params.get("alumno") || "anonimo").slice(0, 64), sesion = Math.random().toString(36).slice(2, 10), t0 = performance.now();
  const eventos = []; let n = 0;
  function validar(tipo, datos) {
    if (!TIPOS.includes(tipo)) return `tipo desconocido «${tipo}»`;
    const faltan = (REQUERIDOS[tipo] || []).filter((k) => !(k in datos));
    return faltan.length ? `faltan campos en ${tipo}: ${faltan.join(", ")}` : null;
  }
  // fase STEAM activa (STEAM puede no existir todavía mientras se cargan los scripts)
  const faseActiva = () => { try { return STEAM.faseActual(); } catch (e) { return null; } };
  function emitir(tipo, datos = {}) {
    const problema = validar(tipo, datos);
    if (problema) { console.warn("[telemetría]", problema); if (tipo !== "error") return emitir("error", { mensaje: problema, origen: "telemetria" }); }
    const ev = { v: 1, id: `${sesion}-${++n}`, tipo, ts: new Date().toISOString(), t_ms: Math.round(performance.now() - t0), sesion, alumno,
      fase: faseActiva(), datos };
    eventos.push(ev); if (eventos.length > 5000) eventos.shift();
    window.dispatchEvent(new CustomEvent("inv:telemetria", { detail: ev }));
    return ev;
  }
  // los errores de JavaScript también se registran (sirven para depurar en el aula)
  window.addEventListener("error", (e) => { try { emitir("error", { mensaje: String(e.message).slice(0, 200), origen: (e.filename || "").split("/").pop() + ":" + e.lineno }); } catch (_) {} });
  return { emitir, eventos, alumno, sesion, TIPOS, contar: (tipo) => eventos.filter((e) => e.tipo === tipo).length };
})();
