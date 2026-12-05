/* Invernadero Tycoon 3D · js/tablero.js
   v2.3 · TABLERO DE CONTROL tipo «homelab» (STEAM → 🗄 Tablero)
   Igual que quien arma su propio rack de servidores en casa, el estudiante arma el tablero eléctrico del invernadero:
   coloca módulos en un riel DIN (protección, fuente, respaldo, Arduino, relés, salidas, botonera…),
   ve cuánta potencia consume cada uno, si la fuente alcanza y cuántas horas aguanta la batería si se va la luz.
   - Pruebas del tablero: reglas eléctricas básicas que se revisan solas (✓ / ✗).
   - El tablero aparece en 3D junto a la caja del Arduino, con la luz piloto encendida cuando la bomba trabaja.
   - Galería: el diseño se exporta como un código para compartirlo con el grupo y se pueden importar los de los compañeros.
   Script clásico: lo usa steam.js (pestaña «Tablero»); app.js llama a TABLERO.crear3D() y TABLERO.actualizar3D(). */
"use strict";
const TABLERO = (() => {
  const RANURAS = 18;   // un gabinete chico de 18 módulos DIN
  // w = potencia en watts que consume (o que entrega la fuente) · ancho = módulos DIN de 18 mm
  const MODULOS = {
    breaker:    { nombre: "Interruptor termomagnético 2 A", corto: "Breaker", color: "#2B2E30", ancho: 1, w: 0, tipo: "proteccion", info: "Corta la luz si hay un corto o demasiada corriente. Va primero, antes que todo." },
    fuente:     { nombre: "Fuente 12 V · 5 A (60 W)", corto: "Fuente 12 V", color: "#4E5A66", ancho: 3, w: 0, capacidad: 60, tipo: "fuente", info: "Convierte 127 V de la casa en 12 V para el tablero." },
    ups:        { nombre: "Batería de respaldo 12 V · 9 Ah (108 Wh)", corto: "Batería", color: "#2F6B3A", ancho: 3, w: 0, wh: 108, tipo: "respaldo", info: "Como el UPS de un homelab: si se va la luz, el riego sigue funcionando." },
    solar:      { nombre: "Controlador de carga solar", corto: "Solar", color: "#14325E", ancho: 2, w: 0.5, tipo: "carga", info: "Carga la batería con los paneles solares (requiere la mejora de paneles)." },
    arduino:    { nombre: "Arduino UNO (riel DIN)", corto: "Arduino", color: "#00878F", ancho: 3, w: 0.6, tipo: "control", info: "El cerebro: lee los sensores y decide." },
    rele:       { nombre: "Módulo de 2 relés 5 V", corto: "Relés", color: "#2D7FD8", ancho: 2, w: 0.8, tipo: "control", info: "El Arduino no puede mover una bomba directamente: el relé es el interruptor que enciende la carga." },
    sensores:   { nombre: "Bornes de sensores (YL-69 y DHT22)", corto: "Sensores", color: "#7C5CD6", ancho: 1, w: 0.2, tipo: "control", info: "Donde llegan los cables de los sensores." },
    botonera:   { nombre: "Botonera Marcha / Paro + luz piloto", corto: "Botonera", color: "#C8261C", ancho: 2, w: 0.3, tipo: "control", info: "Se desbloquea al completar el reto PLC." , requierePLC: true },
    emergencia: { nombre: "Paro de emergencia (hongo)", corto: "Emergencia", color: "#E8B91A", ancho: 1, w: 0, tipo: "seguridad", info: "Corta todas las salidas de un golpe." },
    bomba:      { nombre: "Salida a la bomba 12 V (18 W)", corto: "Bomba", color: "#3E9BE0", ancho: 1, w: 18, tipo: "carga", info: "Carga: la bomba de riego." },
    ventilador: { nombre: "Salida al ventilador 12 V (6 W)", corto: "Ventilador", color: "#74A8C8", ancho: 1, w: 6, tipo: "carga", info: "Carga: el ventilador del Arduino térmico." },
    calefactor: { nombre: "Calefactor 650 W conectado a la fuente de 12 V", corto: "Calefactor", color: "#FF8A5B", ancho: 2, w: 650, tipo: "carga", info: "¿Se puede? Revísalo con las pruebas del tablero." }
  };
  const estado = () => { if (!juego.tablero) juego.tablero = { modulos: [] }; return juego.tablero; };
  const tieneM = (k) => estado().modulos.includes(k);
  const esc = (t) => (typeof INV !== "undefined" && INV.esc ? INV.esc(t) : String(t));

  /* ---- cálculos eléctricos ---- */
  function calcular() {
    const ms = estado().modulos.map((k) => MODULOS[k]);
    const consumo = ms.reduce((a, m) => a + m.w, 0), cap = ms.filter((m) => m.capacidad).reduce((a, m) => a + m.capacidad, 0);
    const amperes = consumo / 12;
    // autonomía de la batería: la bomba no trabaja todo el tiempo (≈ 10 % del día), el control sí
    const continuo = ms.filter((m) => m.tipo !== "carga").reduce((a, m) => a + m.w, 0), cargas = consumo - continuo;
    const promedio = continuo + cargas * 0.1;
    // con el controlador solar la batería se recarga de día: aguanta el doble
    const autonomia = tieneM("ups") && promedio > 0 ? (MODULOS.ups.wh * 0.8) / promedio * (tieneM("solar") ? 2 : 1) : 0;
    return { consumo, cap, amperes, uso: cap ? consumo / cap * 100 : 0, autonomia, promedio };
  }
  function pruebas() {
    const m = estado().modulos, c = calcular(), cargas = m.filter((k) => ["bomba", "ventilador"].includes(k));
    return [
      { t: "La protección (termomagnético) está en la primera posición", ok: m[0] === "breaker" },
      { t: "Hay fuente de 12 V", ok: tieneM("fuente") },
      { t: `La fuente alcanza: ${c.consumo.toFixed(1)} W de ${c.cap || 0} W (debe usarse menos del 80 %)`, ok: c.cap > 0 && c.consumo <= c.cap * 0.8 },
      { t: "El Arduino está en el tablero y tiene fuente", ok: tieneM("arduino") && tieneM("fuente") },
      { t: "Las cargas (bomba, ventilador) pasan por un relé", ok: cargas.length > 0 && tieneM("rele") },
      { t: "Hay sensores conectados", ok: tieneM("sensores") },
      { t: "Hay paro de emergencia", ok: tieneM("emergencia") },
      { t: "Nada de 127 V ni 650 W en la fuente de 12 V (el calefactor va en su propio circuito)", ok: !tieneM("calefactor") },
      { t: `Respaldo: si se va la luz, el riego sigue al menos 24 h${c.autonomia ? ` (aguanta ${c.autonomia.toFixed(0)} h)` : ""}`, ok: c.autonomia >= 24, extra: true }
    ];
  }

  /* ---- interfaz ---- */
  function htmlRack() {
    const m = estado().modulos; let usadas = 0;
    const piezas = m.map((k, i) => { const d = MODULOS[k]; usadas += d.ancho;
      return `<button class="tab-mod" style="flex:${d.ancho};background:${d.color}" data-tab-quitar="${i}" title="Quitar: ${esc(d.nombre)}"><span>${esc(d.corto)}</span><small>${d.w ? d.w + " W" : d.capacidad ? d.capacidad + " W máx." : ""}</small></button>`; }).join("");
    const libres = Math.max(0, RANURAS - usadas);
    return `<div class="tab-rack" aria-label="Riel DIN del tablero">${piezas}${libres ? `<span class="tab-libre" style="flex:${libres}">${libres} lugar(es) libre(s)</span>` : ""}</div>`;
  }
  function html() {
    const c = calcular(), pr = pruebas(), base = pr.filter((p) => !p.extra), ok = base.filter((p) => p.ok).length;
    const usadas = estado().modulos.reduce((a, k) => a + MODULOS[k].ancho, 0);
    const plcOk = typeof PLC !== "undefined" && PLC.resumen().completo;
    const cat = Object.entries(MODULOS).map(([k, d]) => {
      const bloqueado = (d.requierePLC && !plcOk) || (k === "solar" && !tiene("solar"));
      const puesto = tieneM(k), lleno = usadas + d.ancho > RANURAS;
      return `<button class="tab-cat" data-tab-add="${k}" ${puesto || bloqueado || lleno ? "disabled" : ""} title="${esc(d.info)}"><i style="background:${d.color}"></i><span>${esc(d.nombre)}<small>${puesto ? "ya está en el tablero" : bloqueado ? (d.requierePLC ? "🔒 completa el reto PLC" : "🔒 requiere paneles solares") : lleno ? "no cabe" : esc(d.info)}</small></span></button>`; }).join("");
    return `<p class="nota">Como quien arma su propio <b>homelab</b>: elige cada módulo, colócalo en el riel DIN y revisa si tu tablero es seguro y si la energía alcanza. Toca un módulo del riel para quitarlo.</p>
      <div class="st-card"><b>Tu tablero</b>${htmlRack()}
        <div class="st-chips"><span>Consumo <b>${c.consumo.toFixed(1)} W</b></span><span>Corriente <b>${c.amperes.toFixed(2)} A</b> a 12 V</span><span>Fuente <b>${c.cap ? Math.round(c.uso) + " %" : "—"}</b></span><span>Batería <b>${c.autonomia ? c.autonomia.toFixed(0) + " h" : "—"}</b></span></div>
        <small>P = V × I → I = ${c.consumo.toFixed(1)} W ÷ 12 V = ${c.amperes.toFixed(2)} A. Autonomía = ${MODULOS.ups.wh} Wh × 80 % ÷ ${c.promedio.toFixed(1)} W promedio (la bomba trabaja ≈ 10 % del día).</small></div>
      <div class="st-card"><b>Pruebas del tablero · ${ok} de ${base.length}</b><ul class="st-checks">${pr.map((p) => `<li class="${p.ok ? "st-bien" : "st-mal"}">${p.ok ? "✓" : "✗"} ${p.extra ? "<i>Extra:</i> " : ""}${esc(p.t)}</li>`).join("")}</ul>
        ${ok === base.length ? `<b class="st-bien">✓ ¡Tablero aprobado! Ya se ve en 3D junto a la caja del Arduino.</b>` : ""}</div>
      <div class="st-card"><b>Módulos disponibles</b><div class="tab-catalogo">${cat}</div></div>
      ${htmlGaleria()}`;
  }

  /* ---- galería del grupo: compartir el diseño como un código ---- */
  const CLAVE_GAL = "invernaderoTycoon.galeria";
  const leerGal = () => { try { return JSON.parse(localStorage.getItem(CLAVE_GAL) || "[]"); } catch (e) { return []; } };
  const guardarGal = (l) => { try { localStorage.setItem(CLAVE_GAL, JSON.stringify(l.slice(-30))); } catch (e) {} };
  function miDiseno() {
    const pr = pruebas(), p = typeof PLC !== "undefined" ? PLC.resumen() : null;
    return { alumno: Telemetria.alumno, fecha: new Date().toISOString().slice(0, 10), modulos: estado().modulos.slice(), pruebas: `${pr.filter((x) => x.ok && !x.extra).length}/${pr.filter((x) => !x.extra).length}`,
      plc: p ? p.peldanos : [], cubierta: juego.materiales.cubierta, modulosInv: juego.modulos, macetas: juego.macetas.filter(Boolean).length, cosechas: juego.stats.cosechas };
  }
  const codigo = (d) => "INV1-" + btoa(unescape(encodeURIComponent(JSON.stringify(d))));
  const decodificar = (t) => { try { const s = t.trim(); if (!s.startsWith("INV1-")) return null; const d = JSON.parse(decodeURIComponent(escape(atob(s.slice(5))))); return d && Array.isArray(d.modulos) ? d : null; } catch (e) { return null; } };
  function htmlGaleria() {
    const l = leerGal();
    return `<div class="st-card"><b>Galería del grupo</b><p class="nota">Comparte tu diseño: copia tu código y pásalo a tus compañeros (o al profesor). Pega el código de otros para ver sus tableros aquí.</p>
      <div class="acciones"><button class="boton verde peq" data-gal-copiar>📋 Copiar mi código</button><button class="boton peq" data-gal-descargar>⬇ Descargar mi tarjeta (.json)</button></div>
      <div class="acciones"><input class="st-entrada" id="gal-pegar" placeholder="Pega aquí el código INV1-… de un compañero" aria-label="Código de un compañero"><button class="boton peq" data-gal-importar>Agregar</button></div>
      ${l.length ? `<div class="gal-lista">${l.map((d, i) => `<article class="gal-tarjeta"><b>${esc(d.alumno)}</b><small>${esc(d.fecha)} · pruebas ${esc(d.pruebas)} · ${esc(+d.modulosInv || 1)} módulo(s) · ${esc(+d.macetas || 0)} macetas · ${esc(+d.cosechas || 0)} cosechas</small>
          <div class="tab-mini">${d.modulos.map((k) => MODULOS[k] ? `<i style="background:${MODULOS[k].color}" title="${esc(MODULOS[k].nombre)}"></i>` : "").join("")}</div>
          ${d.plc && d.plc.length ? `<code class="plc-txt">${d.plc.map(esc).join("<br>")}</code>` : ""}<button class="boton peq" data-gal-quitar="${i}">Quitar</button></article>`).join("")}</div>` : `<small>Todavía no hay diseños de compañeros en este navegador.</small>`}</div>`;
  }
  const repintar = () => { if (typeof cajonActual !== "undefined" && cajonActual === "steam") { const c = $("cajon-cuerpo"), y = c.scrollTop; c.innerHTML = html(); c.scrollTop = y; } actualizar3DModulos(); };
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t || !t.closest("#cajon")) return; let x;
    if ((x = t.closest("[data-tab-add]"))) { const k = x.dataset.tabAdd; estado().modulos.push(k);
      try { Telemetria.emitir("objeto_colocado", { paso: 0, piezas: ["tablero:" + k], orden_correcto: k !== "calefactor", costo: 0 }); } catch (er) {}
      return repintar(); }
    if ((x = t.closest("[data-tab-quitar]"))) { estado().modulos.splice(+x.dataset.tabQuitar, 1); return repintar(); }
    if (t.closest("[data-gal-copiar]")) { const c = codigo(miDiseno());
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => aviso("Código copiado: pégalo en el chat del grupo.", "bien"), () => { prompt("Copia tu código:", c); }); return; }
    if (t.closest("[data-gal-descargar]")) return descargarArchivo(`tablero-${Telemetria.alumno}.json`, JSON.stringify(miDiseno(), null, 2));
    if (t.closest("[data-gal-importar]")) { const d = decodificar($("gal-pegar").value || ""); if (!d) { aviso("Ese código no es válido. Debe empezar con INV1-.", "mal"); return; }
      const l = leerGal(); l.push(d); guardarGal(l); aviso(`Se agregó el diseño de ${d.alumno}.`, "bien"); return repintar(); }
    if ((x = t.closest("[data-gal-quitar]"))) { const l = leerGal(); l.splice(+x.dataset.galQuitar, 1); guardarGal(l); return repintar(); }
  });

  /* ---- tablero en 3D junto a la caja del Arduino ---- */
  const T3 = { nodo: null, mods: [], piloto: null, matPiloto: null, puerta: null, clave: "" };
  function crear3D() {
    const MB = BABYLON.MeshBuilder, n = new BABYLON.TransformNode("tablero3d", scene);
    n.position.set(-2.1, Y0, 0.02); T3.nodo = n;   // al oeste de la caja del Arduino, con la puerta hacia la cámara
    const gab = M.pbr("gabineteM", { color: "#C9CDD1", metal: 0.6, rugoso: 0.35 });
    const fondo = MB.CreateBox("gabinete", { width: 0.46, height: 0.5, depth: 0.03 }, scene); fondo.parent = n; fondo.position.set(0, 0.95, 0.07); fondo.material = gab;
    [[-0.23, 0], [0.23, 0]].forEach(([x]) => { const l = MB.CreateBox("lado", { width: 0.012, height: 0.5, depth: 0.15 }, scene); l.parent = n; l.position.set(x, 0.95, 0); l.material = gab; });
    [0.7, 1.2].forEach((y) => { const t = MB.CreateBox("tapa", { width: 0.46, height: 0.012, depth: 0.15 }, scene); t.parent = n; t.position.set(0, y, 0); t.material = gab; });
    const riel = MB.CreateBox("rielDIN", { width: 0.42, height: 0.035, depth: 0.01 }, scene); riel.parent = n; riel.position.set(0, 0.97, 0.05); riel.material = M.acero;
    const poste = MB.CreateCylinder("posteTab", { diameter: 0.05, height: 0.7 }, scene); poste.parent = n; poste.position.set(0, 0.35, 0.09); poste.material = M.acero;
    // puerta abierta con ventana
    const piv = new BABYLON.TransformNode("bisagraTab", scene); piv.parent = n; piv.position.set(-0.23, 0.95, -0.075); piv.rotation.y = -1.9;
    const puerta = MB.CreateBox("puertaTab", { width: 0.46, height: 0.5, depth: 0.01 }, scene); puerta.parent = piv; puerta.position.x = 0.23; puerta.material = gab;
    T3.matPiloto = M.pbr("pilotoTab", { color: "#1D3A24", brillo: "#000000" });
    const pil = MB.CreateSphere("pilotoTab", { diameter: 0.035, segments: 12 }, scene); pil.parent = n; pil.position.set(0.15, 1.15, -0.06); pil.material = T3.matPiloto; T3.piloto = pil;
    mallasDe(n).forEach((m) => { m.receiveShadows = true; sombras.addShadowCaster(m); });
    registrarClic(mallasDe(n), { color: "#7C5CD6", pista: () => ["Tablero de control", `${estado().modulos.length} módulos · ${calcular().consumo.toFixed(1)} W. Clic para armarlo.`],
      alClic: () => { cajonActual = null; STEAM.abrir(null, "tablero"); } });
    n.setEnabled(false);
  }
  function actualizar3DModulos() {
    if (!T3.nodo) return;
    const m = estado().modulos, clave = m.join(",");
    if (clave === T3.clave) return; T3.clave = clave;
    T3.mods.forEach((x) => x.dispose()); T3.mods = [];
    let x0 = -0.2;
    m.forEach((k) => { const d = MODULOS[k], w = d.ancho * 0.4 / RANURAS;   // el riel 3D mide 0.4 m
      const caja = BABYLON.MeshBuilder.CreateBox("mod_" + k, { width: w - 0.003, height: 0.1, depth: 0.06 }, scene); caja.parent = T3.nodo;
      caja.position.set(x0 + w / 2, 0.97, 0.02); caja.material = M["mod_" + k] || (M["mod_" + k] = M.pbr("mod_" + k, { color: d.color, rugoso: 0.45 })); caja.isPickable = true;
      x0 += w; T3.mods.push(caja); });
  }
  function actualizar3D() {
    if (!T3.nodo) return;
    const visible = tiene("cimiento") && estado().modulos.length > 0;
    if (T3.nodo.isEnabled() !== visible) T3.nodo.setEnabled(visible);
    if (!visible) return;
    actualizar3DModulos();
    // luz piloto: verde cuando la bomba riega (minijuego, goteo automático o simulador PLC)
    const riega = (typeof riego !== "undefined" && riego.activo) || (ref.goteo || []).some((p) => p.emitRate > 0) || (typeof PLC !== "undefined" && PLC.bombaEncendida());
    T3.piloto.setEnabled(tieneM("botonera"));
    T3.matPiloto.emissiveColor = riega ? LIN("#3BFF6A") : BABYLON.Color3.Black();
    T3.matPiloto.albedoColor = riega ? LIN("#3BFF6A") : LIN("#1D3A24");
  }
  const resumen = () => { const pr = pruebas().filter((p) => !p.extra), c = calcular(); return { modulos: estado().modulos.map((k) => MODULOS[k].corto), ok: pr.filter((p) => p.ok).length, total: pr.length, consumo: c.consumo, autonomia: c.autonomia }; };
  return { html, crear3D, actualizar3D, resumen, clave: () => estado().modulos.join(",") + leerGal().length, _calcular: calcular, _pruebas: pruebas };
})();
