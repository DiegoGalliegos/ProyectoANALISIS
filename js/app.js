/* Invernadero Tycoon 3D · js/app.js
   Velocidad, nuevo juego y ciclo principal.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---- velocidad, teclado, nuevo juego ---- */
function ponerVelocidad(v) { if (v === 0 && juego.velocidad) juego.velAnterior = juego.velocidad; juego.velocidad = v; document.querySelectorAll(".vel button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.vel === v)); }
document.querySelectorAll(".vel button").forEach((b) => b.addEventListener("click", () => ponerVelocidad(+b.dataset.vel)));
// v2.4: la barra espaciadora pausa el juego, pero NO mientras se escribe (input, textarea, select, editable)
// ni sobre un botón enfocado (ahí el espacio ya presiona el botón)
const escribiendo = (t) => t instanceof Element && !!t.closest("input, textarea, select, button, [contenteditable=''], [contenteditable='true']");
addEventListener("keydown", (e) => { if (e.key === "Escape") $("velo-creditos").hidden = true; if (e.code === "Space" && !e.repeat && !escribiendo(e.target)) { e.preventDefault(); ponerVelocidad(juego.velocidad === 0 ? juego.velAnterior || 1 : 0); } if (e.key === "Escape") { cerrarRadial(); cerrarCajon(); cerrarRiego(); salirDecoracion(); } });

/* ---- partida nueva: deja TODO como al abrir el juego por primera vez ----
   La usan el botón «Nuevo juego» y la recuperación controlada de js/guardado.js (si una partida guardada falla al reconstruirse).
   Limpia la escena 3D, el estado del juego, las fases STEAM, la telemetría y los estados internos del riego. */
function reiniciarPartida(semilla) {
  terminarTodo(); cerrarRadial(); cerrarCajon(); cerrarRiego();
  if (typeof LAB3D !== "undefined" && LAB3D.activo) LAB3D.cerrar();
  (juego.plantas || []).forEach((p) => { try { if (p) quitarPlanta(p); } catch (e) {} });
  Telemetria.reiniciar();                       // otra sesión: la evidencia de la partida anterior queda en su respaldo
  STEAM.reiniciar();                            // antes de nuevoJuego(): así no se aplica el sustrato de la partida anterior
  nuevoJuego(semilla);
  piezas.forEach((p) => p.nodo.setEnabled(false)); ref.fin.position.x = xFin(0); ref.fantasma.setEnabled(true);
  ["estructura", "cubierta"].forEach((k) => aplicarMaterial(k, k === "estructura" ? "madera" : "polietileno"));
  quitarBrillos(); tutPaso = -1;
  limpiarDeco(); limpiarZonas(); horaNutrir = {}; mercadoSel = null; aplicarColorMacetas(); dronOcupado = false; dronCargando = false; ref.almacen = 0; actualizarCaja(); if (ref.carga) ref.carga.setEnabled(false); ref.dron.nodo.position.copyFrom(ref.dron.nodo.metadata.final.pos);
  // estados internos del riego: minijuego, aspersores y goteros
  Object.assign(riego, { i: -1, activo: false, sumado: 0, litros: 0, minutos: 0 }); giroAspersor.fill(0); (ref.goteo || []).forEach((g) => (g.emitRate = 0));
  pintarDiario(); ponerVelocidad(1); camaraA(vistaGeneral());
}
$("b-nuevo").addEventListener("click", (e) => {
  const b = e.currentTarget;
  if (b.dataset.seguro !== "1") { b.dataset.seguro = "1"; b.textContent = "¿Borrar todo?"; setTimeout(() => { b.dataset.seguro = ""; b.textContent = "Nuevo juego"; }, 3000); return; }
  b.dataset.seguro = ""; b.textContent = "Nuevo juego";
  respaldarPartida("nuevo juego");   // v2.4: antes de borrar se guarda una copia (incluye la telemetría para evaluar)
  reiniciarPartida();
  borrarPartida(); GUARDADO.activo = !MODO_PROFESOR; ocultarAvisoGuardado();
});

/* ==========================================================================
   CICLO PRINCIPAL
   ========================================================================== */
try {
  if (!window.BABYLON) throw new Error("no se pudo cargar Babylon.js");
  crearEscena(); crearCalefactor(); crearMejoras3D(); crearDron3D(); prepararDecoracion(); prepararClics(); LAB3D.preparar(); crearGraficos(); TABLERO.crear3D(); pintarDiario();   // terreno vacío: nada construido
  // v2.6: primero la sesión de la plataforma (identidad, copia de la nube o entrega exacta); en modo local responde al instante
  PLATAFORMA.iniciar().catch((e) => console.warn("Plataforma:", e)).then(() => {
  const restaurada = cargarPartida();   // v2.1: si hay una partida guardada (en este navegador o en la nube), se reconstruye
  PLATAFORMA.despuesDeCargar();
  let t = 0, diaPrevio = diaActual();
  engine.runRenderLoop(() => {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.1); t += dt;
    avanzarTweens(dt);
    // reloj del juego: 1 día = CONFIG.tiempo.segundosPorDia (a 1×). Se simula en pasos de 15 min.
    let resto = dt * 24 / CONFIG.tiempo.segundosPorDia * juego.velocidad;
    while (resto > 0) {
      const paso = Math.min(resto, 0.25); juego.hora += paso; resto -= paso;
      if (diaActual() !== diaPrevio) { diaPrevio = diaActual(); nuevoDia(); }
      actualizarClima(paso); arduino(paso); aspersores(paso); cargaSolarDron(paso); automatizaciones(paso); actualizarPlagas(paso); actualizarPlantas(paso); revisarPedidos(); revisarEventoMercado();
    }
    trabajoDron(dt); actualizarCielo(dt, t); actualizarGraficos(dt); TABLERO.actualizar3D(); pintarPantallas(dt); autoguardar(dt);
    juego.plantas.forEach((p) => p && dibujarPlanta(p, t));
    M.fantasma.alpha = 0.18 + 0.12 * Math.sin(t * 3);
    ref.helices.forEach((h, k) => (h.rotation.y += dt * (30 + k)));
    actualizarBichos(dt, t); actualizarAspersores(dt); girarMolinos(dt); if (riego.i >= 0 && !riego.activo && !$("riego").hidden) pintarRiego();   // Fase 1: bichos 3D y barra de riego
    if (tiene("dron") && !dronOcupado && !juego.dronSinBateria && !tweens.length) ref.dron.nodo.position.y = ref.dron.nodo.metadata.final.pos.y + Math.sin(t * 2) * 0.05;
    if (M.farolLuz) M.farolLuz.emissiveColor = LIN("#FFD27A").scale(0.25 + 1.8 * clamp(-Math.sin(clamp((horaDia() - estacion().amanecer) / (estacion().anochecer - estacion().amanecer), -0.25, 1.25) * Math.PI) * 4, 0, 1));   // faroles de noche
    if (!(juego.dinero >= 0)) juego.dinero = 0;   // red de seguridad: nunca negativo
    if (M.resistencia) M.resistencia.emissiveColor = juego.calefactor ? LIN("#FF5A1F") : BABYLON.Color3.Black();
    revisarRescate(); pintarBurbujas(); pintarEstado(); pintarEventoMercado(); actualizarTutorial(); revisarAlerta();
    if (!$("cajon").hidden && claveCajon() !== cajonClave) pintarCajon();
    scene.render();
  });
  addEventListener("resize", () => engine.resize());
  const quitarCarga = () => { const c = $("cargando"); if (!c) return; c.style.opacity = 0; setTimeout(() => c.remove(), 800); };
  scene.executeWhenReady(quitarCarga); setTimeout(quitarCarga, 3000);
  if (restaurada) setTimeout(() => aviso(`Partida recuperada: día ${diaActual()}, $${Math.floor(juego.dinero)}.`, "bien", "i-moneda"), 900);
  else setTimeout(() => aviso(`¡Bienvenido! Tienes $${CONFIG.dineroInicial} y un terreno vacío. Empieza en «Construir».`, "bien", "i-moneda"), 900);
  if (!restaurada) setTimeout(() => consejo("inicio", "Elige un terreno a pleno sol, con poca pendiente y cerca del agua. La orientación este-oeste capta mejor la luz.", "Guía Qorichacra 2.1–2.3"), 6000);
  });
} catch (err) {
  console.error(err); $("cargando").remove();
  const d = document.createElement("div"); d.className = "sin3d"; d.textContent = "Este navegador no pudo mostrar la escena 3D (" + err.message + "). Prueba con Chrome, Edge o Firefox actualizados."; document.body.appendChild(d);
}
