/* Invernadero Tycoon 3D · js/decoracion.js
   Dron 3D (caja y puesto) y decoración en cuadrícula.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.18 Dron 3D extra: caja de almacén, puesto de venta, pista, carga y luz de batería (Fase 5) ---------- */
function crearDron3D() {
  const MB = BABYLON.MeshBuilder, grupo = new BABYLON.TransformNode("logistica", scene);
  // caja de almacén (madera, abierta arriba) con un montón de cosechas que crece
  const caja = new BABYLON.TransformNode("cajaAlmacen", scene); caja.parent = grupo; caja.position.set(-2.35, 0, 1.5);
  [[0, -0.25, 0.54, 0.03], [0, 0.25, 0.54, 0.03], [-0.25, 0, 0.03, 0.54], [0.25, 0, 0.03, 0.54]].forEach(([x, z, w, dd]) => { const t = MB.CreateBox("tablaCaja", { width: w, height: 0.36, depth: dd }, scene); t.parent = caja; t.position.set(x, 0.18, z); t.material = M.estructura; sombras.addShadowCaster(t); });
  const fondo = MB.CreateBox("fondoCaja", { width: 0.5, height: 0.03, depth: 0.5 }, scene); fondo.parent = caja; fondo.position.y = 0.02; fondo.material = M.estructura;
  ref.montonCaja = [[-0.1, -0.08], [0.1, 0.06], [-0.05, 0.1], [0.08, -0.1]].map(([x, z]) => { const b = MB.CreateBox("cosechaCaja", { width: 0.16, height: 0.1, depth: 0.16 }, scene); b.parent = caja; b.position.set(x, 0.1, z); b.material = M.amarillo; b.setEnabled(false); return b; });
  // puesto de venta con toldo a rayas y letrero
  const toldoTex = new BABYLON.DynamicTexture("toldo", { width: 256, height: 64 }, scene, true);
  { const g = toldoTex.getContext(); for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? "#FFFFFF" : "#D9483A"; g.fillRect(x, 0, 32, 64); } toldoTex.update(); }
  const letrero = new BABYLON.DynamicTexture("letrero", { width: 256, height: 64 }, scene, true);
  { const g = letrero.getContext(); g.fillStyle = "#FFF1C2"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#1F7F3A"; g.font = "bold 40px Arial"; g.textAlign = "center"; g.fillText("VENTA", 128, 46); letrero.update(); }
  const puesto = new BABYLON.TransformNode("puesto", scene); puesto.parent = grupo; puesto.position.set(-3.7, 0, -0.55); puesto.rotation.y = Math.PI / 2;
  const mesa = MB.CreateBox("mesa", { width: 1.0, height: 0.06, depth: 0.5 }, scene); mesa.parent = puesto; mesa.position.y = 0.72; mesa.material = M.estructura; sombras.addShadowCaster(mesa);
  [[-0.46, -0.22], [0.46, -0.22], [-0.46, 0.22], [0.46, 0.22]].forEach(([x, z]) => { const poste = MB.CreateBox("posteP", { width: 0.05, height: 1.5, depth: 0.05 }, scene); poste.parent = puesto; poste.position.set(x, 0.75, z); poste.material = M.estructura; });
  const toldo = MB.CreatePlane("toldoP", { width: 1.1, height: 0.65, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); toldo.parent = puesto; toldo.position.set(0, 1.5, 0); toldo.rotation.x = Math.PI / 2 - 0.35; toldo.material = M.pbr("toldoM", { tex: toldoTex, rugoso: 0.8, dobleCara: true }); sombras.addShadowCaster(toldo);
  const cartel = MB.CreatePlane("cartel", { width: 0.6, height: 0.15, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); cartel.parent = puesto; cartel.position.set(0, 1.25, -0.26); cartel.material = M.pbr("cartelM", { tex: letrero, rugoso: 0.6, dobleCara: true });
  [[-0.3, "#D9372A"], [0, "#86C752"], [0.3, "#E2303C"]].forEach(([x, col]) => { const f = MB.CreateSphere("producto", { diameter: 0.09, segments: 8 }, scene); f.parent = puesto; f.position.set(x, 0.79, 0.05); f.material = M.pbr("prod" + x, { color: col, rugoso: 0.4 }); });
  // pista de aterrizaje
  const pista = MB.CreateCylinder("pista", { diameter: 0.5, height: 0.02, tessellation: 32 }, scene); pista.parent = grupo; pista.position.set(-1.6, Y0 + 0.01, 1.3); pista.material = M.concreto;
  const hTex = new BABYLON.DynamicTexture("letraH", { width: 64, height: 64 }, scene, true); { const g = hTex.getContext(); g.clearRect(0, 0, 64, 64); g.fillStyle = "#F5B700"; g.font = "bold 50px Arial"; g.textAlign = "center"; g.fillText("H", 32, 50); hTex.hasAlpha = true; hTex.update(); }
  const h = MB.CreatePlane("H", { size: 0.32 }, scene); h.parent = grupo; h.position.set(-1.6, Y0 + 0.025, 1.3); h.rotation.x = Math.PI / 2; const mh = M.pbr("hM", { tex: hTex, rugoso: 0.8 }); mh.albedoTexture.hasAlpha = true; mh.useAlphaFromAlbedoTexture = true; h.material = mh;
  mallasDe(grupo).forEach((m) => { m.isPickable = false; m.receiveShadows = true; }); pz("dron", "base", grupo);
  // carga que cuelga del dron y luz de batería
  const carga = MB.CreateBox("carga", { width: 0.1, height: 0.08, depth: 0.1 }, scene); carga.parent = ref.dron.nodo; carga.position.y = -0.12; carga.material = M.pbr("cargaM", { color: "#C8264E", rugoso: 0.5 }); carga.setEnabled(false); ref.carga = carga;
  const luz = MB.CreateSphere("luzBateria", { diameter: 0.035 }, scene); luz.parent = ref.dron.nodo; luz.position.set(0, 0.05, -0.095); ref.luzBateria = M.pbr("luzBat", { color: "#0F2A14", brillo: "#3BFF6A" }); luz.material = ref.luzBateria;
  // el dron se puede tocar para recargarlo (ActionManager)
  registrarClic(mallasDe(ref.dron.nodo).filter((m) => m !== ref.rayo), { color: "#7C5CD6", pista: () => ["Dron", `Batería ${Math.round(juego.bateria)} %. ${dronTarea || "Clic para recargarlo."}`], alClic: recargarDron });
}

/* ---------- 3.19 Decoración en cuadrícula (Fase 5 · Arte STEAM) ---------- */
const deco = { modo: null, fantasma: null, rejilla: null, mallas: new Map() };
const claveCelda = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`;
// zonas donde NO se puede decorar: invernadero y equipo, paneles, caja, puesto de venta
function celdaLibre(x, z) {
  if (Math.abs(x) > 4.6 || z < -3.2 || z > 3.6) return false;
  const fuera = [[-3.25, xFin(juego.modulos - 1) + (tiene("sala") ? 1.2 : 0.3), -1.3, 1.3], [-1.3, 0.3, 1.3, 2.25], [-2.75, -1.3, 1.0, 2.0], [-4.2, -3.1, -1.25, 0.15]];
  if (fuera.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return false;
  if (dentroDeZona(x, z)) return false;   // Paso 2: no se decora encima de una zona
  return !juego.deco.some((d) => claveCelda(d.x, d.z) === claveCelda(x, z));
}
function crearDeco(tipo, x, z, fantasma = false) {
  const MB = BABYLON.MeshBuilder, n = new BABYLON.TransformNode("deco_" + tipo, scene); n.position.set(x, 0, z);
  M.piedra = M.piedra || M.pbr("piedraM", { color: "#9A968C", rugoso: 0.92 });
  M.farolLuz = M.farolLuz || M.pbr("farolLuz", { color: "#FFE9B0", brillo: "#FFD27A" });
  const lista = [];
  if (tipo === "piedra") {
    [[-0.1, -0.08, 0.13], [0.11, 0.06, 0.12], [-0.06, 0.13, 0.09]].forEach(([dx, dz, r], k) => { const st = MB.CreateCylinder("losa", { diameter: r * 2, height: 0.035, tessellation: 7 }, scene); st.parent = n; st.position.set(dx, 0.018, dz); st.rotation.y = k * 1.3; st.scaling.x = 1.15; st.material = M.piedra; lista.push(st); });
  } else if (tipo === "farol") {
    const poste = MB.CreateCylinder("posteFarol", { diameter: 0.035, height: 0.85 }, scene); poste.parent = n; poste.position.y = 0.425; poste.material = M.negro;
    const foco = MB.CreateSphere("focoFarol", { diameter: 0.12, segments: 12 }, scene); foco.parent = n; foco.position.y = 0.9; foco.material = M.farolLuz;
    const tapa = MB.CreateCylinder("tapaFarol", { diameterTop: 0.03, diameterBottom: 0.16, height: 0.06 }, scene); tapa.parent = n; tapa.position.y = 0.98; tapa.material = M.negro; lista.push(poste, foco, tapa);
  } else if (tipo === "jardinera") {
    const caja = MB.CreateBox("jardinera", { width: 0.38, height: 0.15, depth: 0.2 }, scene); caja.parent = n; caja.position.y = 0.075; caja.material = M.estructura;
    const tierra = MB.CreateBox("tierraJ", { width: 0.34, height: 0.02, depth: 0.16 }, scene); tierra.parent = n; tierra.position.y = 0.15; tierra.material = M.composta; lista.push(caja, tierra);
    ["#F28AB2", "#F5C518", "#B48AF2", "#F28AB2", "#FF8A4C"].forEach((col, k) => { const f = MB.CreateSphere("florJ", { diameter: 0.06, segments: 8 }, scene); f.parent = n; f.position.set(-0.13 + k * 0.065, 0.2 + (k % 2) * 0.03, (k % 2 ? 0.03 : -0.03)); f.material = M.pbr("florJ" + col, { color: col, rugoso: 0.6 }); lista.push(f); });
  } else if (!["piedra", "farol", "jardinera", "banca"].includes(tipo)) {
    decoNueva(tipo, n, lista);   // Paso 2
  } else {
    const asiento = MB.CreateBox("asiento", { width: 0.55, height: 0.04, depth: 0.17 }, scene); asiento.parent = n; asiento.position.y = 0.24; asiento.material = M.estructura;
    const respaldo = MB.CreateBox("respaldo", { width: 0.55, height: 0.12, depth: 0.03 }, scene); respaldo.parent = n; respaldo.position.set(0, 0.36, 0.08); respaldo.material = M.estructura; lista.push(asiento, respaldo);
    [[-0.24, -0.06], [0.24, -0.06], [-0.24, 0.06], [0.24, 0.06]].forEach(([dx, dz]) => { const pata = MB.CreateBox("pataB", { width: 0.03, height: 0.24, depth: 0.03 }, scene); pata.parent = n; pata.position.set(dx, 0.12, dz); pata.material = M.negro; lista.push(pata); });
  }
  mallasDe(n).forEach((m) => { m.isPickable = false; if (fantasma) m.visibility = 0.5; else { sombras.addShadowCaster(m); m.receiveShadows = true; } });
  return n;
}
function rejillaDeco() {
  const c = CONFIG.decoracion.celda, lineas = [];
  for (let x = -4.5; x <= 4.51; x += c) lineas.push([V3(x, 0.012, -3.25), V3(x, 0.012, 3.75)]);
  for (let z = -3.25; z <= 3.76; z += c) lineas.push([V3(-4.5, 0.012, z), V3(4.5, 0.012, z)]);
  const r = BABYLON.MeshBuilder.CreateLineSystem("rejilla", { lines: lineas }, scene); r.color = new BABYLON.Color3(1, 1, 1); r.alpha = 0.35; r.isPickable = false; return r;
}
function iniciarDecoracion(tipo) {
  cerrarCajon(); cerrarRadial(); salirDecoracion(true);
  const it = CONFIG.decoracion.items[tipo];
  if (it.nivel > juego.nivel) { aviso(`🔒 ${it.nombre} requiere Nivel ${it.nivel}.`, "mal"); return; }
  deco.modo = tipo;
  deco.rejilla = rejillaDeco(); deco.fantasma = crearDeco(tipo, 0, 0, true); deco.fantasma.setEnabled(false);
  $("modo-deco").hidden = false; $("deco-ic").innerHTML = icono(it.icono, 30);
  $("deco-t").textContent = `Colocar: ${it.nombre} · $${it.precio} c/u`; $("deco-s").textContent = "Toca el pasto donde lo quieras. Esc para salir.";
  $("deco-quitar").textContent = "Quitar";
  camaraA({ alpha: -Math.PI / 2 + 0.3, beta: 0.75, radio: 10, objetivo: V3(0, 0, 0.3) }, 1.2);
}
function modoQuitar() {
  if (!deco.modo) return;
  if (deco.modo === "quitar") { deco.modo = null; salirDecoracion(); return; }
  deco.modo = "quitar"; if (deco.fantasma) { deco.fantasma.dispose(); deco.fantasma = null; }
  $("deco-t").textContent = "Quitar decoración"; $("deco-s").textContent = "Toca una decoración para quitarla (te devuelve la mitad).";
  $("deco-ic").innerHTML = icono("i-basura", 30); $("deco-quitar").textContent = "Listo";
}
function salirDecoracion(silencioso) {
  if (deco.fantasma) deco.fantasma.dispose(); if (deco.rejilla) deco.rejilla.dispose();
  deco.fantasma = deco.rejilla = null; deco.modo = null; $("modo-deco").hidden = true;
}
function celdaBajoPuntero() {
  const pk = scene.pick(scene.pointerX, scene.pointerY, (m) => m.name === "suelo"); if (!pk || !pk.hit) return null;
  const c = CONFIG.decoracion.celda, x = Math.floor(pk.pickedPoint.x / c) * c + c / 2, z = Math.floor(pk.pickedPoint.z / c) * c + c / 2;
  return { x, z };
}
function colocarDeco(tipo, x, z, cobrarlo = true) {
  const it = CONFIG.decoracion.items[tipo];
  if (!celdaLibre(x, z)) { aviso("Ahí no se puede: elige un lugar libre en el pasto.", "mal"); return false; }
  if (cobrarlo && !cobrar(it.precio, puntoMundo(V3(x, 0.5, z)))) return false;
  const d = { tipo, x, z }; juego.deco.push(d);
  const n = crearDeco(tipo, x, z); deco.mallas.set(claveCelda(x, z), n);
  if (!reduceMotion) { n.scaling.setAll(0.01); tween(0, 0.35, (e) => n.scaling.setAll(Math.max(0.01, e)), { ease: EASE.resorte }); }
  return true;
}
function quitarDeco(x, z) {
  const k = claveCelda(x, z), i = juego.deco.findIndex((d) => claveCelda(d.x, d.z) === k); if (i < 0) return false;
  const d = juego.deco[i], n = deco.mallas.get(k); juego.deco.splice(i, 1); if (n) n.dispose(); deco.mallas.delete(k);
  ganar(Math.floor(CONFIG.decoracion.items[d.tipo].precio / 2), puntoMundo(V3(x, 0.5, z)));
  return true;
}
function limpiarDeco() { deco.mallas.forEach((n) => n.dispose()); deco.mallas.clear(); salirDecoracion(); }
// Pintar las macetas: el color reemplaza la textura de llanta (o la regresa si es "original")
function aplicarColorMacetas() {
  const c = CONFIG.decoracion.colores[juego.colorMacetas];
  if (!c.hex) { M.llanta.albedoTexture = M.tex.llanta; M.llanta.albedoColor = BABYLON.Color3.White(); M.llanta.roughness = 0.85; }
  else { M.llanta.albedoTexture = null; M.llanta.albedoColor = LIN(c.hex); M.llanta.roughness = 0.45; }
}
function pintarMacetas(color, origen) {
  if (color === juego.colorMacetas) return;
  if (!cobrar(CONFIG.decoracion.precioColor, origen)) return;
  juego.colorMacetas = color; aplicarColorMacetas(); registrar(`Pintaste las macetas de color ${CONFIG.decoracion.colores[color].nombre.toLowerCase()}.`, "b");
}
// clics en el suelo durante el modo decorar (sin arrastrar la cámara)
function prepararDecoracion() {
  scene.onPointerObservable.add((pi) => {
    if (!deco.modo) return;
    const celda = celdaBajoPuntero();
    if (pi.type === BABYLON.PointerEventTypes.POINTERMOVE && deco.fantasma) {
      if (!celda) { deco.fantasma.setEnabled(false); return; }
      deco.fantasma.setEnabled(true); deco.fantasma.position.set(celda.x, 0, celda.z);
      const ok = celdaLibre(celda.x, celda.z); mallasDe(deco.fantasma).forEach((m) => (m.visibility = ok ? 0.55 : 0.18));
    } else if (pi.type === BABYLON.PointerEventTypes.POINTERTAP && celda) {
      if (deco.modo === "quitar") { if (!quitarDeco(celda.x, celda.z)) aviso("Ahí no hay decoración.", ""); }
      else colocarDeco(deco.modo, celda.x, celda.z);
    }
  });
  $("deco-fin").addEventListener("click", () => salirDecoracion());
  $("deco-quitar").addEventListener("click", modoQuitar);
  $("b-recargar").addEventListener("click", recargarDron);
}
