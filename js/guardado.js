/* Invernadero Tycoon 3D · js/guardado.js
   v2.1 · GUARDADO AUTOMÁTICO en el navegador (localStorage)
   Se guarda cada 10 segundos y al cerrar o esconder la pestaña:
   - la partida (dinero, construcciones, macetas, plantas, suelo N-P-K, mercado, bodega, bitácora…);
   - el avance del apartado STEAM (fases, respuestas, programa de bloques);
   - la telemetría (los últimos 400 eventos).
   Al abrir el juego se reconstruye la escena 3D a partir de lo guardado. «Nuevo juego» borra el guardado.
   Lo guardado vive solo en ESTE navegador y ESTE equipo: no se manda a ningún servidor.
   v2.2:
   - Cada alumno tiene su propio guardado (?alumno=ID): varios estudiantes pueden usar la misma computadora.
   - Exportar / importar la partida en un archivo .json (para cambiar de equipo o entregarla al profesor).
   - MODO PROFESOR de solo lectura: ?profesor=1&alumno=ID abre la partida guardada de ese alumno sin poder
     cambiar nada (el reloj se detiene, no se guarda y las acciones están bloqueadas) y muestra su reporte.
   Script clásico: se carga después de steam.js; app.js llama a cargarPartida(), autoguardar(dt) y borrarPartida(). */
"use strict";
const PARAMS_URL = new URLSearchParams(location.search);
const MODO_PROFESOR = PARAMS_URL.has("profesor");
const PREFIJO_GUARDADO = "invernaderoTycoon.partida.v1";
// el alumno «anónimo» usa la clave de siempre (así no se pierden las partidas guardadas antes de la v2.2)
const claveDe = (alumno) => !alumno || alumno === "anonimo" ? PREFIJO_GUARDADO : PREFIJO_GUARDADO + "." + alumno;
const GUARDADO = { clave: claveDe(Telemetria.alumno), version: 1, cada: 10, reloj: 0, activo: !MODO_PROFESOR, cargada: null };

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
    const st = typeof STEAM !== "undefined" ? STEAM._st : null;
    return {
      v: GUARDADO.version, fecha: new Date().toISOString(), alumno: Telemetria.alumno, juego: j,
      steam: st ? Object.fromEntries(Object.entries(st).filter(([k]) => k !== "inicio")) : null,
      telemetria: typeof Telemetria !== "undefined" ? Telemetria.eventos.slice(-400) : []
    };
}
function guardarPartida() {
  if (!GUARDADO.activo) return false;
  try { localStorage.setItem(GUARDADO.clave, JSON.stringify(datosPartida(), filtroJSON)); return true; }
  catch (e) { console.warn("No se pudo guardar la partida:", e); return false; }
}
// Se llama en cada cuadro: guarda cada GUARDADO.cada segundos reales
function autoguardar(dt) { GUARDADO.reloj += dt; if (GUARDADO.reloj >= GUARDADO.cada) { GUARDADO.reloj = 0; guardarPartida(); } }
function borrarPartida() { try { localStorage.removeItem(GUARDADO.clave); } catch (e) {} GUARDADO.reloj = 0; }
addEventListener("pagehide", guardarPartida);
document.addEventListener("visibilitychange", () => { if (document.hidden) guardarPartida(); });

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

function cargarPartida() {
  let d = null;
  try {
    // el profesor puede abrir un archivo importado (vive solo en esta pestaña) o lo guardado en este equipo
    const texto = MODO_PROFESOR && PARAMS_URL.has("importado") ? sessionStorage.getItem("invernaderoTycoon.importado") : localStorage.getItem(GUARDADO.clave);
    d = JSON.parse(texto || "null");
  } catch (e) { d = null; }
  if (!d || d.v !== GUARDADO.version || !d.juego) { if (MODO_PROFESOR) activarModoProfesor(null); return false; }
  try {
    const J = d.juego, plantas = J.plantas || [], suelos = J.suelo || [];
    delete J.plantas; delete J.suelo;
    Object.assign(juego, J);
    // suelo: se rehace con nuevoSuelo() para recuperar la propiedad calculada «nutrientes»
    juego.suelo = Array.from({ length: 8 }, (_, i) => { const s = suelos[i] || {}; const n = nuevoSuelo(s); Object.assign(n, s); return n; });
    juego.plantas = Array(8).fill(null);
    const nube0 = window.nube; window.nube = function () {};   // al recuperar no se ven las nubes de polvo de cada construcción
    reconstruirEscena();
    plantas.forEach((pd, i) => {
      if (!pd || !juego.macetas[i] || !CONFIG.cultivos[pd.tipo]) return;
      const p = crearPlanta(pd.tipo, i, !!pd.mutante), { plaga, ...resto } = pd;
      Object.assign(p, resto);
      if (plaga) { p.plaga = { ...plaga }; crearBichos(p); }
      juego.plantas[i] = p;
    });
    terminarTodo();                                                   // todas las animaciones de construcción, al final
    window.nube = nube0;
    juego.plantas.forEach((p) => { if (p && p.crecimiento >= 0.12 && p.monticulo) p.monticulo.scaling.y = 0.0001; });
    actualizarCaja();
    // STEAM: se copia encima del estado (los objetos que otros módulos ya tienen se llenan sin reemplazarlos)
    if (d.steam && typeof STEAM !== "undefined") {
      const st = STEAM._st;
      for (const [k, v] of Object.entries(d.steam)) {
        if ((k === "completadas" || k === "desbloqueadas") && v && typeof v === "object") { Object.keys(st[k]).forEach((x) => delete st[k][x]); Object.assign(st[k], v); }
        else st[k] = v;
      }
      Object.keys(st.desbloqueadas).forEach((f) => (st.inicio[f] = performance.now()));
    }
    if (Array.isArray(d.telemetria) && typeof Telemetria !== "undefined") Telemetria.eventos.unshift(...d.telemetria);
    ponerVelocidad(juego.velocidad || 1);
    camaraA(vistaGeneral(), 0.01);
    pintarDiario();
    if (!MODO_PROFESOR) registrar(`Partida recuperada del navegador (guardada el ${new Date(d.fecha).toLocaleString("es-MX")}).`, "c");
    GUARDADO.cargada = d;
    if (MODO_PROFESOR) activarModoProfesor(d);
    return true;
  } catch (e) {
    console.error("No se pudo recuperar la partida guardada:", e);
    if (MODO_PROFESOR) activarModoProfesor(null); else borrarPartida();
    return false;
  }
}

/* ==========================================================================
   v2.2 · EXPORTAR E IMPORTAR LA PARTIDA (archivo .json)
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
    f.text().then((texto) => {
      let d; try { d = JSON.parse(texto); } catch (e) { d = null; }
      if (!d || d.v !== GUARDADO.version || !d.juego) { aviso("Ese archivo no es una partida del Invernadero Tycoon.", "mal"); return; }
      const alumno = String(d.alumno || "importado").slice(0, 64);
      if (MODO_PROFESOR) {
        try { sessionStorage.setItem("invernaderoTycoon.importado", texto); } catch (e) { aviso("El archivo es demasiado grande para abrirlo aquí.", "mal"); return; }
        location.search = `?profesor=1&importado=1&alumno=${encodeURIComponent(alumno)}`;
        return;
      }
      if (!confirm(`Esto reemplaza tu partida actual por la del archivo (alumno ${alumno}, día ${Math.floor((d.juego.hora || 0) / 24) + 1}). ¿Continuar?`)) return;
      try { localStorage.setItem(GUARDADO.clave, texto); } catch (e) { aviso("No hay espacio para guardar la partida.", "mal"); return; }
      GUARDADO.activo = false; location.reload();   // se recarga y cargarPartida() reconstruye la escena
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
  const PROHIBIDO = "#b-nuevo, [data-st-comprobar], [data-st-medir], [data-st-cultivo], [data-st-enmienda], [data-st-construir], [data-st-probar], [data-st-entregar], [data-st-preg], [data-rep-importar], #st-editor button, #st-editor select, #st-editor input, #cajon textarea, #cajon input:not([type=range]), .radial button[data-op], .menu-radial button";
  ["click", "change", "input", "pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (t.closest(".banner-profesor") || t.closest(".lab3d")) return;
    if (t.closest(PROHIBIDO)) { e.preventDefault(); e.stopImmediatePropagation(); if (ev === "click") avisoSoloLectura(); }
  }, true));
  document.body.classList.add("modo-profesor");
  // 3) aviso arriba con los datos del alumno
  const alumno = escHTML(Telemetria.alumno), b = document.createElement("div"); b.className = "banner-profesor"; b.setAttribute("role", "status");
  const otros = alumnosGuardados().filter((a) => a !== Telemetria.alumno).map((a) => `<a href="?profesor=1&alumno=${encodeURIComponent(a)}">${escHTML(a)}</a>`).join(" · ");
  b.innerHTML = d
    ? `👩‍🏫 <span>Modo profesor · <b>solo lectura</b> · alumno <b>${alumno}</b> · guardado el ${new Date(d.fecha).toLocaleString("es-MX")}</span>
       <button class="boton peq" data-prof="reporte">📄 Ver reporte</button><button class="boton peq" data-prof="abrir">📂 Abrir archivo…</button><button class="boton peq" data-prof="salir">Salir</button>${otros ? `<span>Otros alumnos: ${otros}</span>` : ""}`
    : `👩‍🏫 <span>Modo profesor · no hay partida de <b>${alumno}</b> en este navegador.</span><button class="boton peq" data-prof="abrir">📂 Abrir archivo del alumno…</button><button class="boton peq" data-prof="salir">Salir</button>${otros ? `<span>Alumnos guardados aquí: ${otros}</span>` : ""}`;
  b.addEventListener("click", (e) => {
    const x = e.target.closest("[data-prof]"); if (!x) return;
    if (x.dataset.prof === "reporte") STEAM.abrir(null, "reporte");
    if (x.dataset.prof === "abrir") importarPartida();
    if (x.dataset.prof === "salir") location.search = Telemetria.alumno !== "anonimo" ? `?alumno=${encodeURIComponent(Telemetria.alumno)}` : "";
  });
  document.body.appendChild(b);
  if (d) setTimeout(() => STEAM.abrir(null, "reporte"), 400);
}
const escHTML = typeof INV !== "undefined" && INV.esc ? INV.esc : (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
