/* Invernadero Tycoon 3D · js/guardado.js
   GUARDADO AUTOMÁTICO en el navegador (localStorage), exportar/importar y modo profesor.
   - Se guarda cada 10 segundos y al cerrar o esconder la pestaña: la partida, el avance STEAM y la telemetría.
   - Cada alumno tiene su propio guardado (?alumno=ID).
   - MODO PROFESOR de solo lectura: ?profesor=1&alumno=ID.
   v2.4 · guardado seguro:
   - Una partida que no se puede recuperar NUNCA se borra: se conserva y se muestra un aviso con opciones.
   - Antes de importar, de empezar un juego nuevo o de reemplazar una partida se guarda una COPIA DE RESPALDO.
   - Todo lo que se carga (propio o importado) se VALIDA antes de tocar la escena: versión, tipos, cantidades,
     medidas, cultivos y construcciones conocidas. Lo dudoso se corrige o se descarta; lo grave detiene la carga.
   - Los archivos importados tienen un límite de tamaño y no se mezclan con la identidad de otro alumno.
   - Si la reconstrucción falla a medias, el juego vuelve a un estado limpio (recuperación controlada).
   - Si no se puede guardar (navegador lleno o en modo privado) aparece un aviso que no se quita solo.
   Script clásico: se carga después de steam.js; app.js llama a cargarPartida(), autoguardar(dt) y borrarPartida(). */
"use strict";
const PARAMS_URL = new URLSearchParams(location.search);
// Modo profesor: en modo local lo pide la dirección (?profesor=1, SOLO para pruebas en el aula: no es una autorización);
// con la plataforma lo decide la sesión (rol «docente») y el servidor valida qué alumnos puede ver (js/plataforma.js).
let MODO_PROFESOR = PARAMS_URL.has("profesor");
const PREFIJO_GUARDADO = "invernaderoTycoon.partida.v1";
const MAX_ARCHIVO = 3 * 1024 * 1024;   // 3 MB: una partida normal pesa menos de 1 MB
// el alumno «anónimo» usa la clave de siempre (así no se pierden las partidas guardadas antes de la v2.2)
const claveDe = (alumno) => !alumno || alumno === "anonimo" ? PREFIJO_GUARDADO : PREFIJO_GUARDADO + "." + alumno;
const claveRespaldo = (clave) => clave + ".respaldo";
const GUARDADO = { clave: claveDe(Telemetria.alumno), version: 1, cada: 10, reloj: 0, activo: !MODO_PROFESOR, cargada: null, fallo: false };

// Copia solo los datos simples de un objeto (números, textos, sí/no): deja fuera mallas 3D, materiales y funciones
function soloDatos(o) {
  const d = {};
  for (const [k, v] of Object.entries(o)) if (v === null || ["number", "string", "boolean"].includes(typeof v)) d[k] = v;
  return d;
}
// Para JSON.stringify: descarta funciones y objetos de Babylon (todo lo que tiene getClassName)
const filtroJSON = (k, v) => (typeof v === "function" || (v && typeof v === "object" && typeof v.getClassName === "function") ? undefined : v);

// Arma el objeto con todo lo que se guarda (también se usa para exportar)
function datosPartida() {
  const j = {};
  for (const [k, v] of Object.entries(juego)) {
    if (k === "plantas") j.plantas = juego.plantas.map((p) => (p && !p.cosechando ? Object.assign(soloDatos(p), p.plaga ? { plaga: soloDatos(p.plaga) } : {}) : null));
    else if (k === "suelo") j.suelo = juego.suelo.map((s) => ({ ...s }));      // «nutrientes» no se copia: se calcula de N, P y K
    else j[k] = v;
  }
  j.azarEstado = AZAR.estado;                                               // v2.5: el azar sigue igual al recuperar
  const st = typeof STEAM !== "undefined" ? STEAM._st : null;
  return {
    v: GUARDADO.version, fecha: new Date().toISOString(), alumno: Telemetria.alumno, juego: j,
    steam: st ? Object.fromEntries(Object.entries(st).filter(([k]) => k !== "inicio")) : null,
    telemetria: Telemetria.paraGuardar()                                      // todos los eventos de evaluación + diagnóstico reciente
  };
}

/* ---- aviso persistente cuando no se puede guardar ---- */
function mostrarAvisoGuardado(texto, botones = "") {
  let a = $("aviso-guardado");
  if (!a) { a = document.createElement("div"); a.id = "aviso-guardado"; a.className = "aviso-guardado"; a.setAttribute("role", "alert"); document.body.appendChild(a);
    a.addEventListener("click", (e) => { const x = e.target.closest("[data-ag]"); if (!x) return;
      if (x.dataset.ag === "exportar") exportarPartida();
      if (x.dataset.ag === "reintentar") { if (guardarPartida()) aviso("¡Listo! La partida se guardó.", "bien"); }
      if (x.dataset.ag === "descargar") descargarRespaldo();
      if (x.dataset.ag === "nueva") { GUARDADO.activo = !MODO_PROFESOR; GUARDADO.fallo = false; ocultarAvisoGuardado(); aviso("Empiezas una partida nueva. La partida dañada sigue guardada como respaldo.", "bien"); }
      if (x.dataset.ag === "cerrar") ocultarAvisoGuardado(); }); }
  a.innerHTML = `<span>⚠ ${texto}</span>${botones}`; a.hidden = false;
}
function ocultarAvisoGuardado() { const a = $("aviso-guardado"); if (a) a.hidden = true; }

function guardarPartida() {
  if (!GUARDADO.activo) return false;
  try {
    localStorage.setItem(GUARDADO.clave, JSON.stringify(datosPartida(), filtroJSON));
    if (typeof PLATAFORMA !== "undefined") PLATAFORMA.marcarCambios();          // hay algo nuevo que subir a la nube
    if (GUARDADO.fallo) { GUARDADO.fallo = false; ocultarAvisoGuardado(); }
    return true;
  } catch (e) {
    console.warn("No se pudo guardar la partida:", e);
    if (!GUARDADO.fallo) {
      GUARDADO.fallo = true;
      mostrarAvisoGuardado("No se pudo guardar la partida en este navegador (puede estar lleno o en modo privado). Exporta tu partida para no perderla.",
        `<button class="boton peq verde" data-ag="exportar">💾 Exportar partida</button><button class="boton peq" data-ag="reintentar">Reintentar</button>`);
    }
    return false;
  }
}
// Se llama en cada cuadro: guarda cada GUARDADO.cada segundos reales
function autoguardar(dt) { GUARDADO.reloj += dt; if (GUARDADO.reloj >= GUARDADO.cada) { GUARDADO.reloj = 0; guardarPartida(); } }
function borrarPartida() { try { localStorage.removeItem(GUARDADO.clave); } catch (e) {} GUARDADO.reloj = 0; }
// Copia de respaldo del guardado actual (antes de importar, de un juego nuevo o al fallar una recuperación)
function respaldarPartida(motivo, texto) {
  try {
    const actual = texto != null ? texto : localStorage.getItem(GUARDADO.clave);
    if (!actual) return false;
    localStorage.setItem(claveRespaldo(GUARDADO.clave), JSON.stringify({ fecha: new Date().toISOString(), motivo, texto: actual }));
    return true;
  } catch (e) { console.warn("No se pudo hacer la copia de respaldo:", e); return false; }
}
function descargarRespaldo() {
  let r = null; try { r = JSON.parse(localStorage.getItem(claveRespaldo(GUARDADO.clave)) || "null"); } catch (e) {}
  const texto = r ? r.texto : (() => { try { return localStorage.getItem(GUARDADO.clave); } catch (e) { return null; } })();
  if (!texto) { aviso("No hay copia de respaldo en este navegador.", "mal"); return; }
  descargarArchivo(`respaldo-${Telemetria.alumno}-${new Date().toISOString().slice(0, 10)}.json`, texto);
}
addEventListener("pagehide", guardarPartida);
document.addEventListener("visibilitychange", () => { if (document.hidden) guardarPartida(); });

/* ==========================================================================
   v2.4 · VALIDACIÓN DE UNA PARTIDA (propia o importada) ANTES DE RECONSTRUIRLA
   Devuelve { ok, errores, avisos, juego, plantas, suelos, steam, telemetria }.
   - errores: problemas graves → no se carga nada.
   - avisos: cosas que se corrigieron o descartaron (valores fuera de rango, cultivos desconocidos…).
   ========================================================================== */
function validarPartida(d) {
  const errores = [], avisos = [];
  const esObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  if (!esObj(d)) return { ok: false, errores: ["el archivo no contiene un objeto de partida"], avisos };
  if (d.v !== GUARDADO.version) errores.push(`versión de guardado ${JSON.stringify(d.v)} (se esperaba ${GUARDADO.version})`);
  if (!esObj(d.juego)) errores.push("falta el bloque «juego»");
  if (d.alumno != null && (typeof d.alumno !== "string" || d.alumno.length > 64)) errores.push("el identificador del alumno no es válido");
  if (errores.length) return { ok: false, errores, avisos };
  const J = d.juego;
  // número finito dentro de un rango; si no, el valor por omisión (y un aviso)
  const num = (v, a, b, def, nombre, entero = false) => {
    if (typeof v !== "number" || !Number.isFinite(v) || (entero && !Number.isInteger(v))) { if (v !== undefined) avisos.push(`${nombre} no es un número válido`); return def; }
    if (v < a || v > b) { avisos.push(`${nombre} = ${v} fuera de ${a}–${b}`); return Math.min(b, Math.max(a, v)); }
    return v;
  };
  // plantilla: un juego nuevo (así todo campo que falte o venga con otro tipo toma su valor inicial)
  const base = JSON.parse(JSON.stringify(juego, filtroJSON)); delete base.plantas; delete base.suelo;
  const limpio = {};
  for (const [k, v] of Object.entries(J)) {
    if (k === "plantas" || k === "suelo") continue;
    if (!(k in base)) { avisos.push(`campo desconocido «${k}» descartado`); continue; }
    const b = base[k], tb = b === null ? "null" : Array.isArray(b) ? "array" : typeof b, tv = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
    if (tb !== "null" && v !== null && tb !== tv) { avisos.push(`«${k}» tiene un tipo incorrecto (${tv})`); continue; }
    if (tv === "number" && !Number.isFinite(v)) { avisos.push(`«${k}» no es un número válido`); continue; }
    limpio[k] = v;
  }
  // --- cantidades y medidas principales ---
  limpio.modulos = num(J.modulos, 1, MAX_MOD, 1, "módulos", true);
  limpio.dinero = num(J.dinero, 0, 1e9, CONFIG.dineroInicial, "dinero");
  limpio.hora = num(J.hora, 0, 24 * 3650, CONFIG.tiempo.horaInicio, "hora");
  limpio.agua = num(J.agua, 0, 100000, 0, "agua del tanque");
  limpio.nivel = num(J.nivel, 1, 100, 1, "nivel", true);
  limpio.xp = num(J.xp, 0, 1e7, 0, "experiencia");
  limpio.integridad = num(J.integridad, 0, 100, 100, "integridad de la cubierta");
  limpio.tIn = num(J.tIn, -40, 80, 18, "temperatura adentro"); limpio.tOut = num(J.tOut, -40, 80, 18, "temperatura afuera");
  limpio.hrIn = num(J.hrIn, 0, 100, 55, "humedad del aire"); limpio.co2 = num(J.co2, 0, 5000, 420, "CO₂");
  limpio.velocidad = [0, 1, 2, 4].includes(J.velocidad) ? J.velocidad : 1;
  limpio.umbralRiego = num(J.umbralRiego, 0, 100, 45, "umbral de riego"); limpio.umbralTemp = num(J.umbralTemp, 0, 60, 30, "umbral de temperatura");
  limpio.reputacion = num(J.reputacion, -1000, 1000, CONFIG.pedidos.repInicial, "reputación");
  limpio.bateria = num(J.bateria, 0, 1000, CONFIG.dron.bateria.max, "batería del dron");
  // v2.5: semilla y estado del azar (enteros de 32 bits) y estado interno de las bombas
  limpio.semilla = num(J.semilla, 1, 4294967295, 1, "semilla", true); limpio.azarEstado = num(J.azarEstado, 0, 4294967295, limpio.semilla, "estado del azar", true);
  limpio.riegoCtl = Array.from({ length: 8 }, (_, i) => {
    const e = Array.isArray(J.riegoCtl) ? J.riegoCtl[i] : null; if (!esObj(e)) return null;
    return { bomba: e.bomba === true, minBomba: num(e.minBomba, 0, 1440, 0, "minutos de bomba"), pulsoSeg: num(e.pulsoSeg, 0, 86400, 0, "pulso de riego"),
      espera: num(e.espera, 0, 1440, 0, "espera de la bomba"), fallas: num(e.fallas, 0, 100, 0, "fallas de la bomba", true), bloqueado: e.bloqueado === true, avisado: e.avisado === true };
  });
  // macetas: exactamente 8 sí/no y solo dentro de los módulos construidos
  if (!Array.isArray(J.macetas) || J.macetas.length !== 8) { errores.push("la lista de macetas no tiene 8 lugares"); return { ok: false, errores, avisos }; }
  limpio.macetas = J.macetas.map((m, i) => { const ok = m === true && i < limpio.modulos * 2; if (m === true && !ok) avisos.push(`maceta ${i + 1} fuera de los módulos construidos`); return ok; });
  // construcciones: solo las que existen en el juego
  const conocidas = new Set([...Object.keys(CONFIG.construccion), ...Object.keys(CONFIG.mejoras || {}), ...(typeof TECNOLOGIAS !== "undefined" ? Object.keys(TECNOLOGIAS) : []), "arduino"]);
  limpio.construido = {};
  if (esObj(J.construido)) for (const [k, v] of Object.entries(J.construido)) { if (conocidas.has(k)) { if (v === true) limpio.construido[k] = true; } else avisos.push(`construcción desconocida «${String(k).slice(0, 30)}» descartada`); }
  // materiales
  const opc = (k) => Object.keys((CONFIG.construccion[k] && CONFIG.construccion[k].opciones) || {});
  limpio.materiales = { estructura: null, cubierta: null };
  if (esObj(J.materiales)) ["estructura", "cubierta"].forEach((k) => { const v = J.materiales[k]; if (v == null) return; if (opc(k).includes(v)) limpio.materiales[k] = v; else avisos.push(`material de ${k} «${String(v).slice(0, 20)}» desconocido`); });
  // decoración
  limpio.deco = (Array.isArray(J.deco) ? J.deco : []).filter((x) => esObj(x) && CONFIG.decoracion.items[x.tipo] && Number.isFinite(x.x) && Number.isFinite(x.z) && Math.abs(x.x) < 20 && Math.abs(x.z) < 20).slice(0, 300);
  if (Array.isArray(J.deco) && limpio.deco.length !== J.deco.length) avisos.push(`${J.deco.length - limpio.deco.length} adornos inválidos descartados`);
  if (!CONFIG.decoracion.colores[limpio.colorMacetas]) limpio.colorMacetas = "original";
  // inventarios: cultivo → cantidad entera
  ["semillas", "semillasMutantes"].forEach((k) => { const o = {}; if (esObj(J[k])) for (const [c, n] of Object.entries(J[k])) if (CONFIG.cultivos[c] && Number.isInteger(n) && n >= 0 && n < 100000) o[c] = n; limpio[k] = o; });
  // listas con tope (para que un archivo no pueda inflar la memoria)
  [["bitacora", 200], ["bodega", 2000], ["contratos", 50]].forEach(([k, max]) => { if (Array.isArray(limpio[k]) && limpio[k].length > max) { limpio[k] = limpio[k].slice(0, max); avisos.push(`«${k}» recortado a ${max}`); } });
  if (Array.isArray(limpio.bitacora)) limpio.bitacora = limpio.bitacora.filter((r) => esObj(r) && typeof r.texto === "string").map((r) => ({ cuando: String(r.cuando || "").slice(0, 40), texto: r.texto.slice(0, 400), tipo: String(r.tipo || "").slice(0, 2) }));
  if (Array.isArray(limpio.bodega)) limpio.bodega = limpio.bodega.filter((x) => esObj(x) && CONFIG.cultivos[x.tipo]);
  // suelo de cada maceta
  const suelos = Array.from({ length: 8 }, (_, i) => {
    const s = Array.isArray(J.suelo) && esObj(J.suelo[i]) ? J.suelo[i] : {};
    return { humedad: num(s.humedad, 0, 101, CONFIG.suelo.humedadInicial, `humedad de la maceta ${i + 1}`), charco: num(s.charco, 0, 50, 0, `charco de la maceta ${i + 1}`),
      ph: num(s.ph, 3, 10, 6.5, `pH de la maceta ${i + 1}`), N: num(s.N, 0, 150, 45, `N de la maceta ${i + 1}`), P: num(s.P, 0, 150, 40, `P de la maceta ${i + 1}`),
      K: num(s.K, 0, 150, 45, `K de la maceta ${i + 1}`), drenadoL: num(s.drenadoL, 0, 1e6, 0, `drenaje de la maceta ${i + 1}`), ultimo: CONFIG.cultivos[s.ultimo] ? s.ultimo : null };
  });
  // plantas: cultivo conocido, en una maceta comprada, con medidas en rango
  const plantas = Array.from({ length: 8 }, (_, i) => {
    const p = Array.isArray(J.plantas) ? J.plantas[i] : null; if (p == null) return null;
    if (!esObj(p) || !CONFIG.cultivos[p.tipo]) { avisos.push(`planta de la maceta ${i + 1} con cultivo desconocido`); return null; }
    if (!limpio.macetas[i]) { avisos.push(`planta sin maceta en el lugar ${i + 1}`); return null; }
    const q = soloDatos(p);
    q.i = i; q.mutante = !!p.mutante; q.viva = p.viva !== false;
    q.crecimiento = num(p.crecimiento, 0, 1, 0, `crecimiento de la maceta ${i + 1}`); q.salud = num(p.salud, 0, 100, 100, `salud de la maceta ${i + 1}`);
    q.horasSinAgua = num(p.horasSinAgua, 0, 1e5, 0, "horas sin agua"); q.carencia = num(p.carencia, 0, 1e4, 0, "carencia");
    q.tam = num(p.tam, 0.2, 5, 1, "tamaño"); q.escalaVis = undefined; delete q.escalaVis;
    if (esObj(p.plaga) && CONFIG.plagas.tipos[p.plaga.tipo]) q.plaga = { tipo: p.plaga.tipo, nivel: num(p.plaga.nivel, 0, 100, 3, "nivel de plaga"), detectada: !!p.plaga.detectada, avisada: !!p.plaga.avisada, tratamiento: p.plaga.tratamiento ? String(p.plaga.tratamiento).slice(0, 20) : undefined };
    return q;
  });
  // STEAM: solo objetos; fases solo M, S, E, T, A
  let steam = null;
  if (esObj(d.steam)) {
    steam = {};
    for (const [k, v] of Object.entries(d.steam)) {
      if (!["desbloqueadas", "completadas", "vista", "fase", "leccion", "respuestas", "borrador", "m", "s", "t", "a", "experimentos", "comparaciones", "explicaciones", "aprendizajes", "entregas"].includes(k)) continue;
      // v2.6: evidencias y entregas: listas con tope y textos recortados (un archivo no puede inflar la memoria)
      const recorta = (x) => JSON.parse(JSON.stringify(x, (c, val) => (typeof val === "string" ? val.slice(0, 3000) : val)));
      if (["experimentos", "comparaciones", "aprendizajes", "entregas"].includes(k)) { steam[k] = Array.isArray(v) ? v.filter(esObj).slice(-({ experimentos: 60, comparaciones: 100, aprendizajes: 200, entregas: 100 })[k]).map(recorta) : []; continue; }
      if (k === "explicaciones") { steam[k] = esObj(v) ? Object.fromEntries(Object.entries(v).slice(0, 100).filter(([, x]) => esObj(x)).map(([c, x]) => [String(c).slice(0, 30), recorta(x)])) : {}; continue; }
      if ((k === "desbloqueadas" || k === "completadas") ) { if (esObj(v)) steam[k] = Object.fromEntries(Object.entries(v).filter(([f, x]) => "MSETA".includes(f) && f.length === 1 && x === true)); continue; }
      if (k === "fase") { if (typeof v === "string" && v.length === 1 && "MSETA".includes(v)) steam.fase = v; continue; }
      if (k === "vista") { if (["fases", "lecciones", "registro", "reporte", "plc", "tablero"].includes(v)) steam.vista = v; continue; }
      if (k === "respuestas") { if (esObj(v)) steam.respuestas = Object.fromEntries(Object.entries(v).filter(([, x]) => Number.isInteger(x) && x >= 0 && x < 10)); continue; }
      if (k === "borrador") { if (esObj(v)) steam.borrador = Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string").map(([a, x]) => [a, x.slice(0, 5000)])); continue; }
      if (k === "leccion") { if (typeof v === "string" && v.length < 6) steam.leccion = v; continue; }
      if (v === null || esObj(v)) steam[k] = v;
    }
    if (steam.desbloqueadas) steam.desbloqueadas.M = true;
  }
  // telemetría: solo eventos válidos y SIEMPRE con su alumno original (no se mezclan identidades)
  const telemetria = Array.isArray(d.telemetria) ? d.telemetria.filter((e) => Telemetria.eventoValido(e)).slice(-6000) : [];
  if (Array.isArray(d.telemetria) && telemetria.length < Math.min(d.telemetria.length, 6000)) avisos.push(`${d.telemetria.length - telemetria.length} eventos de telemetría inválidos descartados`);
  return { ok: !errores.length, errores, avisos, juego: limpio, plantas, suelos, steam, telemetria };
}

// Rearma la escena 3D con lo que dice «juego» (sin cobrar nada: todo ya estaba pagado)
function reconstruirEscena() {
  const mods = [...Array(juego.modulos).keys(), "base", "fin"];
  ref.fin.position.x = xFin(juego.modulos - 1);
  ["estructura", "cubierta"].forEach((k) => { if (juego.materiales[k]) aplicarMaterial(k, juego.materiales[k]); });
  Object.keys(juego.construido).forEach((k) => {
    if (!juego.construido[k]) return;
    const c = CONFIG.construccion[k];
    if (c && c.zona) crearZona(k, false); else animarSistema(k, mods);
  });
  if (tiene("cimiento")) ref.fantasma.setEnabled(false);
  if (tiene("arduinoRiego") || tiene("arduinoTermico")) animarSistema("arduino", ["base"]);
  juego.macetas.forEach((m, i) => { if (m) animarMaceta(i); });
  juego.deco.forEach((d) => deco.mallas.set(claveCelda(d.x, d.z), crearDeco(d.tipo, d.x, d.z)));
  aplicarColorMacetas();
}

// Lee el texto guardado (o el importado por el profesor en esta pestaña)
function textoGuardado() {
  if (typeof PLATAFORMA !== "undefined" && PLATAFORMA.textoParaCargar() != null) return PLATAFORMA.textoParaCargar();   // copia de la nube o entrega exacta
  // un DOCENTE conectado solo ve lo que el servidor le autoriza: nunca una copia que haya quedado en este navegador
  if (typeof PLATAFORMA !== "undefined" && PLATAFORMA.conectada() && PLATAFORMA.estado.rol === "docente") return null;
  try { return MODO_PROFESOR && PARAMS_URL.has("importado") ? sessionStorage.getItem("invernaderoTycoon.importado") : localStorage.getItem(GUARDADO.clave); }
  catch (e) { return null; }
}
// La partida guardada no se pudo usar: se conserva, se respalda y se avisa (nunca se borra)
function partidaNoRecuperable(texto, motivo) {
  console.error("No se pudo recuperar la partida guardada:", motivo);
  if (MODO_PROFESOR) { activarModoProfesor(null); return; }
  respaldarPartida("recuperación fallida: " + String(motivo).slice(0, 120), texto);
  GUARDADO.activo = false;                                     // no se escribe encima hasta que el alumno decida
  mostrarAvisoGuardado(`Tu partida guardada no se pudo abrir (${escHTML(String(motivo).slice(0, 120))}). <b>No se borró:</b> quedó una copia de respaldo.`,
    `<button class="boton peq" data-ag="descargar">⬇ Descargar la copia</button><button class="boton peq verde" data-ag="nueva">Empezar partida nueva</button>`);
}

function cargarPartida() {
  const texto = textoGuardado();
  if (!texto) { if (MODO_PROFESOR) activarModoProfesor(null); return false; }
  let d = null;
  try { d = JSON.parse(texto); } catch (e) { partidaNoRecuperable(texto, "el guardado no es JSON válido"); return false; }
  // 1) validar TODO antes de tocar el juego o la escena
  const v = validarPartida(d);
  if (!v.ok) { partidaNoRecuperable(texto, v.errores.join("; ")); return false; }
  if (v.avisos.length) console.warn("Partida corregida al cargar:", v.avisos);
  // un guardado de otro alumno en esta clave no se mezcla con la identidad actual
  if (!MODO_PROFESOR && d.alumno && d.alumno !== Telemetria.alumno) { partidaNoRecuperable(texto, `el guardado es de otro alumno (${d.alumno})`); return false; }
  // 2) reconstruir; si algo falla a medias, se vuelve a un estado limpio
  const nube0 = window.nube;
  try {
    window.nube = function () {};                                   // al recuperar no se ven las nubes de polvo de cada construcción
    Object.assign(juego, v.juego);
    AZAR.sembrar(juego.azarEstado || juego.semilla);                // el azar continúa donde se quedó
    juego.suelo = v.suelos.map((s) => { const n = nuevoSuelo(s); Object.assign(n, s); return n; });
    juego.plantas = Array(8).fill(null);
    reconstruirEscena();
    v.plantas.forEach((pd, i) => {
      if (!pd) return;
      const p = crearPlanta(pd.tipo, i, pd.mutante), { plaga, ...resto } = pd;
      Object.assign(p, resto);
      if (plaga) { p.plaga = { ...plaga }; crearBichos(p); }
      juego.plantas[i] = p;
    });
    terminarTodo();                                                 // todas las animaciones de construcción, al final
    juego.plantas.forEach((p) => { if (p && p.crecimiento >= 0.12 && p.monticulo) p.monticulo.scaling.y = 0.0001; });
    actualizarCaja();
    // STEAM: se copia encima del estado (los objetos que otros módulos ya tienen se llenan sin reemplazarlos)
    if (v.steam) {
      const st = STEAM._st;
      for (const [k, x] of Object.entries(v.steam)) {
        if (["completadas", "desbloqueadas", "respuestas", "borrador", "explicaciones"].includes(k)) { Object.keys(st[k]).forEach((y) => delete st[k][y]); Object.assign(st[k], x); }
        else st[k] = x;
      }
      Object.keys(st.desbloqueadas).forEach((f) => (st.inicio[f] = performance.now()));
    }
    if (v.telemetria.length) Telemetria.eventos.unshift(...v.telemetria);
  } catch (e) {
    // recuperación controlada: se deshace lo que alcanzó a construirse y se avisa (el guardado se conserva)
    try { window.nube = nube0; reiniciarPartida(); } catch (e2) { console.error(e2); }
    partidaNoRecuperable(texto, e && e.message ? e.message : e);
    return false;
  } finally {
    window.nube = nube0;                                           // siempre se regresa la función original
  }
  ponerVelocidad(juego.velocidad || 1);
  camaraA(vistaGeneral(), 0.01);
  pintarDiario();
  if (!MODO_PROFESOR) registrar(`Partida recuperada del navegador (guardada el ${new Date(d.fecha).toLocaleString("es-MX")}).${v.avisos.length ? ` Se corrigieron ${v.avisos.length} datos dudosos.` : ""}`, "c");
  GUARDADO.cargada = d;
  if (MODO_PROFESOR) activarModoProfesor(d);
  return true;
}

/* ==========================================================================
   EXPORTAR E IMPORTAR LA PARTIDA (archivo .json)
   ========================================================================== */
function descargarArchivo(nombre, contenido, tipo = "application/json") {
  try {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo + ";charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    aviso(`Se descargó «${nombre}».`, "bien");
  } catch (e) { aviso("Este navegador no dejó descargar el archivo.", "mal"); }
}
function exportarPartida() {
  const fecha = new Date().toISOString().slice(0, 10);
  descargarArchivo(`invernadero-${Telemetria.alumno}-${fecha}.json`, JSON.stringify(datosPartida(), filtroJSON));
}
// Abre un archivo .json exportado. El alumno lo carga como su partida; el profesor lo abre en solo lectura.
function importarPartida() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.addEventListener("change", () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    // límite de tamaño ANTES de leer el archivo
    if (f.size > MAX_ARCHIVO) { aviso(`El archivo pesa ${(f.size / 1048576).toFixed(1)} MB; el máximo es ${MAX_ARCHIVO / 1048576} MB.`, "mal"); return; }
    f.text().then((texto) => {
      let d; try { d = JSON.parse(texto); } catch (e) { aviso("Ese archivo no es una partida del Invernadero Tycoon (no es JSON válido).", "mal"); return; }
      const v = validarPartida(d);
      if (!v.ok) { aviso(`Ese archivo no se puede usar: ${v.errores.slice(0, 2).join("; ")}.`, "mal"); return; }
      const alumno = d.alumno || "anonimo";
      if (MODO_PROFESOR) {
        try { sessionStorage.setItem("invernaderoTycoon.importado", texto); } catch (e) { aviso("El archivo es demasiado grande para abrirlo aquí.", "mal"); return; }
        location.search = `?profesor=1&importado=1&alumno=${encodeURIComponent(alumno)}`;
        return;
      }
      const dia = Math.floor(v.juego.hora / 24) + 1, nota = v.avisos.length ? ` Se corregirán ${v.avisos.length} datos dudosos.` : "";
      // archivo de OTRO alumno: se guarda en el lugar de ese alumno y se cambia de identidad (su evidencia no se mezcla con la tuya)
      if (alumno !== Telemetria.alumno) {
        if (!confirm(`Este archivo es del alumno «${alumno}», no tuyo («${Telemetria.alumno}»).\nPara no mezclar la evidencia de los dos, se abrirá como «${alumno}» en su propio espacio.${nota}\n¿Continuar?`)) return;
        const clave = claveDe(alumno);
        try { const previo = localStorage.getItem(clave); if (previo) localStorage.setItem(claveRespaldo(clave), JSON.stringify({ fecha: new Date().toISOString(), motivo: "importación", texto: previo })); localStorage.setItem(clave, texto); }
        catch (e) { aviso("No hay espacio en el navegador para guardar la partida.", "mal"); return; }
        guardarPartida(); GUARDADO.activo = false;
        location.search = alumno === "anonimo" ? "" : `?alumno=${encodeURIComponent(alumno)}`;
        return;
      }
      if (!confirm(`Esto reemplaza tu partida actual por la del archivo (día ${dia}).${nota}\nTu partida actual queda como copia de respaldo. ¿Continuar?`)) return;
      guardarPartida();                                             // lo más reciente queda guardado…
      respaldarPartida("antes de importar");                        // …y se copia como respaldo
      try { localStorage.setItem(GUARDADO.clave, texto); } catch (e) { aviso("No hay espacio para guardar la partida.", "mal"); return; }
      GUARDADO.activo = false; location.reload();                   // se recarga y cargarPartida() reconstruye la escena
    });
  });
  inp.click();
}

/* ==========================================================================
   v2.2 · MODO PROFESOR (solo lectura)   ?profesor=1&alumno=ID
   - Detiene el reloj y no guarda nada.
   - Bloquea todas las acciones que cambian la partida (comprar, sembrar, regar, cosechar, vender, construir,
     decorar y las respuestas de las fases STEAM). Se puede mover la cámara, tocar todo para ver su estado,
     abrir los cajones, ver las gráficas, repetir las pruebas en 3D y leer el reporte.
   ========================================================================== */
let ultimoAvisoProfesor = 0;
function avisoSoloLectura() { if (performance.now() - ultimoAvisoProfesor < 1500) return; ultimoAvisoProfesor = performance.now(); aviso("Modo profesor: solo lectura. No se puede cambiar la partida.", "mal"); }
// alumnos con partida guardada en este navegador
const alumnosGuardados = () => { const r = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIJO_GUARDADO)) r.push(k === PREFIJO_GUARDADO ? "anonimo" : k.slice(PREFIJO_GUARDADO.length + 1)); } } catch (e) {} return r.sort(); };
function activarModoProfesor(d) {
  GUARDADO.activo = false;
  // 1) acciones bloqueadas: se reemplazan las funciones globales (las demás partes del juego las llaman por su nombre)
  const BLOQUEAR = ["cobrar", "sembrar", "regar", "abrirRiego", "empezarRiego", "nutrir", "corregirPh", "cosechar", "tratar", "monitorear", "recargarDron",
    "comprarSemillas", "venderBodega", "venderTodo", "entregarPedido", "rechazarPedido", "colocarDeco", "quitarDeco", "iniciarDecoracion", "pintarMacetas",
    "construir", "comprarTecnologia", "comprarMaceta", "expandir", "reparar", "comprarMejoraVieja"];
  BLOQUEAR.forEach((n) => { if (typeof window[n] === "function") window[n] = function () { avisoSoloLectura(); return false; }; });
  window.ganar = function () {};
  // el reloj queda en pausa
  const pv = window.ponerVelocidad; pv(0); window.ponerVelocidad = function () { pv(0); avisoSoloLectura(); };
  // 2) botones y entradas que cambian algo (incluye las fases STEAM y «Nuevo juego»)
  const PROHIBIDO = "#b-nuevo, [data-st-comprobar], [data-st-medir], [data-st-cultivo], [data-st-enmienda], [data-st-construir], [data-st-probar], [data-st-probar-a], [data-ev-nueva], [data-ev-sug], [data-ev-borrar], [data-ev-importar], [data-st-entregar], [data-st-preg], [data-rep-importar], #st-editor button, #st-editor select, #st-editor input, #cajon textarea, #cajon input:not([type=range]), [data-plc-edit], [data-plc-mas], [data-plc-quitar], [data-plc-paso], [data-tab-add], [data-tab-quitar], [data-gal-importar], [data-gal-quitar], .radial button[data-op], .menu-radial button";
  ["click", "change", "input", "pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (t.closest(".banner-profesor") || t.closest(".lab3d") || t.closest(".ev-crit") || t.closest(".ev-docente")) return;   // el docente sí puede evaluar
    if (t.closest(PROHIBIDO)) { e.preventDefault(); e.stopImmediatePropagation(); if (ev === "click") avisoSoloLectura(); }
  }, true));
  document.body.classList.add("modo-profesor");
  // 3) aviso arriba con los datos del alumno
  const alumno = escHTML(Telemetria.alumno), b = document.createElement("div"); b.className = "banner-profesor"; b.setAttribute("role", "status");
  // con la plataforma, la lista de alumnos la da el SERVIDOR (solo los autorizados); en modo local, los guardados en este navegador
  const conPlataforma = typeof PLATAFORMA !== "undefined" && PLATAFORMA.conectada();
  const otros = conPlataforma ? "" : alumnosGuardados().filter((a) => a !== Telemetria.alumno).map((a) => `<a href="?profesor=1&alumno=${encodeURIComponent(a)}">${escHTML(a)}</a>`).join(" · ");
  const extra = conPlataforma ? PLATAFORMA.htmlBannerProfesor() : `<span class="nota">Modo local: la dirección no es una autorización (solo para pruebas en el aula).</span>`;
  b.innerHTML = d
    ? `👩‍🏫 <span>Modo profesor · <b>solo lectura</b> · alumno <b>${alumno}</b> · guardado el ${new Date(d.fecha).toLocaleString("es-MX")}</span>
       <button class="boton peq" data-prof="reporte">📄 Ver reporte</button><button class="boton peq" data-prof="evaluar">✅ Evaluar</button><button class="boton peq" data-prof="abrir">📂 Abrir archivo…</button><button class="boton peq" data-prof="salir">Salir</button>${otros ? `<span>Otros alumnos: ${otros}</span>` : ""}${extra}`
    : `👩‍🏫 <span>Modo profesor · no hay partida de <b>${alumno}</b> en este navegador.</span><button class="boton peq" data-prof="abrir">📂 Abrir archivo del alumno…</button><button class="boton peq" data-prof="salir">Salir</button>${otros ? `<span>Alumnos guardados aquí: ${otros}</span>` : ""}${extra}`;
  b.addEventListener("click", (e) => {
    const x = e.target.closest("[data-prof]"); if (!x) return;
    if (x.dataset.prof === "reporte") STEAM.abrir(null, "reporte");
    if (x.dataset.prof === "evaluar") STEAM.abrir(null, "evaluar");
    if (x.dataset.prof === "abrir") importarPartida();
    if (x.dataset.prof === "salir") location.search = conPlataforma ? "" : Telemetria.alumno !== "anonimo" ? `?alumno=${encodeURIComponent(Telemetria.alumno)}` : "";
  });
  document.body.appendChild(b);
  if (d) setTimeout(() => STEAM.abrir(null, "reporte"), 400);
}
const escHTML = typeof INV !== "undefined" && INV.esc ? INV.esc : (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
