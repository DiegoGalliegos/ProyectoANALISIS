/* Invernadero Tycoon 3D · js/mercado.js
   Mercado dinámico, eventos y bodega.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.26 JUEGAZO · Paso 3: mercado dinámico ---------- */
// Multiplicador del evento activo para un cultivo (1 si no le afecta)
function multEvento(tipo) {
  const ev = juego.evento; if (!ev) return 1;
  if (ev.cultivo) return ev.cultivo === tipo ? ev.mult : 1;
  return ev.cats.includes(CONFIG.cultivos[tipo].categoria) ? ev.mult : 1;
}
const factorMercado = (tipo) => (juego.mercado.factor[tipo] || 1) * multEvento(tipo);
// Precio de hoy de una planta sana (para la tienda, los menús y la gráfica)
const precioHoy = (tipo) => precioVenta({ tipo, salud: 100, mutante: false });
// Tendencia: compara hoy contra ayer. Devuelve flecha, color y cambio en %
function tendencia(tipo) {
  const h = juego.mercado.hist[tipo], ayer = h[h.length - 2] ?? h[h.length - 1], hoy = h[h.length - 1] * multEvento(tipo), cambio = (hoy - ayer) / ayer;   // incluye el evento de hoy
  if (cambio > 0.03) return { flecha: "▲", clase: "sube", cambio, texto: "subiendo" };
  if (cambio < -0.03) return { flecha: "▼", clase: "baja", cambio, texto: "bajando" };
  return { flecha: "▬", clase: "igual", cambio, texto: "estable" };
}
// Cada mañana: nuevo precio para cada cultivo (con un «golpe» compartido por categoría) y quizá un evento
function actualizarMercado() {
  const M2 = juego.mercado, golpes = {};
  Object.keys(CATEGORIAS).forEach((c) => (golpes[c] = (Math.random() * 2 - 1) * 0.04));
  Object.keys(CONFIG.cultivos).forEach((k) => {
    M2.factor[k] = pasoPrecio(M2.factor[k], golpes[CONFIG.cultivos[k].categoria]);
    M2.hist[k].push(+M2.factor[k].toFixed(3)); if (M2.hist[k].length > CONFIG.mercado.dias) M2.hist[k].shift();
  });
  // resumen en la bitácora: lo que más subió y lo que más bajó (de lo que ya puedes sembrar)
  const abiertos = Object.keys(CONFIG.cultivos).filter(desbloqueada).map((k) => [k, tendencia(k).cambio]).sort((a, b) => b[1] - a[1]);
  if (abiertos.length > 1) { const [s, ds] = abiertos[0], [b, db] = abiertos[abiertos.length - 1];
    registrar(`Mercado: sube ${CONFIG.cultivos[s].nombre.toLowerCase()} (${ds >= 0 ? "+" : ""}${Math.round(ds * 100)} %), baja ${CONFIG.cultivos[b].nombre.toLowerCase()} (${Math.round(db * 100)} %).`, "c"); }
  revisarEventoMercado(true);
}
/* ---------- 3.27 Eventos de mercado ---------- */
function revisarEventoMercado(esMañana = false) {
  const E = CONFIG.mercado.eventos, ev = juego.evento;
  if (ev && juego.hora >= ev.vence) {
    juego.evento = null; registrar(`Terminó el evento de mercado: «${ev.texto}». Los precios vuelven a la normalidad.`, "c");
    aviso(`Terminó el evento: ${ev.texto}`, "", null);
  }
  if (!esMañana || juego.evento || !juego.tutorialHecho) return;
  if (diaActual() < Math.max(E.primerDia, juego.proxEvento || 0)) return;
  // elegir un evento al azar (solo con categorías o cultivos que ya puedes sembrar)
  const abiertos = Object.keys(CONFIG.cultivos).filter(desbloqueada), catsAbiertas = [...new Set(abiertos.map((k) => CONFIG.cultivos[k].categoria))];
  const posibles = E.lista.filter((e) => e.alcance === "cultivo" || (e.cats ? e.cats.some((c) => catsAbiertas.includes(c)) : true));
  let r = Math.random() * posibles.reduce((s, e) => s + e.peso, 0), tipo = posibles[0];
  for (const e of posibles) { r -= e.peso; if (r <= 0) { tipo = e; break; } }
  const horas = E.duracionHoras[0] + Math.random() * (E.duracionHoras[1] - E.duracionHoras[0]);
  const nuevo = { id: tipo.id, mult: tipo.mult, icono: tipo.icono, vence: juego.hora + horas, cats: [], cultivo: null };
  if (tipo.alcance === "cultivo") { nuevo.cultivo = abiertos[Math.floor(Math.random() * abiertos.length)]; nuevo.texto = tipo.texto(CONFIG.cultivos[nuevo.cultivo].nombre.toLowerCase()); }
  else { const opciones = (tipo.cats || catsAbiertas).filter((c) => catsAbiertas.includes(c)); nuevo.cats = tipo.cats && tipo.id !== "exportacion" ? opciones : [opciones[Math.floor(Math.random() * opciones.length)]];
    nuevo.texto = tipo.texto(nuevo.cats.map((c) => CATEGORIAS[c].nombre.toLowerCase()).join(" y ")); }
  juego.evento = nuevo; juego.proxEvento = diaActual() + E.cadaDias[0] + Math.floor(Math.random() * (E.cadaDias[1] - E.cadaDias[0] + 1));
  registrar(`${nuevo.icono} Evento de mercado: ${nuevo.texto} (dura ${Math.round(horas)} h).`, nuevo.mult > 1 ? "b" : "q");
  aviso(`${nuevo.icono} ${nuevo.texto}`, (nuevo.mult > 1 ? "bien" : "mal") + " grande");
}
// Cartel del evento con temporizador (horas de juego y tiempo real aproximado)
function pintarEventoMercado() {
  const el = $("evento-mercado"), ev = juego.evento;
  document.body.classList.toggle("con-evento", !!ev);
  // en pantallas angostas el cartel se esconde mientras hay un panel abierto (el panel de Mercado ya muestra el evento)
  if (!ev || (innerWidth <= 900 && !$("cajon").hidden)) { el.hidden = true; return; }
  const resta = Math.max(0, ev.vence - juego.hora), seg = resta / 24 * CONFIG.tiempo.segundosPorDia / Math.max(1, juego.velocidad);
  const clave = ev.texto + Math.ceil(resta) + "|" + Math.ceil(seg / 10);
  el.hidden = false; el.classList.toggle("malo", ev.mult < 1);
  if (el._clave === clave) return; el._clave = clave;
  $("ev-ic").textContent = ev.icono; $("ev-t").textContent = ev.texto;
  $("ev-s").textContent = `Quedan ${textoPlazo(resta)} de juego${juego.velocidad ? ` (~${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, "0")} min)` : " · en pausa"}`;
}

/* ---------- 3.28 Bodega ---------- */
const claveItem = (it) => it.tipo + (it.mutante ? "*" : "");
const nombreItem = (it) => it.mutante ? CONFIG.mutaciones.variantes[it.tipo].nombre : CONFIG.cultivos[it.tipo].nombre;
// después de unos días fuera de la planta, la cosecha pierde valor (la bodega fría y el centro de acopio lo retrasan)
function frescura(it) {
  const B = CONFIG.mercado.bodega, dias = diaActual() - it.dia - (B.diasFrescos + ef("frescura"));
  return clamp(1 - Math.max(0, dias) * B.perdidaDia, B.minimo, 1);
}
const valorItem = (it) => Math.max(1, Math.round(precioVenta(it) * frescura(it)));
// Guarda «cantidad» piezas; devuelve cuántas NO cupieron
function guardarEnBodega(it, cantidad) {
  let guardadas = 0;
  while (guardadas < cantidad && juego.bodega.length < capBodega()) { juego.bodega.push(Object.assign({}, it)); guardadas++; }
  actualizarCaja(); return cantidad - guardadas;
}
// Vender n piezas de un mismo cultivo (primero las más viejas)
function venderBodega(clave, n, origen) {
  const lista = juego.bodega.filter((it) => claveItem(it) === clave).sort((a, b) => a.dia - b.dia).slice(0, n);
  if (!lista.length) return;
  let total = 0; lista.forEach((it) => { total += valorItem(it); juego.bodega.splice(juego.bodega.indexOf(it), 1); });
  ganar(total, origen, true); juego.stats.ventas = (juego.stats.ventas || 0) + lista.length; actualizarCaja();
  const nombre = nombreItem(lista[0]).toLowerCase(), t = tendencia(lista[0].tipo);
  registrar(`${total >= 200 ? "💰 Gran venta: " : "Vendiste "}${lista.length} × ${nombre} de la bodega por $${total} (precio ${t.texto}${multEvento(lista[0].tipo) !== 1 ? ", con evento de mercado" : ""}).`, "b");
  aviso(`${total >= 200 ? "💰 ¡Gran venta! " : ""}Vendiste ${lista.length} × ${nombre} por $${total}.`, total >= 200 ? "bien grande" : "bien", CONFIG.cultivos[lista[0].tipo].icono);
}
function venderTodo(origen) {
  const claves = [...new Set(juego.bodega.map(claveItem))]; if (!claves.length) return;
  let total = 0, piezas = juego.bodega.length; juego.bodega.forEach((it) => (total += valorItem(it)));
  juego.bodega = []; ganar(total, origen, true); juego.stats.ventas = (juego.stats.ventas || 0) + piezas; actualizarCaja();
  registrar(`${total >= 200 ? "💰 Gran venta: " : ""}Vendiste toda la bodega (${piezas} piezas) por $${total}.`, "b");
  aviso(`${total >= 200 ? "💰 ¡Gran venta! " : ""}Vendiste toda la bodega: ${piezas} piezas por $${total}.`, total >= 200 ? "bien grande" : "bien", "i-moneda");
}

/* ---------- 3.29 Panel «Mercado»: pestañas Bodega y Precios ---------- */
let mercadoTab = "bodega", mercadoSel = null;
const COLORES_GRAF = ["#2FA84F", "#2D6FD0", "#E5533B", "#7C5CD6"];
function seleccionGrafica() {
  if (mercadoSel && mercadoSel.every(desbloqueada)) return mercadoSel;
  const enBodega = [...new Set(juego.bodega.map((it) => it.tipo))], sembradas = juego.plantas.filter(Boolean).map((p) => p.tipo);
  const base = Object.keys(CONFIG.cultivos).filter(desbloqueada);
  mercadoSel = [...new Set([...enBodega, ...sembradas, ...base])].slice(0, 4); return mercadoSel;
}
const flechaHTML = (tipo) => { const t = tendencia(tipo); return `<span class="tend ${t.clase}" title="Precio ${t.texto}">${t.flecha} ${t.cambio >= 0 ? "+" : ""}${Math.round(t.cambio * 100)} %</span>`; };
function htmlEventoMini() {
  const ev = juego.evento; if (!ev) return "";
  return `<div class="ev-mini ${ev.mult < 1 ? "malo" : ""}"><span>${ev.icono}</span><div><b>${ev.texto}</b><small>Quedan ${textoPlazo(ev.vence - juego.hora)} de juego.</small></div></div>`;
}
function htmlBodega() {
  const cap = capBodega(), n = juego.bodega.length, grupos = {};
  juego.bodega.forEach((it) => { const k = claveItem(it); (grupos[k] = grupos[k] || []).push(it); });
  const total = juego.bodega.reduce((s, it) => s + valorItem(it), 0);
  const cab = `<div class="bodega-cab"><div><b>📦 Bodega: ${n} de ${cap} lugares</b><span class="medidor"><i style="width:${n / cap * 100}%;background:${n >= cap ? "var(--coral)" : n > cap * 0.75 ? "var(--oro)" : "var(--hoja)"}"></i></span>
    <small>${n >= cap ? "¡Llena! Lo que coseches se venderá al precio de hoy. Amplía la bodega en «Construir»." : "Las cosechas esperan aquí. Vende cuando la flecha esté verde ▲ o haya un evento a tu favor."}</small></div>
    <div class="total"><small>Vale hoy</small><b>$${total}</b><button class="boton verde peq" data-vender-todo ${n ? "" : "disabled"}>Vender todo</button></div></div>`;
  const filas = Object.entries(grupos).sort((a, b) => b[1].length - a[1].length).map(([k, lista]) => {
    const it = lista[0], c = CONFIG.cultivos[it.tipo], unit = Math.round(lista.reduce((s, x) => s + valorItem(x), 0) / lista.length);
    const fres = Math.min(...lista.map(frescura)), ev = multEvento(it.tipo);
    return `<div class="fila-bodega"><span class="foto">${icono(c.icono, 34)}</span><div class="info"><b>${it.mutante ? "✦ " : ""}${nombreItem(it)} <small>× ${lista.length}</small></b>
      <span>Hoy: <strong>$${unit}</strong> c/u ${flechaHTML(it.tipo)}${ev !== 1 ? ` <span class="ev-tag ${ev < 1 ? "malo" : ""}">evento ×${ev}</span>` : ""}</span>
      <small class="${fres < 1 ? "pierde" : ""}">${fres < 1 ? `⚠ Perdiendo frescura: vale ${Math.round(fres * 100)} %` : "Fresca"}</small></div>
      <div class="acciones"><button class="boton peq" data-vender="${k}" data-n="1">Vender 1 · $${valorItem(lista.slice().sort((a, b) => a.dia - b.dia)[0])}</button><button class="boton verde peq" data-vender="${k}" data-n="${lista.length}">Vender ${lista.length}</button></div></div>`;
  }).join("");
  return htmlEventoMini() + cab + (filas || `<p class="nota">La bodega está vacía. Cosecha tus plantas: todo llega aquí (también lo que cosecha el dron).</p>`);
}
function htmlPrecios() {
  const sel = seleccionGrafica(), abiertos = Object.keys(CONFIG.cultivos).filter(desbloqueada);
  const enBodega = (k) => juego.bodega.filter((it) => it.tipo === k).length;
  return htmlEventoMini() + `<div class="grafica-caja"><div class="leyenda">${sel.map((k, i) => `<span><i style="background:${COLORES_GRAF[i]}"></i>${CONFIG.cultivos[k].nombre} $${precioHoy(k)}</span>`).join("")}</div>
    <canvas id="grafica-precios" height="210" aria-label="Gráfica del precio de ${sel.map((k) => CONFIG.cultivos[k].nombre).join(", ")} en los últimos ${CONFIG.mercado.dias} días"></canvas>
    <small class="nota">Toca hasta 4 cultivos en la lista para verlos en la gráfica. Precio de una planta sana, con estación y mejoras.</small></div>
    <table class="tabla-precios"><tr><th>Cultivo</th><th>Hoy</th><th>Tendencia</th><th>Base</th><th>En bodega</th></tr>${abiertos.map((k) => {
      const c = CONFIG.cultivos[k], i = sel.indexOf(k), ev = multEvento(k);
      return `<tr data-graf="${k}" class="${i >= 0 ? "sel" : ""}"><td>${i >= 0 ? `<i class="punto" style="background:${COLORES_GRAF[i]}"></i>` : ""}${icono(c.icono, 18)} ${c.nombre}${ev !== 1 ? ` <span class="ev-tag ${ev < 1 ? "malo" : ""}">×${ev}</span>` : ""}</td><td><b>$${precioHoy(k)}</b></td><td>${flechaHTML(k)}</td><td>$${c.venta}</td><td>${enBodega(k) || "—"}</td></tr>`; }).join("")}</table>`;
}
// Gráfica de líneas en canvas: precio de los cultivos elegidos en los últimos días
function dibujarGrafica() {
  const cv = $("grafica-precios"); if (!cv) return;
  const sel = seleccionGrafica(), dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 600, H = 210;
  cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
  // precio de cada día = precio de hoy (sin evento) × factor de ese día ÷ factor de hoy; el último punto sí incluye el evento
  const precios = sel.map((k) => { const h = juego.mercado.hist[k], hoy = precioHoy(k), sinEvento = hoy / multEvento(k), fHoy = h[h.length - 1] || 1;
    return h.map((f, i) => i === h.length - 1 ? hoy : Math.round(sinEvento * f / fHoy)); });
  const todos = precios.flat(), maxV = Math.max(...todos) * 1.12, minV = Math.max(0, Math.min(...todos) * 0.85);
  const izq = 40, der = 12, arr = 10, abj = 24, n = Math.max(...precios.map((p) => p.length));
  const X = (i) => izq + (W - izq - der) * (n > 1 ? i / (n - 1) : 0), Y = (v) => arr + (H - arr - abj) * (1 - (v - minV) / (maxV - minV || 1));
  g.font = "11px 'Atkinson Hyperlegible', sans-serif"; g.fillStyle = "#93A08D"; g.strokeStyle = "rgba(42,60,30,.10)"; g.lineWidth = 1;
  for (let k = 0; k <= 4; k++) { const v = minV + (maxV - minV) * k / 4, y = Y(v); g.beginPath(); g.moveTo(izq, y); g.lineTo(W - der, y); g.stroke(); g.textAlign = "right"; g.fillText("$" + Math.round(v), izq - 6, y + 4); }
  g.textAlign = "center"; for (let i = 0; i < n; i++) g.fillText(i === n - 1 ? "Hoy" : `−${n - 1 - i} d`, X(i), H - 6);
  precios.forEach((p, s) => {
    g.strokeStyle = COLORES_GRAF[s]; g.lineWidth = 2.5; g.lineJoin = "round"; g.beginPath();
    const off = n - p.length; p.forEach((v, i) => (i ? g.lineTo(X(i + off), Y(v)) : g.moveTo(X(i + off), Y(v)))); g.stroke();
    g.fillStyle = COLORES_GRAF[s]; p.forEach((v, i) => { g.beginPath(); g.arc(X(i + off), Y(v), i === p.length - 1 ? 4.5 : 2.5, 0, Math.PI * 2); g.fill(); });
  });
}
addEventListener("resize", () => { if (cajonActual === "mercado" && mercadoTab === "precios") dibujarGrafica(); });
