/* Invernadero Tycoon 3D · js/construccion.js
   Menú Construir por pestañas, árbol tecnológico, zonas 3D y automatizaciones.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.22 JUEGAZO · Paso 2: menú «Construir» por pestañas ---------- */
let construirCat = "estructura", ramaTec = "agricultura";
const catDe = (k) => k === "expandir" ? "estructura" : k === "color" || String(k).startsWith("deco:") ? "decoracion" : (CONFIG.construccion[k] || {}).cat;
const enLista = (cat) => LISTA_CONSTRUIR[cat];
function htmlConstruir() {
  const cat = construirCat, lista = enLista(cat);
  const hechos = lista.filter((k) => !k.startsWith("deco:") && k !== "color" && k !== "expandir" && tiene(k)).length;
  const enc = cat === "decoracion"
    ? `<p class="nota">Decoración: solo estética, pero cada adorno suma <b>atractivo</b> y los clientes pagan más en los pedidos. Atractivo actual: <b>${atractivo()}</b> (+${Math.round(bonoAtractivo() * 100)} % en pedidos, máx. 20 %).</p>`
    : `<p class="nota">${CATS_CONSTRUCCION[cat].icono} ${CATS_CONSTRUCCION[cat].nombre}: ${hechos} construidos. Las tarjetas con 🔒 se desbloquean al subir de nivel (eres Nivel ${juego.nivel}).</p>`;
  return enc + `<div class="lista-construir">` + lista.map(htmlConstruccion).join("") + `</div>`;
}
function htmlConstruccion(k) {
  if (k === "expandir") {
    const max = juego.modulos >= MAX_MOD, precio = CONFIG.expansiones[juego.modulos - 1];
    return `<div class="item ${max ? "hecho" : ""}" data-item="expandir"><span class="ico" style="background:#DCF2DE">${icono("i-expandir", 34)}</span><div><b>Expandir invernadero</b><p>Agrega un módulo con 2 macetas más (${lugares()}/8). La estructura que ya tienes se construye también.</p><div class="acciones">${max ? "<span class='nota'>Tamaño máximo</span>" : `<button class="boton verde peq" data-comprar="expandir" ${tiene("cimiento") && juego.dinero >= precio ? "" : "disabled"}>Expandir · $${precio}</button>${faltaTxt(precio)}`}</div></div></div>`;
  }
  if (k === "color") return `<div class="item"><span class="ico" style="background:#F6F2FF">${icono("i-llanta", 34)}</span><div><b>Color de las macetas</b><p>Pinta todas las macetas ($${CONFIG.decoracion.precioColor} cada cambio).</p><div class="muestras">${Object.entries(CONFIG.decoracion.colores).map(([kk, c]) => `<button class="muestra" data-pintar="${kk}" title="${c.nombre}" aria-pressed="${juego.colorMacetas === kk}" style="background:${c.hex || "#2A2A2E"}"></button>`).join("")}</div></div></div>`;
  if (k.startsWith("deco:")) {
    const t = k.slice(5), it = CONFIG.decoracion.items[t], n = juego.deco.filter((d) => d.tipo === t).length, bloq = it.nivel > juego.nivel;
    return `<div class="item ${bloq ? "bloq" : ""}" data-item="deco_${t}"><span class="ico" style="background:#F6F2FF">${bloq ? "🔒" : icono(it.icono, 34)}</span><div><b>${it.nombre}</b><p>${it.desc}${n ? ` Colocados: ${n}.` : ""}</p><span class="efecto">✦ +${it.atractivo} de atractivo</span><div class="acciones">${bloq ? `<span class="candado">🔒 Requiere Nivel ${it.nivel}</span>` : `<button class="boton verde peq" data-deco="${t}" ${juego.dinero < it.precio ? "disabled" : ""}>Colocar · $${it.precio}</button>${faltaTxt(it.precio)}`}</div></div></div>`;
  }
  const c = CONFIG.construccion[k], hecho = tiene(k), req = requisito(k), bloq = (c.nivel || 1) > juego.nivel;
  let acciones = "";
  if (hecho) acciones = `<span class="nota">✓ ${c.opciones ? c.opciones[juego.materiales[k]].nombre : c.zona ? "Zona construida" : "Instalado"}</span>`;
  else if (bloq) acciones = `<span class="candado">🔒 Requiere Nivel ${c.nivel}</span>`;
  else if (req) acciones = `<span class="nota">Necesitas: ${req}</span>`;
  else if (c.opciones) acciones = Object.entries(c.opciones).map(([o, v]) => `<button class="boton verde peq" data-comprar="${k}" data-op="${o}" ${juego.dinero < v.precio ? "disabled" : ""}>${v.nombre} · $${v.precio}</button>`).join("") + faltaTxt(Math.min(...Object.values(c.opciones).map((v) => v.precio)));
  else acciones = `<button class="boton verde peq" data-comprar="${k}" ${juego.dinero < c.precio ? "disabled" : ""}>${c.zona ? "Construir zona" : "Comprar"} · $${c.precio}</button>` + faltaTxt(c.precio);
  let extra = "";
  if (hecho && k === "arduinoRiego" && STEAM.programa()) extra = `<div class="nota">🧩 Usa tu programa de bloques (fase T):<br>${STEAM.programa().map((b) => INV.esc(INV.bloques.textoPlano(b))).join("<br>")}</div>`;
  else if (hecho && k === "arduinoRiego") extra = `<div class="ajuste"><label for="u-riego">Regar cuando la tierra baje de</label><output>${juego.umbralRiego} %</output><input type="range" id="u-riego" min="20" max="70" value="${juego.umbralRiego}" data-umbral="umbralRiego"></div>`;
  if (hecho && k === "arduinoTermico") extra = `<div class="ajuste"><label for="u-temp">Ventilar arriba de</label><output>${juego.umbralTemp} °C</output><input type="range" id="u-temp" min="20" max="35" value="${juego.umbralTemp}" data-umbral="umbralTemp"></div>`;
  if (hecho && k === "dron") extra = `<div class="acciones"><button class="boton peq" data-dron="toggle">${juego.dronActivo ? "Pausar dron" : "Encender dron"}</button>${Object.entries(CONFIG.cultivos).filter(([ck]) => desbloqueada(ck)).map(([ck, cc]) => `<button class="boton peq" data-dron="${ck}" style="${juego.semillaDron === ck ? "border-color:var(--hoja)" : ""}">${cc.nombre}</button>`).join("")}</div>`;
  const efecto = c.efecto ? `<span class="efecto">✦ ${textoEfecto(c)}</span>` : "";
  return `<div class="item ${hecho ? "hecho" : bloq || req ? "bloq" : ""} ${c.zona ? "zona" : ""}" data-item="${k}"><span class="ico" style="background:${c.color}">${bloq && !hecho ? "🔒" : icono(c.icono, 34)}</span><div><b>${c.nombre}</b>${c.zona ? `<span class="etq-zona">Zona 3D</span>` : ""}<p>${c.desc}</p>${efecto}${c.fuente ? `<span class="fuente">Fuente: ${c.fuente}</span>` : ""}<div class="acciones">${acciones}</div>${extra}</div></div>`;
}

/* ---------- 3.23 JUEGAZO · Paso 2: Árbol tecnológico (3 ramas, nodos unidos por líneas) ---------- */
const nombreReq = (r) => (CONFIG.construccion[r] || TECNOLOGIAS[r] || { nombre: r }).nombre;
const requisitosTec = (k) => TECNOLOGIAS[k].requiere.filter((r) => !tiene(r)).map(nombreReq);
function estadoTec(k) {
  const t = TECNOLOGIAS[k];
  if (tiene(k)) return "hecho";
  if (t.nivel > juego.nivel || requisitosTec(k).length) return "bloq";
  return "disponible";
}
function htmlArbol() {
  const R = RAMAS[ramaTec], lista = Object.entries(TECNOLOGIAS).filter(([, t]) => t.rama === ramaTec);
  const filas = [...new Set(lista.map(([, t]) => t.fila))].sort((a, b) => a - b), hechas = lista.filter(([k]) => tiene(k)).length;
  const total = Object.keys(TECNOLOGIAS).length, todas = Object.keys(TECNOLOGIAS).filter(tiene).length;
  const nodo = ([k, t]) => {
    const est = estadoTec(k), faltan = requisitosTec(k);
    const pie = est === "hecho" ? `<span class="tt-ok">✓ Investigada</span>`
      : t.nivel > juego.nivel ? `<span class="candado">🔒 Nivel ${t.nivel}</span>`
      : faltan.length ? `<span class="tt-falta">🔒 Necesitas: ${faltan.join(" y ")}</span>`
      : `<button class="boton verde peq" data-tec="${k}" ${juego.dinero < t.precio ? "disabled" : ""}>Investigar · $${t.precio}</button>`;
    const misma = t.requiere.filter((r) => TECNOLOGIAS[r] && TECNOLOGIAS[r].rama === t.rama);
    return `<div class="tt-nodo ${est}" data-nodo="${k}" data-req="${misma.join(",")}"><div class="cab"><span class="emo-n">${est === "bloq" && t.nivel > juego.nivel ? "🔒" : t.icono}</span><b>${t.nombre}</b></div><p>${t.desc}</p><span class="efecto">✦ ${textoEfecto(t)}</span>${pie}</div>`;
  };
  return `<div class="tt-resumen" style="--rama:${R.color};--rama-claro:${R.claro}"><span class="emo-n">${R.icono}</span><div><b>${R.nombre}: ${hechas} de ${lista.length} investigadas</b><p>${R.desc} Cada mejora cuesta dinero y pide un nivel o la mejora de arriba. En total: ${todas}/${total}.</p></div></div>`
    + `<div class="tt-arbol" style="--rama:${R.color};--rama-claro:${R.claro}"><svg class="tt-lineas" aria-hidden="true"></svg>`
    + filas.map((f) => `<div class="tt-fila"><span class="tt-escalon">${f}</span>${lista.filter(([, t]) => t.fila === f).map(nodo).join("")}</div>`).join("") + `</div>`;
}
// Dibuja las líneas que unen cada mejora con la que la desbloquea (verde = ya investigada)
function dibujarLineasArbol() {
  const arbol = document.querySelector("#cajon-cuerpo .tt-arbol"); if (!arbol) return;
  const svg = arbol.querySelector(".tt-lineas"), base = arbol.getBoundingClientRect(), color = RAMAS[ramaTec].color;
  svg.setAttribute("width", arbol.scrollWidth); svg.setAttribute("height", arbol.scrollHeight);
  let html = "";
  arbol.querySelectorAll(".tt-nodo[data-req]").forEach((n) => {
    if (!n.dataset.req) return;
    const b = n.getBoundingClientRect();
    n.dataset.req.split(",").forEach((r) => {
      const p = arbol.querySelector(`[data-nodo="${r}"]`); if (!p) return;
      const a = p.getBoundingClientRect(), x1 = a.left + a.width / 2 - base.left, y1 = a.bottom - base.top, x2 = b.left + b.width / 2 - base.left, y2 = b.top - base.top, my = (y1 + y2) / 2;
      const ok = tiene(r);
      html += `<path d="M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}" stroke="${ok ? color : "#C3CABD"}" ${ok ? "" : 'stroke-dasharray="6 5"'}/>`;
    });
  });
  svg.innerHTML = html;
}
addEventListener("resize", () => { if (cajonActual === "tecnologia") dibujarLineasArbol(); });
function comprarTecnologia(k, origen) {
  const t = TECNOLOGIAS[k]; if (!t || tiene(k)) return;
  if (t.nivel > juego.nivel) { aviso(`🔒 ${t.nombre} requiere Nivel ${t.nivel}.`, "mal"); return; }
  const faltan = requisitosTec(k); if (faltan.length) { aviso("Primero necesitas: " + faltan.join(" y "), "mal"); return; }
  if (!cobrar(t.precio, origen)) return;
  juego.construido[k] = true;
  if (piezasDe(k).length) { animarSistema(k, [...Array(juego.modulos).keys(), "base", "fin"]); luego(2.5, () => camaraA(vistaGeneral(), 1.5)); }
  if (t.efecto && t.efecto.pronostico && !juego.pronostico2) juego.pronostico2 = sortearClima(diaActual() + 2);
  registrar(`🔬 Investigación completada (${RAMAS[t.rama].nombre}): ${t.nombre}. Efecto: ${textoEfecto(t)}.`, "b");
  aviso(`¡Tecnología desbloqueada: ${t.nombre}! ${textoEfecto(t)}.`, "bien grande");
  if (!reduceMotion) estallido(V3(-0.6, 1.6, 0));
}

/* ---------- 3.24 JUEGAZO · Paso 2: zonas 3D (huerto, flores, hidroponía, exóticas y domo) ---------- */
const zonasMallas = new Map();
const zonasConstruidas = () => Object.keys(CONFIG.construccion).filter((k) => CONFIG.construccion[k].zona && tiene(k));
const dentroDeZona = (x, z, margen = 0.15) => zonasConstruidas().some((k) => { const Z = CONFIG.construccion[k].zona; return Math.abs(x - Z.x) < Z.ancho / 2 + margen && Math.abs(z - Z.z) < Z.fondo / 2 + margen; });
function matZona(nombre, o) { return M[nombre] || (M[nombre] = M.pbr(nombre, o)); }
function crearZona(k, animar) {
  const c = CONFIG.construccion[k], Z = c.zona, MB = BABYLON.MeshBuilder;
  const n = new BABYLON.TransformNode("zona_" + k, scene); n.position.set(Z.x, 0, Z.z);
  const hijo = (m, x, y, z) => { m.parent = n; m.position.set(x, y, z); return m; };
  const vidrio = matZona("vidrioZona", { color: "#DDF2FF", alfa: 0.22, rugoso: 0.05, dobleCara: true });
  const marco = matZona("marcoZona", { color: "#E8ECEF", metal: 0.8, rugoso: 0.35 });
  const hojaM = matZona("hojaZona", { color: "#3E8E35", rugoso: 0.7 });
  const hojaOsc = matZona("hojaZonaOsc", { color: "#2B6A2A", rugoso: 0.7 });
  // piso
  const piso = hijo(Z.tipo === "domo" ? MB.CreateCylinder("pisoZona", { diameter: Z.ancho, height: 0.06, tessellation: 24 }, scene) : MB.CreateBox("pisoZona", { width: Z.ancho, height: 0.06, depth: Z.fondo }, scene), 0, 0.03, 0);
  piso.material = Z.tipo === "huerto" ? M.composta : M.concreto;
  const planta = (x, z, tam, col, y = 0.06) => { const h = hijo(MB.CreateSphere("plantaZona", { diameter: tam, segments: 8 }, scene), x, y + tam * 0.4, z); h.scaling.y = 0.75; h.material = col; return h; };
  const fruto = (x, y, z, hex, d = 0.05) => { const f = hijo(MB.CreateSphere("frutoZona", { diameter: d, segments: 6 }, scene), x, y, z); f.material = matZona("fruto" + hex, { color: hex, rugoso: 0.35 }); };
  // caja de vidrio con marco metálico (para hidroponía y exóticas)
  const cajaVidrio = (alto, tinte) => {
    const w = Z.ancho - 0.2, d = Z.fondo - 0.2, mv = tinte ? matZona("vidrio" + tinte, { color: tinte, alfa: 0.3, rugoso: 0.05, dobleCara: true }) : vidrio;
    [[0, alto / 2, d / 2, w, alto, 0], [0, alto / 2, -d / 2, w, alto, 0], [w / 2, alto / 2, 0, d, alto, Math.PI / 2], [-w / 2, alto / 2, 0, d, alto, Math.PI / 2]].forEach(([x, y, z, a, h, r]) => { const p = hijo(MB.CreatePlane("paredZona", { width: a, height: h }, scene), x, y + 0.06, z); p.rotation.y = r; p.material = mv; });
    const techo = hijo(MB.CreatePlane("techoZona", { width: w, height: d }, scene), 0, alto + 0.06, 0); techo.rotation.x = Math.PI / 2; techo.material = mv;
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([x, z]) => { hijo(MB.CreateBox("posteZona", { width: 0.04, height: alto, depth: 0.04 }, scene), x, alto / 2 + 0.06, z).material = marco; });
    [[0, -d / 2, w, 0], [0, d / 2, w, 0], [-w / 2, 0, d, Math.PI / 2], [w / 2, 0, d, Math.PI / 2]].forEach(([x, z, l, r]) => { const v = hijo(MB.CreateBox("vigaZona", { width: l, height: 0.04, depth: 0.04 }, scene), x, alto + 0.06, z); v.rotation.y = r; v.material = marco; });
  };
  if (Z.tipo === "huerto") {
    // cerca baja de tablas y 3 surcos con lechugas y jitomates
    [[0, -Z.fondo / 2, Z.ancho, 0], [0, Z.fondo / 2, Z.ancho, 0], [-Z.ancho / 2, 0, Z.fondo, Math.PI / 2], [Z.ancho / 2, 0, Z.fondo, Math.PI / 2]].forEach(([x, z, l, r]) => { const t = hijo(MB.CreateBox("cercaZona", { width: l, height: 0.18, depth: 0.04 }, scene), x, 0.12, z); t.rotation.y = r; t.material = M.estructura; });
    [-0.55, 0, 0.55].forEach((z, fila) => { hijo(MB.CreateBox("surco", { width: Z.ancho - 0.3, height: 0.08, depth: 0.32 }, scene), 0, 0.08, z).material = M.composta;
      for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.36; planta(x, z, fila === 1 ? 0.2 : 0.24, fila === 1 ? hojaOsc : hojaM, 0.1); if (fila === 1) { fruto(x + 0.05, 0.27, z - 0.06, "#D9372A"); fruto(x - 0.05, 0.24, z + 0.05, "#D9372A"); } } });
  } else if (Z.tipo === "flores") {
    // túnel (medio cilindro) con cubierta rosada y dos filas de flores de colores
    const tunel = hijo(MB.CreateCylinder("tunelZona", { diameter: Z.fondo - 0.1, height: Z.ancho - 0.15, arc: 0.5, tessellation: 28, enclose: false, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene), 0, 0.06, 0);
    tunel.rotation.z = Math.PI / 2; tunel.rotation.x = Math.PI / 2;   // eje a lo largo de X y el medio cilindro hacia arriba tunel.material = matZona("vidrioRosa", { color: "#E98BB4", alfa: 0.38, rugoso: 0.45, dobleCara: true });
    for (let a = 0; a <= 4; a++) { const arco = hijo(MB.CreateTorus("arcoZona", { diameter: Z.fondo - 0.1, thickness: 0.03, tessellation: 28 }, scene), -Z.ancho / 2 + 0.1 + a * (Z.ancho - 0.2) / 4, 0.06, 0); arco.rotation.z = Math.PI / 2; arco.material = marco; }
    const colores = ["#F28AB2", "#F5C518", "#B48AF2", "#FF6B5A", "#FFFFFF"];
    [-0.4, 0.4].forEach((z) => { for (let i = 0; i < 9; i++) { const x = -0.95 + i * 0.24; hijo(MB.CreateCylinder("talloZona", { diameter: 0.015, height: 0.28 }, scene), x, 0.2, z).material = hojaM; fruto(x, 0.36, z, colores[(i + (z > 0 ? 2 : 0)) % colores.length], 0.09); } });
  } else if (Z.tipo === "hidro") {
    cajaVidrio(1.15);
    // mesas con tubos de PVC y lechugas en los agujeros
    [-0.45, 0, 0.45].forEach((z) => { const tubo = hijo(MB.CreateCylinder("tuboHidro", { diameter: 0.11, height: Z.ancho - 0.5 }, scene), 0, 0.55, z); tubo.rotation.z = Math.PI / 2; tubo.material = M.pvc;
      [-0.7, 0.7].forEach((x) => { hijo(MB.CreateBox("pataHidro", { width: 0.04, height: 0.5, depth: 0.04 }, scene), x, 0.3, z).material = marco; });
      for (let i = 0; i < 6; i++) planta(-0.75 + i * 0.3, z, 0.17, i % 2 ? hojaM : matZona("hojaClara", { color: "#7BC74D", rugoso: 0.6 }), 0.55); });
    const deposito = hijo(MB.CreateCylinder("depositoHidro", { diameter: 0.32, height: 0.4 }, scene), Z.ancho / 2 - 0.3, 0.26, -Z.fondo / 2 + 0.3); deposito.material = matZona("aguaAzul", { color: "#2D9CDB", rugoso: 0.2, alfa: 0.75 });
  } else if (Z.tipo === "exoticas") {
    cajaVidrio(1.3, "#9F8CFF");
    // plantas raras: hongos que brillan, cactus dorados y flores de fuego
    [[-0.6, -0.45], [0.1, -0.5], [0.65, -0.3], [-0.3, 0.4], [0.5, 0.45]].forEach(([x, z], j) => {
      if (j % 3 === 0) { hijo(MB.CreateCylinder("pieHongo", { diameter: 0.06, height: 0.22 }, scene), x, 0.17, z).material = matZona("pieHongo", { color: "#F2E9D8", rugoso: 0.6 }); const s = hijo(MB.CreateSphere("sombreroHongo", { diameter: 0.28, slice: 0.5 }, scene), x, 0.27, z); s.material = matZona("hongoLuz", { color: "#5FE0FF", brillo: "#2BC8FF", rugoso: 0.4 }); }
      else if (j % 3 === 1) { const ca = hijo(MB.CreateCapsule("cactusZona", { radius: 0.08, height: 0.5 }, scene), x, 0.31, z); ca.material = matZona("cactusOro", { color: "#E8B91A", metal: 0.6, rugoso: 0.3 }); }
      else { hijo(MB.CreateCylinder("talloFuego", { diameter: 0.02, height: 0.4 }, scene), x, 0.26, z).material = hojaOsc; const f = hijo(MB.CreatePolyhedron("florFuego", { type: 2, size: 0.08 }, scene), x, 0.5, z); f.material = matZona("fuego", { color: "#FF6A1A", brillo: "#FF4A00", rugoso: 0.4 }); }
    });
  } else if (Z.tipo === "domo") {
    // cúpula geodésica: icosfera facetada (vidrio) + la misma figura en alambre (el marco de triángulos)
    const r = Z.ancho / 2 - 0.05;
    const domo = hijo(MB.CreateIcoSphere("domoVidrio", { radius: r, subdivisions: 2, flat: true }, scene), 0, 0.02, 0); domo.material = matZona("vidrioDomo", { color: "#D6F4FF", alfa: 0.2, rugoso: 0.05, dobleCara: true });
    const malla = hijo(MB.CreateIcoSphere("domoMarco", { radius: r + 0.005, subdivisions: 2, flat: true }, scene), 0, 0.02, 0);
    if (!M.domoMarco) { M.domoMarco = new BABYLON.StandardMaterial("domoMarcoM", scene); M.domoMarco.wireframe = true; M.domoMarco.emissiveColor = new BABYLON.Color3(0.85, 0.9, 0.95); M.domoMarco.disableLighting = true; }
    malla.material = M.domoMarco;
    // árbol tropical con frutos
    hijo(MB.CreateCylinder("troncoDomo", { diameterTop: 0.08, diameterBottom: 0.14, height: 0.9 }, scene), 0, 0.5, 0).material = M.estructura;
    [[0, 1.0, 0, 0.6], [0.25, 0.85, 0.1, 0.4], [-0.22, 0.88, -0.1, 0.42]].forEach(([x, y, z, d]) => { hijo(MB.CreateIcoSphere("copaDomo", { radius: d / 2, subdivisions: 2 }, scene), x, y, z).material = hojaM; });
    [[0.18, 0.8, -0.18], [-0.2, 0.75, 0.15], [0.05, 0.78, 0.25], [0.28, 0.95, 0.05]].forEach(([x, y, z]) => fruto(x, y, z, "#FFB020", 0.08));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; planta(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.22, i % 2 ? hojaM : hojaOsc); }
  }
  // letrero de madera con el nombre de la zona (al frente, mirando a la cámara)
  const tx = new BABYLON.DynamicTexture("letreroZona_" + k, { width: 512, height: 96 }, scene, true);
  { const g = tx.getContext(); g.fillStyle = "#FFF1C2"; g.fillRect(0, 0, 512, 96); g.strokeStyle = "#8A6400"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88); g.fillStyle = "#22301C"; g.font = "bold 44px Arial"; g.textAlign = "center"; g.fillText(c.nombre, 256, 64); tx.update(); }
  const zf = Z.tipo === "domo" ? -Z.ancho / 2 - 0.15 : -Z.fondo / 2 - 0.12;
  hijo(MB.CreateBox("posteLetrero", { width: 0.04, height: 0.5, depth: 0.04 }, scene), 0, 0.25, zf).material = M.estructura;
  const cartel = hijo(MB.CreatePlane("letreroZona", { width: 0.9, height: 0.17, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene), 0, 0.52, zf - 0.025); cartel.material = M.pbr("letreroZonaM_" + k, { tex: tx, rugoso: 0.7, dobleCara: true });
  mallasDe(n).forEach((m) => { m.isPickable = false; m.receiveShadows = true; if (!(m.material && m.material.alpha < 1) && m.material !== M.domoMarco) sombras.addShadowCaster(m); });
  zonasMallas.set(k, n);
  if (animar) {
    if (!reduceMotion) { n.scaling.setAll(0.01); tween(0.6, 1.0, (e) => n.scaling.setAll(Math.max(0.01, e)), { ease: EASE.resorte }); luego(0.7, () => nube(V3(Z.x, 0.2, Z.z), { tam: 1.6 })); }
    // la cámara vuela a la zona nueva y luego regresa a la vista general
    camaraA({ alpha: -Math.PI / 2 + 0.35, beta: 0.95, radio: 5.2, objetivo: V3(Z.x, 0.4, Z.z) }, 1.3);
    luego(4.2, () => camaraA(vistaGeneral(), 1.6));
    // si había adornos donde va la zona, se quitan (te devuelve la mitad)
    juego.deco.filter((d) => dentroDeZona(d.x, d.z, 0.05)).forEach((d) => quitarDeco(d.x, d.z));
  }
}
/* ---------- 3.24b Modelos 3D de la decoración nueva (caben en una celda de 0.5 m) ---------- */
function decoNueva(tipo, n, lista) {
  const MB = BABYLON.MeshBuilder;
  const pieza = (m, x, y, z, mat) => { m.parent = n; m.position.set(x, y, z); m.material = mat; lista.push(m); return m; };
  const mat = (nombre, o) => matZona("deco_" + nombre, o);
  const verde = mat("verde", { color: "#3E8E35", rugoso: 0.7 }), piedraM = M.piedra, madera = M.estructura;
  if (tipo === "espantapajaros") {
    pieza(MB.CreateCylinder("palo", { diameter: 0.03, height: 0.7 }, scene), 0, 0.35, 0, madera);
    const brazos = pieza(MB.CreateCylinder("brazos", { diameter: 0.025, height: 0.42 }, scene), 0, 0.5, 0, madera); brazos.rotation.z = Math.PI / 2;
    pieza(MB.CreateBox("camisa", { width: 0.2, height: 0.22, depth: 0.08 }, scene), 0, 0.45, 0, mat("camisa", { color: "#C8261C", rugoso: 0.8 }));
    pieza(MB.CreateSphere("cabeza", { diameter: 0.12, segments: 8 }, scene), 0, 0.64, 0, mat("paja", { color: "#E8C46A", rugoso: 0.9 }));
    pieza(MB.CreateCylinder("sombrero", { diameterTop: 0.06, diameterBottom: 0.2, height: 0.07 }, scene), 0, 0.72, 0, mat("sombrero", { color: "#8A6400", rugoso: 0.8 }));
  } else if (tipo === "fuente") {
    pieza(MB.CreateCylinder("pilaF", { diameter: 0.42, height: 0.12, tessellation: 20 }, scene), 0, 0.06, 0, piedraM);
    pieza(MB.CreateCylinder("aguaF", { diameter: 0.36, height: 0.02, tessellation: 20 }, scene), 0, 0.12, 0, mat("agua", { color: "#3BA7E6", rugoso: 0.05, brillo: "#0A3550" }));
    pieza(MB.CreateCylinder("columnaF", { diameter: 0.06, height: 0.3 }, scene), 0, 0.27, 0, piedraM);
    pieza(MB.CreateCylinder("tazaF", { diameterTop: 0.2, diameterBottom: 0.06, height: 0.06, tessellation: 16 }, scene), 0, 0.44, 0, piedraM);
  } else if (tipo === "arbolito") {
    pieza(MB.CreateCylinder("troncoA", { diameterTop: 0.04, diameterBottom: 0.07, height: 0.45 }, scene), 0, 0.22, 0, madera);
    pieza(MB.CreateIcoSphere("copaA", { radius: 0.2, subdivisions: 2 }, scene), 0, 0.55, 0, verde);
    pieza(MB.CreateIcoSphere("copaB", { radius: 0.13, subdivisions: 2 }, scene), 0.1, 0.45, 0.05, verde);
    [[0.12, 0.52, -0.1], [-0.13, 0.5, 0.06], [0.02, 0.62, 0.15]].forEach(([x, y, z]) => pieza(MB.CreateSphere("frutaA", { diameter: 0.05, segments: 6 }, scene), x, y, z, mat("roja", { color: "#D9372A", rugoso: 0.35 })));
  } else if (tipo === "colmena") {
    pieza(MB.CreateBox("baseC", { width: 0.28, height: 0.12, depth: 0.22 }, scene), 0, 0.06, 0, madera);
    ["#F5C518", "#FFFFFF", "#F5C518"].forEach((c, k) => pieza(MB.CreateBox("cajaC", { width: 0.26, height: 0.1, depth: 0.2 }, scene), 0, 0.17 + k * 0.1, 0, mat("colmena" + c, { color: c, rugoso: 0.7 })));
    pieza(MB.CreateBox("techoC", { width: 0.3, height: 0.03, depth: 0.24 }, scene), 0, 0.46, 0, mat("techoC", { color: "#7A5A3A", rugoso: 0.8 }));
  } else if (tipo === "pergola") {
    [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => pieza(MB.CreateBox("posteP", { width: 0.035, height: 0.7, depth: 0.035 }, scene), x, 0.35, z, madera));
    [-0.2, 0.2].forEach((z) => pieza(MB.CreateBox("vigaP", { width: 0.5, height: 0.035, depth: 0.035 }, scene), 0, 0.71, z, madera));
    for (let i = 0; i < 5; i++) pieza(MB.CreateBox("listonP", { width: 0.03, height: 0.025, depth: 0.5 }, scene), -0.2 + i * 0.1, 0.74, 0, madera);
    [[-0.2, -0.2], [0.2, 0.2], [0, 0]].forEach(([x, z]) => pieza(MB.CreateIcoSphere("hojasP", { radius: 0.13, subdivisions: 1 }, scene), x, 0.78, z, verde));
  } else if (tipo === "estanque") {
    const agua = pieza(MB.CreateCylinder("aguaE", { diameter: 0.44, height: 0.015, tessellation: 24 }, scene), 0, 0.012, 0, mat("agua", { color: "#3BA7E6", rugoso: 0.05, brillo: "#0A3550" })); agua.scaling.z = 0.8;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; pieza(MB.CreateSphere("piedraE", { diameter: 0.07, segments: 6 }, scene), Math.cos(a) * 0.24, 0.02, Math.sin(a) * 0.19, piedraM).scaling.y = 0.6; }
    [[0.06, -0.04], [-0.08, 0.05]].forEach(([x, z]) => pieza(MB.CreateCylinder("nenufar", { diameter: 0.08, height: 0.008 }, scene), x, 0.022, z, verde));
    pieza(MB.CreateSphere("florE", { diameter: 0.035, segments: 6 }, scene), 0.06, 0.035, -0.04, mat("rosaE", { color: "#F28AB2", rugoso: 0.5 }));
  } else if (tipo === "molino") {
    pieza(MB.CreateCylinder("torreM", { diameterTop: 0.1, diameterBottom: 0.22, height: 0.75, tessellation: 8 }, scene), 0, 0.375, 0, mat("torre", { color: "#F4EFE6", rugoso: 0.8 }));
    pieza(MB.CreateCylinder("techoM", { diameterTop: 0, diameterBottom: 0.16, height: 0.12, tessellation: 8 }, scene), 0, 0.81, 0, mat("techoM", { color: "#C8261C", rugoso: 0.7 }));
    const aspas = new BABYLON.TransformNode("aspasMolino", scene); aspas.parent = n; aspas.position.set(0, 0.7, -0.08);
    for (let k = 0; k < 4; k++) { const a = MB.CreateBox("aspa", { width: 0.05, height: 0.32, depth: 0.01 }, scene); a.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.16, 0)); a.parent = aspas; a.rotation.z = k * Math.PI / 2; a.material = madera; lista.push(a); }
    n.metadata = Object.assign(n.metadata || {}, { aspas });
  } else if (tipo === "estatua") {
    pieza(MB.CreateBox("pedestal", { width: 0.26, height: 0.22, depth: 0.26 }, scene), 0, 0.11, 0, piedraM);
    pieza(MB.CreateCylinder("cuerpoE", { diameterTop: 0.08, diameterBottom: 0.13, height: 0.3 }, scene), 0, 0.37, 0, piedraM);
    pieza(MB.CreateSphere("cabezaE", { diameter: 0.09, segments: 10 }, scene), 0, 0.57, 0, piedraM);
    const pala = pieza(MB.CreateCylinder("palaE", { diameter: 0.015, height: 0.4 }, scene), 0.08, 0.4, 0, piedraM); pala.rotation.z = -0.25;
  } else if (tipo === "arcoFlores") {
    const ruta = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; ruta.push(V3(Math.cos(a) * 0.22, 0.02 + Math.sin(a) * 0.55, 0)); }
    pieza(MB.CreateTube("arco", { path: ruta, radius: 0.018, tessellation: 8 }, scene), 0, 0, 0, M.negro);
    const colores = ["#F28AB2", "#F5C518", "#B48AF2", "#FF6B5A", "#FFFFFF"];
    ruta.forEach((p, i) => { if (i % 2) return; pieza(MB.CreateSphere("florArco", { diameter: 0.07, segments: 6 }, scene), p.x, p.y, 0.02, mat("flor" + colores[i % 5], { color: colores[i % 5], rugoso: 0.5 })); pieza(MB.CreateSphere("hojaArco", { diameter: 0.06, segments: 6 }, scene), p.x + 0.02, p.y - 0.03, -0.02, verde); });
  }
}
// las aspas de los molinos giran (más rápido con viento)
function girarMolinos(dt) {
  if (!deco.mallas.size) return;
  const v = CONFIG.climas[juego.clima].viento ? 6 : 1.6;
  deco.mallas.forEach((n) => { if (n.metadata && n.metadata.aspas) n.metadata.aspas.rotation.z += dt * v; });
}
function limpiarZonas() { zonasMallas.forEach((n) => n.dispose()); zonasMallas.clear(); }

/* ---------- 3.25 JUEGAZO · Paso 2: automatizaciones (cosechadora, dosificador y hangar del dron) ---------- */
let horaNutrir = {};
function automatizaciones(horas) {
  // Cosechadora automática: cosecha una planta lista por paso (si el dron no está trabajando)
  if (ef("autoCosecha") && !dronOcupado) {
    const i = juego.plantas.findIndex((p) => p && p.viva && !p.cosechando && estadoDe(p) === "lista" && !(p.carencia > 0));
    if (i >= 0) { const tipo = juego.plantas[i].tipo; ventaSilenciosa = true; const ok = cosechar(i, puntoMaceta(i, 0.9)); ventaSilenciosa = false; if (ok) flotante("🚜 a la bodega", "#8A6400", puntoMaceta(i, 1.2)); }
  }
  // Dosificador: si una maceta con planta baja de 35 % de nutrientes, agrega composta (o $2 de abono)
  if (ef("autoNutrir")) juego.plantas.forEach((p, i) => {
    if (!p || !p.viva) return; const s = juego.suelo[i];
    if (s.nutrientes >= 35 || (horaNutrir[i] && juego.hora - horaNutrir[i] < 6)) return;
    if (juego.compost > 0) juego.compost--; else if (gastoFijo(2) < 2) return;
    s.nutrientes = Math.min(100, s.nutrientes + 20); horaNutrir[i] = juego.hora;
    registrar(`Dosificador: agregó nutrientes a la maceta ${i + 1} (+20 %).`, "c");
  });
  // Hangar / supercargador: el dron se recarga en su base de día y de noche
  if (tiene("dron") && ef("dronCargaHora") && !dronOcupado && !dronCargando) {
    const B = CONFIG.dron.bateria; juego.bateria = Math.min(B.max, juego.bateria + ef("dronCargaHora") * horas);
    if (juego.dronSinBateria && juego.bateria >= B.porCosecha) { juego.dronSinBateria = false; const base = ref.dron.nodo.metadata.final.pos; volarDron(base, durVuelo(ref.dron.nodo.position, base), () => {}); }
  }
  // Agua extra: bomba solar (solo de día) y pozo
  if (tiene("riego") && ef("aguaPorHora")) juego.agua = Math.min(capAgua(), juego.agua + ef("aguaPorHora") * horas * (tiene("bombaSolar") && !tiene("pozo") && !esDeDia() ? 0 : 1));
}
