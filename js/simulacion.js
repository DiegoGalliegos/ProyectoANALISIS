/* Invernadero Tycoon 3D · js/simulacion.js
   Clima, Arduino, suelo, riego, plagas y dron.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.4 Reloj y clima [T3] ---------- */
const horaDia = () => juego.hora % 24;
const diaActual = () => Math.floor(juego.hora / 24) + 1;
// Fase 2 · estación actual (se repiten: primavera → verano → otoño → invierno → primavera…)
const estacion = (dia = diaActual()) => { const E = CONFIG.estaciones; return E.lista[Math.floor((dia - 1) / E.diasPorEstacion) % E.lista.length]; };
const diaDeEstacion = () => ((diaActual() - 1) % CONFIG.estaciones.diasPorEstacion) + 1;
const esDeDia = () => { const h = horaDia(), E = estacion(); return h >= E.amanecer && h < E.anochecer; };   // los días son más cortos en invierno
const horaTexto = () => { const h = horaDia(), hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10; return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; };
// Dificultad por etapas (CONFIG.dificultad): primero calma, luego eventos leves, al final eventos fuertes
function sortearClima(dia) {
  const D = CONFIG.dificultad, r = azar();
  if (dia <= D.diasDeGracia) return r < 0.75 ? "soleado" : "nublado";
  if (dia <= D.diasSoloLeves || !juego.tutorialHecho) return r < 0.45 ? "soleado" : r < 0.65 ? "nublado" : r < 0.85 ? "lluvia" : "fresco";
  // Fase 2: después de los días leves, el clima depende de la estación de ESE día
  const pesos = Object.entries(estacion(dia).climas), total = pesos.reduce((s, [, w]) => s + w, 0);
  let x = r * total; for (const [k, w] of pesos) { x -= w; if (x <= 0) return k; }
  return "soleado";
}
function nuevoDia() {
  juego.clima = juego.pronostico;
  // Paso 2: con estación meteorológica ya se conocía el clima de hoy+1 desde ayer
  juego.pronostico = juego.pronostico2 || sortearClima(diaActual() + 1);
  juego.pronostico2 = ef("pronostico") ? sortearClima(diaActual() + 2) : null;
  if (juego.pronostico2 && ALERTAS[juego.pronostico2]) registrar(`Estación meteorológica: pasado mañana habrá ${CONFIG.climas[juego.pronostico2].nombre.toLowerCase()}. ¡Prepárate con tiempo!`, "c");
  // Paso 2: las zonas de cultivo producen y venden solas cada mañana
  const renta = Math.round(ef("renta")); if (renta) { ganar(renta, { x: 150, y: 70 }); registrar(`Tus zonas de cultivo vendieron su producción: +$${renta}.`, "b"); }
  const C = CONFIG.climas[juego.clima];
  // Fase 2: cambio de estación
  if (diaDeEstacion() === 1 && diaActual() > 1) {
    const E = estacion();
    aviso(`¡Comienza ${E.id === "invierno" || E.id === "verano" || E.id === "otono" ? "el" : "la"} ${E.nombre.toLowerCase()}!`, "bien grande", E.icono);
    registrar(`Comienza ${E.id === "primavera" ? "la" : "el"} ${E.nombre.toLowerCase()}. ${E.consejo}`, "c");
    setTimeout(() => { const caja = $("avisos"), el = document.createElement("div"); el.className = "aviso tip"; el.innerHTML = icono(E.icono, 26) + `<span>${E.consejo}</span>`; caja.appendChild(el); while (caja.children.length > 3) caja.firstChild.remove(); setTimeout(() => el.remove(), 9000); }, 1500);
  }
  aviso(`Día ${diaActual()}: ${C.nombre}. Mañana: ${CONFIG.climas[juego.pronostico].nombre}.` + (juego.pronostico2 ? ` Pasado: ${CONFIG.climas[juego.pronostico2].nombre}.` : ""), "", C.icono);
  registrar(`Amaneció: ${C.nombre.toLowerCase()}. Pronóstico de mañana: ${CONFIG.climas[juego.pronostico].nombre.toLowerCase()}.`, "c");
  // BPA: un día más sin infracciones
  juego.bpaDias++;
  if (!juego.certificado && juego.bpaDias >= CONFIG.bpa.diasParaCertificar && juego.stats.cosechas > 0) { juego.certificado = true; aviso("¡Certificación BPA! Tus cosechas valen 15 % más.", "bien grande"); registrar("Obtuviste la certificación BPA.", "b"); }
  // electricidad del Arduino [T6]
  const ard = (tiene("arduinoRiego") ? 1 : 0) + (tiene("arduinoTermico") ? 1 : 0);
  if (ard) { const pagado = gastoFijo(Math.ceil(ard * CONFIG.electricidadPorDia * factorLuz())); registrar(`Electricidad de ${ard} Arduino: −$${pagado}${tiene("solar") ? " (con paneles solares)" : ""}.`); }
  if (juego.calefactor) { const pagado = gastoFijo(Math.ceil(CONFIG.construccion.calefactor.luz * factorLuz())); registrar(`Luz del calefactor: −$${pagado}.`); }
  actualizarMercado();   // Paso 3: precios nuevos y quizá un evento de mercado
  generarPedidos();   // Fase 4: cada mañana llegan pedidos nuevos
  // consejo del pronóstico
  const P = juego.pronostico;
  if (P === "helada") consejo("helada", "Mañana hay helada. Pon la manta térmica sobre las plantas en la noche.", "Guía Qorichacra 5.3.9");
  if (P === "calor") consejo("calor", "Mañana hace mucho calor. Abre ventanas laterales y la lucarna, o pon la malla sombra.", "INIA 321 §3.5");
  if (P === "viento" && juego.materiales.cubierta === "polietileno") consejo("viento", "Viento fuerte mañana: el polietileno suelto se rompe. Ten dinero para repararlo.", "INIA 321");
}
// Temperatura afuera según la hora (máxima a las 15:00)
function temperaturaAfuera() { const C = CONFIG.climas[juego.clima], h = horaDia(); let t = C.base + estacion().temp + C.amp * Math.sin(((h - 9) / 24) * 2 * Math.PI); if (juego.clima === "helada" && (h < 7 || h > 21)) t -= 3; return t; }
// Clima dentro del invernadero: el sol calienta (efecto invernadero), la ventilación enfría
function actualizarClima(horas) {
  const C = CONFIG.climas[juego.clima], h = horaDia();
  juego.tOut = temperaturaAfuera();
  const cubierto = tiene("cubierta");
  if (cubierto) balanceInvernadero(horas, juego.tOut, C.hr);   // v2.0: balance de calor y de vapor (js/fisica.js)
  else {                                                        // sin cubierta: adentro es igual que afuera
    const tIn = juego.tOut + (juego.calefactor ? 6 + ef("calefExtra") : 0), k = 1 - Math.exp(-horas * 1.5);
    juego.tIn += (tIn - juego.tIn) * k; juego.hrIn += (C.hr - juego.hrIn) * k; juego.fisica = null;
    juego.co2 = FIS.foto.co2Fuera;                              // al aire libre el CO₂ es el de afuera
  }
  if (ef("humedadAire") && juego.hrIn < 50) juego.hrIn = Math.min(50, juego.hrIn + ef("humedadAire"));   // Paso 2: nebulizadores
  if (ef("humedadMax") && juego.hrIn > 75) juego.hrIn = Math.max(75, juego.hrIn + ef("humedadMax"));     // Paso 2: deshumidificador
  // la lluvia llena el tanque si hay captación [T2]
  // la lluvia llena el tanque gratis: un poco por sí sola y mucho más con canaletas (captación) [T2]
  if (C.lluvia && tiene("riego")) juego.agua = Math.min(capAgua(), juego.agua + (tiene("captacion") ? CONFIG.agua.lluviaLitrosHora : CONFIG.agua.lluviaSinCaptacion) * (1 + ef("lluvia")) * horas);
  // el viento daña la cubierta (sobre todo el polietileno) [T1]
  if (C.viento && cubierto) juego.integridad = Math.max(10, juego.integridad - horas * (juego.materiales.cubierta === "policarbonato" ? 0.3 : 2.2) * (juego.materiales.estructura === "madera" ? 1.2 : 1) * Math.max(0.1, 1 - ef("protViento")));
  // consejos contextuales
  if (juego.tIn > 30) consejo("ventilar", "Hace más de 30 °C adentro. Toca el invernadero y abre ventanas: el aire fresco entra por los lados y el caliente sale por arriba.", "INIA 321 §3.5");
  if (juego.hrIn > 85) consejo("humedo", "Humedad del aire muy alta: aparecen hongos. Ventila.", "INIA 321; Guía Qorichacra 5.3.9");
}

/* ---------- 3.5 Arduino [T6]: riego por humedad del suelo y control térmico ---------- */
function arduino(horas = 0.25) {
  // v2.0: si el estudiante aprobó la fase T, el Arduino usa SU programa de bloques (js/steam.js)
  // v2.5: recibe la duración del paso para revisar la tierra cada 10 s, igual que la maqueta
  const conPrograma = tiene("arduinoRiego") && typeof STEAM !== "undefined" && STEAM.ejecutarPrograma(horas);
  if (tiene("arduinoRiego") && !conPrograma) juego.plantas.forEach((p, i) => { if (p && p.viva && juego.suelo[i].humedad < Math.min(juego.umbralRiego, riegoDe(p.tipo).ideal[0])) regar(i, null, true); });
  if (tiene("arduinoTermico")) {
    // histéresis de 6 °C para que el ventilador no prenda y apague a cada rato
    const caliente = juego.tIn > juego.umbralTemp, fresco = juego.tIn < juego.umbralTemp - 6;
    if (caliente && !juego.ventilador) { juego.ventilador = true; juego.ventanas = true; if (tiene("lucarna")) juego.lucarnaAbierta = true;
      if (juego.diaVentilo !== diaActual()) { juego.diaVentilo = diaActual(); registrar(`Arduino térmico: ${juego.tIn.toFixed(0)} °C, encendió ventilador y abrió ventanas.`); } }
    else if (fresco && juego.ventilador) { juego.ventilador = false; juego.ventanas = false; juego.lucarnaAbierta = false; }
  }
}
let pantallaReloj = 0;
function pintarPantallas(dt) {
  pantallaReloj += dt; if (pantallaReloj < 0.5) return; pantallaReloj = 0;
  const texto = (scr, lineas, colorTxt) => { const g = scr.dt.getContext(); g.fillStyle = scr.fondo; g.fillRect(0, 0, 256, 128); g.fillStyle = colorTxt; g.font = "bold 22px monospace"; lineas.forEach((l, k) => g.fillText(l, 10, 30 + k * 30)); scr.dt.update(); };
  if (tiene("arduinoRiego")) { const vals = juego.macetas.map((m, i) => m && juego.plantas[i] ? Math.round(juego.suelo[i].humedad) : null).filter((v) => v != null); texto(ref.oled, ["HUMEDAD SUELO", vals.length ? vals.slice(0, 4).join(" ") + " %" : "-- sin plantas", `UMBRAL ${juego.umbralRiego}%`], "#9CF6FF"); }
  if (tiene("arduinoTermico")) texto(ref.lcd, [`T:${juego.tIn.toFixed(1)}C HR:${Math.round(juego.hrIn)}%`, `MAX ${juego.umbralTemp}C`, juego.ventilador ? "VENTILADOR ON" : "VENTILADOR OFF"], "#08243F");
}

/* ---------- 3.6 Suelo, agua y plantas [T5] ---------- */
// Fase 3 · ayudantes de cultivo
const nombreDe = (p) => p.mutante ? CONFIG.mutaciones.variantes[p.tipo].nombre : CONFIG.cultivos[p.tipo].nombre;
const riegoDe = (tipo) => CONFIG.cultivos[tipo].riego || { ideal: CONFIG.minijuegos.riego.ideal, max: 100, sed: CONFIG.suelo.umbralSed };
const luzFuerte = () => esDeDia() && CONFIG.climas[juego.clima].luz >= 0.8 && horaDia() >= 10 && horaDia() <= 16;   // sol directo de mediodía
function opcionesMutantes(i) {
  return Object.entries(juego.semillasMutantes).filter(([, n]) => n > 0).map(([k, n]) => ({ icono: CONFIG.cultivos[k].icono, etiqueta: "✦ " + CONFIG.mutaciones.variantes[k].nombre, extra: `×${n} · gratis`, clase: "bueno",
    ayuda: "Mutante: vale ×3, pero tarda más y pide más nutrientes", accion: (o) => sembrar(i, k, o, 0, true) }));
}
function sembrar(i, tipo, origen, tarifa = 0, mutante = false) {
  const c = CONFIG.cultivos[tipo];
  if (!juego.macetas[i] || juego.plantas[i]) return false;
  if (!mutante && c.nivel > juego.nivel) { if (!tarifa) aviso(`🔒 ${c.nombre} requiere Nivel ${c.nivel}.`, "mal"); return false; }
  const deInventario = !mutante && juego.semillas[tipo] > 0;   // JUEGAZO: si ya compraste el sobre, se siembra gratis
  if (deInventario) { if (tarifa && !cobrar(tarifa, origen)) return false; juego.semillas[tipo]--; }
  else if (mutante) {                 // semilla mutante: viene del inventario, no se paga
    if (!(juego.semillasMutantes[tipo] > 0)) return false;
    if (tarifa && !cobrar(tarifa, origen)) return false;
    juego.semillasMutantes[tipo]--;
  } else {
    const ps = precioSemilla(tipo);   // Paso 2: semillas seleccionadas y mayoreo
    if (juego.dinero < ps + tarifa) { if (!tarifa) aviso(`Te faltan $${Math.ceil(ps - juego.dinero)}.`, "mal"); return false; }
    cobrar(ps + tarifa, origen);
  }
  const s = juego.suelo[i];
  if (s.ultimo && s.ultimo !== tipo) { s.nutrientes = Math.min(100, s.nutrientes + 8); consejo("rotacion", "Rotaste cultivos: la tierra recupera nutrientes y las plagas tienen menos dónde quedarse.", "SENASICA, control cultural"); }
  if (s.humedad == null) s.humedad = CONFIG.suelo.humedadInicial;
  juego.plantas[i] = crearPlanta(tipo, i, mutante);
  registrar(mutante ? `Has plantado una semilla mutante de ${CONFIG.mutaciones.variantes[tipo].nombre.toLowerCase()} en la maceta ${i + 1}.` : `Has plantado una semilla de ${c.nombre.toLowerCase()} en la maceta ${i + 1}.`, mutante ? "p" : "b");
  if (c.nota) consejo("nota_" + tipo, `${c.nombre}: ${c.nota}`, "Guía del juego");
  return true;
}
// Regar SOLO con agua del tanque: sin tanque o sin agua no se riega (y no se cobra nada)
function puedeRegar() {
  if (!tiene("riego")) return { ok: false, razon: `¡Necesitas el tanque de riego! Cómpralo en «Construir» ($${CONFIG.construccion.riego.precio}).`, corta: "Necesitas el tanque de riego" };
  if (juego.agua < CONFIG.agua.goteo) return { ok: false, razon: `¡No hay agua suficiente! Toca el tanque para llenarlo ($${precioRelleno()}).`, corta: "Tanque vacío: llénalo" };
  return { ok: true };
}
/* ---------- 3.6b MINIJUEGO: riego manteniendo presionado (Fase 1) ----------
   El jugador mantiene presionado el botón: la BOMBA echa agua a un caudal fijo (L/min).
   v2.1: 1 segundo real = 1 minuto de bomba (cámara rápida ×60). La tierra absorbe el agua a su
   velocidad de infiltración; lo que no alcanza a entrar se queda como charco (franja clara de la barra)
   y se infiltra después. Si el agua total pasa del máximo, la planta se ahoga.
   (El Arduino de riego sigue usando regar(), que riega automático sin minijuego.) */
const riego = { i: -1, activo: false, sumado: 0, litros: 0, minutos: 0, raf: 0, ultimo: 0 };
function abrirRiego(i) {
  const v = puedeRegar(); if (!v.ok) { aviso(v.razon, "mal", "i-gota"); return; }
  const p = juego.plantas[i]; if (!p || !p.viva) return;
  cerrarRadial(); Object.assign(riego, { i, activo: false, sumado: 0, litros: 0, minutos: 0 });
  $("riego-t").textContent = `Regar maceta ${i + 1} · ${nombreDe(p)}`;
  // Fase 3: cada cultivo tiene su propia zona ideal (el cactus casi no necesita agua)
  const R = riegoDe(p.tipo), [a, b] = R.ideal, max = R.max;
  document.querySelector("#riego .barra").style.background = `linear-gradient(90deg, #F4E5D6 0 ${a}%, #DDF5DF ${a}% ${b}%, #FFF1C2 ${b}% ${max}%, #FDE1DB ${max}% 100%)`;
  $("riego-m1").style.left = a + "%"; $("riego-m2").style.left = b + "%";
  $("riego-zonas").innerHTML = max < 100
    ? `<span style="width:${a}%">Seca</span><span style="width:${b - a}%">Ideal</span><span style="width:${max - b}%;color:var(--oro-osc);text-align:left">Cuidado</span><span style="width:${100 - max}%;color:var(--coral);font-weight:700;text-align:right">¡Se pudre!</span>`
    : `<span style="width:${a}%">Seca</span><span style="width:${b - a}%">Ideal</span><span style="width:${100 - b}%;color:var(--coral);font-weight:700;text-align:right">¡Ahoga!</span>`;
  $("riego").hidden = false; $("b-mantener").disabled = false;
  // si el tutorial está abierto, el panel sube para no taparlo
  $("riego").style.bottom = $("tutorial").hidden ? "" : ($("tutorial").offsetHeight + 120) + "px";
  $("riego-estado").textContent = max < 100 ? `¡Cuidado! ${nombreDe(p)} casi no necesita agua: suelta muy pronto.` : "Suelta el botón cuando la barra llegue a la zona verde.";
  pintarRiego(); $("b-mantener").focus();
}
function pintarRiego() {
  const s = juego.suelo[riego.i], h = s ? s.humedad : 0, pl = juego.plantas[riego.i], [a, b] = pl ? riegoDe(pl.tipo).ideal : CONFIG.minijuegos.riego.ideal;
  const tot = s ? aguaTotal(s) : 0;
  // franja clara = charco que todavía no entra a la tierra (se crea la primera vez)
  let ch = $("riego-charco"); if (!ch) { ch = document.createElement("i"); ch.id = "riego-charco"; ch.className = "charco"; $("riego-nivel").after(ch); }
  $("riego-nivel").style.width = clamp(h, 0, 100) + "%"; ch.style.left = clamp(h, 0, 100) + "%"; ch.style.width = clamp(tot - h, 0, 100 - clamp(h, 0, 100)) + "%";
  const mm = Math.floor(riego.minutos), ss = Math.round((riego.minutos - mm) * 60);
  $("riego-num").textContent = Math.round(h) + " %" + (s && s.charco > 0.01 ? ` + charco ${s.charco.toFixed(2)} L` : "") + `  ·  bomba ${caudalBomba()} L/min · ${mm}:${String(ss).padStart(2, "0")} min  ·  tanque ${Math.round(juego.agua)} L`;
  $("riego").classList.toggle("peligro", riego.activo && tot > b);
}
function empezarRiego() {
  if (riego.i < 0 || riego.activo) return;
  const p = juego.plantas[riego.i]; if (!p || !p.viva) { cerrarRiego(); return; }
  const v = puedeRegar(); if (!v.ok) { $("riego-estado").textContent = v.corta; return; }
  riego.activo = true; riego.ultimo = performance.now(); $("b-mantener").classList.add("activo");
  ref.goteo[riego.i].emitRate = 140;
  // temporizador cada 30 ms; el avance depende del tiempo real transcurrido
  const paso = () => {
    if (!riego.activo) return;
    const ahora = performance.now(), dt = Math.min(0.25, (ahora - riego.ultimo) / 1000); riego.ultimo = ahora;
    const C = CONFIG.minijuegos.riego, s = juego.suelo[riego.i], p = juego.plantas[riego.i];
    if (!p || !p.viva) { soltarRiego(); return; }
    // bomba: caudal (L/min) × minutos de bomba; 1 s real = 1 min de bomba
    const minutos = dt, litros = caudalBomba() * minutos, delta = litros / C.litrosPorPunto;
    if (juego.agua < litros) { soltarRiego(); $("riego-estado").textContent = "¡Se acabó el agua del tanque! Tócalo para llenarlo."; return; }
    juego.agua -= litros; aplicarAgua(s, litros, minutos);   // entra lo que la tierra absorbe; el resto queda en charco
    riego.sumado += delta; riego.litros += litros; riego.minutos += minutos; p.horasSinAgua = 0;
    const R = riegoDe(p.tipo);
    if (aguaTotal(s) > R.max) {                               // se pasó: se ahoga (o el cactus se pudre)
      s.humedad = Math.min(100, s.humedad); soltarRiego(); matar(p, R.max < 100 ? "pudricion" : "ahogada");
      $("riego-estado").textContent = R.max < 100 ? "¡Demasiada agua! La planta se pudrió." : "¡Demasiada agua! La planta se ahogó."; $("b-mantener").disabled = true; return;
    }
    const tot = aguaTotal(s);
    $("riego-estado").textContent = tot > R.ideal[1] ? "¡SUELTA YA! Te estás pasando de agua." : tot >= R.ideal[0] ? (s.charco > 0.05 ? "¡Suelta! El charco todavía va a entrar a la tierra." : "¡Bien! Estás en la zona ideal: suelta ahora.") : s.charco > 0.05 ? "Se está haciendo charco: la tierra ya no absorbe tan rápido." : "Sigue presionando…";
    pintarRiego();
  };
  riego.raf = setInterval(paso, 30);
}
function soltarRiego() {
  if (!riego.activo) return;
  riego.activo = false; clearInterval(riego.raf); $("b-mantener").classList.remove("activo");
  if (riego.i >= 0) ref.goteo[riego.i].emitRate = 0;
  const p = juego.plantas[riego.i], s = juego.suelo[riego.i], [a, b] = p ? riegoDe(p.tipo).ideal : CONFIG.minijuegos.riego.ideal;
  pintarRiego();
  if (riego.sumado < 0.5 || !p) return;
  juego.stats.litros += riego.litros; juego.tutRegado = true;
  registrar(`Regaste la maceta ${riego.i + 1}: +${Math.round(riego.sumado)} % de humedad (bomba ${caudalBomba()} L/min × ${riego.minutos.toFixed(1)} min = ${riego.litros.toFixed(2)} L = lámina de ${litrosAMm(riego.litros).toFixed(1)} mm).`, "c");
  lixiviar(s, riego.i);
  if (typeof Telemetria !== "undefined") Telemetria.emitir("riego_aplicado", { maceta: riego.i + 1, litros: +riego.litros.toFixed(2), lamina_mm: +litrosAMm(riego.litros).toFixed(1), metodo: "manual" });
  if (p.viva) {
    const h = aguaTotal(s);
    $("riego-estado").textContent = h > b ? "Casi encharcada: no vuelvas a regar en un rato." : h >= a ? "¡Riego perfecto! La tierra quedó en la zona ideal." : "Le falta agua: mantén presionado otra vez.";
    if (h >= a && h <= b) flotante("¡Perfecto!", "#1F7F3A", { x: innerWidth / 2, y: innerHeight - 260 });
  }
  riego.sumado = 0; riego.litros = 0; riego.minutos = 0;
}
function cerrarRiego() { soltarRiego(); riego.i = -1; $("riego").hidden = true; }
{ // eventos del botón: ratón, dedo y teclado (Enter o barra espaciadora)
  const b = $("b-mantener");
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} empezarRiego(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => b.addEventListener(ev, soltarRiego));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) empezarRiego(); } });
  b.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); soltarRiego(); } });
  $("riego-cerrar").addEventListener("click", cerrarRiego);
}

function regar(i, origen, auto = false) {
  const p = juego.plantas[i], s = juego.suelo[i], S = CONFIG.suelo, litros = CONFIG.agua.goteo;
  if (!p || !p.viva) return false;
  const v = puedeRegar(); if (!v.ok) { if (!auto) aviso(v.razon, "mal", "i-gota"); return false; }
  const minutos = litros / caudalBomba();                                  // v2.1: la bomba tarda litros ÷ caudal
  juego.agua -= litros; juego.stats.litros += litros; if (!auto) { juego.tutRegado = true; registrar(`Regaste la planta de la maceta ${i + 1} (bomba ${caudalBomba()} L/min × ${minutos.toFixed(1)} min = ${litros} L = ${litrosAMm(litros).toFixed(1)} mm).`, "c"); }
  aplicarAgua(s, litros, minutos); p.horasSinAgua = 0;                    // entra lo que la tierra absorbe; el resto queda en charco
  lixiviar(s, i);
  if (typeof Telemetria !== "undefined") Telemetria.emitir("riego_aplicado", { maceta: i + 1, litros: +litros.toFixed(2), lamina_mm: +litrosAMm(litros).toFixed(1), metodo: auto ? "arduino" : "boton" });
  const ps = ref.goteo[i]; ps.emitRate = 120; luego(1.2, () => (ps.emitRate = 0));
  if (!auto) flotante(`−${litros} L`, "#2D9CDB", origen);
  if (aguaTotal(s) > riegoDe(p.tipo).max) { matar(p, riegoDe(p.tipo).max < 100 ? "pudricion" : "ahogada"); s.humedad = Math.min(100, s.humedad); }
  else if (aguaTotal(s) > S.encharcada && !auto) aviso("¡Cuidado! La tierra está casi encharcada: no riegues más.", "mal");
  return true;
}
function nutrir(i, tipo, origen) {
  const p = juego.plantas[i], s = juego.suelo[i], S = CONFIG.suelo;
  if (tipo === "composta") {
    const gratis = juego.compost > 0; if (!gratis && !alcanza(S.composta.precio)) return;
    if (gratis) juego.compost--; else cobrar(S.composta.precio, origen);
    s.nutrientes = Math.min(100, s.nutrientes + Math.round(S.composta.nutrientes * (1 + ef("composta")))); s.ph += clamp(6.5 - s.ph, -S.composta.ph, S.composta.ph);
    registrar(`Composta en maceta ${i + 1}${gratis ? " (de tu compostera)" : ""}.`, "b"); nube(posMaceta(i).add(V3(0, 0.2, 0)), { tam: 0.4, color: [0.45, 0.32, 0.2] });
  } else {
    const simple = ["N", "P", "K"].includes(tipo), precio = simple ? S.abonoSimple.precio : S.fertilizante.precio;
    if (!alcanza(precio)) return; cobrar(precio, origen);
    if (simple) { s[tipo] += S.abonoSimple.cantidad; registrar(`Abono de ${{ N: "nitrógeno", P: "fósforo", K: "potasio" }[tipo]} (${tipo}) en maceta ${i + 1}: N ${Math.round(s.N)} · P ${Math.round(s.P)} · K ${Math.round(s.K)}.`); }
    else { s.N += S.fertilizante.nutrientes; s.P += S.fertilizante.nutrientes; s.K += S.fertilizante.nutrientes; registrar(`Fertilizante químico (N-P-K) en maceta ${i + 1}.`); }
    if (tipo === "N") s.ph = +(s.ph - 0.05).toFixed(2);   // el nitrógeno acidifica un poco
    nube(posMaceta(i).add(V3(0, 0.2, 0)), { tam: 0.4, color: [0.6, 0.9, 0.5] });
    if (typeof Telemetria !== "undefined") Telemetria.emitir("ciencia_intento", { accion: simple ? tipo : "fertilizante", cultivo: p ? p.tipo : "", ph: +s.ph.toFixed(2), n: Math.round(s.N), p: Math.round(s.P), k: Math.round(s.K), ph_en_rango: s.ph >= 6 && s.ph <= 7, npk_en_rango: !p || factorNPK(s, CONFIG.cultivos[p.tipo].categoria) >= 1, maceta: i + 1 });
    if (Math.max(s.N, s.P, s.K) > 100) { s.N = Math.min(100, s.N); s.P = Math.min(100, s.P); s.K = Math.min(100, s.K); if (p && p.viva) { p.salud -= 45; p.quemada = 30; aviso("¡Fitotoxicidad! Demasiado fertilizante quemó las raíces.", "mal grande"); infraccion("sobredosis de fertilizante"); if (p.salud <= 0) matar(p, "quemada"); } }
  }
}
function corregirPh(i, origen) {
  const s = juego.suelo[i], S = CONFIG.suelo.corregirPh; if (!alcanza(S.precio)) return;
  cobrar(S.precio, origen); const antes = s.ph; const pasoPh = S.paso * (ef("phDoble") ? 2 : 1); s.ph += clamp(6.5 - s.ph, -pasoPh, pasoPh); s.ph = +s.ph.toFixed(1);
  registrar(`Corregiste el pH de la maceta ${i + 1}: ${antes} → ${s.ph} (${antes < 6.5 ? "cal" : "azufre"}).`);
}
// Precio de venta: depende de la salud (70–100 %) y del bono BPA
function precioVenta(p) {
  const E = CONFIG.economia, salud = clamp(p.salud / 100, 0, 1);
  return Math.round(CONFIG.cultivos[p.tipo].venta * (E.ventaMinima + (1 - E.ventaMinima) * salud) * (juego.certificado ? CONFIG.bpa.bono : 1)
    * (estacion().precios[p.tipo] || 1) * (p.mutante ? CONFIG.mutaciones.venta + ef("ventaMutante") : 1)
    * (1 + ef("venta") + ef("venta_" + CONFIG.cultivos[p.tipo].categoria))
    * factorMercado(p.tipo));   // Paso 3: precio del día (±30 %) y evento de mercado   // Paso 2: bodega, certificación orgánica…   // Fase 2 y Fase 3 (mutantes ×3): el precio cambia con la estación (en invierno hay poca oferta y vale más)
}
function cosechar(i, origen, tarifa = 0) {
  const p = juego.plantas[i]; if (!p) return false;
  if (!p.viva) { if (tarifa && !cobrar(tarifa, origen)) return false; quitarPlanta(p); juego.plantas[i] = null; if (tiene("compostera")) juego.compost++; return true; }
  if (p.crecimiento < 1) return false;
  const c = CONFIG.cultivos[p.tipo];
  let precio = precioVenta(p);
  if (p.carencia > 0) { precio = 0; infraccion(`cosechaste ${c.nombre.toLowerCase()} durante el periodo de carencia`); aviso("¡Cosechaste con residuos de plaguicida! Nadie lo compra: $0.", "mal grande"); }
  // Paso 2: cosecha doble (Agricultura)
  let doble = false;
  if (precio && azar() < ef("dobleCosecha")) { doble = true; setTimeout(() => aviso(`🎁 ¡Cosecha doble! La maceta ${i + 1} dio el doble.`, "bien grande"), 400); registrar(`¡Cosecha doble en la maceta ${i + 1}!`, "b"); }
  // Fase 4: si hay un pedido de este cultivo, la cosecha se entrega al pedido (paga al completarlo)
  const pedido = precio && !p.mutante ? pedidoPara(p.tipo) : null;
  if (pedido) { estallido(p.raiz.getAbsolutePosition()); if (tarifa) gastoFijo(tarifa); entregarPedido(pedido, origen, `${c.art} ${nombreDe(p).toLowerCase()}`); }
  else if (precio) {
    // Paso 3: la cosecha NO se vende al momento: se guarda en la bodega (si no cabe, se vende al precio de hoy)
    const item = { tipo: p.tipo, salud: Math.round(p.salud), mutante: !!p.mutante, dia: diaActual() }, cant = doble ? 2 : 1;
    estallido(p.raiz.getAbsolutePosition()); if (tarifa) gastoFijo(tarifa);
    if (ventaDiferida) ventaDiferida.items.push([item, cant]);   // el dron la deja en la bodega al llegar a la caja
    else {
      const sobra = guardarEnBodega(item, cant);
      if (sobra) { const m = valorItem(item) * sobra; ganar(m, origen, true); registrar(`Bodega llena: se vendieron ${sobra} × ${nombreDe(p).toLowerCase()} al precio de hoy ($${m}).`, "q");
        aviso(`📦 ¡Bodega llena! Se vendió ${c.art} ${nombreDe(p).toLowerCase()} a $${m}. Amplía la bodega en «Construir».`, "mal"); }
      else registrar(`📦 Guardado en la bodega (${juego.bodega.length}/${capBodega()}).`, "c");
      if (!sobra && !ventaSilenciosa) aviso(`📦 Guardaste ${c.art} ${nombreDe(p).toLowerCase()} en la bodega. Hoy vale $${precio} ${tendencia(p.tipo).flecha}. Véndela en «Mercado».`, "bien", c.icono);
    }
  }
  // Fase 3: al cosechar puede salir una semilla mutante (10 %)
  if (precio && CONFIG.mutaciones.variantes[p.tipo] && azar() < CONFIG.mutaciones.probabilidad + ef("mutacion")) {
    const v = CONFIG.mutaciones.variantes[p.tipo];
    juego.semillasMutantes[p.tipo] = (juego.semillasMutantes[p.tipo] || 0) + 1;
    setTimeout(() => aviso(`✦ ¡Semilla mutante! Obtuviste una semilla de ${v.nombre}. Siémbrala: se vende 3 veces más cara.`, "plaga grande", c.icono), 700);
    registrar(`¡Encontraste una semilla mutante de ${v.nombre.toLowerCase()}!`, "p");
  }
  // Paso 2: clonación de tejidos (Ciencia)
  if (precio && azar() < ef("clonar")) { juego.semillas[p.tipo] = (juego.semillas[p.tipo] || 0) + 1; registrar(`Clonación: obtuviste una semilla gratis de ${c.nombre.toLowerCase()}.`, "b"); }
  if (precio) ganarXP(c.xp * (p.mutante ? CONFIG.niveles.xpMutante : 1), origen);   // JUEGAZO: cosechar da experiencia
  juego.stats.cosechas++; const s = juego.suelo[i]; s.nutrientes = Math.max(0, s.nutrientes - CONFIG.suelo.extraccionCosecha); s.ultimo = p.tipo;
  if (tiene("compostera")) juego.compost += 2;
  if (!pedido) registrar(precio ? `Cosechaste ${doble ? "el doble de " : ""}${c.art} ${nombreDe(p).toLowerCase()} de la maceta ${i + 1} (hoy vale $${precio} en el mercado).` : `Cosechaste ${c.art} ${c.nombre.toLowerCase()} con residuos de plaguicida: $0.`, precio ? "b" : "q");
  p.cosechando = true; const e0 = p.raiz.scaling.x; tween(0, 0.5, (e) => p.raiz.scaling.setAll(Math.max(0.0001, e0 * (1 - e)))); luego(0.55, () => quitarPlanta(p));
  juego.plantas[i] = null;
  // Paso 2: brazo sembrador — vuelve a sembrar lo mismo si hay semillas guardadas
  if (ef("autoSembrar") && !p.mutante && juego.semillas[p.tipo] > 0) luego(0.9, () => { if (juego.macetas[i] && !juego.plantas[i]) sembrar(i, p.tipo, null); });
  if (!juego.gano && juego.dinero >= CONFIG.meta) { juego.gano = true; aviso(`¡Llegaste a $${CONFIG.meta}! Eres un gran productor.`, "bien grande"); }
  return true;
}
function matar(p, causa) {
  // Paso 2 · Ciencia: «Rescate de plantas» puede salvar una vez a cada planta
  if (!p.revivida && azar() < ef("revivir")) {
    p.revivida = true; p.salud = 35; p.horasSinAgua = 0; p.causaPend = null;
    const s = juego.suelo[p.i], R = riegoDe(p.tipo);
    if (s.humedad > R.max - 12) s.humedad = R.ideal[1]; if (s.humedad <= 0) s.humedad = R.ideal[0];
    aviso(`✚ ¡Rescate de plantas! La planta de la maceta ${p.i + 1} se salvó de milagro.`, "bien grande");
    registrar(`Rescate de plantas: la maceta ${p.i + 1} iba a morir y se salvó.`, "b"); return;
  }
  p.viva = false; p.causa = causa; quitarPlaga(p);
  const t = { ahogada: "se ahogó por exceso de agua", seca: "se secó por falta de agua", plaga: "murió por la plaga", helada: "se congeló", calor: "se quemó por el calor", quemada: "se quemó por exceso de fertilizante", debil: "murió por falta de nutrientes", sol: "se quemó con el sol directo (necesitaba sombra)", pudricion: "se pudrió por exceso de agua (casi no necesitaba agua)" };
  aviso(`La planta de la maceta ${p.i + 1} ${t[causa]}.`, "mal grande"); registrar(`Planta perdida (maceta ${p.i + 1}): ${t[causa]}.`, "q");
}
// Cada paso de tiempo (15 min de juego): el agua del suelo se mueve, la planta hace fotosíntesis y crece con lo que fabricó.
// v2.1: el crecimiento sale de la FOTOSÍNTESIS (luz × CO₂ × agua × temperatura × N-P-K × pH, ver js/fisica.js)
//       y la salud ya no sube sola: se recupera solo cuando la planta fotosintetiza (tiene energía para reparar hojas).
function actualizarPlantas(horas) {
  const S = CONFIG.suelo, C = CONFIG.climas[juego.clima];
  let flujoCO2 = 0;                                                             // µmol/s que las plantas sueltan (+) o absorben (−)
  juego.plantas.forEach((p, i) => {
    if (!p || !p.viva || p.cosechando) return;
    const s = juego.suelo[i], c = CONFIG.cultivos[p.tipo];
    // manta térmica: las plantas tapadas están más calientes
    const t = juego.tIn + (juego.mantaPuesta ? 6 : 0);
    // ---- 1) AGUA DEL SUELO ----
    // la tierra pierde el agua que evapotranspira la planta (FAO-56, mm/h → % del sensor)
    const secado = evapotranspiracion(p, s, t) / FIS.mmPorPunto
      * (tiene("cubierta") ? 1 : 1.15) * (juego.clima === "calor" ? 1.3 : 1)   // sin techo y en ola de calor seca más
      * Math.max(0.3, 1 - ef("ahorroAgua"));                                     // Paso 2: riego hidropónico, reciclador…
    const sale = Math.min(s.humedad, secado * horas);                           // no se puede evaporar más agua de la que hay
    s.humedad -= sale; s.etL = (s.etL || 0) + sale * FIS.litrosPorPunto;        // v2.5: contador para el balance de agua
    // sin techo, la lluvia cae sobre la maceta (≈ 1.2 mm/h) y entra por infiltración como cualquier riego
    if (!tiene("cubierta") && C.lluvia) { const L = 6 * FIS.litrosPorPunto * horas; s.charco = (s.charco || 0) + L; s.entradaL = (s.entradaL || 0) + L; }
    aguaSuelo(s, horas);                                                         // infiltración del charco + drenaje sobre capacidad de campo
    // ---- 2) FACTORES DE LA FOTOSÍNTESIS ----
    const tMax = c.tMax + ef("toleranciaCalor"), protC = 1 - Math.min(0.8, ef("protClima"));   // Paso 2: resistencia al calor y protección del clima
    const fT = t >= c.tMin && t <= tMax ? 1 : (t > c.tMin - 5 && t < tMax + 5 ? 0.4 : 0);     // fuera del rango la enzima RuBisCO trabaja mal
    const R = riegoDe(p.tipo);
    // Fase 3: el girasol necesita sol directo; con malla sombra o nublado le falta luz
    const fL = c.luz === "sol" ? (juego.sombraPuesta ? 0.25 : C.luz < 0.6 ? 0.45 : 1.15) : 1;
    const fN = factorNPK(s, c.categoria);                                       // ley del mínimo: 0 si se acabó un nutriente
    const fPh = s.ph >= S.phIdeal[0] && s.ph <= S.phIdeal[1] ? 1 : 0.6;          // pH fuera de 6–7: los nutrientes no se absorben bien
    const fPlaga = p.plaga && p.plaga.nivel > CONFIG.plagas.umbralAccion ? 0 : 1;
    const foto = fotosintesis(p, s, { fT, fN, fPh, fL });
    p.foto = +foto.rel.toFixed(3); p.limita = fPlaga ? foto.lim : "plaga";      // para la interfaz
    flujoCO2 += flujoCO2Planta(p, foto, t);
    // ---- 3) CRECIMIENTO = lo que fabricó la fotosíntesis ----
    if (p.crecimiento < 1) {
      const antes = estadoDe(p), g0 = p.crecimiento;
      p.crecimiento = Math.min(1, p.crecimiento + (1 / c.horas) * FIS.foto.calibre * foto.rel * fPlaga * bonoCrecimiento() * (1 + ef("crec_" + c.categoria)) * estacion().crecimiento / (p.mutante ? CONFIG.mutaciones.tiempo : 1) * horas);   // la estación acelera o frena; las mutantes tardan más
      // la planta se lleva N, P y K al crecer (las mutantes, el doble); los ahorradores de nutrientes reducen la extracción
      extraerNPK(s, c.categoria, p.crecimiento - g0, (c.consumo || 1) * (p.mutante ? CONFIG.mutaciones.nutrientes : 1) * Math.max(0.2, 1 - ef("ahorroNutrientes")));
      if (estadoDe(p) !== antes) cambioDeEstado(p);
    }
    // ---- 4) SALUD: daño por estrés y recuperación con la energía de la fotosíntesis ----
    let d = 0;
    if (t > tMax + 6) { d -= 9 * protC; if (p.salud - 9 * protC * horas <= 0) p.causaPend = "calor"; }
    if (t < 1) { d -= 25 * protC; p.causaPend = "helada"; }
    if (s.humedad <= 0) { p.horasSinAgua += horas; if (p.horasSinAgua > S.horasSinAgua) { d -= 8; p.causaPend = "seca"; } }
    else p.horasSinAgua = 0;
    if (fN === 0) { d -= 1.5; p.causaPend = p.causaPend || "debil"; }                                  // sin un nutriente la hoja se pone amarilla (clorosis) poco a poco
    if (p.plaga) { d -= p.plaga.nivel / 14 * (1 - Math.min(0.9, ef("plagaDano"))); if (p.plaga.nivel > 50) p.causaPend = "plaga"; }
    if (c.luz === "sombra" && luzFuerte() && !juego.sombraPuesta) { d -= 12; p.causaPend = "sol"; }      // helecho al sol directo: se quema
    if (R.max < 100 && aguaTotal(s) > R.max - 10) { d -= 10; p.causaPend = "pudricion"; }               // cactus con demasiada agua: se pudre
    if (R.max >= 100 && s.humedad >= 99 && s.charco > 0.3) { d -= 3; p.causaPend = "ahogada"; }        // raíces bajo el agua: sin oxígeno
    // sin estrés: la planta usa parte del azúcar que fabrica para reparar sus hojas (de noche no hay fotosíntesis: no se repara)
    const repara = d === 0 ? (10 + 2 * ef("saludExtra")) * foto.rel * fPlaga : 0;
    p.salud = clamp(p.salud + (d + repara) * horas, 0, 100);
    if (d === 0) p.causaPend = null;
    if (p.carencia > 0) p.carencia = Math.max(0, p.carencia - horas);
    if (p.quemada > 0) p.quemada -= horas;
    if (p.salud <= 0) matar(p, p.causaPend || "debil");
  });
  // macetas sin planta: el agua igual se infiltra y drena
  juego.suelo.forEach((s, i) => { if (!juego.plantas[i] || !juego.plantas[i].viva) aguaSuelo(s, horas); });
  juego.co2Flujo = flujoCO2;
}
function estadoDe(p) { if (!p.viva) return "muerta"; if (p.crecimiento >= 1) return "lista"; if (p.crecimiento >= 0.35) return "creciendo"; if (p.crecimiento >= 0.12) return "brote"; return "semilla"; }
const NOMBRE_ESTADO = { semilla: "Semilla", brote: "Brote", creciendo: "Creciendo", lista: "Lista", muerta: "Muerta" };
function cambioDeEstado(p) { const e = estadoDe(p); if (e === "brote") tween(0, 0.5, (k) => (p.monticulo.scaling.y = 0.045 * (1 - k) + 0.0001)); if (e === "lista") { estallido(p.raiz.getAbsolutePosition()); aviso(`¡Ya puedes cosechar: ${CONFIG.cultivos[p.tipo].nombre.toLowerCase()}!`, "bien"); } }

/* ---------- 3.7 Plagas: Manejo Integrado (MIP) [T4] ---------- */
// 1) aparecen según el clima  2) crecen poco a poco  3) se ven a simple vista desde el 35 %
// 4) con la lupa (monitoreo) las detectas antes  5) control biológico/cultural si están bajas; químico como último recurso
function actualizarPlagas(horas) {
  const P = CONFIG.plagas, prev = (tiene("antiafidos") ? 0.4 : 1) * (tiene("sala") ? 0.7 : 1) * (juego.integridad < 60 ? 1.6 : 1) * Math.max(0.1, 1 - ef("resistenciaPlagas"));   // Paso 2: variedades resistentes, filtro, cerca…
  juego.plantas.forEach((p, i) => {
    if (!p || !p.viva || p.cosechando) return;
    if (!p.plaga && p.crecimiento > 0.12 && diaActual() > CONFIG.dificultad.diasDeGracia) {   // sin plagas en los días de gracia
      const opciones = [["pulgon", 1 * (tiene("antiafidos") ? 0.4 : 1)], ["mosca", (juego.tIn > 26 ? 1.2 : 0.2) * (tiene("antiafidos") ? 0.4 : 1)], ["hongo", juego.hrIn > 80 ? 2 : 0.1], ["arana", juego.tIn > 28 && juego.hrIn < 45 ? 1.6 : 0.1]];
      const total = opciones.reduce((s, o) => s + o[1], 0);
      if (azar() < P.probPorHora * total * prev * (diaActual() <= CONFIG.dificultad.diasSoloLeves ? 0.5 : 1) * horas) {
        let r = azar() * total, tipo = "pulgon"; for (const [k, w] of opciones) { r -= w; if (r <= 0) { tipo = k; break; } }
        p.plaga = { tipo, nivel: 3, detectada: false };
        crearBichos(p);
      }
    }
    if (p.plaga) {
      const pl = p.plaga;
      let crec = P.crecimientoPorHora * (pl.tipo === "hongo" && juego.hrIn > 80 ? 1.5 : 1) * (pl.tipo === "arana" && juego.tIn > 28 ? 1.4 : 1);
      crec *= Math.max(0.1, 1 - ef("plagaLenta"));                       // Paso 2: feromonas
      if (pl.tratamiento) crec = 0;                                             // con tratamiento la plaga ya no crece: falta cazar los bichos
      if (pl.tipo === "mosca" && juego.trampasHoras > 0) crec -= 3;
      pl.nivel = clamp(pl.nivel + crec * horas, 0, 100);
      if (pl.nivel <= 0) { quitarPlaga(p); registrar(`La plaga de la maceta ${i + 1} desapareció.`, "b"); return; }
      if (ef("detector") && !pl.detectada && pl.nivel >= 5) { pl.detectada = true; registrar(`Cámara detectora: ${CONFIG.plagas.tipos[pl.tipo].nombre.toLowerCase()} en la maceta ${i + 1} (${Math.round(pl.nivel)} %).`, "p"); aviso(`📷 La cámara detectó ${CONFIG.plagas.tipos[pl.tipo].nombre.toLowerCase()} en la maceta ${i + 1}. ¡Aún está baja!`, "plaga", "i-bicho"); }
      if (!pl.avisada && pl.nivel >= P.visible) { pl.avisada = true; pl.detectada = true; registrar(`¡Plaga detectada en la maceta ${i + 1}: ${CONFIG.plagas.tipos[pl.tipo].nombre.toLowerCase()}!`, "p"); aviso(`Se ven síntomas en la maceta ${i + 1}: ${CONFIG.plagas.tipos[pl.tipo].nombre}.`, "plaga", "i-bicho");
        consejo("mip", "Manejo integrado: revisa seguido con la lupa, empieza por el control biológico o cultural, y deja el químico como último recurso.", "SENASICA 2019, Parte I"); }
    }
  });
  if (juego.trampasHoras > 0) juego.trampasHoras -= horas;
}
const precioBio = (t) => ef("bioGratis") ? 0 : Math.round(t.bio.precio * (1 - Math.min(0.9, ef("bioDescuento"))));
function monitorear(i) {
  const p = juego.plantas[i]; juego.stats.monitoreos++;
  if (!p || !p.plaga || p.plaga.nivel < 5) { registrar(`Revisaste la maceta ${i + 1} con la lupa: sin plagas.`, "b"); aviso(`Maceta ${i + 1}: revisaste hojas y tallos. Sin plagas.`, "bien"); return; }
  p.plaga.detectada = true; const t = CONFIG.plagas.tipos[p.plaga.tipo];
  registrar(`Revisaste la maceta ${i + 1} con la lupa: ${t.nombre.toLowerCase()} al ${Math.round(p.plaga.nivel)} %.`, "p");
  aviso(`Encontraste ${t.nombre.toLowerCase()} (${Math.round(p.plaga.nivel)} %). ${p.plaga.nivel < CONFIG.plagas.umbralAccion ? "Aún está bajo: usa control biológico." : "Ya pasó el umbral: actúa ya."}`, "plaga", "i-lupa");
}
function tratar(i, metodo, origen) {
  const p = juego.plantas[i]; if (!p || !p.plaga) return;
  const P = CONFIG.plagas, t = P.tipos[p.plaga.tipo];
  if (p.plaga.tratamiento) { aviso("Ya aplicaste un tratamiento: ahora toca los bichos alrededor de la planta.", "", "i-bicho"); return; }
  // Fase 1: el tratamiento NO elimina la plaga de golpe; la deja lista para que el jugador cace los bichos 3D
  if (metodo === "bio") {
    if (p.plaga.nivel > P.biologicoMaximo + ef("bioMax")) { aviso(`Demasiado tarde para ${t.bio.nombre.toLowerCase()}: la plaga ya está muy alta. Usa control cultural o químico.`, "mal"); return; }
    if (!cobrar(precioBio(t), origen)) return;
    if (p.plaga.tipo === "mosca") juego.trampasHoras = 48;
    nube(p.raiz.getAbsolutePosition().add(V3(0, 0.25, 0)), { tam: 0.5, color: p.plaga.tipo === "pulgon" ? [0.9, 0.2, 0.15] : [0.9, 0.85, 0.3] });
    registrar(`Control biológico: ${t.bio.nombre} en maceta ${i + 1}.`, "b");
  } else if (metodo === "cultural") {
    if (p.plaga.tipo === "hongo") { p.salud = Math.max(5, p.salud - 5); juego.ventanas = true; }
    if (p.plaga.tipo === "arana" && juego.suelo[i].humedad < 80) juego.suelo[i].humedad += 10;
    registrar(`Control cultural: ${t.cultural.nombre} en maceta ${i + 1}.`, "b");
  } else {
    // sin equipo de protección no se aplica (antes cobraba $60 extra y dejaba el dinero en negativo)
    if (!tiene("epp")) { aviso(`Necesitas el equipo de protección (EPP, $${CONFIG.construccion.epp.precio}) para aplicar químicos. Cómpralo en «Construir».`, "mal", "i-epp"); return; }
    if (!cobrar(t.quimico.precio, origen)) return; juego.stats.quimicos++;
    nube(p.raiz.getAbsolutePosition().add(V3(0, 0.25, 0)), { tam: 0.7, color: [0.8, 0.75, 1], subir: 0.3 });
    p.carencia = Math.round(t.quimico.carencia * (1 - Math.min(0.8, ef("carencia"))));
    registrar(`Químico: ${t.quimico.nombre} (banda ${t.quimico.banda}) en maceta ${i + 1}. Carencia ${t.quimico.carencia} h. Triple lavado del envase.`, "q");
  }
  p.plaga.tratamiento = metodo; p.plaga.detectada = true;
  const n = (p.plaga.bichos || []).length || bichosObjetivo(p.plaga);
  aviso(`Tratamiento aplicado. ¡Ahora toca los ${n} bichos alrededor de la maceta ${i + 1} para eliminarlos!`, "plaga grande", "i-bicho");
  if (metodo === "quimico") consejo("carencia", `Después de un químico no coseches en ${t.quimico.carencia} horas (periodo de carencia).`, "SENASICA 2019");
}

/* ---------- 3.8 Dron automático ---------- */
/* ---------- 3.8 Dron automático FÍSICO (Fase 5) ----------
   Cosechar: vuela a la planta → la levanta → la deja en la CAJA DE ALMACÉN → lleva la caja al PUESTO DE VENTA → cobra → regresa.
   Sembrar o limpiar: vuela a la maceta y regresa. Cada viaje gasta batería; sin batería aterriza y hay que tocarlo para recargarlo. */
let dronOcupado = false, dronEspera = 0, dronCargando = false, dronTarea = "", ventaDiferida = null, ventaSilenciosa = false;
const PUNTO = { caja: () => V3(-2.35, 0.95, 1.5), venta: () => V3(-3.7, 1.35, -0.55), pista: () => V3(-1.6, Y0 + 0.16, 1.3) };
// vuelo en arco (sube un poco a mitad del camino); llama «fin» al llegar
function volarDron(hasta, dur, fin) {
  const d = ref.dron.nodo, desde = d.position.clone();
  tween(0, dur, (e) => { d.position.copyFrom(BABYLON.Vector3.Lerp(desde, hasta, e)); d.position.y += Math.sin(e * Math.PI) * 0.45; d.rotation.z = Math.sin(e * Math.PI) * 0.15; });
  luego(dur, fin);
}
const durVuelo = (a, b) => clamp(BABYLON.Vector3.Distance(a, b) * 0.32, 0.6, 1.8) * (1 - Math.min(0.5, ef("dronRapido") * 0.6));   // Paso 2: hélices ligeras
function trabajoDron(dt) {
  if (!tiene("dron") || !juego.dronActivo || dronOcupado || dronCargando || juego.dronSinBateria || juego.velocidad === 0) return;
  dronEspera += dt; if (dronEspera < CONFIG.dron.segundosEntreAcciones * (1 - Math.min(0.8, ef("dronRapido")))) return; dronEspera = 0;
  const B = CONFIG.dron.bateria, tarifa = Math.max(0, CONFIG.dron.tarifa - ef("dronTarifa")), c = CONFIG.cultivos[juego.semillaDron];   // Paso 2: rutas, cinta, fábrica
  let i = juego.plantas.findIndex((p) => p && !p.cosechando && estadoDe(p) === "lista" && !(p.carencia > 0)), accion = "cosechar";
  if (i < 0) { i = juego.plantas.findIndex((p) => p && !p.viva); accion = "limpiar"; }
  if (i < 0) { i = juego.macetas.findIndex((m, k) => m && !juego.plantas[k]); accion = "sembrar"; if (i >= 0 && juego.dinero < precioSemilla(juego.semillaDron) + tarifa) return; }
  if (i < 0 || (accion !== "cosechar" && juego.dinero < tarifa)) return;
  const costo = (accion === "cosechar" ? B.porCosecha : B.porAccion) * (1 - Math.min(0.8, ef("dronBateria")));   // Paso 2: baterías de litio
  if (juego.bateria < costo) { dronSinBateria(); return; }
  juego.bateria -= costo; dronOcupado = true;
  const d = ref.dron.nodo, pos = posMaceta(i), sobre = V3(pos.x, Y0 + HR + 0.6, pos.z), base = d.metadata.final.pos;
  dronTarea = accion === "cosechar" ? "Va a cosechar" : accion === "sembrar" ? "Va a sembrar" : "Va a limpiar";
  volarDron(sobre, durVuelo(d.position, sobre), () => {
    ref.rayo.setEnabled(true); ref.rayo.scaling.y = sobre.y - Y0 - 0.2;
    luego(0.5, () => {
      const o = puntoMaceta(i, 0.9); ref.rayo.setEnabled(false);
      if (accion !== "cosechar") {
        if (accion === "sembrar") sembrar(i, juego.semillaDron, o, tarifa); else cosechar(i, o, tarifa);
        if (tarifa) flotante(`Dron −$${tarifa}`, "#7C5CD6", { x: o.x, y: o.y - 30 });
        dronTarea = "Regresa"; volarDron(base, durVuelo(d.position, base), () => { dronOcupado = false; dronTarea = ""; });
        return;
      }
      // Paso 3: el dron lleva la cosecha a la BODEGA (caja de almacén). Solo va al puesto de venta si ya no cabe.
      const tipo = juego.plantas[i].tipo; ventaDiferida = { items: [] }; cosechar(i, o, tarifa); const carga = ventaDiferida.items; ventaDiferida = null;
      ref.carga.material.albedoColor = LIN(CONFIG.cultivos[tipo].color); ref.carga.setEnabled(carga.length > 0);
      dronTarea = "Lleva la cosecha a la bodega";
      volarDron(PUNTO.caja(), durVuelo(d.position, PUNTO.caja()), () => {
        nube(V3(-2.35, 0.55, 1.5), { tam: 0.35, color: [0.7, 0.55, 0.35], cantidad: 15 }); juego.ventasDron++;
        let monto = 0, guardadas = 0, nombre = "";
        carga.forEach(([it, n]) => { const sobra = guardarEnBodega(it, n); guardadas += n - sobra; monto += valorItem(it) * sobra; nombre = nombreItem(it).toLowerCase(); });
        const pc = puntoMundo(V3(-2.35, 0.9, 1.5));
        if (guardadas) { flotante(`📦 +${guardadas} a la bodega`, "#8A6400", pc); registrar(`El dron guardó ${guardadas} × ${nombre} en la bodega.`, "c"); }
        if (monto <= 0) { ref.carga.setEnabled(false); dronTarea = "Regresa"; luego(0.3, () => volarDron(base, durVuelo(d.position, base), () => { dronOcupado = false; dronTarea = ""; })); return; }
        dronTarea = "Bodega llena: lo vende en el puesto";
        luego(0.5, () => volarDron(PUNTO.venta(), durVuelo(d.position, PUNTO.venta()), () => {
          ref.carga.setEnabled(false); const pv = puntoMundo(V3(-3.7, 1.2, -0.55));
          ganar(monto, pv, true); registrar(`Bodega llena: el dron vendió ${nombre} en el puesto al precio de hoy (+$${monto}).`, "q");
          dronTarea = "Regresa"; luego(0.4, () => volarDron(base, durVuelo(d.position, base), () => { dronOcupado = false; dronTarea = ""; }));
        }));
      });
    });
  });
}
function puntoMundo(v) { const w = engine.getRenderWidth(), h = engine.getRenderHeight(), k = engine.getRenderingCanvas().clientWidth / w; const p = BABYLON.Vector3.Project(v, BABYLON.Matrix.Identity(), scene.getTransformMatrix(), camara.viewport.toGlobal(w, h)); return { x: p.x * k, y: p.y * k }; }
function dronSinBateria() {
  if (juego.dronSinBateria) return;
  juego.dronSinBateria = true; dronTarea = "";
  aviso("¡El dron se quedó sin batería! Aterrizó junto al tanque: tócalo (o el botón «Recargar») para cargarlo.", "mal", "i-bateria");
  registrar("El dron se quedó sin batería y aterrizó.", "q");
  volarDron(PUNTO.pista(), durVuelo(ref.dron.nodo.position, PUNTO.pista()), () => {});
}
function recargarDron() {
  if (!tiene("dron") || dronCargando || dronOcupado) return;
  if (juego.bateria >= CONFIG.dron.bateria.max - 0.5) { aviso("La batería del dron ya está llena.", "", "i-bateria"); return; }
  dronCargando = true; const b0 = juego.bateria, B = CONFIG.dron.bateria;
  aviso("Recargando el dron…", "", "i-bateria");
  tween(0, B.recargaSegundos, (e) => (juego.bateria = b0 + (B.max - b0) * e), { ease: (k) => k });
  luego(B.recargaSegundos, () => {
    dronCargando = false; registrar("Recargaste la batería del dron.", "c");
    if (juego.dronSinBateria) { juego.dronSinBateria = false; const base = ref.dron.nodo.metadata.final.pos; volarDron(base, durVuelo(ref.dron.nodo.position, base), () => {}); }
  });
}
// Fase 5: con el cargador solar la batería sube sola de día
function cargaSolarDron(horas) {
  if (!tiene("dron") || !tiene("cargadorDron") || !esDeDia() || dronCargando) return;
  const B = CONFIG.dron.bateria; juego.bateria = Math.min(B.max, juego.bateria + B.solarPorHora * (1 + ef("dronSolar")) * CONFIG.climas[juego.clima].luz * horas);
  if (juego.dronSinBateria && juego.bateria >= B.porCosecha) { juego.dronSinBateria = false; const base = ref.dron.nodo.metadata.final.pos; volarDron(base, durVuelo(ref.dron.nodo.position, base), () => {}); }
}
function actualizarCaja() { if (!ref.montonCaja) return; const b = juego.bodega.length, n = b ? Math.max(1, Math.ceil(b / capBodega() * 4)) : 0; ref.montonCaja.forEach((m, k) => m.setEnabled(k < n)); }   // Paso 3: la caja muestra qué tan llena está la bodega
