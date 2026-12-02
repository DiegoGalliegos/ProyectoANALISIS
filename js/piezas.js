/* Invernadero Tycoon 3D · js/piezas.js
   Plantas 3D, bichos y efectos del cielo.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.9 Plantas 3D ---------- */
// Hoja real: una «cinta» (ribbon) con contorno, nervio central curvo, copa, ondas y rizo.
// v2.1 · LOD: cada hoja trae una versión simple (5 × 3 puntos) que se usa de lejos; así los celulares dibujan menos triángulos.
function hoja(nombre, o, N = 14, K = 7, conLOD = true) {
  const caminos = [];
  for (let j = 0; j < K; j++) { const v = -1 + 2 * j / (K - 1), c = [];
    for (let i = 0; i <= N; i++) { const u = i / N; let w = o.ancho * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), o.forma) * (u < o.peciolo ? 0.08 : 1); if (o.ondas) w *= 1 + o.ondas * Math.sin(u * Math.PI * 8);
      c.push(V3(u, o.curva * u * u + o.copa * v * v * w + (o.rizo ? o.rizo * Math.sin(u * 22 + v * 3) * Math.abs(v) * w : 0), v * w)); }
    caminos.push(c); }
  const m = BABYLON.MeshBuilder.CreateRibbon(nombre, { pathArray: caminos, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
  if (conLOD) { const simple = hoja(nombre + "_lod", o, 5, 3, false); m.addLODLevel(CALIDAD.lodHoja, simple); m.metadata = { lod: [simple] }; }
  return m;
}
function matHoja(nombre, hex) { const m = new BABYLON.PBRMaterial(nombre, scene); m.albedoColor = LIN(hex); m.roughness = 0.55; m.backFaceCulling = false; m.twoSidedLighting = true; m.subSurface.isTranslucencyEnabled = true; m.subSurface.translucencyIntensity = 0.3; m.subSurface.tintColor = LIN("#5FA83F"); return m; }
function crearPlanta(tipo, i, mutante = false) {
  const MB = BABYLON.MeshBuilder, pos = posMaceta(i), c = CONFIG.cultivos[tipo], v = c.look || {}, modelo = v.modelo || "raiz";
  const p = { tipo, i, mutante, tam: v.escala || 1, crecimiento: 0, salud: 100, horasSinAgua: 0, viva: true, plaga: null, carencia: 0, hojas: [], flores: [], frutos: [], bulbos: [], masters: [], mats: [] };
  const raiz = new BABYLON.TransformNode("planta" + i, scene); raiz.position.set(pos.x, Y0 + 0.18, pos.z); p.raiz = raiz;
  const fijo = new BABYLON.TransformNode("fijo" + i, scene); fijo.position.copyFrom(raiz.position); p.fijo = fijo;
  const master = (m, mat) => { m.material = mat; m.position.y = -50; sombras.addShadowCaster(m); p.masters.push(m);
    if (m.metadata && m.metadata.lod) m.metadata.lod.forEach((l) => (l.material = mat));   // la hoja simple usa el mismo material
    else m.addLODLevel(CALIDAD.lodLejos, null);                                           // frutos, flores y espinas: de lejos no se dibujan
    return m; };
  const inst = (m, padre) => { const k = m.createInstance("i"); k.position.setAll(0); k.parent = padre; return k; };
  const nodo = (padre) => { const n = new BABYLON.TransformNode("n", scene); n.parent = padre; return n; };
  const matFruto = (hex, opc = {}) => { const m = new BABYLON.PBRMaterial("fruto" + i, scene); m.albedoColor = LIN(hex); m.roughness = opc.rugoso ?? 0.3; if (opc.barniz !== false) m.clearCoat.isEnabled = true; m.backFaceCulling = false; p.mats.push(m); p.matFruto = m; return m; };
  const forma = v.forma || [1, 1, 1], tf = v.tam || 1;
  const mHoja = matHoja("hoja" + i, c.color); p.mats.push(mHoja); p.matHoja = mHoja; p.base = LIN(c.color);
  const mont = MB.CreateSphere("monticulo", { diameter: 1, segments: 12 }, scene); mont.parent = fijo; mont.material = M.monticulo; mont.scaling.set(0.14, 0.0001, 0.14); mont.receiveShadows = true;
  tween(0, 0.5, (e) => (mont.scaling.y = 0.045 * e + 0.0001), { ease: EASE.resorte }); p.monticulo = mont;
  const mFlor = new BABYLON.PBRMaterial("flor" + i, scene); mFlor.albedoColor = LIN(modelo === "tomatera" ? "#F4D02A" : "#FAFAF4"); mFlor.backFaceCulling = false; mFlor.emissiveColor = LIN("#2A2A10"); p.mats.push(mFlor);
  const flor = master(MB.CreateDisc("flor", { radius: 0.5, tessellation: 5, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene), mFlor);
  if (modelo === "roseta") {
    // roseta de hojas anchas (lechuga)
    const h = master(hoja("hl", { ancho: 0.62, forma: 0.55, peciolo: 0.12, copa: 0.32, curva: 0.02, ondas: 0.08, rizo: 0.12 }), mHoja);
    for (let k = 0; k < 22; k++) { const pv = nodo(raiz); pv.rotation.y = k * 2.39996; pv.position.y = 0.005 + k * 0.0018; const m = inst(h, pv); const ext = 1 - k / 26; m.scaling.setAll(0.2 * (0.55 + 0.45 * ext)); p.hojas.push({ m, base: 0.25 + (1 - ext) * 1.25 }); }
  } else if (modelo === "tomatera") {
    // mata con tutor, hojas compuestas, flores y frutos (jitomate, pimiento, berenjena, uva…)
    const tutor = MB.CreateCylinder("tutor", { diameter: 0.012, height: 1.05 }, scene); tutor.parent = fijo; tutor.position.set(0.04, 0.52, 0.02); tutor.material = M.bambu; tutor.setEnabled(false); p.tutor = tutor;
    const tallo = MB.CreateCylinder("tallo", { diameterTop: 0.008, diameterBottom: 0.016, height: 0.85 }, scene); tallo.parent = raiz; tallo.position.y = 0.425; tallo.material = mHoja;
    const fol = master(hoja("fo", { ancho: 0.42, forma: 0.8, peciolo: 0.1, copa: 0.08, curva: -0.1, ondas: 0.1, rizo: 0.05 }), mHoja);
    for (let n = 0; n < 8; n++) { const nd = nodo(raiz); nd.position.y = 0.12 + n * 0.095; nd.rotation.y = n * 2.4; const largo = 0.2 * (1 - n * 0.05);
      for (let k = 0; k < 5; k++) { const pv = nodo(nd); pv.position.set(largo * (0.3 + k * 0.17), -0.01 * k, 0); pv.rotation.y = k === 4 ? 0 : (k % 2 ? 1 : -1) * 1.15; const m = inst(fol, pv); m.scaling.setAll(largo * 0.45); p.hojas.push({ m, base: 0.1 }); } }
    const fruto = master(MB.CreateSphere("fruto", { diameter: 1, segments: 16 }, scene), matFruto(v.fruto || "#D4291C", { rugoso: 0.2 }));
    const racimo = tf < 0.8 ? 3 : 1;   // frutos chicos (uva, bayas) salen en racimos
    [[0.32, 4], [0.58, 4], [0.78, 3]].forEach(([y, n], r) => { for (let k = 0; k < n; k++) { const a = k * 1.5 + r, ps = V3(Math.cos(a) * 0.055, y - k * 0.025, Math.sin(a) * 0.055); const f = inst(flor, raiz); f.position.copyFrom(ps); f.position.y += 0.03; f.rotation.x = Math.PI / 2; f.scaling.setAll(0.024); p.flores.push(f);
      for (let q = 0; q < racimo; q++) { const t = inst(fruto, raiz); t.position.copyFrom(ps); t.position.y -= q * 0.025; t.position.x += (q % 2) * 0.015; const e = (0.045 - r * 0.006) * tf; t.scaling.set(e * forma[0], e * forma[1], e * forma[2]); p.frutos.push(t); } } });
  } else if (modelo === "rastrera") {
    // planta baja y extendida con frutos en el suelo (fresa, melón, sandía, calabaza, pepino)
    const fol = master(hoja("ff", { ancho: 0.55, forma: 0.6, peciolo: 0.05, copa: 0.1, curva: -0.05, ondas: 0.18, rizo: 0.04 }), mHoja);
    for (let k = 0; k < 9; k++) { const pv = nodo(raiz); pv.rotation.y = k * 2.39996; pv.position.y = 0.06; for (let f = -1; f <= 1; f++) { const sub = nodo(pv); sub.position.x = 0.07; sub.rotation.y = f * 0.7; const m = inst(fol, sub); m.scaling.setAll(0.075 * Math.min(1.6, 0.8 + tf * 0.25)); p.hojas.push({ m, base: 0.35 + f * 0.05 }); } }
    const fr = master(MB.CreateSphere("frutoR", { diameter: 1, segments: 14 }, scene), matFruto(v.fruto || "#E2303C"));
    const n = tf > 2 ? (tf > 4 ? 1 : 2) : 6;   // frutos grandes: pocos
    for (let k = 0; k < n; k++) { const a = k * (6.28 / n) + 0.4, rr = n === 1 ? 0.02 : 0.14, ps = V3(Math.cos(a) * rr, 0.015 + 0.02 * tf * forma[1], Math.sin(a) * rr); const t = inst(fr, raiz); t.position.copyFrom(ps); t.rotation.y = a; t.scaling.set(0.03 * tf * forma[0], 0.04 * tf * forma[1] * (tf > 1.5 ? 0.75 : 1), 0.03 * tf * forma[2]); p.frutos.push(t);
      const f = inst(flor, raiz); f.position.set(ps.x * 0.8, 0.09, ps.z * 0.8); f.rotation.x = Math.PI / 2; f.scaling.setAll(0.025); p.flores.push(f); }
  } else if (modelo === "helecho") {
    // roseta de frondas largas y arqueadas; la planta carnívora agrega trampas rojas
    const fr = master(hoja("fh", { ancho: 0.22, forma: 0.45, peciolo: 0.12, copa: 0.04, curva: -0.42, ondas: 0.55, rizo: 0.02 }), mHoja);
    for (let k = 0; k < 14; k++) { const pv = nodo(raiz); pv.rotation.y = k * 2.39996; pv.position.y = 0.02; const m = inst(fr, pv); m.scaling.setAll(0.3 * (0.78 + 0.22 * Math.sin(k * 1.7))); p.hojas.push({ m, base: 0.8 - (k % 3) * 0.15 }); }
    if (v.fruto) { const tr = master(MB.CreateSphere("trampa", { diameter: 1, segments: 10, slice: 0.5, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene), matFruto(v.fruto, { rugoso: 0.5 }));
      for (let k = 0; k < 6; k++) { const a = k * 1.05, t = inst(tr, raiz); t.position.set(Math.cos(a) * 0.12, 0.12 + (k % 2) * 0.05, Math.sin(a) * 0.12); t.rotation.set(0.9, a, 0); t.scaling.set(0.06, 0.04, 0.05); p.frutos.push(t); } }
  } else if (modelo === "cactus") {
    // cactus: tronco con dos brazos, espinas blancas y una flor (o fruta dragón) cuando está listo
    const cuerpo = MB.CreateCapsule("cactus", { radius: 0.055, height: 0.4, tessellation: 14 }, scene); cuerpo.parent = raiz; cuerpo.position.y = 0.2; cuerpo.material = mHoja;
    [[1, 0.17, 0.15], [-1, 0.24, 0.12]].forEach(([l, y, alto]) => {
      const codo = MB.CreateCapsule("codo", { radius: 0.03, height: 0.1, tessellation: 10 }, scene); codo.parent = raiz; codo.rotation.z = Math.PI / 2; codo.position.set(l * 0.07, y, 0); codo.material = mHoja;
      const brazo = MB.CreateCapsule("brazo", { radius: 0.03, height: alto, tessellation: 10 }, scene); brazo.parent = raiz; brazo.position.set(l * 0.11, y + alto / 2 - 0.02, 0); brazo.material = mHoja; });
    const espina = master(MB.CreateSphere("espina", { diameter: 0.008, segments: 4 }, scene), M.blanco);
    for (let k = 0; k < 40; k++) { const a = k * 2.39996, y = 0.04 + (k / 40) * 0.34; const e = inst(espina, raiz); e.position.set(Math.cos(a) * 0.057, y, Math.sin(a) * 0.057); }
    const mFr = matFruto(v.fruto || "#E85A9C", { rugoso: 0.4, barniz: false });
    const fl = MB.CreateDisc("florC", { radius: 0.035, tessellation: 8, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); fl.parent = raiz; fl.position.y = 0.405; fl.rotation.x = Math.PI / 2; fl.material = mFr; p.frutos.push(fl);
    [[0.11, 0.33], [-0.11, 0.38], [0.05, 0.3]].forEach(([x, y]) => { const f = MB.CreateSphere("frutoC", { diameter: 0.05, segments: 8 }, scene); f.parent = raiz; f.position.set(x, y, 0.03); f.scaling.y = 1.3; f.material = mFr; p.frutos.push(f); });
    const boton = MB.CreateSphere("botonC", { diameter: 0.03, segments: 8 }, scene); boton.parent = raiz; boton.position.y = 0.4; boton.material = mFr; p.flores.push(boton);
  } else if (modelo === "flor") {
    // flor con tallo, hojas y una cabeza de pétalos (girasol, rosa, tulipán, orquídea…)
    const alto = v.altura || 0.9, R = v.radio || 0.08, [pl, pa] = v.petalo || [0.06, 0.022];
    const tallo = MB.CreateCylinder("talloG", { diameterTop: 0.012, diameterBottom: 0.02, height: alto }, scene); tallo.parent = raiz; tallo.position.y = alto / 2; tallo.material = mHoja;
    const hg = master(hoja("hg", { ancho: 0.62, forma: 0.7, peciolo: 0.15, copa: 0.12, curva: -0.15, ondas: 0.05, rizo: 0.03 }), mHoja);
    const nh = Math.max(3, Math.round(alto * 6.5));
    for (let n = 0; n < nh; n++) { const pv = nodo(raiz); pv.position.y = 0.1 + n * (alto - 0.2) / nh; pv.rotation.y = n * 2.6; const m = inst(hg, pv); m.scaling.setAll((0.17 - n * 0.012) * Math.min(1.2, 0.5 + alto * 0.6)); p.hojas.push({ m, base: 0.25 }); }
    const cabeza = nodo(raiz); cabeza.position.set(0, alto, 0.02); cabeza.rotation.x = -0.6;
    const boton = MB.CreateSphere("botonG", { diameter: Math.max(0.035, R * 0.75), segments: 10 }, scene); boton.parent = cabeza; boton.material = mHoja; p.flores.push(boton);
    const mFr = matFruto(v.fruto || "#F5C518", { rugoso: 0.5, barniz: false });
    const mC = new BABYLON.PBRMaterial("centro" + i, scene); mC.albedoColor = LIN(v.centro || "#5A3A1C"); mC.roughness = 0.9; p.mats.push(mC);
    const centro = MB.CreateCylinder("centroG", { diameter: R * 1.35, height: 0.02, tessellation: 24 }, scene); centro.parent = cabeza; centro.rotation.x = Math.PI / 2; centro.material = mC; p.frutos.push(centro);
    const petalo = master(MB.CreateDisc("petalo", { radius: 0.5, tessellation: 12, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene), mFr);
    const np = v.petalos || 16;
    for (let k = 0; k < np; k++) { const a = k / np * Math.PI * 2, e = inst(petalo, cabeza); e.position.set(Math.cos(a) * (R + pl * 0.3), Math.sin(a) * (R + pl * 0.3), 0.004 + (k % 2) * 0.003); e.rotation.z = a; e.scaling.set(pl, pa, 1); p.frutos.push(e); }
  } else if (modelo === "hierba") {
    // hierba aromática: varios tallitos rectos con hojas pequeñas (albahaca, romero, menta…); lavanda y eneldo con espigas
    const fol = master(hoja("hh", { ancho: v.ancho || 0.4, forma: 0.7, peciolo: 0.08, copa: 0.08, curva: -0.08, ondas: 0.06, rizo: 0.03 }), mHoja);
    const esp = v.fruto ? master(MB.CreateSphere("espiga", { diameter: 1, segments: 6 }, scene), matFruto(v.fruto, { rugoso: 0.7, barniz: false })) : null;
    for (let t = 0; t < 7; t++) { const a = t * 0.9, inc = t === 0 ? 0 : 0.35, tallo = nodo(raiz); tallo.rotation.set(Math.sin(a) * inc, 0, Math.cos(a) * inc);
      const palo = MB.CreateCylinder("palito", { diameter: 0.006, height: 0.32 }, scene); palo.parent = tallo; palo.position.y = 0.16; palo.material = mHoja;
      for (let k = 0; k < 6; k++) { const pv = nodo(tallo); pv.position.y = 0.06 + k * 0.045; pv.rotation.y = k * 2.2 + t; const m = inst(fol, pv); m.scaling.setAll(0.07 * (1 - k * 0.07)); p.hojas.push({ m, base: 0.6 }); }
      if (esp) for (let k = 0; k < 5; k++) { const e = inst(esp, tallo); e.position.set(0, 0.33 + k * 0.022, 0); e.scaling.set(0.018, 0.026, 0.018); p.frutos.push(e); } }
  } else if (modelo === "arbol") {
    // arbolito frutal: tronco, copa de hojas y frutos (manzana, naranja, pera, durazno, mango, árbol de cristal)
    const tronco = MB.CreateCylinder("tronco", { diameterTop: 0.03, diameterBottom: 0.05, height: 0.55 }, scene); tronco.parent = raiz; tronco.position.y = 0.275; tronco.material = M.estructura;
    if (v.cristal) { mHoja.alpha = 0.55; mHoja.emissiveColor = LIN(v.brillo || "#4FC8FF").scale(0.35); }
    [[0, 0.68, 0, 0.42], [0.14, 0.58, 0.05, 0.3], [-0.13, 0.6, -0.04, 0.3], [0.02, 0.78, -0.12, 0.28]].forEach(([x, y, z, d]) => { const copa = MB.CreateIcoSphere("copa", { radius: d / 2, subdivisions: 2 }, scene); copa.parent = raiz; copa.position.set(x, y, z); copa.material = mHoja; copa.convertToFlatShadedMesh && copa.convertToFlatShadedMesh(); });
    const fr = master(v.cristal ? MB.CreatePolyhedron("cristal", { type: 1, size: 0.5 }, scene) : MB.CreateSphere("frutoA", { diameter: 1, segments: 12 }, scene), matFruto(v.fruto || "#C8261C", { rugoso: v.cristal ? 0.05 : 0.3 }));
    for (let k = 0; k < 9; k++) { const a = k * 2.39996, yy = 0.55 + (k % 3) * 0.1, rr = 0.19 - (k % 3) * 0.03, t = inst(fr, raiz); t.position.set(Math.cos(a) * rr, yy, Math.sin(a) * rr); const e = 0.045; t.scaling.set(e * forma[0], e * forma[1], e * forma[2]); p.frutos.push(t);
      const f = inst(flor, raiz); f.position.set(Math.cos(a) * (rr + 0.01), yy + 0.03, Math.sin(a) * (rr + 0.01)); f.rotation.x = Math.PI / 2; f.scaling.setAll(0.022); p.flores.push(f); }
  } else if (modelo === "pina") {
    // piña: roseta de hojas largas y puntiagudas con la fruta en medio
    const hj = master(hoja("hp", { ancho: 0.12, forma: 0.9, peciolo: 0.02, copa: 0.05, curva: 0.25, ondas: 0.02, rizo: 0.01 }), mHoja);
    for (let k = 0; k < 18; k++) { const pv = nodo(raiz); pv.rotation.y = k * 2.39996; pv.position.y = 0.02; const m = inst(hj, pv); m.scaling.setAll(0.3 * (0.75 + (k % 3) * 0.12)); p.hojas.push({ m, base: 0.55 + (k % 3) * 0.25 }); }
    const fruta = MB.CreateSphere("pinaF", { diameter: 1, segments: 12 }, scene); fruta.parent = raiz; fruta.position.y = 0.17; fruta.scaling.set(0.085, 0.13, 0.085); fruta.material = matFruto(v.fruto || "#D9A23A", { rugoso: 0.7, barniz: false }); p.frutos.push(fruta);
    const corona = master(hoja("cp", { ancho: 0.15, forma: 0.9, peciolo: 0.02, copa: 0.05, curva: 0.3, ondas: 0, rizo: 0 }), mHoja);
    for (let k = 0; k < 8; k++) { const pv = nodo(raiz); pv.position.y = 0.23; pv.rotation.y = k * 0.79; const m = inst(corona, pv); m.rotation.z = 1.1; m.scaling.setAll(0.09); p.frutos.push(m); }
    const boton = MB.CreateSphere("botonP", { diameter: 0.05, segments: 8 }, scene); boton.parent = raiz; boton.position.y = 0.15; boton.material = M.pbr("botonPM" + i, { color: "#D9467A" }); p.flores.push(boton);
  } else if (modelo === "hongo") {
    // hongos luminosos: tallos blancos y sombreros que brillan en la oscuridad
    const mS = matFruto(v.fruto || "#4FE0FF", { rugoso: 0.6, barniz: false });
    [[0, 0, 0.26, 0.18], [0.1, 0.05, 0.18, 0.12], [-0.09, 0.06, 0.15, 0.1], [0.04, -0.11, 0.12, 0.09]].forEach(([x, z, alto, d]) => {
      const pie = MB.CreateCylinder("pieH", { diameterTop: d * 0.22, diameterBottom: d * 0.3, height: alto }, scene); pie.parent = raiz; pie.position.set(x, alto / 2, z); pie.material = mHoja;
      const som = MB.CreateSphere("sombrero", { diameter: d, segments: 14, slice: 0.5 }, scene); som.parent = raiz; som.position.set(x, alto - 0.005, z); som.scaling.y = 0.75; som.material = mS; });
    const punto = master(MB.CreateSphere("puntoH", { diameter: 1, segments: 6 }, scene), M.blanco);
    for (let k = 0; k < 10; k++) { const a = k * 2.39996, t = inst(punto, raiz); t.position.set(Math.cos(a) * 0.05, 0.31, Math.sin(a) * 0.05); t.scaling.setAll(0.012); p.frutos.push(t); }
  } else {
    // raíz o bulbo (rábano, zanahoria, cebolla, papa)
    const h = master(hoja("hr", { ancho: 0.3, forma: 0.9, peciolo: 0.35, copa: 0.12, curva: -0.12, ondas: 0.12, rizo: 0.06 }), mHoja);
    const bulbo = master(MB.CreateSphere("bulbo", { diameter: 1, segments: 14 }, scene), matFruto(v.fruto || "#C8264E", { rugoso: 0.35 }));
    const [rx, ry] = v.raiz || [0.035, 0.04];
    [[0, 0], [0.1, 0.06], [-0.09, 0.07], [0.05, -0.11], [-0.08, -0.08]].forEach(([dx, dz]) => { const pl = nodo(raiz); pl.position.set(dx, 0, dz); pl.rotation.y = rnd() * 6.3; const b = inst(bulbo, pl); b.position.y = 0.006 + (ry > 0.05 ? -0.02 : 0); b.scaling.set(rx, ry, rx); p.bulbos.push(b);
      for (let k = 0; k < 6; k++) { const pv = nodo(pl); pv.rotation.y = k * 2.4; pv.position.y = 0.02; const m = inst(h, pv); m.scaling.setAll(0.13 * (1 - k * 0.05)); p.hojas.push({ m, base: 0.75 - k * 0.04 }); } });
  }
  // plantas legendarias: brillo propio y destellos
  if (v.brillo && p.matFruto) p.matFruto.emissiveColor = LIN(v.brillo).scale(0.55);
  const destellos = (c1, c2, n = 8) => { if (reduceMotion) return; const ps = new BABYLON.ParticleSystem("destellos", 50, scene); ps.particleTexture = ref.gotaTex; ps.emitter = raiz.position.add(V3(0, 0.1, 0));
    ps.minEmitBox = V3(-0.18, 0, -0.18); ps.maxEmitBox = V3(0.18, 0.4, 0.18); ps.direction1 = V3(-0.05, 0.15, -0.05); ps.direction2 = V3(0.05, 0.3, 0.05); ps.gravity = V3(0, 0, 0);
    ps.minSize = 0.015; ps.maxSize = 0.03; ps.minLifeTime = 1; ps.maxLifeTime = 1.8; ps.minEmitPower = 0.05; ps.maxEmitPower = 0.12; ps.color1 = c1; ps.color2 = c2; ps.colorDead = new BABYLON.Color4(1, 1, 1, 0); ps.emitRate = n; ps.start(); p.chispas = ps; };
  if (v.chispas) destellos(new BABYLON.Color4(1, 0.9, 0.4, 1), new BABYLON.Color4(0.7, 0.6, 1, 1), 10);
  // Fase 3: aspecto de planta mutante (otro color + destellos morados)
  if (mutante) {
    const mv = CONFIG.mutaciones.variantes[tipo] || {};
    if (mv.hoja) { p.base = LIN(mv.hoja); mHoja.albedoColor = p.base; }
    if (mv.fruto && p.matFruto) { p.matFruto.albedoColor = LIN(mv.fruto); p.matFruto.emissiveColor = LIN(mv.fruto).scale(0.18); }
    if (!p.chispas) destellos(new BABYLON.Color4(0.75, 0.55, 1, 1), new BABYLON.Color4(1, 0.85, 0.35, 1));
  }
  raiz.scaling.setAll(0.0001);
  registrarClic(mallasDe(raiz), maceTaClic(i));
  return p;
}
function quitarPlanta(p) { if (p.chispas) p.chispas.dispose(); quitarPlaga(p); p.raiz.dispose(); p.fijo.dispose(); p.masters.forEach((m) => { ((m.metadata && m.metadata.lod) || []).forEach((l) => l.dispose()); m.dispose(); }); p.mats.forEach((m) => m.dispose()); }
// bichitos (partículas) o nube de hongo cuando la plaga se ve
function crearBichos(p) {
  const t = CONFIG.plagas.tipos[p.plaga.tipo];
  if (p.plaga.tipo === "hongo") { const nb = new BABYLON.TransformNode("hongo", scene); nb.parent = p.fijo; nb.position.y = 0.2;
    [[0, 0, 0, 0.2], [0.1, 0.02, 0.02, 0.15], [-0.1, 0.01, -0.02, 0.15], [0.03, 0.07, 0, 0.15]].forEach(([x, y, z, d]) => { const s = BABYLON.MeshBuilder.CreateSphere("polvo", { diameter: d, segments: 8 }, scene); s.parent = nb; s.position.set(x, y, z); s.material = M.nube; s.isPickable = false; });
    nb.setEnabled(false); p.plaga.vis = nb; return; }
  const ps = new BABYLON.ParticleSystem("bichos", 80, scene); ps.particleTexture = ref.gotaTex; ps.emitter = p.raiz.position.add(V3(0, 0.12, 0));
  ps.minEmitBox = V3(-0.15, 0, -0.15); ps.maxEmitBox = V3(0.15, 0.25, 0.15); ps.direction1 = V3(-0.1, 0.05, -0.1); ps.direction2 = V3(0.1, 0.15, 0.1); ps.gravity = V3(0, 0, 0);
  ps.minSize = 0.012; ps.maxSize = 0.02; ps.minLifeTime = 1.5; ps.maxLifeTime = 2.5; ps.minEmitPower = 0.02; ps.maxEmitPower = 0.06;
  ps.color1 = new BABYLON.Color4(t.color[0], t.color[1], t.color[2], 1); ps.color2 = ps.color1; ps.colorDead = new BABYLON.Color4(t.color[0], t.color[1], t.color[2], 0); ps.emitRate = 0; ps.start(); p.plaga.ps = ps;
}
function quitarPlaga(p) { if (!p.plaga) return; if (p.plaga.ps) p.plaga.ps.dispose(); if (p.plaga.vis) p.plaga.vis.dispose(); (p.plaga.bichos || []).forEach((b) => b.nodo.dispose()); p.plaga = null; }

/* ---------- 3.7b MINIJUEGO: caza de plagas en 3D (Fase 1) ----------
   Cuando la plaga se ve, aparecen de 3 a 5 bichos 3D que caminan alrededor de la planta.
   1) Primero se aplica un tratamiento desde «Tratar plaga» (biológico, cultural o químico).
   2) Después hay que TOCAR cada bicho para eliminarlo.
   Tocar un bicho SIN tratamiento lo espanta y se multiplican (castigo).
   Cuando ya no queda ninguno, la plaga desaparece y la planta vuelve a crecer. */
const matBicho = {};
function materialBicho(tipo) {
  if (matBicho[tipo]) return matBicho[tipo];
  const color = { pulgon: "#6FB33A", mosca: "#F4F4F0", hongo: "#ECEAF2", arana: "#C8261C" }[tipo];
  return (matBicho[tipo] = M.pbr("bicho_" + tipo, { color, rugoso: tipo === "hongo" ? 0.95 : 0.35, barniz: tipo !== "hongo" }));
}
function crearBicho3D(p) {
  const MB = BABYLON.MeshBuilder, tipo = p.plaga.tipo, nodo = new BABYLON.TransformNode("bicho", scene); nodo.parent = p.fijo;
  // caja de clic invisible más grande que el bicho, para que sea fácil de tocar
  const clic = MB.CreateSphere("clicBicho", { diameter: 0.12, segments: 6 }, scene); clic.parent = nodo; clic.visibility = 0;
  let cuerpo;
  if (tipo === "hongo") {             // esporas: bolitas blancas esponjosas
    cuerpo = MB.CreateIcoSphere("espora", { radius: 0.022, subdivisions: 2 }, scene); cuerpo.parent = nodo; cuerpo.material = materialBicho(tipo);
  } else {
    cuerpo = MB.CreateSphere("cuerpo", { diameter: 1, segments: 10 }, scene); cuerpo.parent = nodo; cuerpo.scaling.set(0.026, 0.02, 0.036); cuerpo.material = materialBicho(tipo);
    const cabeza = MB.CreateSphere("cabeza", { diameter: 0.016, segments: 8 }, scene); cabeza.parent = nodo; cabeza.position.z = 0.022; cabeza.material = M.negro;
    if (tipo === "mosca") [-1, 1].forEach((l) => { const ala = MB.CreateDisc("ala", { radius: 0.018, tessellation: 10, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); ala.parent = nodo; ala.position.set(l * 0.016, 0.012, -0.004); ala.rotation.set(Math.PI / 2, 0, l * 0.5); ala.material = M.helice; ala.isPickable = false; });
    if (tipo === "arana") for (let k = 0; k < 4; k++) [-1, 1].forEach((l) => { const pata = MB.CreateCylinder("pata", { diameter: 0.003, height: 0.03 }, scene); pata.parent = nodo; pata.position.set(l * 0.018, -0.004, -0.012 + k * 0.009); pata.rotation.z = l * 1.1; pata.material = M.negro; pata.isPickable = false; });
  }
  mallasDe(nodo).forEach((m) => { if (m !== clic) m.isPickable = false; });
  const b = { nodo, cuerpo, clic, ang: Math.random() * 6.28, vel: (0.6 + Math.random() * 0.8) * (Math.random() < 0.5 ? -1 : 1), r0: 0.13 + Math.random() * 0.09, y0: 0.06 + Math.random() * 0.22, fase: Math.random() * 6.28, muerto: false };
  // ActionManager: clic en el bicho y resaltado al pasar el ratón
  clic.actionManager = new BABYLON.ActionManager(scene);
  clic.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger, (ev) => { const e = ev.sourceEvent || {}; golpearBicho(p, b, { x: e.clientX ?? innerWidth / 2, y: e.clientY ?? innerHeight / 2 }); }));
  clic.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOverTrigger, () => { try { resaltado.addMesh(cuerpo, BABYLON.Color3.FromHexString(p.plaga && p.plaga.tratamiento ? "#74E3A4" : "#E5533B")); } catch (_) {} }));
  clic.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPointerOutTrigger, () => { try { resaltado.removeMesh(cuerpo); } catch (_) {} }));
  p.plaga.bichos.push(b); colocarBicho(b, 0);
  return b;
}
function colocarBicho(b, t) {
  const r = b.r0 + Math.sin(t * 2.3 + b.fase) * 0.03;
  b.nodo.position.set(Math.cos(b.ang) * r, b.y0 + Math.sin(t * 3.1 + b.fase) * 0.035, Math.sin(b.ang) * r);
  b.nodo.rotation.y = -b.ang + (b.vel > 0 ? Math.PI : 0);
}
// cuántos bichos debería haber según el nivel de la plaga (+ los castigos)
const bichosObjetivo = (pl) => { const B = CONFIG.minijuegos.bichos; return Math.min(B.tope, clamp(B.minimo + Math.floor(Math.max(0, pl.nivel - 35) / 15), B.minimo, B.maximo) + (pl.castigos || 0)); };
function actualizarBichos(dt, t) {
  juego.plantas.forEach((p) => {
    if (!p || !p.plaga || !p.viva) return;
    const pl = p.plaga; pl.bichos = pl.bichos || [];
    const ver = pl.detectada || pl.nivel >= CONFIG.plagas.visible;
    if (!ver) return;
    // aparecen bichos nuevos (uno por cuadro) mientras no haya tratamiento
    if (!pl.tratamiento && pl.bichos.length < bichosObjetivo(pl)) crearBicho3D(p);
    pl.bichos.forEach((b) => { if (b.muerto) return; b.ang += b.vel * dt * (pl.tratamiento ? 0.55 : 1); colocarBicho(b, t); });
  });
}
function golpearBicho(p, b, origen) {
  if (!p.plaga || b.muerto) return;
  const pl = p.plaga, i = p.i, nombre = CONFIG.plagas.tipos[pl.tipo].nombre.toLowerCase();
  if (!pl.tratamiento) {
    // CASTIGO: sin tratamiento los bichos se espantan y se multiplican
    const B = CONFIG.minijuegos.bichos; pl.castigos = Math.min(B.tope, (pl.castigos || 0) + 1); pl.nivel = Math.min(100, pl.nivel + B.castigo);
    flotante("¡Se multiplican!", "#E5533B", origen);
    aviso("Sin tratamiento no puedes eliminarlos: se espantan y se multiplican. Primero toca la planta y elige «Tratar plaga».", "mal", "i-bicho");
    registrar(`Tocaste la plaga de la maceta ${i + 1} sin tratamiento: los bichos se multiplicaron.`, "q");
    return;
  }
  b.muerto = true; try { resaltado.removeMesh(b.cuerpo); } catch (_) {}
  const pos = b.nodo.getAbsolutePosition(); nube(pos, { tam: 0.25, color: pl.tipo === "hongo" ? [0.95, 0.95, 0.95] : [0.6, 0.85, 0.4], cantidad: 18 });
  const e0 = b.nodo.scaling.x; tween(0, 0.18, (e) => b.nodo.scaling.setAll(Math.max(0.0001, e0 * (1 - e)))); luego(0.2, () => b.nodo.dispose());
  pl.bichos = pl.bichos.filter((x) => x !== b);
  const quedan = pl.bichos.length;
  pl.nivel = Math.max(0, pl.nivel * quedan / (quedan + 1));
  flotante(quedan ? `¡Uno menos! Quedan ${quedan}` : "¡Plaga eliminada!", "#1F7F3A", origen);
  if (!quedan) {
    const metodo = { bio: "control biológico", cultural: "control cultural", quimico: "control químico" }[pl.tratamiento];
    quitarPlaga(p);
    registrar(`Eliminaste la plaga de ${nombre} de la maceta ${i + 1} (${metodo}). La planta vuelve a crecer.`, "b");
    aviso(`¡Maceta ${i + 1} libre de ${nombre}! La planta vuelve a crecer.`, "bien", "i-check");
  }
}
function dibujarPlanta(p, t) {
  if (p.cosechando) return;
  const e = estadoDe(p), g = p.crecimiento, s = juego.suelo[p.i];
  let esc = e === "brote" ? 0.08 + 0.17 * ((g - 0.12) / 0.23) : e === "creciendo" ? 0.25 + 0.55 * ((g - 0.35) / 0.65) : e === "lista" ? 1 : e === "muerta" ? Math.max(0.12, p.escalaVis || 0.12) : 0.0001;
  p.escalaVis = p.escalaVis == null ? esc : p.escalaVis + (esc - p.escalaVis) * 0.12;
  p.raiz.scaling.setAll(Math.max(0.0001, p.escalaVis * (p.tam || 1)));
  if (p.tutor) p.tutor.setEnabled(e !== "semilla" && e !== "brote");
  // color de hoja: sed (amarillo), falta de N (verde pálido), pH alto (clorosis), plaga, muerte
  const sed = !p.viva ? 1 : clamp(1 - s.humedad / riegoDe(p.tipo).sed, 0, 1);
  let col = BABYLON.Color3.Lerp(p.base, LIN("#B5B04A"), clamp((30 - s.nutrientes) / 30, 0, 0.7));
  if (s.ph > 7.4) col = BABYLON.Color3.Lerp(col, LIN("#D8D45A"), 0.35);
  col = BABYLON.Color3.Lerp(col, LIN("#B59A3A"), sed * 0.7);
  if (p.plaga && p.plaga.nivel > 25) col = BABYLON.Color3.Lerp(col, p.plaga.tipo === "hongo" ? LIN("#E8E6EE") : p.plaga.tipo === "arana" ? LIN("#A0522D") : LIN("#9BB13C"), clamp(p.plaga.nivel / 120, 0, 0.7));
  if (p.quemada > 0) col = BABYLON.Color3.Lerp(col, LIN("#7A5A2A"), 0.5);
  p.matHoja.albedoColor = !p.viva ? LIN("#6E5530") : col;
  // postura: caída por sed; se mece con viento si las ventanas están abiertas
  const caida = !p.viva ? 1 : Math.max(sed, p.plaga && p.plaga.nivel > 40 ? 0.4 : 0);
  // v2.1: vaivén de las hojas. Brisa suave siempre; más fuerte con el ventilador y mucho más con viento y ventanas abiertas.
  // Cada hoja tiene su propia fase y hay ráfagas lentas, para que no se muevan todas igual.
  const conViento = CONFIG.climas[juego.clima].viento && (juego.ventanas || !tiene("cubierta"));
  const amp = (reduceMotion ? 0.25 : 1) * (0.02 + (juego.ventilador ? 0.05 : 0) + (conViento ? 0.1 : 0)), frec = conViento ? 6 : juego.ventilador ? 4 : 1.3;
  const rafaga = 0.65 + 0.35 * Math.sin(t * 0.37 + p.i * 1.7);
  p.hojas.forEach((h, k) => (h.m.rotation.z = h.base * (1 - caida * 0.7) - caida * 0.6 + amp * rafaga * Math.sin(t * frec + p.i + k * 0.9)));
  const lista = e === "lista";
  p.flores.forEach((f) => f.setEnabled(p.viva && g > 0.7 && !lista));
  p.frutos.forEach((f) => f.setEnabled(lista));
  p.bulbos.forEach((b) => b.setEnabled(lista || g > 0.6));
  // plaga visible solo si pasó el nivel "visible" o si la monitoreaste
  if (p.plaga) { const ver = p.plaga.detectada || p.plaga.nivel >= CONFIG.plagas.visible; if (p.plaga.ps) p.plaga.ps.emitRate = 0;   /* ahora la plaga se ve con bichos 3D (Fase 1) */ if (p.plaga.vis) { p.plaga.vis.setEnabled(ver); p.plaga.vis.scaling.setAll(0.4 + p.plaga.nivel / 100); } }
  const tm = ref.tierras[p.i].nodo.material, hu = clamp(s.humedad / 100, 0, 1);
  tm.albedoColor = BABYLON.Color3.Lerp(new BABYLON.Color3(0.95, 0.86, 0.76), new BABYLON.Color3(0.38, 0.32, 0.27), hu); tm.roughness = 0.95 - 0.5 * hu;
}
function estallido(pos) { if (reduceMotion) return; const ps = new BABYLON.ParticleSystem("estrellas", 120, scene); ps.particleTexture = ref.gotaTex; ps.emitter = pos.add(V3(0, 0.3, 0)); ps.minEmitBox = V3(-0.1, 0, -0.1); ps.maxEmitBox = V3(0.1, 0.1, 0.1); ps.direction1 = V3(-0.7, 1.5, -0.7); ps.direction2 = V3(0.7, 2.2, 0.7); ps.gravity = V3(0, -2.5, 0); ps.minSize = 0.03; ps.maxSize = 0.05; ps.minLifeTime = 0.9; ps.maxLifeTime = 1.3; ps.minEmitPower = 0.6; ps.maxEmitPower = 1.1; ps.color1 = new BABYLON.Color4(1, 0.85, 0.2, 1); ps.color2 = new BABYLON.Color4(1, 0.55, 0.7, 1); ps.colorDead = new BABYLON.Color4(1, 1, 1, 0); ps.manualEmitCount = 90; ps.targetStopDuration = 1.5; ps.disposeOnStop = true; ps.start(); }

/* ---------- 3.10 Cielo, luz y efectos del clima ---------- */
let probeReloj = 0;
function actualizarCielo(dt, t) {
  const T = estacion(), h = horaDia(), C = CONFIG.climas[juego.clima];   // Fase 2: el sol sale y se pone según la estación
  const k = (h - T.amanecer) / (T.anochecer - T.amanecer), alto = Math.sin(clamp(k, -0.25, 1.25) * Math.PI), az = k * Math.PI;
  const dir = V3(-Math.cos(az) * 0.85, -Math.max(0.08, alto), 0.45).normalize();
  sol.direction = dir; sol.position = dir.scale(-14).add(V3(xFin(juego.modulos - 1) / 2, 0, 0));
  const luz = clamp(alto, 0, 1), bajo = clamp(1 - alto * 2.5, 0, 1) * (alto > 0 ? 1 : 0);
  sol.intensity = 3.2 * Math.pow(luz, 0.6) * (0.25 + 0.75 * C.luz);
  sol.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(1, 0.95, 0.86), new BABYLON.Color3(1, 0.55, 0.28), bajo);
  sombras.darkness = 1 - 0.85 * C.luz;
  const noche = clamp(-alto * 4, 0, 1);
  cielo.intensity = 0.12 + 0.5 * clamp(alto + 0.15, 0, 1);
  cielo.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(0.9, 0.93, 1), new BABYLON.Color3(0.35, 0.4, 0.75), noche);
  foco.intensity = 2.2 * noche; scene.environmentIntensity = 0.12 + 0.7 * clamp(alto + 0.1, 0, 1) * (0.5 + 0.5 * C.luz);
  pipeline.imageProcessing.exposure = 1.0 + 0.25 * noche;
  if (skyMat) { skyMat.sunPosition = dir.scale(-100); skyMat.luminance = (0.25 + 0.75 * clamp(alto + 0.2, 0, 1)) * (0.6 + 0.4 * C.luz); skyMat.turbidity = C.lluvia ? 20 : C.luz < 0.6 ? 12 : 3; }
  probeReloj += dt; if (probe && probeReloj > 1) { probeReloj = 0; probe.cubeTexture.resetRefreshCounter(); }
  // ---- Fase 2: clima dinámico ----
  // lluvia (o nieve si es invierno y hace frío), viento con hojas y ola de calor con luz anaranjada
  const nieva = T.id === "invierno" && juego.tOut < 6 && (C.lluvia || ["helada", "nublado", "fresco"].includes(juego.clima));
  ref.lluvia.emitRate = C.lluvia && !nieva ? 3500 : 0;
  ref.nieve.emitRate = nieva ? 900 : 0;
  ref.hojasViento.emitRate = C.viento ? 60 : T.id === "otono" ? 6 : 0;
  ref.hojasViento.color1 = T.id === "otono" ? new BABYLON.Color4(0.85, 0.45, 0.12, 0.95) : new BABYLON.Color4(0.45, 0.55, 0.2, 0.9);
  if (juego.clima === "calor" && luz > 0) { sol.diffuse = BABYLON.Color3.Lerp(sol.diffuse, new BABYLON.Color3(1, 0.72, 0.45), 0.45); if (skyMat) skyMat.turbidity = 9; }
  // el paisaje cambia de color poco a poco con la estación (pasto, arbustos)
  const suave = Math.min(1, dt * 0.6);
  ref.pastoBase = ref.pastoBase || new BABYLON.Color3(...T.pasto);
  ref.pastoBase = BABYLON.Color3.Lerp(ref.pastoBase, new BABYLON.Color3(...T.pasto), suave);
  M.arbusto.albedoColor = BABYLON.Color3.Lerp(M.arbusto.albedoColor, LIN(T.arbusto), suave);
  ref.brizna.material.albedoColor = new BABYLON.Color3(ref.pastoBase.r / 0.62, ref.pastoBase.g / 0.68, ref.pastoBase.b / 0.55);
  // helada o nieve: el pasto se pone blanco
  const escarcha = Math.max(juego.tOut < 1 ? clamp((1 - juego.tOut) / 5, 0, 1) : 0, nieva ? 0.55 : 0);
  M.pasto.albedoColor = BABYLON.Color3.Lerp(ref.pastoBase, new BABYLON.Color3(1.3, 1.35, 1.45), escarcha);
  // viento: la cubierta se sacude (mucho más si es polietileno o si está dañada)
  if (!ref.flameo) ref.flameo = piezas.filter((p) => p.sistema === "cubierta" && !ref.ventanas.some((v) => v.nodo === p.nodo));
  const amp = C.viento && tiene("cubierta") ? (juego.materiales.cubierta === "policarbonato" ? 0.006 : 0.03) * (1.6 - juego.integridad / 100) : 0;
  if (amp || ref.flameando) {
    ref.flameo.forEach((p, n) => { const f = p.nodo.metadata.final.rot; p.nodo.rotation.x = f.x + amp * Math.sin(t * 11 + n * 1.7) * (0.6 + 0.4 * Math.sin(t * 2.3 + n)); });
    ref.flameando = amp > 0;
  }
  // cubierta dañada: más gris y opaca
  if (tiene("cubierta")) M.cubierta.albedoColor = BABYLON.Color3.Lerp(LIN("#F6FAFB"), LIN("#9AA0A0"), (100 - juego.integridad) / 140);
  // ventanas, lucarna, mallas, mantas, ventilador, trampas, compostera, agua del tanque
  const abrir = juego.ventanas ? 1 : 0;
  ref.ventanas.forEach((v) => (v.nodo.rotation.x += (-v.lado * 1.1 * abrir - v.nodo.rotation.x) * Math.min(1, dt * 3)));
  const lu = juego.lucarnaAbierta ? 1 : 0, ang = Math.atan2(HR - HE, LZ);
  ref.lucarnas.forEach((l) => { const obj = l.lado * (ang - 0.85 * lu); l.piv.rotation.x += (obj - l.piv.rotation.x) * Math.min(1, dt * 3); });
  piezasDe("sombra").forEach((p) => { if (tiene("sombra") && typeof p.modulo === "number" && p.modulo < juego.modulos && !tweens.length) p.nodo.setEnabled(juego.sombraPuesta); });
  ref.mantas.forEach((m, i) => m.setEnabled(tiene("manta") && juego.mantaPuesta && juego.macetas[i]));
  if (ref.aspas) ref.aspas.rotation.x += dt * (juego.ventilador ? 25 : 0);
  ref.trampas.forEach(({ tr, m }) => tr.setEnabled(juego.trampasHoras > 0 && m < juego.modulos));
  ref.relleno.scaling.y = 0.15 + Math.min(1, juego.compost / 10) * 0.85;
  ref.aguaVisor.scaling.y = Math.max(0.001, juego.agua / capAgua());
}
