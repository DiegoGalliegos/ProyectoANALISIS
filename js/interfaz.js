/* Invernadero Tycoon 3D · js/interfaz.js
   Menú contextual, clics 3D, HUD, cajones, burbujas, tutorial y alertas.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ==========================================================================
   MENÚ RADIAL: clic en algo → opciones alrededor
   ========================================================================== */
let radialActual = null, ultimoClic = 0;
// evita que un doble clic compre dos veces: ignora clics a menos de 350 ms del anterior
function clicBloqueado() { const ahora = performance.now(); if (ahora - ultimoClic < 350) return true; ultimoClic = ahora; return false; }
function abrirRadial(x, y, titulo, info, opciones, recargar) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) { x = innerWidth / 2; y = innerHeight / 2; }
  radialActual = { x, y, titulo, info, opciones, recargar, pila: [] };
  pintarRadial();
}
function pintarRadial() {
  const r = radialActual, el = $("radial"); if (!r) { el.hidden = true; return; }
  const ops = r.pila.length ? r.pila[r.pila.length - 1] : r.opciones;
  const lista = (r.pila.length ? [{ id: "_volver", etiqueta: "← Volver", clase: "volver" }, ...ops] : ops)
    .map((o) => o.costo > juego.dinero && !o.deshab ? { ...o, deshab: true, razon: `Te faltan $${Math.ceil(o.costo - juego.dinero)}` } : o);
  // columna 1: datos (nunca la tapan los botones) · columna 2: acciones en lista vertical
  const botones = lista.map((o, k) => {
    const nota = o.deshab ? o.razon : o.ayuda;
    const precio = o.costo != null ? (o.costo === 0 ? "gratis" : "$" + o.costo) : o.extra || "";
    return `<button class="opc ${o.clase || ""}${tutorialBrillo(o.etiqueta) ? " tut-brillo" : ""}" role="menuitem" data-k="${k}" ${o.deshab ? "disabled" : ""}>${o.icono ? `<svg><use href="#${o.icono}"/></svg>` : ""}<span>${o.etiqueta}${nota ? `<small>${nota}</small>` : ""}</span>${precio ? `<span class="c">${precio}</span>` : ""}</button>`;
  }).join("");
  el.innerHTML = `<div class="centro" role="status"><b>${r.titulo}</b>${r.info()}</div><div class="acciones-ctx" role="menu" aria-label="Acciones">${botones}</div>`;
  el._lista = lista; el.hidden = false;
  // se coloca al lado del clic: a la derecha si cabe, si no a la izquierda; nunca sale de la pantalla
  const w = el.offsetWidth, h = el.offsetHeight, sep = 28;
  const derecha = r.x + sep + w <= innerWidth - 12;
  el.classList.toggle("izq", !derecha);
  el.style.left = clamp(derecha ? r.x + sep : r.x - sep - w, 12, Math.max(12, innerWidth - w - 12)) + "px";
  el.style.top = clamp(r.y - h / 2, 12, Math.max(12, innerHeight - h - 12)) + "px";
}
function cerrarRadial() { radialActual = null; $("radial").hidden = true; }
$("radial").addEventListener("click", (e) => {
  const b = e.target.closest(".opc"); if (!b || b.disabled || clicBloqueado()) return;
  const o = $("radial")._lista[+b.dataset.k], r = radialActual;
  if (o.id === "_volver") { r.pila.pop(); pintarRadial(); return; }
  if (o.sub) { r.pila.push(o.sub()); pintarRadial(); return; }
  const origen = { x: r.x, y: r.y - 40 };
  o.accion(origen);
  if (o.mantener && radialActual) { r.opciones = r.recargar(); r.pila = []; pintarRadial(); } else cerrarRadial();
});
addEventListener("pointerdown", (e) => { if (radialActual && !e.target.closest("#radial")) cerrarRadial(); }, true);
setInterval(() => { if (radialActual) { const c = $("radial").querySelector(".centro"); if (c) c.innerHTML = `<b>${radialActual.titulo}</b>${radialActual.info()}`; } }, 300);

const barra = (etq, valor, color, txt) => `<span>${etq}</span><span class="medidor"><i style="width:${clamp(valor, 0, 100)}%;background:${color}"></i></span><span class="num">${txt}</span>`;
// ---- menú de una maceta / planta ----
function menuMaceta(i) {
  const p = juego.plantas[i], s = juego.suelo[i];
  if (!p) {
    // JUEGAZO: semillas del inventario (gratis), las más nuevas que ya desbloqueaste (compra y siembra) y la mega-tienda
    const inventario = Object.entries(juego.semillas).filter(([, n]) => n > 0).map(([k, n]) => { const c = CONFIG.cultivos[k];
      return { icono: c.icono, etiqueta: c.nombre, extra: `×${n} · tienes`, clase: "bueno", ayuda: c.nota || `${c.horas} h · se vende en $${precioHoy(k)}`, accion: (o) => sembrar(i, k, o) }; });
    const rapidas = Object.entries(CONFIG.cultivos).filter(([k, c]) => c.nivel <= juego.nivel && !(juego.semillas[k] > 0)).sort((a, b) => b[1].nivel - a[1].nivel || a[1].precio - b[1].precio).slice(0, 4)
      .map(([k, c]) => ({ icono: c.icono, etiqueta: c.nombre, costo: precioSemilla(k), deshab: juego.dinero < precioSemilla(k), razon: "Te falta dinero", ayuda: `${c.luz === "sombra" ? "Necesita sombra" : c.luz === "sol" ? "Necesita sol directo" : (c.agua === "low" || c.agua === "very_low") ? "Pide poca agua" : c.agua === "high" ? "Pide mucha agua" : `${c.horas} h`} · se vende en $${precioHoy(k)}`, accion: (o) => sembrar(i, k, o) }));
    const tienda = { icono: "i-semillas", etiqueta: "Tienda de semillas", extra: `${Object.values(CONFIG.cultivos).filter((c) => c.nivel <= juego.nivel).length}/50 plantas`, ayuda: "Todas las plantas, por categoría", accion: () => abrirTienda(i) };
    return opcionesMutantes(i).concat(inventario, rapidas, [tienda, { icono: "i-composta", etiqueta: "Composta", costo: juego.compost > 0 ? 0 : CONFIG.suelo.composta.precio, accion: (o) => nutrir(i, "composta", o), mantener: true }, { icono: "i-ph", etiqueta: "Corregir pH", costo: CONFIG.suelo.corregirPh.precio, deshab: s.ph >= 6.2 && s.ph <= 6.8, razon: "El pH ya está bien", accion: (o) => corregirPh(i, o), mantener: true }]);
  }
  if (!p.viva) return [{ icono: "i-basura", etiqueta: "Quitar", costo: 0, accion: () => { cosechar(i); } }];
  const e = estadoDe(p), litros = CONFIG.agua.goteo, agua = puedeRegar(), ahoga = s.humedad + CONFIG.suelo.aguaPorRiego > 100;
  const ops = [];
  if (e === "lista") ops.push({ icono: "i-canasta", etiqueta: p.carencia > 0 ? "Cosechar (¡residuos!)" : "Cosechar", clase: p.carencia > 0 ? "peligro" : "bueno", extra: p.carencia > 0 ? `carencia ${Math.ceil(p.carencia)} h` : "+$" + precioVenta(p), accion: (o) => cosechar(i, o) });
  ops.push({ icono: "i-regadera", etiqueta: "Regar", deshab: !agua.ok, razon: agua.corta, clase: ahoga ? "peligro" : "", ayuda: ahoga ? "¡Ya está casi encharcada!" : "Mantén presionado y suelta en la zona verde", accion: () => abrirRiego(i) });
  ops.push({ icono: "i-composta", etiqueta: "Nutrir", sub: () => [{ icono: "i-composta", etiqueta: "Composta", costo: juego.compost > 0 ? 0 : CONFIG.suelo.composta.precio, ayuda: "Lenta pero segura. Mejora el pH.", accion: (o) => nutrir(i, "composta", o), mantener: true }, { icono: "i-ferti", etiqueta: "Fertilizante NPK", costo: CONFIG.suelo.fertilizante.precio, clase: s.nutrientes + CONFIG.suelo.fertilizante.nutrientes > 100 ? "peligro" : "", ayuda: "Rápido. Si pasa de 100 % quema la planta.", accion: (o) => nutrir(i, "fertilizante", o), mantener: true }, ...["N", "P", "K"].map((k) => ({ icono: "i-ferti", etiqueta: { N: "Nitrógeno (N)", P: "Fósforo (P)", K: "Potasio (K)" }[k], costo: CONFIG.suelo.abonoSimple.precio, clase: nutrienteQueFalta(s, CONFIG.cultivos[p.tipo].categoria) === k ? "bueno" : "", extra: `${Math.round(s[k])}`, ayuda: k === nutrienteQueFalta(s, CONFIG.cultivos[p.tipo].categoria) ? "¡Es el que más falta! (ley del mínimo)" : { N: "Hojas verdes", P: "Raíces y flores", K: "Frutos y defensas" }[k], accion: (o) => nutrir(i, k, o), mantener: true })),
    { icono: "i-ph", etiqueta: "Corregir pH", costo: CONFIG.suelo.corregirPh.precio, deshab: s.ph >= 6.2 && s.ph <= 6.8, razon: "El pH ya está bien", accion: (o) => corregirPh(i, o), mantener: true }] });
  ops.push({ icono: "i-lupa", etiqueta: "Revisar", costo: 0, ayuda: "Monitoreo MIP: busca plagas antes de que se vean", accion: () => monitorear(i), mantener: true });
  if (p.plaga && (p.plaga.detectada || p.plaga.nivel >= CONFIG.plagas.visible)) {
    const t = CONFIG.plagas.tipos[p.plaga.tipo], bandaColor = { verde: "#2FA84F", amarillo: "#E8B91A", azul: "#2D6FD0" }[t.quimico.banda];
    if (p.plaga.tratamiento) ops.push({ icono: "i-bicho", etiqueta: "Caza los bichos", deshab: true, razon: `Tratamiento listo: toca los ${(p.plaga.bichos || []).length} bichos de la planta` });
    else ops.push({ icono: "i-spray", etiqueta: "Tratar plaga", clase: "peligro", sub: () => [
      { icono: p.plaga.tipo === "mosca" ? "i-trampa" : "i-mariquita", etiqueta: t.bio.nombre, costo: precioBio(t), clase: "bueno", deshab: p.plaga.nivel > CONFIG.plagas.biologicoMaximo + ef("bioMax"), razon: "Demasiado tarde para control biológico", ayuda: "Control biológico", accion: (o) => tratar(i, "bio", o) },
      { icono: "i-tijera", etiqueta: t.cultural.nombre, costo: 0, clase: "bueno", ayuda: "Control cultural", accion: (o) => tratar(i, "cultural", o), mantener: true },
      { icono: "i-spray", etiqueta: t.quimico.nombre, costo: t.quimico.precio, clase: "peligro", deshab: !tiene("epp"), razon: "Necesitas equipo de protección (EPP)", ayuda: `Químico, banda ${t.quimico.banda}. Carencia ${t.quimico.carencia} h`, accion: (o) => tratar(i, "quimico", o) },
      { icono: "i-bicho", etiqueta: "Otro químico", costo: 10, deshab: !tiene("epp"), razon: "Necesitas equipo de protección (EPP)", ayuda: "El producto equivocado no hace nada", accion: (o) => { if (!cobrar(10, o)) return; juego.stats.quimicos++; registrar(`Aplicaste un producto que no sirve para ${t.nombre.toLowerCase()} (maceta ${i + 1}).`, "q"); aviso("No funcionó: ese producto no sirve para esta plaga. Revisa la Guía.", "mal"); } }
    ] });
  }
  return ops;
}
function infoMaceta(i) {
  return () => {
    const p = juego.plantas[i], s = juego.suelo[i];
    if (!juego.macetas[i]) return `<span class="nota">Lugar vacío</span>`;
    let h = `<div class="mini">${barra("Agua", s.humedad ?? 50, "var(--agua)", Math.round(s.humedad ?? 50) + "%")}${barra("N", s.N, "var(--hoja)", Math.round(s.N))}${barra("P", s.P, "var(--uva)", Math.round(s.P))}${barra("K", s.K, "var(--oro)", Math.round(s.K))}<span>pH</span><span class="medidor"><i style="width:${(s.ph - 4) / 5 * 100}%;background:${s.ph >= 6 && s.ph <= 7 ? "var(--hoja)" : "var(--calor)"}"></i></span><span class="num">${s.ph.toFixed(1)}</span>`;
    if (p) { const c = CONFIG.cultivos[p.tipo]; h = `<span class="nota">${nombreDe(p)}${p.mutante ? " ✦" : ""} · ${NOMBRE_ESTADO[estadoDe(p)]}</span>` + h + `${barra("Crece", p.crecimiento * 100, "var(--hoja)", Math.round(p.crecimiento * 100) + "%")}${barra("Salud", p.salud, p.salud > 50 ? "var(--hoja)" : "var(--coral)", Math.round(p.salud) + "%")}${p.viva && p.foto != null ? barra("Fotosínt.", p.foto * 100, p.foto > 0.4 ? "var(--hoja)" : "var(--oro)", Math.round(p.foto * 100) + "%") : ""}</div>`;
      // v2.1: qué factor frena la fotosíntesis (ley del mínimo) y si hay charco sin infiltrar
      if (p.viva && p.limita && p.crecimiento < 1) { const LIM = { luz: esDeDia() ? "la luz" : "la noche (sin luz no hay fotosíntesis)", co2: "el CO₂ (ventila)", agua: s.humedad > 95 ? "el exceso de agua (raíces sin aire)" : "el agua", temperatura: "la temperatura", nutrientes: `el ${nutrienteQueFalta(s, c.categoria)} del suelo`, ph: "el pH", plaga: "la plaga" };
        h += `<span class="nota">La frena: <b>${LIM[p.limita] || p.limita}</b>${s.charco > 0.02 ? ` · charco ${s.charco.toFixed(2)} L` : ""}</span>`; }
      const avisos = [];
      if (p.plaga && (p.plaga.detectada || p.plaga.nivel >= CONFIG.plagas.visible)) avisos.push(`${CONFIG.plagas.tipos[p.plaga.tipo].nombre}: ${Math.round(p.plaga.nivel)} %` + (p.plaga.tratamiento ? ` · toca los ${(p.plaga.bichos || []).length} bichos` : ""));
      if (p.carencia > 0) avisos.push(`Carencia: ${Math.ceil(p.carencia)} h sin cosechar`);
      if (c.luz === "sombra" && luzFuerte() && !juego.sombraPuesta) avisos.push("¡Sol directo: pon la malla sombra!");
      if (c.luz === "sol" && (juego.sombraPuesta || CONFIG.climas[juego.clima].luz < 0.6)) avisos.push("Le falta sol directo");
      if (c.riego && juego.suelo[i].humedad > c.riego.max - 12) avisos.push("¡Demasiada agua para esta planta!");
      if (juego.tIn > c.tMax) avisos.push("Demasiado calor"); if (juego.tIn < c.tMin) avisos.push("Demasiado frío");
      if (avisos.length) h += `<span class="aviso-c">${avisos.join(" · ")}</span>`;
    } else h = `<span class="nota">Maceta vacía. Elige qué sembrar:</span>` + h + `</div>`;
    return h;
  };
}
function abrirMenuMaceta(i, o) {
  if (!juego.macetas[i]) { comprarMaceta(i, o); return; }
  abrirRadial(o.x, o.y, `Maceta ${i + 1}`, infoMaceta(i), menuMaceta(i), () => menuMaceta(i));
}
// ---- menú del invernadero ----
function menuInvernadero() {
  const ops = [];
  if (tiene("cubierta")) {
    ops.push({ icono: "i-ventana", etiqueta: juego.ventanas ? "Cerrar ventanas" : "Abrir ventanas", costo: 0, ayuda: "Ventilación lateral", accion: () => { juego.ventanas = !juego.ventanas; registrar(`Ventanas ${juego.ventanas ? "abiertas" : "cerradas"}.`); }, mantener: true });
    ops.push({ icono: "i-lucarna", etiqueta: tiene("lucarna") ? (juego.lucarnaAbierta ? "Cerrar lucarna" : "Abrir lucarna") : "Lucarna", costo: tiene("lucarna") ? 0 : CONFIG.construccion.lucarna.precio, accion: (o) => tiene("lucarna") ? (juego.lucarnaAbierta = !juego.lucarnaAbierta) : construir("lucarna", null, o), mantener: true });
    ops.push({ icono: "i-sombra", etiqueta: tiene("sombra") ? (juego.sombraPuesta ? "Quitar malla sombra" : "Poner malla sombra") : "Malla sombra", costo: tiene("sombra") ? 0 : CONFIG.construccion.sombra.precio, accion: (o) => tiene("sombra") ? (juego.sombraPuesta = !juego.sombraPuesta) : construir("sombra", null, o), mantener: true });
    if (juego.integridad < 99) ops.push({ icono: "i-llave", etiqueta: `Reparar (${Math.round(juego.integridad)} %)`, costo: Math.ceil((100 - juego.integridad) * (juego.materiales.cubierta === "policarbonato" ? 0.9 : 0.4)), clase: "peligro", accion: (o) => reparar(o), mantener: true });
  }
  if (tiene("cimiento")) ops.push({ icono: "i-manta", etiqueta: tiene("manta") ? (juego.mantaPuesta ? "Quitar manta" : "Poner manta térmica") : "Manta térmica", costo: tiene("manta") ? 0 : CONFIG.construccion.manta.precio, accion: (o) => tiene("manta") ? (juego.mantaPuesta = !juego.mantaPuesta) : construir("manta", null, o), mantener: true });
  if (tiene("cimiento")) ops.push({ icono: "i-calor", etiqueta: tiene("calefactor") ? (juego.calefactor ? "Apagar calefactor" : "Encender calefactor") : "Calefactor", costo: tiene("calefactor") ? 0 : CONFIG.construccion.calefactor.precio, ayuda: `+6 a +8 °C · $${CONFIG.construccion.calefactor.luz} de luz por día`, accion: (o) => tiene("calefactor") ? (juego.calefactor = !juego.calefactor) : construir("calefactor", null, o), mantener: true });
  ops.push({ icono: "i-martillo", etiqueta: "Construir más", accion: () => abrirCajon("construir") });
  return ops;
}
function infoInvernadero() { return () => `<div class="mini">${barra("Temp.", juego.tIn / 45 * 100, juego.tIn > 30 ? "var(--coral)" : juego.tIn < 5 ? "var(--frio)" : "var(--hoja)", juego.tIn.toFixed(0) + " °C")}${barra("Humedad", juego.hrIn, juego.hrIn > 85 ? "var(--coral)" : "var(--agua)", Math.round(juego.hrIn) + "%")}${barra("CO₂", (juego.co2 ?? 420) / 10, (juego.co2 ?? 420) < 300 ? "var(--coral)" : "var(--hoja)", Math.round(juego.co2 ?? 420) + " ppm")}${tiene("cubierta") ? barra("Cubierta", juego.integridad, juego.integridad < 60 ? "var(--coral)" : "var(--hoja)", Math.round(juego.integridad) + "%") : ""}</div>${juego.fisica ? `<span class="nota">Sol ${juego.fisica.G} W/m² afuera, ${juego.fisica.Gin} adentro · ${juego.fisica.renovaciones} renovaciones de aire/h · las plantas sudan ${juego.fisica.etLh} L/h${juego.fisica.condLh > 0 ? ` · gotea ${juego.fisica.condLh} L/h del techo` : ""}${(juego.co2 ?? 420) < 330 ? " · <b>falta CO₂: ventila</b>" : ""}</span>` : ""}`; }

/* ==========================================================================
   CLICS 3D (ActionManager) Y PISTAS
   ========================================================================== */
function registrarClic(mallas, { color, pista, alClic, extra }) {
  const grupo = { mallas, color: BABYLON.Color3.FromHexString(color), pista, extra };
  mallas.forEach((m) => { m.isPickable = true; m.actionManager = new BABYLON.ActionManager(scene);
    m.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOverTrigger, () => entrar(grupo)));
    m.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOutTrigger, () => salir(grupo)));
    m.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger, (ev) => { const e = ev.sourceEvent || {}; setTimeout(() => alClic({ x: e.clientX ?? innerWidth / 2, y: e.clientY ?? innerHeight / 2 }), 0); })); });
}
let sobre = null, ratonX = 0, ratonY = 0;
addEventListener("pointermove", (e) => { ratonX = e.clientX; ratonY = e.clientY; if (sobre) moverPista(); });
function entrar(g) { sobre = g; $("escena").classList.add("sobre-objeto"); (g.extra ? g.extra() : []).concat(g.mallas).forEach((m) => { if (m.isEnabled() && !(m instanceof BABYLON.InstancedMesh)) try { resaltado.addMesh(m, g.color); } catch (e) {} }); moverPista(); }
function salir(g) { $("escena").classList.remove("sobre-objeto"); (g.extra ? g.extra() : []).concat(g.mallas).forEach((m) => { try { resaltado.removeMesh(m); } catch (e) {} }); if (sobre === g) { sobre = null; $("pista").hidden = true; } }
function moverPista() { if (!sobre || radialActual) { $("pista").hidden = true; return; } const [t, d] = sobre.pista(); const el = $("pista"); el.innerHTML = `<b>${t}</b>${d}`; el.hidden = false; el.style.left = Math.min(ratonX, innerWidth - el.offsetWidth - 24) + "px"; el.style.top = Math.min(ratonY, innerHeight - el.offsetHeight - 24) + "px"; }
function estadoCorto(i) {
  const p = juego.plantas[i], s = juego.suelo[i]; if (!p) return "Vacía";
  if (!p.viva) return "Planta muerta"; const e = estadoDe(p);
  return `${CONFIG.cultivos[p.tipo].nombre} · ${NOMBRE_ESTADO[e]} · agua ${Math.round(s.humedad)} %`;
}
const maceTaClic = (i) => ({ color: "#74E3A4", extra: () => [ref.llantas[i].nodo, ref.tierras[i].nodo], alClic: (o) => abrirMenuMaceta(i, o), pista: () => [juego.macetas[i] ? `Maceta ${i + 1}` : `Lugar ${i + 1}`, juego.macetas[i] ? estadoCorto(i) + " · Clic para ver qué puedes hacer." : `Clic para comprar una maceta ($${CONFIG.maceta.precio}).`] });
function prepararClics() {
  for (let i = 0; i < 8; i++) registrarClic([ref.llantas[i].nodo, ref.tierras[i].nodo], maceTaClic(i));
  registrarClic(mallasDe(ref.tanque.nodo), { color: "#5AA8E6", pista: () => ["Tanque", `${Math.round(juego.agua)} de ${capAgua()} L.`], alClic: (o) => abrirRadial(o.x, o.y, "Tanque de agua", () => `<div class="mini">${barra("Agua", juego.agua / capAgua() * 100, "var(--agua)", Math.round(juego.agua) + " L")}</div><span class="nota">${tiene("captacion") ? "La lluvia lo llena gratis." : "Con captación de lluvia se llena solo."}</span>`,
    [{ icono: "i-gota", etiqueta: "Llenar", costo: precioRelleno(), deshab: juego.agua >= capAgua() - 1, razon: "Ya está lleno", accion: (o2) => { if (!alcanza(precioRelleno())) return; cobrar(precioRelleno(), o2); juego.agua = capAgua(); registrar("Llenaste el tanque."); } },
     { icono: "i-lluvia", etiqueta: "Captación", costo: tiene("captacion") ? null : CONFIG.construccion.captacion.precio, extra: tiene("captacion") ? "instalada" : null, deshab: tiene("captacion"), accion: (o2) => construir("captacion", null, o2) }]) });
  const abrirInv = (o) => abrirRadial(o.x, o.y, "Invernadero", infoInvernadero(), menuInvernadero(), menuInvernadero);
  registrarClic([ref.fantasma], { color: "#74E3A4", pista: () => ["Terreno", "Aquí va tu invernadero. Toca «Construir»."], alClic: () => abrirCajon("construir") });
  registrarClic(piezas.filter((p) => p.losa).map((p) => p.nodo).concat(ref.estructura.map((p) => p.nodo)), { color: "#F5B700", pista: () => ["Invernadero", "Clic: ventanas, sombra, manta, reparar…"], alClic: abrirInv });
  registrarClic(mallasDe(ref.caja.nodo), { color: "#74E3A4", pista: () => ["Caja Arduino", "Clic para ver los umbrales."], alClic: () => abrirCajon("construir", "arduinoRiego") });
  registrarClic(mallasDe(ref.compostera.nodo), { color: "#C9A27A", pista: () => ["Compostera", `${juego.compost} porciones de composta listas.`], alClic: () => aviso(`Tienes ${juego.compost} porciones de composta. Cada cosecha agrega 2.`) });
}

/* ==========================================================================
   INTERFAZ: ESTADO, CAJONES, MISIÓN, BURBUJAS, AVISOS
   ========================================================================== */
const icono = (id, t = 22) => String(id).startsWith("i-") ? `<svg style="width:${t}px;height:${t}px"><use href="#${id}"/></svg>` : `<span class="emo" style="font-size:${Math.round(t * 0.82)}px;line-height:${t}px;width:${t}px">${id}</span>`;   // los íconos de las plantas nuevas son emojis
function pintarEstado() {
  $("v-dinero").textContent = "$" + Math.floor(juego.dinero);
  $("v-nivel").textContent = juego.nivel; $("b-xp").style.width = (juego.xp / xpNecesaria() * 100) + "%"; $("v-xp").textContent = `${Math.floor(juego.xp)} / ${xpNecesaria()} XP`;
  $("v-agua").textContent = tiene("riego") ? `${Math.round(juego.agua)} / ${capAgua()} L` : "sin tanque";
  $("b-agua").style.width = (juego.agua / capAgua() * 100) + "%";
  const viva = juego.plantas.filter((p) => p && p.viva);
  const tMal = viva.some((p) => juego.tIn > CONFIG.cultivos[p.tipo].tMax || juego.tIn < CONFIG.cultivos[p.tipo].tMin), hMal = viva.some((p) => juego.hrIn > CONFIG.cultivos[p.tipo].hrMax + 5 || juego.hrIn < CONFIG.cultivos[p.tipo].hrMin - 10);
  $("v-tin").textContent = juego.tIn.toFixed(0) + " °C"; $("v-tin-s").textContent = tiene("cubierta") ? (juego.ventilador ? "ventilador encendido" : juego.ventanas ? "ventanas abiertas" : "cerrado") : "sin cubierta";
  $("d-tin").classList.toggle("mal", tMal);
  $("v-hr").textContent = Math.round(juego.hrIn) + " %"; $("v-hr-s").textContent = juego.hrIn > 85 ? "¡riesgo de hongos!" : juego.hrIn < 40 ? "aire seco" : "bien"; $("d-hr").classList.toggle("mal", hMal || juego.hrIn > 85);
  $("v-tout").textContent = juego.tOut.toFixed(0) + " °C";
  const C = CONFIG.climas[juego.clima], P = CONFIG.climas[juego.pronostico];
  if ($("ic-hoy").dataset.v !== juego.clima) { $("ic-hoy").dataset.v = juego.clima; $("ic-hoy").innerHTML = icono(C.icono) ; }
  if ($("ic-man").dataset.v !== juego.pronostico) { $("ic-man").dataset.v = juego.pronostico; $("ic-man").innerHTML = icono(P.icono) + `<b style="margin-left:4px">${P.nombre}</b>`; }
  { // Fase 2: estación del año y su avance (días)
    const E = estacion(), d = diaDeEstacion(), n = CONFIG.estaciones.diasPorEstacion, clave = E.id + d, el = $("v-estacion");
    if (el.dataset.v !== clave) { el.dataset.v = clave;
      el.innerHTML = icono(E.icono, 22) + `<span>${E.nombre} <small>· día ${d} de ${n}</small></span><span class="pasos">${Array.from({ length: n }, (_, k) => `<i class="${k < d ? "on" : ""}"></i>`).join("")}</span>`;
      el.title = `Crecimiento ×${E.crecimiento} · temperatura ${E.temp >= 0 ? "+" : ""}${E.temp} °C`; }
  }
  $("v-hora").textContent = horaTexto(); $("v-dia").textContent = `Día ${diaActual()} · ${C.nombre}${juego.velocidad === 0 ? " · pausa" : ""}`;
  const ic = esDeDia() ? (horaDia() > 17.5 ? "i-calor" : C.icono) : "i-luna";
  if ($("ic-cielo").dataset.v !== ic) { $("ic-cielo").dataset.v = ic; $("ic-cielo").innerHTML = icono(ic, 28); $("ic-cielo").classList.toggle("noche", ic === "i-luna"); }
  { // Fase 5: batería y estado del dron
    const el = $("v-dron"); el.hidden = !tiene("dron");
    if (tiene("dron")) { const b = juego.bateria, B = CONFIG.dron.bateria;
      $("dron-bat").style.width = (b / B.max * 100) + "%"; $("dron-bat").style.background = b < 25 ? "var(--coral)" : b < 50 ? "var(--oro)" : "var(--hoja)";
      $("dron-estado").textContent = `Dron ${Math.round(b)} % · ` + (dronCargando ? "cargando…" : juego.dronSinBateria ? "¡sin batería!" : dronOcupado ? dronTarea.toLowerCase() : juego.dronActivo ? "en espera" : "pausado");
      el.classList.toggle("sin", juego.dronSinBateria); $("b-recargar").disabled = dronCargando || dronOcupado || b >= B.max - 0.5;
      if (ref.luzBateria) ref.luzBateria.emissiveColor = LIN(b < 25 ? "#FF3B2F" : b < 50 ? "#FFC21A" : "#3BFF6A").scale(juego.dronSinBateria ? 0.4 + 0.6 * (Math.sin(performance.now() / 150) > 0 ? 1 : 0) : 1); }
  }
  { const b = juego.bodega.length, g = $("globo-bodega"); g.hidden = !b; g.textContent = b; g.classList.toggle("verde", b < capBodega()); }   // Paso 3
  { const n = juego.contratos.length, g = $("globo-pedidos"); g.hidden = !n; g.textContent = n; g.classList.toggle("verde", !juego.contratos.some((k) => k.vence - juego.hora < 12)); }
  const [n, t, a] = misionActual(); $("m-num").textContent = n; $("m-texto").textContent = t; $("m-ayuda").textContent = a;
}
function misionActual() {
  const c = juego.construido, s = juego.stats;
  const pasos = [
    [c.cimiento, "Construye el cimiento", "Toca «Construir»."], [c.estructura, "Levanta la estructura", "Madera es barata; metal dura más."],
    [c.cubierta, "Pon la cubierta", "Polietileno o policarbonato."], [juego.macetas.some(Boolean), "Compra una maceta", "Toca el lugar marcado en el piso."],
    [c.riego, "Instala el riego por goteo", "Sin tanque no puedes regar."], [juego.plantas.some(Boolean) || s.cosechas, "Siembra", "Toca la maceta y elige un cultivo."],
    [s.cosechas > 0, "Cosecha tu primera planta", "Riega cuando veas la gota azul."], [s.monitoreos > 0, "Revisa una planta con la lupa", "Monitoreo: el primer paso del MIP."],
    [c.lucarna || c.arduinoTermico, "Mejora la ventilación", "Lucarna o Arduino térmico."], [c.captacion, "Instala captación de lluvia", "El agua de lluvia es gratis."],
    [c.arduinoRiego, "Automatiza el riego con Arduino", "Sensor de humedad del suelo + bomba."], [juego.certificado, "Obtén la certificación BPA", `${CONFIG.bpa.diasParaCertificar} días sin infracciones.`],
    [juego.modulos > 1, "Expande el invernadero", "Más macetas, más cosechas."], [juego.gano, `Llega a $${CONFIG.meta}`, "¡Tú puedes!"]
  ];
  const i = pasos.findIndex(([h]) => !h); return i < 0 ? [pasos.length, "¡Completaste todo!", "Sigue produciendo."] : [i + 1, pasos[i][1], pasos[i][2]];
}

/* ---- cajón lateral ---- */
let cajonActual = null, pestanaGuia = "plagas";
function abrirCajon(tipo, enfocar) {
  if (cajonActual === tipo && !$("cajon").hidden && !enfocar) { cerrarCajon(); return; }
  cajonActual = tipo; $("cajon").hidden = false; cerrarRadial();
  if (tipo === "construir") { const paso = !juego.tutorialHecho && TUTORIAL[juego.tutorial]; const k = enfocar || (paso && paso.compra); if (k && catDe(k)) construirCat = catDe(k); }
  document.querySelectorAll("[data-cajon]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cajon === tipo));
  if (tipo === "bitacora") $("globo-bpa").hidden = true;
  pintarCajon();
  if (enfocar) { const el = document.querySelector(`[data-item="${enfocar}"]`); if (el) el.scrollIntoView({ block: "center" }); }
}
function cerrarCajon() { tiendaMaceta = null; cajonActual = null; $("cajon").hidden = true; document.querySelectorAll("[data-cajon]").forEach((b) => b.setAttribute("aria-pressed", "false")); }
document.querySelectorAll("[data-cajon]").forEach((b) => b.addEventListener("click", () => abrirCajon(b.dataset.cajon)));
$("cajon-cerrar").addEventListener("click", cerrarCajon);
let cajonClave = "";
const faltaTxt = (precio) => juego.dinero < precio ? `<span class="falta">Te faltan $${Math.ceil(precio - juego.dinero)}</span>` : "";
function pintarCajon() {
  $("cajon").classList.toggle("ancho", ["semillas", "construir", "tecnologia", "mercado", "steam"].includes(cajonActual));   // paneles anchos: tienda, construir y árbol
  const cuerpo = $("cajon-cuerpo"), pest = $("pestanas");
  if (cajonActual === "construir") {
    $("cajon-titulo").textContent = `Construir · ${Object.values(LISTA_CONSTRUIR).flat().length} elementos`;
    pest.innerHTML = Object.entries(CATS_CONSTRUCCION).map(([k, c]) => { const l = LISTA_CONSTRUIR[k], abiertos = l.filter((x) => x === "expandir" || x === "color" || ((x.startsWith("deco:") ? CONFIG.decoracion.items[x.slice(5)] : CONFIG.construccion[x]).nivel || 1) <= juego.nivel).length;
      return `<button data-ccat="${k}" aria-pressed="${construirCat === k}">${c.icono} ${c.nombre} <small>${abiertos}/${l.length}</small></button>`; }).join("");
    cuerpo.innerHTML = htmlConstruir();
  } else if (cajonActual === "guia") {
    $("cajon-titulo").textContent = "Guía del agrónomo";
    pest.innerHTML = [["plagas", "Plagas (MIP)"], ["cultivos", "Cultivos"], ["clima", "Clima"], ["suelo", "Suelo"], ["arduino", "Arduino"]].map(([k, t]) => `<button data-pest="${k}" aria-pressed="${pestanaGuia === k}">${t}</button>`).join("");
    const P = CONFIG.plagas, bc = { verde: "#2FA84F", amarillo: "#E8B91A", azul: "#2D6FD0", rojo: "#E5533B" };
    const g = {
      plagas: `<p class="nota"><b>Manejo Integrado de Plagas:</b> 1) reconoce la plaga · 2) monitorea con la lupa · 3) compara con el umbral (${P.umbralAccion} %) · 4) decide · 5) controla. Empieza por lo biológico y cultural; el químico es el último recurso. <i>(SENASICA 2019)</i></p>
        <table class="guia"><tr><th>Plaga</th><th>Cómo se ve / cuándo</th><th>Control</th></tr>${Object.values(P.tipos).map((t) => `<tr><td><b>${t.nombre}</b></td><td>${t.sintoma}<br><i>${t.cuando}</i></td><td>🐞 ${t.bio.nombre}<br>✂ ${t.cultural.nombre}<br><span class="banda" style="background:${bc[t.quimico.banda]}"></span>${t.quimico.nombre} · carencia ${t.quimico.carencia} h</td></tr>`).join("")}</table>
        <p class="nota"><b>Banda de color del envase:</b> <span class="banda" style="background:#E5533B"></span>rojo = muy tóxico · <span class="banda" style="background:#E8B91A"></span>amarillo = nocivo · <span class="banda" style="background:#2D6FD0"></span>azul y <span class="banda" style="background:#2FA84F"></span>verde = cuidado. Usa siempre equipo de protección, respeta el periodo de carencia y haz triple lavado de los envases. <i>(Guía Qorichacra, cuadro 5)</i></p>
        <p class="nota"><b>Prevención:</b> malla antiáfidos en ventanas, sala de aclimatación (doble puerta), rotar cultivos y quitar restos de cosecha.</p>`,
      cultivos: `<table class="guia"><tr><th>Cultivo</th><th>Temp.</th><th>Humedad aire</th><th>Tiempo</th><th>Venta</th></tr>${Object.values(CONFIG.cultivos).map((c) => `<tr><td><b>${c.nombre}</b></td><td>${c.tMin}–${c.tMax} °C</td><td>${c.hrMin}–${c.hrMax} %</td><td>${Math.round(c.horas / 13 * 10) / 10} días de sol</td><td>$${c.venta}</td></tr>`).join("")}</table><p class="nota">${Object.values(CONFIG.cultivos).filter((c) => c.nota).map((c) => `<b>${c.nombre}:</b> ${c.nota}`).join("<br>")}<br><br><b>✦ Semillas mutantes:</b> al cosechar hay ${Math.round(CONFIG.mutaciones.probabilidad * 100)} % de probabilidad de obtener una (por ejemplo, ${CONFIG.mutaciones.variantes.jitomate.nombre}). Tardan más, piden más nutrientes y se venden ${CONFIG.mutaciones.venta} veces más caro.</p><p class="nota">Rangos de humedad del aire del cuadro 6 de la Guía Qorichacra. Cosecha temprano en la mañana o al final de la tarde.</p>`,
      clima: `<p class="nota"><b>Estaciones del año</b> (cada una dura ${CONFIG.estaciones.diasPorEstacion} días):</p>
        <table class="guia"><tr><th>Estación</th><th>Temp.</th><th>Crecimiento</th><th>Clima frecuente</th></tr>${CONFIG.estaciones.lista.map((e) => `<tr><td><b>${e.nombre}</b></td><td>${e.temp >= 0 ? "+" : ""}${e.temp} °C</td><td>×${e.crecimiento}</td><td>${Object.entries(e.climas).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => CONFIG.climas[k].nombre).join(", ")}</td></tr>`).join("")}</table>
        <p class="nota">Lluvia: llena el tanque gratis, pero hay menos sol. Viento: sacude el invernadero y rompe el polietileno. Ola de calor: la tierra se seca el doble de rápido. En invierno las cosechas valen más.</p><p class="nota"><b>Mejoras:</b> los paneles solares abaratan la luz eléctrica, los aspersores riegan solos y las cámaras de crecimiento con luces LED aceleran el cultivo.</p><p class="nota"><b>Efecto invernadero:</b> el sol entra por la cubierta y calienta; de día adentro hace 6–11 °C más que afuera.</p><p class="nota"><b>Ventilar:</b> abre ventanas laterales (entra aire fresco) y la lucarna en la cumbrera (sale el aire caliente: efecto chimenea). Las ventanas deben sumar ~25 % del área lateral. <i>(INIA 321 §3.5; Guía Qorichacra 2.2)</i></p><p class="nota"><b>Malla sombra</b> en las horas de más calor. <b>Manta térmica</b> en noches bajo 0 °C. Humedad alta + calor = hongos. <i>(Guía Qorichacra 5.3.9)</i></p><p class="nota"><b>Materiales:</b> metal cuesta 4 veces más que madera pero dura ~25 años contra ~5. El viento rompe el polietileno suelto. <i>(INIA 321)</i></p>`,
      suelo: `<p class="nota"><b>pH:</b> casi todas las hortalizas prefieren 6.0–7.0. Si es ácido se agrega cal; si es alcalino, azufre o materia orgánica. Con pH muy alto las hojas jóvenes se ponen amarillas (clorosis por falta de hierro). <i>(Demaestri y Viale, cap. 4)</i></p><p class="nota"><b>N-P-K:</b> el nitrógeno da hojas verdes; el fósforo, raíces; el potasio, flores y frutos. Falta de N = hojas verde pálido. <i>(cap. 4)</i></p><p class="nota"><b>Composta:</b> los restos de cosecha se convierten en abono. Es lenta pero no quema. El fertilizante químico es rápido pero en exceso causa fitotoxicidad. <i>(cap. 5)</i></p><p class="nota"><b>Rotación:</b> cambia de cultivo en cada maceta: la tierra se recupera y las plagas no se acumulan.</p>`,
      arduino: `<p class="nota"><b>Dos sistemas independientes</b> (Benítez et al., ACOFI 2025):</p><p class="nota">1) <b>Riego:</b> Arduino UNO + sensor de humedad del suelo YL-69 + bomba + pantalla OLED. Si la humedad baja del umbral, enciende la bomba.</p><p class="nota">2) <b>Térmico:</b> Micro Arduino Pro + DHT22 + ventilador + pantalla LCD. Si la temperatura pasa del máximo (30 °C en el estudio), ventila.</p><p class="nota">Las pantallas en la caja muestran los datos en tiempo real. La automatización ahorra agua y energía, pero cuesta electricidad: $${CONFIG.electricidadPorDia} por día cada uno.</p>`
    };
    cuerpo.innerHTML = g[pestanaGuia];
  } else if (cajonActual === "semillas") {
    $("cajon-titulo").textContent = "Tienda de semillas · 50 plantas";
    pest.innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => { const total = Object.values(CONFIG.cultivos).filter((x) => x.categoria === k), abiertas = total.filter((x) => x.nivel <= juego.nivel).length;
      return `<button data-cat="${k}" aria-pressed="${tiendaCat === k}">${c.icono} ${c.nombre} <small>${abiertas}/${total.length}</small></button>`; }).join("");
    cuerpo.innerHTML = htmlTienda();
  } else if (cajonActual === "pedidos") {
    $("cajon-titulo").textContent = "Pedidos de clientes"; pest.innerHTML = "";
    const r = juego.reputacion, est = Math.round(r / 20);
    cuerpo.innerHTML = `<div class="item"><span class="ico" style="background:var(--oro-claro)">${icono("i-contrato", 34)}</span><div><b>Reputación: <span class="estrellas">${"★".repeat(est)}${"☆".repeat(5 - est)}</span> ${Math.round(r)}/100</b><p>Cumple los pedidos a tiempo para subirla: los clientes pagan más a quien es confiable. Fallar un pedido baja ${CONFIG.pedidos.repPierde} puntos y rechazarlo ${CONFIG.pedidos.repRechazo}.</p><span class="fuente">Las cosechas del cultivo pedido se entregan solas al pedido. Pedidos cumplidos: ${juego.pedidosCumplidos}.</span></div></div>`
      + (juego.contratos.length ? juego.contratos.map((k) => { const c = CONFIG.cultivos[k.tipo], resta = k.vence - juego.hora;
        return `<div class="item"><span class="ico" style="background:var(--hoja-clara)">${icono(c.icono, 34)}</span><div><b>${k.cliente}</b><p>Quiere <b>${k.cantidad} × ${c.nombre.toLowerCase()}</b>. Paga <b>$${k.recompensa}</b> (vendido suelto: ~$${k.cantidad * c.venta}).</p>
          <div class="ajuste"><span>Entregados ${k.entregadas} de ${k.cantidad}</span><span class="${resta < 12 ? "urgente" : ""}">Quedan ${textoPlazo(resta)}</span></div>
          <span class="medidor" style="display:block;margin:4px 0 8px"><i style="width:${k.entregadas / k.cantidad * 100}%;background:var(--hoja)"></i></span>
          <div class="acciones"><button class="boton peq" data-rechazar="${k.id}">Rechazar (−${CONFIG.pedidos.repRechazo} reputación)</button></div></div></div>`; }).join("")
        : `<p class="nota">No hay pedidos por ahora. Cada mañana llegan pedidos nuevos${juego.tutorialHecho ? "" : " (empiezan al terminar el tutorial)"}.</p>`);
  } else if (cajonActual === "tecnologia") {
    $("cajon-titulo").textContent = "Árbol tecnológico · 51 mejoras";
    pest.innerHTML = Object.entries(RAMAS).map(([k, r]) => { const l = Object.values(TECNOLOGIAS).filter((t) => t.rama === k), h = Object.keys(TECNOLOGIAS).filter((t) => TECNOLOGIAS[t].rama === k && tiene(t)).length;
      return `<button data-rama="${k}" aria-pressed="${ramaTec === k}">${r.icono} ${r.nombre} <small>${h}/${l.length}</small></button>`; }).join("");
    cuerpo.innerHTML = htmlArbol(); dibujarLineasArbol();
  } else if (cajonActual === "steam") {
    STEAM.pintar(cuerpo, pest);   // v2.0: fases STEAM, lecciones y registro (js/steam.js)
  } else if (cajonActual === "mercado") {
    $("cajon-titulo").textContent = "Mercado y bodega";
    pest.innerHTML = [["bodega", `📦 Bodega <small>${juego.bodega.length}/${capBodega()}</small>`], ["precios", "📈 Precios y gráfica"]].map(([k, t]) => `<button data-mtab="${k}" aria-pressed="${mercadoTab === k}">${t}</button>`).join("");
    cuerpo.innerHTML = mercadoTab === "bodega" ? htmlBodega() : htmlPrecios();
    if (mercadoTab === "precios") dibujarGrafica();
  } else if (cajonActual === "bitacora") {
    $("cajon-titulo").textContent = "Bitácora (registro BPA)"; pest.innerHTML = "";
    const s = juego.stats;
    cuerpo.innerHTML = `<div class="item ${juego.certificado ? "hecho" : ""}"><span class="ico" style="background:var(--hoja-clara)">${icono("i-bitacora", 34)}</span><div><b>${juego.certificado ? "Certificación BPA activa" : "Certificación BPA"}</b><p>${juego.certificado ? "Tus cosechas valen 15 % más." : `Días sin infracciones: ${juego.bpaDias} de ${CONFIG.bpa.diasParaCertificar} (y al menos una cosecha).`} Infracciones totales: ${juego.bpaInfracciones}.</p><span class="fuente">Registrar todo permite saber de dónde viene cada producto (trazabilidad). Guía Qorichacra 5.3.11</span></div></div>
      <p class="nota">Cosechas: <b>${s.cosechas}</b> · Ganancias: <b>$${s.ganancias}</b> · Agua usada: <b>${Math.round(s.litros)} L</b> · Químicos aplicados: <b>${s.quimicos}</b> · Monitoreos: <b>${s.monitoreos}</b></p>
      <div class="registro">${juego.bitacora.map((r) => `<div class="${r.tipo}">${r.cuando} · ${r.texto}</div>`).join("") || "<div>Aún no hay registros.</div>"}</div>`;
  }
  cajonClave = claveCajon();
}
const claveCajon = () => cajonActual + "|" + Math.floor(juego.dinero) + "|" + JSON.stringify(juego.construido) + juego.deco.length + juego.colorMacetas + juego.nivel + JSON.stringify(juego.semillas) + (cajonActual === "steam" ? STEAM.clave() : "") + tiendaCat + tiendaMaceta + construirCat + ramaTec + juego.deco.length + (cajonActual === "mercado" ? juego.bodega.length + mercadoTab + (mercadoSel || []).join() + Math.floor(juego.hora) + (juego.evento ? juego.evento.texto : "") : "") + (cajonActual === "pedidos" ? JSON.stringify(juego.contratos) + Math.floor(juego.hora) + juego.reputacion : "") + juego.modulos + juego.dronActivo + juego.semillaDron + pestanaGuia + (cajonActual === "bitacora" ? juego.bitacora.length + "" + juego.bpaDias : "");
$("pestanas").addEventListener("click", (e) => { const b = e.target.closest("[data-pest]"); if (b) { pestanaGuia = b.dataset.pest; pintarCajon(); } const c = e.target.closest("[data-cat]"); if (c) { tiendaCat = c.dataset.cat; pintarCajon(); $("cajon-cuerpo").scrollTop = 0; }
  const cc = e.target.closest("[data-ccat]"); if (cc) { construirCat = cc.dataset.ccat; pintarCajon(); $("cajon-cuerpo").scrollTop = 0; }
  const rm = e.target.closest("[data-rama]"); if (rm) { ramaTec = rm.dataset.rama; pintarCajon(); $("cajon-cuerpo").scrollTop = 0; }
  const mt = e.target.closest("[data-mtab]"); if (mt) { mercadoTab = mt.dataset.mtab; pintarCajon(); $("cajon-cuerpo").scrollTop = 0; } });
$("cajon-cuerpo").addEventListener("click", (e) => {
  if (e.target.closest("[data-comprar]") && clicBloqueado()) return;
  const b = e.target.closest("[data-comprar]"); const r = b && b.getBoundingClientRect(), o = r && { x: r.left + r.width / 2, y: r.top };
  if (b) { if (b.dataset.comprar === "expandir") expandir(o); else construir(b.dataset.comprar, b.dataset.op, o); pintarCajon(); return; }
  const sm = e.target.closest("[data-semilla]"); if (sm) { if (!clicBloqueado()) { const rr = sm.getBoundingClientRect(); comprarSemillas(sm.dataset.semilla, +sm.dataset.n, { x: rr.left + rr.width / 2, y: rr.top }); pintarCajon(); } return; }
  const sb = e.target.closest("[data-sembrar]"); if (sb) { if (!clicBloqueado() && tiendaMaceta != null) { const rr = sb.getBoundingClientRect(); if (sembrar(tiendaMaceta, sb.dataset.sembrar, { x: rr.left + rr.width / 2, y: rr.top })) cerrarCajon(); else pintarCajon(); } return; }
  const dc = e.target.closest("[data-deco]"); if (dc) { iniciarDecoracion(dc.dataset.deco); return; }
  const pt = e.target.closest("[data-pintar]"); if (pt) { const rr = pt.getBoundingClientRect(); pintarMacetas(pt.dataset.pintar, { x: rr.left, y: rr.top }); pintarCajon(); return; }
  // Paso 3: vender de la bodega y elegir cultivos de la gráfica
  const vd = e.target.closest("[data-vender]"); if (vd) { if (!clicBloqueado()) { const rr = vd.getBoundingClientRect(); venderBodega(vd.dataset.vender, +vd.dataset.n, { x: rr.left + rr.width / 2, y: rr.top }); pintarCajon(); } return; }
  const vt = e.target.closest("[data-vender-todo]"); if (vt) { if (!clicBloqueado()) { const rr = vt.getBoundingClientRect(); venderTodo({ x: rr.left + rr.width / 2, y: rr.top }); pintarCajon(); } return; }
  const gf = e.target.closest("[data-graf]"); if (gf) { const s = seleccionGrafica().slice(), k = gf.dataset.graf, i = s.indexOf(k); if (i >= 0) { if (s.length > 1) s.splice(i, 1); } else { if (s.length >= 4) s.shift(); s.push(k); } mercadoSel = s; pintarCajon(); return; }
  const tc = e.target.closest("[data-tec]"); if (tc) { if (!clicBloqueado()) { const rr = tc.getBoundingClientRect(); comprarTecnologia(tc.dataset.tec, { x: rr.left + rr.width / 2, y: rr.top }); pintarCajon(); } return; }
  const rz = e.target.closest("[data-rechazar]"); if (rz) { rechazarPedido(+rz.dataset.rechazar); pintarCajon(); return; }
  const d = e.target.closest("[data-dron]"); if (d) { if (d.dataset.dron === "toggle") juego.dronActivo = !juego.dronActivo; else juego.semillaDron = d.dataset.dron; pintarCajon(); }
});
$("cajon-cuerpo").addEventListener("input", (e) => { const r = e.target.closest("[data-umbral]"); if (!r) return; juego[r.dataset.umbral] = +r.value; r.previousElementSibling.textContent = r.value + (r.dataset.umbral === "umbralTemp" ? " °C" : " %"); });

/* ---- avisos, consejos y textos flotantes ---- */
function aviso(texto, tipo = "", ic = null) { const caja = $("avisos"), el = document.createElement("div"); el.className = "aviso " + tipo; el.innerHTML = (ic ? icono(ic, 24) : "") + `<span>${texto}</span>`; caja.appendChild(el); while (caja.children.length > 3) caja.firstChild.remove(); setTimeout(() => el.remove(), tipo.includes("grande") ? 5500 : 4200); }
function consejo(clave, texto, fuente) { if (juego.consejos[clave]) return; juego.consejos[clave] = true; const caja = $("avisos"), el = document.createElement("div"); el.className = "aviso tip"; el.innerHTML = icono("i-libro", 26) + `<span>${texto}<small>${fuente}</small></span>`; caja.appendChild(el); while (caja.children.length > 3) caja.firstChild.remove(); setTimeout(() => el.remove(), 8000); }
function flotante(texto, color, origen, clase = "") { const el = document.createElement("div"); el.className = "flotante " + clase; el.textContent = texto; el.style.color = color; const o = origen && origen.x != null ? origen : { x: innerWidth / 2, y: 120 }; el.style.left = o.x + "px"; el.style.top = o.y + "px"; document.body.appendChild(el); setTimeout(() => el.remove(), 1400); }

/* ---- burbujas sobre las macetas ---- */
const burbujas = Array.from({ length: 8 }, (_, i) => { const b = document.createElement("button"); b.className = "burbuja"; b.addEventListener("click", (e) => abrirMenuMaceta(i, { x: e.clientX, y: e.clientY })); $("burbujas").appendChild(b); return { el: b, html: "" }; });
function puntoMaceta(i, alto = 0.6) { const w = engine.getRenderWidth(), h = engine.getRenderHeight(), k = engine.getRenderingCanvas().clientWidth / w, p0 = posMaceta(i); const p = BABYLON.Vector3.Project(V3(p0.x, Y0 + alto, p0.z), BABYLON.Matrix.Identity(), scene.getTransformMatrix(), camara.viewport.toGlobal(w, h)); return { x: p.x * k, y: p.y * k, z: p.z }; }
function pintarBurbujas() {
  burbujas.forEach((b, i) => {
    if (i >= lugares() || !tiene("cimiento")) { b.el.hidden = true; return; }
    const p = juego.plantas[i], s = juego.suelo[i]; let html, cls = "";
    if (!juego.macetas[i]) { html = `+ Maceta $${CONFIG.maceta.precio}`; cls = "compra"; }
    else if (!p) { html = icono("i-semillas" in {} ? "i-lechuga" : "i-lechuga", 18) + "Sembrar"; cls = "vacia"; }
    else {
      const e = estadoDe(p), c = CONFIG.cultivos[p.tipo], ver = p.plaga && (p.plaga.detectada || p.plaga.nivel >= CONFIG.plagas.visible);
      if (e === "muerta") { html = "Muerta · quitar"; cls = "alerta"; }
      else if (ver) { html = icono("i-bicho", 18) + (p.plaga.tratamiento ? `¡Toca ${(p.plaga.bichos || []).length} bichos!` : "¡Plaga!"); cls = "plaga"; }
      else if (e === "lista" && p.carencia > 0) { html = `Carencia ${Math.ceil(p.carencia)} h`; cls = "carencia"; }
      else if (e === "lista") { html = icono("i-check", 18) + "¡Lista! Cosechar"; cls = "lista"; }
      else if (c.luz === "sombra" && luzFuerte() && !juego.sombraPuesta) { html = icono("i-sombra", 18) + "¡Necesita sombra!"; cls = "alerta"; }
      else if (c.riego && s.humedad > c.riego.max - 12) { html = icono("i-gota", 18) + "¡Mucha agua!"; cls = "alerta"; }
      else if (s.humedad > CONFIG.suelo.encharcada) { html = icono("i-gota", 18) + "¡Muy mojada!"; cls = "alerta"; }
      else if (s.humedad < riegoDe(p.tipo).sed) { html = icono("i-gota", 18) + "¡Agua!"; cls = "agua"; }
      else if (s.nutrientes < 10) { html = icono("i-composta", 18) + "Abonar (opcional)"; cls = "vacia"; }
      else html = icono(c.icono, 18) + `<span class="barras"><span class="m"><i style="width:${Math.round(p.crecimiento * 100)}%;background:var(--hoja)"></i></span><span class="m"><i style="width:${Math.round(s.humedad)}%;background:var(--agua)"></i></span></span>`;
    }
    const alto = p && estadoDe(p) === "lista" && p.tipo === "jitomate" ? 1.1 : 0.6, pos = puntoMaceta(i, alto);
    b.el.hidden = !(pos.z > 0 && pos.z < 1);
    if (b.html !== html + cls) { b.el.innerHTML = html; b.el.className = "burbuja " + cls; b.html = html + cls; }
    b.el.style.left = pos.x + "px"; b.el.style.top = pos.y + "px";
  });
}

/* ---------- 3.11 Calefactor 3D ---------- */
// Calefactor 3D: caja blanca con resistencia que brilla naranja cuando está encendido
function crearCalefactor() {
  const MB = BABYLON.MeshBuilder, n = new BABYLON.TransformNode("calefactor", scene); n.position.set(X0 + 0.14, Y0, 0);
  const cuerpo = MB.CreateBox("calefC", { width: 0.12, height: 0.34, depth: 0.26 }, scene); cuerpo.parent = n; cuerpo.position.y = 0.17; cuerpo.material = M.blanco; sombras.addShadowCaster(cuerpo); cuerpo.receiveShadows = true;
  M.resistencia = M.pbr("resistencia", { color: "#2A1A14", rugoso: 0.5 });
  const rej = MB.CreatePlane("calefR", { width: 0.2, height: 0.22, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); rej.parent = n; rej.position.set(0.062, 0.18, 0); rej.rotation.y = -Math.PI / 2; rej.material = M.resistencia;
  mallasDe(n).forEach((m) => (m.isPickable = false)); pz("calefactor", "base", n);
}

/* ---------- 3.12 Mini-tutorial (7 pasos) ---------- */
// Cada paso dice qué hacer, qué se ilumina y cuándo está cumplido.
// «compra»: botón del cajón Construir que brilla · «burbuja»: maceta cuya burbuja brilla
const TUTORIAL = [
  { t: "¡Bienvenido! Abre «Construir» y compra el cimiento", p: `Es la base del invernadero ($${CONFIG.construccion.cimiento.precio}). El terreno está vacío: todo lo construyes tú.`, sel: '[data-cajon="construir"]', compra: "cimiento", listo: () => tiene("cimiento") },
  { t: "Compra tu primera maceta", p: `Toca la burbuja «+ Maceta» sobre el cimiento ($${CONFIG.maceta.precio}).`, maceta: true, burbuja: 0, listo: () => juego.macetas.some(Boolean) },
  { t: "Instala el riego por goteo", p: `Sin tanque no hay agua para regar. En «Construir» compra el riego ($${CONFIG.construccion.riego.precio}): llega con ${capAgua()} L.`, sel: '[data-cajon="construir"]', compra: "riego", listo: () => tiene("riego") },
  { t: "Toca la tierra de la maceta para sembrar", p: "Elige «Rábano»: es el más rápido en crecer.", maceta: true, brillo: (e) => e.startsWith("Rábano"), listo: () => juego.plantas.some(Boolean) || juego.stats.cosechas > 0 },
  { t: "Riega tu planta", p: "Toca la planta, elige «Regar» y MANTÉN PRESIONADO el botón azul. Suelta cuando la barra llegue a la zona verde: si pasa de 100 % la planta se ahoga.", maceta: true, brillo: (e) => e.startsWith("Regar"), listo: () => juego.tutRegado || juego.stats.cosechas > 0 },
  { t: "Espera a que crezca y cosecha", p: "Cuando salga la burbuja amarilla, toca la planta y elige «Cosechar». Riega si ves la gota azul. Usa 4× para adelantar el tiempo.", maceta: true, sel: '.vel button[data-vel="4"]', brillo: (e) => e.startsWith("Cosechar") || e.startsWith("Regar"), listo: () => juego.stats.cosechas > 0 },
  { t: "Vende tu cosecha en el «Mercado»", p: "Lo que cosechas se guarda en la bodega. Abre «Mercado» y véndelo: si la flecha está verde ▲ el precio va subiendo; si está roja ▼, quizá convenga esperar.", sel: '[data-cajon="mercado"]', listo: () => juego.stats.ventas > 0 || juego.stats.cosechas > 2 },
  { t: "¡Cuidado con el clima!", p: "Arriba a la izquierda ves el pronóstico de mañana. Si viene frío, compra la manta térmica ($20) o el calefactor ($40) en «Construir». Antes de cada evento verás una cuenta regresiva.", sel: '.pronostico, [data-cajon="construir"]', boton: true, listo: () => false }
];
let tutPaso = -1;
const tutorialBrillo = (etiqueta) => !juego.tutorialHecho && TUTORIAL[juego.tutorial] && TUTORIAL[juego.tutorial].brillo ? TUTORIAL[juego.tutorial].brillo(etiqueta) : false;
function quitarBrillos() { document.querySelectorAll(".tut-brillo").forEach((e) => e.classList.remove("tut-brillo")); ref.llantas.forEach((l) => { try { resaltado.removeMesh(l.nodo); } catch (e) {} }); }
function terminarTutorial(texto) { juego.tutorialHecho = true; setTimeout(generarPedidos, 4000); quitarBrillos(); $("tutorial").hidden = true; $("flecha-tut").hidden = true; document.querySelector(".mision").hidden = false; tutPaso = -1; if (texto) aviso(texto, "bien grande"); }
function actualizarTutorial() {
  if (juego.tutorialHecho) return;
  while (TUTORIAL[juego.tutorial].listo()) { juego.tutorial++; aviso("¡Bien hecho!", "bien"); }
  const paso = TUTORIAL[juego.tutorial];
  $("tutorial").hidden = false; document.querySelector(".mision").hidden = true;
  if (tutPaso !== juego.tutorial) {
    tutPaso = juego.tutorial; quitarBrillos();
    $("tut-n").textContent = tutPaso + 1; $("tut-t").textContent = paso.t; $("tut-p").textContent = paso.p; $("tut-ok").hidden = !paso.boton;
    $("tut-puntos").innerHTML = TUTORIAL.map((_, k) => `<i class="${k === tutPaso ? "on" : k < tutPaso ? "ya" : ""}"></i>`).join("");
    if (paso.sel) document.querySelectorAll(paso.sel).forEach((e) => e.classList.add("tut-brillo"));
    if (radialActual) pintarRadial();
  }
  // flecha y brillo dorado sobre la maceta que hay que tocar
  const f = $("flecha-tut");
  if (paso.maceta) {
    let i = juego.plantas.findIndex(Boolean); if (i < 0) i = Math.max(0, juego.macetas.findIndex(Boolean));
    const ll = ref.llantas[i].nodo; if (!resaltado.hasMesh(ll)) try { resaltado.addMesh(ll, BABYLON.Color3.FromHexString("#F5B700")); } catch (e) {}
    const pos = puntoMaceta(i, juego.plantas[i] && juego.plantas[i].tipo === "jitomate" && estadoDe(juego.plantas[i]) === "lista" ? 1.1 : 0.6);
    f.hidden = !!radialActual || !(pos.z > 0 && pos.z < 1); f.style.left = pos.x + "px"; f.style.top = (pos.y - 34) + "px";
  } else f.hidden = true;
  // el cajón y las burbujas se redibujan seguido: se vuelve a poner el brillo en cada cuadro
  if (paso.compra) { const b = document.querySelector(`[data-comprar="${paso.compra}"]`); if (b && !b.classList.contains("tut-brillo")) b.classList.add("tut-brillo"); }
  if (paso.burbuja != null) burbujas[paso.burbuja].el.classList.add("tut-brillo");
}
$("tut-saltar").addEventListener("click", () => terminarTutorial("Tutorial saltado. Sigue las misiones de arriba."));
$("tut-ok").addEventListener("click", () => terminarTutorial("¡Listo! Ahora sigue las misiones de arriba."));

/* ---------- 3.13 Alerta de clima con cuenta regresiva ---------- */
const ALERTAS = {
  helada: { icono: "i-helada", que: "Helada", tip: "Pon la manta térmica o enciende el calefactor antes de la noche." },
  fresco: { icono: "i-helada", que: "Frente frío leve", tip: "Bajará a unos 6 °C: las plantas crecerán lento. La manta ayuda." },
  calor:  { icono: "i-calor",  que: "Ola de calor", tip: "Abre ventanas y lucarna, o pon la malla sombra." },
  viento: { icono: "i-viento", que: "Viento fuerte", tip: "Cierra las ventanas. El polietileno se puede romper: guarda dinero para repararlo." }
};
function revisarAlerta() {
  const el = $("alerta-clima"), seg1x = (24 - horaDia()) / 24 * CONFIG.tiempo.segundosPorDia;
  let A = null, titulo = "";
  if (ALERTAS[juego.pronostico] && seg1x <= CONFIG.dificultad.segundosAviso) {
    A = ALERTAS[juego.pronostico];
    // la primera vez, baja la velocidad a 1× para que dé tiempo de reaccionar
    if (juego.alertaDia !== diaActual()) { juego.alertaDia = diaActual(); if (juego.velocidad > 1) { ponerVelocidad(1); aviso("Bajé la velocidad a 1× para que te prepares.", "", A.icono); } }
    titulo = juego.velocidad ? `${A.que} en ${Math.ceil(seg1x / juego.velocidad)} s` : `${A.que} (juego en pausa)`;
  } else if (ALERTAS[juego.clima] && horaDia() < 9) { A = ALERTAS[juego.clima]; titulo = `${A.que} en curso`; }
  document.body.classList.toggle("con-alerta", !!A);
  if (!A) { el.hidden = true; return; }
  el.hidden = false;
  if (el._clave === titulo) return; el._clave = titulo;
  $("alerta-ic").innerHTML = icono(A.icono, 30); $("alerta-t").textContent = titulo;
  // Fase 2: en invierno la helada es mucho más fuerte y la manta sola no alcanza
  $("alerta-s").textContent = A.que === "Helada" && estacion().id === "invierno" ? "¡Es invierno! La manta sola no basta: enciende el calefactor (y pon la manta)." : A.tip;
}
$("ev-b").addEventListener("click", () => { mercadoTab = "precios"; cajonActual = null; abrirCajon("mercado"); });
$("alerta-b").addEventListener("click", () => abrirRadial(innerWidth / 2, innerHeight / 2, "Invernadero", infoInvernadero(), menuInvernadero(), menuInvernadero));

/* ---------- 3.14 Red de seguridad (apoyo de emergencia) ---------- */
// Si no tienes plantas vivas y no te alcanza ni para la semilla más barata, recibes lo justo para volver a empezar.
function revisarRescate() {
  const R = CONFIG.economia.rescate, barata = Math.min(...Object.values(CONFIG.cultivos).map((c) => c.precio));
  if (juego.plantas.some((p) => p && p.viva) || juego.dinero >= barata || juego.bodega.length) return;   // Paso 3: primero vende lo de la bodega
  if (juego.hora - juego.ultimoRescate < R.cadaHoras) return;
  const falta = barata + (tiene("cimiento") ? 0 : CONFIG.construccion.cimiento.precio) + (juego.macetas.some(Boolean) ? 0 : CONFIG.maceta.precio)
    + (tiene("riego") && juego.agua < CONFIG.agua.goteo ? precioRelleno() : 0);
  const monto = Math.max(R.monto, Math.ceil(falta - juego.dinero));
  juego.ultimoRescate = juego.hora; juego.dinero += monto; pintarEstado();
  flotante("+$" + monto, "#1F7F3A", { x: 150, y: 60 }, "grande");
  aviso(`Apoyo de emergencia: +$${monto} para que vuelvas a sembrar. ¡No te rindas!`, "bien grande", "i-moneda");
  registrar(`Recibiste un apoyo de emergencia de $${monto}.`, "b");
}
