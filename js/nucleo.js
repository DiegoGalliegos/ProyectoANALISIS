/* Invernadero Tycoon 3D · js/nucleo.js
   Estado del juego, utilidades, medidas y motor de animación.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---- estado del juego ---- */
const juego = {};
function nuevoJuego(semillaFija) {
  // v2.5: semilla del azar de la simulación: la que se pida (pruebas), la de ?semilla=N en la dirección o una al azar.
  // Se siembra ANTES de crear el suelo y el mercado, que también usan el azar.
  let semilla = Number.isFinite(semillaFija) ? semillaFija : null;
  if (semilla == null) try { semilla = parseInt(new URLSearchParams(location.search).get("semilla"), 10); } catch (e) {}
  if (!Number.isFinite(semilla) || semilla <= 0) semilla = AZAR.semillaNueva();
  AZAR.sembrar(semilla);
  Object.assign(juego, {
    semilla: semilla >>> 0, azarEstado: 0,                  // el estado del generador se copia al guardar
    riegoCtl: Array(8).fill(null),                          // v2.5: estado interno de la bomba de cada maceta (programa de la fase T)
    dinero: CONFIG.dineroInicial, agua: 0, hora: CONFIG.tiempo.horaInicio, velocidad: 1, velAnterior: 1,
    construido: {}, materiales: { estructura: null, cubierta: null },
    integridad: 100,                                        // estado de la cubierta (el viento daña el polietileno)
    modulos: 1, macetas: Array(8).fill(false), plantas: Array(8).fill(null),
    // tierra nueva: un poco seca (la primera planta pide agua) — nada construido al empezar
    suelo: Array.from({ length: 8 }, () => nuevoSuelo({ humedad: CONFIG.suelo.humedadInicial })),   // v2.0: N, P y K por maceta (js/fisica.js)
    ventanas: false, lucarnaAbierta: false, sombraPuesta: false, mantaPuesta: false,
    compost: 0, trampasHoras: 0,
    umbralRiego: 45, umbralTemp: 30,                        // [T6] umbrales del Arduino
    clima: "soleado", pronostico: "soleado", tOut: 18, tIn: 18, hrIn: 55, ventilador: false,
    bpaDias: 0, bpaInfracciones: 0, certificado: false, bitacora: [],
    stats: { cosechas: 0, ganancias: 0, quimicos: 0, monitoreos: 0, litros: 0, ventas: 0 },
    consejos: {}, dronActivo: true, semillaDron: "rabano", gano: false,
    calefactor: false, tutorial: 0, tutorialHecho: false, tutRegado: false, alertaDia: 0, ultimoRescate: -999, semillasMutantes: {},
    contratos: [], reputacion: CONFIG.pedidos.repInicial, idPedido: 0, pedidosCumplidos: 0,
    nivel: 1, xp: 0, semillas: {},
    bateria: CONFIG.dron.bateria.max, dronSinBateria: false, ventasDron: 0, deco: [], colorMacetas: "original",
    pronostico2: null,  // Paso 2: clima de pasado mañana (con estación meteorológica)
    bodega: [], mercado: nuevoMercado(), evento: null, proxEvento: 0,  // Paso 3: cosechas guardadas, precios del mercado y evento activo
    co2: 420, co2Flujo: 0, rhoV: null, fisica: null,
    plc: null, tablero: null                                          // v2.3: reto PLC y tablero de control (se crean al abrirlos)                    // v2.1: CO₂ del aire (ppm) y lo que sueltan/absorben las plantas (µmol/s)
  });
}
nuevoJuego();
const lugares = () => juego.modulos * 2;
const tiene = (k) => !!juego.construido[k];

/* ==========================================================================
   UTILIDADES, MEDIDAS Y MOTOR DE ANIMACIÓN
   ========================================================================== */
const V3 = (x, y, z) => new BABYLON.Vector3(x, y, z);
const LIN = (hex) => BABYLON.Color3.FromHexString(hex).toLinearSpace();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---- v2.1 · CALIDAD GRÁFICA: celulares y equipos modestos usan menos detalle (LOD) ----
   Se elige sola; también se puede forzar con ?calidad=baja o ?calidad=alta en la dirección. */
const CALIDAD = (() => {
  let q = null; try { q = new URLSearchParams(location.search).get("calidad"); } catch (e) {}
  const movil = q ? q === "baja" : (matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 700 || (navigator.hardwareConcurrency || 8) <= 4);
  return {
    movil,
    briznas: movil ? 5000 : 20000,             // hojas de pasto (instancias delgadas)
    mapaSombra: movil ? 1024 : 2048,           // resolución del mapa de sombras
    filtroSombra: movil ? 1 : 2,               // 1 = PCF rápido · 2 = PCF de alta calidad (sombras suaves)
    muestras: movil ? 1 : 4,                   // antialias MSAA
    escalaMax: movil ? 1 : 1.5,                // pixeles del canvas por pixel CSS
    bloom: !movil,
    lodLejos: movil ? 9 : 14,                  // m: más lejos que esto, los detalles chicos (frutos, flores) se ocultan
    lodHoja: movil ? 6 : 10,                   // m: más lejos que esto, las hojas usan una malla simple
    gotasTecho: movil ? 160 : 420              // gotas de condensación por módulo
  };
})();
const Y0 = 0.12, LZ = 0.8, HE = 1.55, HR = 2.05, PERFIL = 0.042, MOD = 1.2, X0 = -1.2, MAX_MOD = 4;
const xIni = (m) => X0 + m * MOD, xFin = (m) => X0 + (m + 1) * MOD;
const posMaceta = (i) => V3(xIni(Math.floor(i / 2)) + MOD / 2, Y0, i % 2 ? 0.4 : -0.4);

const EASE = {
  suave: (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  frenar: (k) => 1 - Math.pow(1 - k, 3),
  rebote: (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; },
  resorte: (k) => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
};
const reloj = { t: 0 }; let tweens = [];
function tween(retraso, duracion, actualizar, { ease = EASE.suave, alIniciar } = {}) { const tw = { t0: reloj.t + retraso, dur: Math.max(0.001, duracion), actualizar, ease, alIniciar, iniciado: false }; tweens.push(tw); return tw; }
function avanzarTweens(dt) { reloj.t += dt; for (const tw of tweens) { if (reloj.t < tw.t0) continue; if (!tw.iniciado) { tw.iniciado = true; tw.alIniciar && tw.alIniciar(); } const k = clamp((reloj.t - tw.t0) / tw.dur, 0, 1); tw.actualizar(tw.ease(k), k); tw.listo = k >= 1; } tweens = tweens.filter((tw) => !tw.listo); }
function terminarTodo() { for (const tw of tweens) { if (!tw.iniciado) tw.alIniciar && tw.alIniciar(); tw.actualizar(1, 1); } tweens = []; }
const luego = (r, f) => tween(r, 0.001, () => {}, { alIniciar: f });

/* ---- registro de piezas 3D: cada una pertenece a un "sistema" y a un "módulo" ---- */
const piezas = [];
function pz(sistema, modulo, nodo, extra = {}) {
  nodo.metadata = Object.assign(nodo.metadata || {}, { final: { pos: nodo.position.clone(), rot: nodo.rotation.clone(), rotQ: nodo.rotationQuaternion ? nodo.rotationQuaternion.clone() : null, esc: nodo.scaling.clone() } });
  const p = Object.assign({ sistema, modulo, nodo }, extra); piezas.push(p); nodo.setEnabled(false); return p;
}
const mallasDe = (n) => (n instanceof BABYLON.AbstractMesh ? [n] : []).concat(n.getChildMeshes(false));
const piezasDe = (s, m) => piezas.filter((p) => p.sistema === s && (m === undefined || p.modulo === m));
function crecer(n, { ejes = "y", retraso = 0, dur = 0.6, ease = EASE.resorte } = {}) { const f = n.metadata.final.esc; tween(retraso, dur, (e) => { const v = Math.max(0.0001, e); n.scaling.set(ejes.includes("x") ? f.x * v : f.x, ejes.includes("y") ? f.y * v : f.y, ejes.includes("z") ? f.z * v : f.z); }, { ease, alIniciar: () => n.setEnabled(true) }); }
function deslizar(n, { desde = [0, 1, 0], retraso = 0, dur = 0.7, ease = EASE.frenar } = {}) { const f = n.metadata.final.pos; tween(retraso, dur, (e) => { n.position.set(f.x + desde[0] * (1 - e), f.y + desde[1] * (1 - e), f.z + desde[2] * (1 - e)); mallasDe(n).forEach((m) => (m.visibility = Math.min(1, e * 3))); }, { ease, alIniciar: () => n.setEnabled(true) }); }
function caer(n, { retraso = 0, dur = 1, altura = 1.8 } = {}) { const f = n.metadata.final.pos; tween(retraso, dur, (e) => (n.position.y = f.y + altura * (1 - e)), { ease: EASE.rebote, alIniciar: () => { n.setEnabled(true); n.position.y = f.y + altura; } }); }
function trazar(p, { retraso = 0, dur = 1.1 } = {}) { tween(retraso, dur, (e) => p.tubo.trazar(e), { alIniciar: () => { p.nodo.setEnabled(true); p.tubo.trazar(0); } }); }
