/* Invernadero Tycoon 3D · js/escena.js
   Escena 3D: cámara, luces, materiales, terreno y modelos del invernadero.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ==========================================================================
   PARTE 2 · REALISMO 3D: ESCENA, MATERIALES, MODELOS Y EFECTOS
   ========================================================================== */
let engine, scene, camara, sombras, resaltado, pipeline, sol, cielo, foco, skyMat = null, probe = null;
const M = {}, ref = {};
let semilla = 7; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

function crearEscena() {
  const canvas = $("escena");
  engine = new BABYLON.Engine(canvas, true, { stencil: true, antialias: true }, true);
  engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, CALIDAD.escalaMax));   // v2.1: menos pixeles en celulares
  scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.6, 0.72, 0.85, 1);
  const MB = BABYLON.MeshBuilder;
  camara = new BABYLON.ArcRotateCamera("camara", -Math.PI / 2 + 0.3, 1.0, 7.0, V3(-0.6, 0.0, 0.2), scene);
  camara.attachControl(canvas, true);
  camara.lowerRadiusLimit = 1.5; camara.upperRadiusLimit = 18; camara.lowerBetaLimit = 0.3; camara.upperBetaLimit = 1.45;
  camara.wheelDeltaPercentage = 0.01; camara.panningSensibility = 900; camara.minZ = 0.02; camara.fov = 0.72;

  cielo = new BABYLON.HemisphericLight("cielo", V3(0, 1, 0), scene); cielo.groundColor = new BABYLON.Color3(0.22, 0.24, 0.18);
  sol = new BABYLON.DirectionalLight("sol", V3(-0.5, -0.6, 0.5), scene); sol.shadowFrustumSize = 12;
  // sombras suaves: PCF (percentage-closer filtering) promedia varias muestras del mapa de sombras
  sombras = new BABYLON.ShadowGenerator(CALIDAD.mapaSombra, sol); sombras.usePercentageCloserFiltering = true; sombras.filteringQuality = CALIDAD.filtroSombra === 2 ? BABYLON.ShadowGenerator.QUALITY_HIGH : BABYLON.ShadowGenerator.QUALITY_LOW; sombras.bias = 0.0006; sombras.normalBias = 0.012; sombras.darkness = 0.15;
  foco = new BABYLON.PointLight("foco", V3(-2.6, 2.4, -1.4), scene); foco.diffuse = LIN("#FFC98A"); foco.specular = LIN("#FFC98A"); foco.range = 11; foco.intensity = 0;
  if (BABYLON.SkyMaterial) {
    skyMat = new BABYLON.SkyMaterial("sky", scene); skyMat.backFaceCulling = false; skyMat.useSunPosition = true; skyMat.turbidity = 3; skyMat.luminance = 0.95; skyMat.rayleigh = 1.8;
    const skybox = MB.CreateBox("skybox", { size: 400 }, scene); skybox.material = skyMat; skybox.infiniteDistance = true; skybox.isPickable = false;
    probe = new BABYLON.ReflectionProbe("probe", 128, scene, true, true); probe.renderList.push(skybox); probe.refreshRate = BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE; probe.position = V3(0, 1.5, 0);
    scene.environmentTexture = probe.cubeTexture;
  }
  scene.environmentIntensity = 0.85;
  try { const hdr = new BABYLON.CubeTexture("vendor/babylon/environmentSpecular.env", scene, null, false, null, () => { scene.environmentTexture = hdr; probe = null; }, () => {}, undefined, true, ".env"); } catch (e) {}

  // ---- texturas hechas con código ----
  const tex = (nombre, w, h, dibujar, u = 1, v = 1) => { const t = new BABYLON.DynamicTexture(nombre, { width: w, height: h }, scene, true); dibujar(t.getContext(), w, h); t.update(true); t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; t.uScale = u; t.vScale = v; t.anisotropicFilteringLevel = 8; return t; };
  const motas = (g, w, h, n, colores, rmin, rmax, alfa = 1) => { for (let i = 0; i < n; i++) { g.globalAlpha = alfa * (0.3 + rnd() * 0.7); g.fillStyle = colores[Math.floor(rnd() * colores.length)]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rmin + rnd() * (rmax - rmin), 0, 7); g.fill(); } g.globalAlpha = 1; };
  const vetas = (g, w, h, base, osc) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = osc; g.globalAlpha = 0.05 + (Math.sin(y * 0.04 + Math.sin(y * 0.013) * 3) * 0.5 + 0.5) * 0.14; g.fillRect(0, y, w, 2); } g.globalAlpha = 1; for (let i = 0; i < 700; i++) { g.strokeStyle = osc; g.globalAlpha = 0.06 + rnd() * 0.1; const y = rnd() * h, x = rnd() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + rnd() * 160, y + (rnd() - 0.5) * 3); g.stroke(); } g.globalAlpha = 1; };
  const t = {
    pasto: tex("pasto", 1024, 1024, (g, w, h) => { g.fillStyle = "#4E6B2E"; g.fillRect(0, 0, w, h); motas(g, w, h, 9000, ["#5D7C35", "#3F5A24", "#6E8A3C", "#7A8E45", "#4A6528", "#8A8F50"], 1, 4, 0.8); }, 40, 40),
    concreto: tex("concreto", 1024, 1024, (g, w, h) => { g.fillStyle = "#A9A69E"; g.fillRect(0, 0, w, h); motas(g, w, h, 14000, ["#9C998F", "#B6B3AA", "#8F8C83", "#C2BFB6"], 0.6, 2.2, 0.7); }),
    tierra: tex("tierra", 512, 512, (g, w, h) => { g.fillStyle = "#5A3E28"; g.fillRect(0, 0, w, h); motas(g, w, h, 7000, ["#3E2A1A", "#6E4E32", "#4E3522", "#7C5C3E", "#2E1F12"], 0.6, 2.4); motas(g, w, h, 300, ["#B9A58A", "#D8CBB4"], 0.8, 2, 0.8); }, 2, 2),
    llanta: tex("llanta", 1024, 256, (g, w, h) => { g.fillStyle = "#1A1A1C"; g.fillRect(0, 0, w, h); motas(g, w, h, 6000, ["#222224", "#151517", "#2A2A2C"], 0.5, 1.6); for (let x = 0; x < w; x += 18) { g.fillStyle = "#0C0C0D"; g.fillRect(x, h * 0.36, 8, h * 0.28); } }),
    aluminio: tex("aluminio", 512, 512, (g, w, h) => { g.fillStyle = "#C8CDD2"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)"; g.fillRect(0, rnd() * h, w, 1); } }),
    madera: tex("madera", 512, 512, (g, w, h) => vetas(g, w, h, "#A87A4A", "#5A3A1C"), 1, 3),
    cerca: tex("cerca", 1024, 1024, (g, w, h) => vetas(g, w, h, "#8E8070", "#3E352C"), 1, 3),
    // polietileno: lechoso, con arrugas suaves
    polietileno: tex("polietileno", 512, 512, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const y = rnd() * h; g.strokeStyle = "rgba(160,175,185," + (0.08 + rnd() * 0.12) + ")"; g.lineWidth = 2 + rnd() * 6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 60, w * 0.7, y + (rnd() - 0.5) * 60, w, y + (rnd() - 0.5) * 30); g.stroke(); } }, 2, 2),
    policarbonato: tex("policarbonato", 512, 512, (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { g.fillStyle = "rgba(170,190,200,.55)"; g.fillRect(x, 0, 2, h); } }, 3, 1),
    malla: tex("malla", 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 3; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 6, 3),
    ibc: tex("ibc", 512, 512, (g, w, h) => { g.fillStyle = "#EEF2F0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9AA3A8"; g.lineWidth = 10; for (let i = 0; i <= w; i += 85) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } })
  };
  t.malla.hasAlpha = true;

  const pbr = M.pbr = (nombre, o) => {
    const m = new BABYLON.PBRMaterial(nombre, scene);
    m.albedoColor = o.color ? LIN(o.color) : BABYLON.Color3.White(); if (o.tex) m.albedoTexture = o.tex;
    m.metallic = o.metal ?? 0; m.roughness = o.rugoso ?? 0.6;
    if (o.alfa != null) { m.alpha = o.alfa; m.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND; }
    if (o.dobleCara) { m.backFaceCulling = false; m.twoSidedLighting = true; }
    if (o.barniz) { m.clearCoat.isEnabled = true; m.clearCoat.roughness = 0.12; }
    if (o.brillo) m.emissiveColor = LIN(o.brillo);
    return m;
  };
  M.tex = t;
  Object.assign(M, {
    pasto: pbr("pasto", { tex: t.pasto, rugoso: 0.95 }), concreto: pbr("concreto", { tex: t.concreto, rugoso: 0.9 }), cerca: pbr("cerca", { tex: t.cerca, rugoso: 0.85 }),
    estructura: pbr("estructura", { tex: t.madera, rugoso: 0.75 }),            // cambia a aluminio si eliges metal
    cubierta: pbr("cubierta", { tex: t.polietileno, color: "#F6FAFB", alfa: 0.34, rugoso: 0.35, dobleCara: true }),
    acero: pbr("acero", { color: "#B8BEC4", metal: 1, rugoso: 0.22 }), llanta: pbr("llanta", { tex: t.llanta, rugoso: 0.85 }), tierra: pbr("tierra", { tex: t.tierra, rugoso: 0.95 }),
    tanque: pbr("tanque", { color: "#1F5FB0", rugoso: 0.42 }), visor: pbr("visor", { color: "#EAF6FF", alfa: 0.3, rugoso: 0.05, dobleCara: true }), agua: pbr("agua", { color: "#3E9BE0", alfa: 0.85, rugoso: 0.05 }),
    pvc: pbr("pvc", { color: "#8D949A", rugoso: 0.4 }), goteo: pbr("goteo", { color: "#141516", rugoso: 0.5 }), motor: pbr("motor", { color: "#2C5E8E", metal: 0.5, rugoso: 0.38, barniz: true }),
    caja: pbr("caja", { color: "#C3C7C9", rugoso: 0.4 }), negro: pbr("negro", { color: "#18191B", rugoso: 0.55 }), rojo: pbr("rojo", { color: "#C8261C", rugoso: 0.4 }), amarillo: pbr("amarillo", { color: "#E8B91A", rugoso: 0.4 }),
    blanco: pbr("blanco", { color: "#F2F2EE", rugoso: 0.35 }), bambu: pbr("bambu", { color: "#C9A764", rugoso: 0.55 }), arbusto: pbr("arbusto", { color: "#2F4F24", rugoso: 0.9 }),
    monticulo: pbr("monticulo", { tex: t.tierra, rugoso: 0.95 }), composta: pbr("compostaM", { tex: t.tierra, color: "#6B4A2E", rugoso: 0.95 }),
    sombra: pbr("sombraM", { color: "#244A2C", alfa: 0.62, rugoso: 0.9, dobleCara: true }),
    manta: pbr("mantaM", { color: "#F7F9FB", alfa: 0.78, rugoso: 0.85, dobleCara: true }),
    antiafidos: pbr("antiafidosM", { tex: t.malla, color: "#2B2E30", alfa: 0.55, rugoso: 0.9, dobleCara: true }),
    ibc: pbr("ibcM", { tex: t.ibc, rugoso: 0.4 }), trampa: pbr("trampaM", { color: "#FFD400", rugoso: 0.5, dobleCara: true, brillo: "#3A3000" }),
    ledVerde: pbr("ledV", { color: "#0F2A14", brillo: "#3BFF6A" }),
    fantasma: pbr("fantasma", { color: "#74E3A4", alfa: 0.25, rugoso: 0.5, dobleCara: true, brillo: "#1F7F3A" }),
    nube: pbr("nube", { color: "#E9E6F2", alfa: 0.75, rugoso: 0.6 }),
    dron: pbr("dron", { color: "#2D3A44", metal: 0.3, rugoso: 0.35, barniz: true }), helice: pbr("helice", { color: "#C9D6DE", alfa: 0.55, rugoso: 0.3, dobleCara: true }),
    rayo: pbr("rayo", { color: "#74E3A4", alfa: 0.18, rugoso: 1, dobleCara: true, brillo: "#2FA84F" })
  });
  M.antiafidos.albedoTexture.hasAlpha = true; M.antiafidos.useAlphaFromAlbedoTexture = true;
  M.pasto.albedoColor = new BABYLON.Color3(0.62, 0.66, 0.6); M.monticulo.albedoColor = new BABYLON.Color3(0.7, 0.6, 0.5);
  const sombra = (m) => { sombras.addShadowCaster(m); m.receiveShadows = true; return m; };

  // ---- terreno: pasto, cerca, arbustos ----
  const suelo = MB.CreateGround("suelo", { width: 90, height: 90 }, scene); suelo.material = M.pasto; suelo.receiveShadows = true; suelo.isPickable = false;
  const brizna = new BABYLON.Mesh("brizna", scene);
  { const vd = new BABYLON.VertexData(), P = [], I = []; for (let i = 0; i <= 4; i++) { const y = i / 4, w = 0.5 * (1 - y), b = 0.25 * y * y; P.push(-w, y, b, w, y, b); } for (let i = 0; i < 4; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } vd.positions = P; vd.indices = I; const N = []; BABYLON.VertexData.ComputeNormals(P, I, N); vd.normals = N; vd.applyToMesh(brizna); }
  brizna.material = pbr("briznaM", { color: "#FFFFFF", rugoso: 0.8, dobleCara: true }); brizna.receiveShadows = true; brizna.isPickable = false; ref.brizna = brizna;
  { const n = CALIDAD.briznas, mats = new Float32Array(n * 16), cols = new Float32Array(n * 4), m = new BABYLON.Matrix(), verdes = [[0.12, 0.2, 0.06], [0.09, 0.16, 0.05], [0.16, 0.23, 0.07], [0.2, 0.22, 0.09]];
    for (let i = 0; i < n; i++) { let x, z; do { x = (rnd() - 0.5) * 17 + 0.5; z = (rnd() - 0.5) * 11 + 0.8; } while (x > -3.0 && x < 3.85 && Math.abs(z) < 1.25);
      const h = 0.04 + rnd() * 0.07; BABYLON.Matrix.ComposeToRef(V3((0.006 + rnd() * 0.004) / 0.5, h, h), BABYLON.Quaternion.RotationYawPitchRoll(rnd() * 6.28, (rnd() - 0.5) * 0.4, (rnd() - 0.5) * 0.3), V3(x, 0, z), m); m.copyToArray(mats, i * 16);
      const c = verdes[Math.floor(rnd() * 4)], f = 0.8 + rnd() * 0.4; cols.set([c[0] * f, c[1] * f, c[2] * f, 1], i * 4); }
    brizna.thinInstanceSetBuffer("matrix", mats, 16, true); brizna.thinInstanceSetBuffer("color", cols, 4, true); }
  const tabla = MB.CreateBox("cerca", { width: 0.14, height: 1.7, depth: 0.022 }, scene); tabla.material = M.cerca; sombra(tabla); tabla.isPickable = false;
  for (let i = 0; i < 95; i++) { const tb = i ? tabla.createInstance("c" + i) : tabla; tb.position.set(-6 + i * 0.145, 0.85, 4.2); tb.isPickable = false; }
  const arbusto = MB.CreateIcoSphere("arbusto", { radius: 0.6, subdivisions: 3 }, scene); arbusto.material = M.arbusto; arbusto.isPickable = false;
  { const p = arbusto.getVerticesData(BABYLON.VertexBuffer.PositionKind); for (let i = 0; i < p.length; i += 3) { const f = 0.85 + rnd() * 0.3; p[i] *= f; p[i + 1] *= f; p[i + 2] *= f; } arbusto.updateVerticesData(BABYLON.VertexBuffer.PositionKind, p); arbusto.convertToFlatShadedMesh(); }
  for (let i = 0; i < 13; i++) { const b = i ? arbusto.createInstance("a" + i) : arbusto; const s = 0.7 + rnd() * 0.9; b.scaling.set(s * 1.3, s, s); b.position.set(-5.5 + i * 1.0, 0.3 * s, 4.9 + rnd() * 0.5); b.isPickable = false; }
  sombras.addShadowCaster(arbusto);

  construirModelos(MB, sombra);
  crearEfectosClima();

  resaltado = new BABYLON.HighlightLayer("resaltado", scene, { blurHorizontalSize: 0.7, blurVerticalSize: 0.7 }); resaltado.innerGlow = false;
  pipeline = new BABYLON.DefaultRenderingPipeline("pp", true, scene, [camara]);
  pipeline.samples = engine.webGLVersion >= 2 ? CALIDAD.muestras : 1; pipeline.fxaaEnabled = true;
  pipeline.bloomEnabled = CALIDAD.bloom; pipeline.bloomThreshold = 0.9; pipeline.bloomWeight = 0.35;
  pipeline.imageProcessingEnabled = true; pipeline.imageProcessing.toneMappingEnabled = true; pipeline.imageProcessing.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  pipeline.imageProcessing.contrast = 1.1; pipeline.imageProcessing.vignetteEnabled = true; pipeline.imageProcessing.vignetteWeight = 1.2;
  canvas.addEventListener("pointerdown", () => (camaraLibre = true));
}

/* ---- ayudantes de modelado ---- */
function perfil(nombre, a, b, grosor, mat) {
  const d = b.subtract(a), largo = d.length();
  const m = BABYLON.MeshBuilder.CreateBox(nombre, { width: grosor, depth: grosor, height: largo }, scene); m.material = mat;
  m.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, largo / 2, 0));
  m.position = a.clone(); m.rotationQuaternion = new BABYLON.Quaternion();
  BABYLON.Quaternion.FromUnitVectorsToRef(BABYLON.Vector3.Up(), d.normalize(), m.rotationQuaternion);
  return m;
}
function tuboTrazable(nombre, puntos, radio, mat, suave = true) {
  const ruta = suave ? BABYLON.Curve3.CreateCatmullRomSpline(puntos, 10, false).getPoints() : puntos;
  const largos = [0]; for (let i = 1; i < ruta.length; i++) largos.push(largos[i - 1] + BABYLON.Vector3.Distance(ruta[i - 1], ruta[i]));
  const total = largos[largos.length - 1], parcial = ruta.map((p) => p.clone());
  const malla = BABYLON.MeshBuilder.CreateTube(nombre, { path: ruta, radius: radio, tessellation: 10, cap: BABYLON.Mesh.CAP_ALL, updatable: true }, scene); malla.material = mat; malla.isPickable = false;
  return { malla, tubo: { trazar(e) { const obj = total * clamp(e, 0, 1); for (let i = 0; i < ruta.length; i++) { if (largos[i] <= obj) { parcial[i].copyFrom(ruta[i]); continue; } const p = BABYLON.Vector3.Lerp(ruta[i - 1], ruta[i], clamp((obj - largos[i - 1]) / (largos[i] - largos[i - 1] || 1), 0, 1)); for (let j = i; j < ruta.length; j++) parcial[j].copyFrom(p); break; } BABYLON.MeshBuilder.CreateTube(nombre, { path: parcial, radius: radio, tessellation: 10, cap: BABYLON.Mesh.CAP_ALL, instance: malla }); } } };
}
function triangulo(nombre, a, b, c, mat) { const m = new BABYLON.Mesh(nombre, scene), vd = new BABYLON.VertexData(); vd.positions = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]; vd.indices = [0, 1, 2]; const n = []; BABYLON.VertexData.ComputeNormals(vd.positions, vd.indices, n); vd.normals = n; vd.applyToMesh(m); m.material = mat; return m; }

function construirModelos(MB, sombra) {
  const nodo = (n, padre) => { const t = new BABYLON.TransformNode(n, scene); if (padre) t.parent = padre; return t; };
  const noClic = (n) => mallasDe(n).forEach((m) => (m.isPickable = false));
  const yE = Y0 + HE, yR = Y0 + HR, ang = Math.atan2(HR - HE, LZ), largoT = Math.hypot(LZ, HR - HE);
  ref.estructura = []; ref.ventanas = []; ref.lucarnas = []; ref.sombras = []; ref.mantas = [];

  const fant = MB.CreateBox("fantasma", { width: 3.1, height: 0.02, depth: 2.0 }, scene); fant.position.set(-0.65, 0.012, 0); fant.material = M.fantasma; ref.fantasma = fant;
  const base = sombra(MB.CreateBox("losaBase", { width: 0.7, height: Y0, depth: 2.0 }, scene)); base.material = M.concreto; base.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, Y0 / 2, 0)); base.position.x = -1.55;
  pz("cimiento", "base", base, { losa: true });

  for (let m = 0; m < MAX_MOD; m++) {
    const x0 = xIni(m), x1 = xFin(m), xc = (x0 + x1) / 2;
    // CIMIENTO
    const losa = sombra(MB.CreateBox("losa" + m, { width: MOD, height: Y0, depth: 2.0 }, scene)); losa.material = M.concreto; losa.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, Y0 / 2, 0)); losa.position.x = xc;
    pz("cimiento", m, losa, { losa: true });
    // ESTRUCTURA tipo capilla [T1]
    const est = (malla, orden) => { const p = pz("estructura", m, sombra(malla), { orden }); ref.estructura.push(p); return p; };
    [-LZ, LZ].forEach((z) => est(perfil("poste", V3(x0, Y0, z), V3(x0, yE, z), 0.06, M.estructura), 0));
    [-LZ, LZ].forEach((z) => est(perfil("montante", V3(xc, Y0, z), V3(xc, yE, z), 0.04, M.estructura), 1));
    [-LZ, LZ].forEach((z) => { est(perfil("viga", V3(x0, yE, z), V3(x1, yE, z), 0.055, M.estructura), 2); est(perfil("larguero", V3(x0, Y0 + 0.78, z), V3(x1, Y0 + 0.78, z), 0.04, M.estructura), 2); });
    [x0, xc].forEach((x) => [-LZ, LZ].forEach((z) => est(perfil("cabio", V3(x, yE, z), V3(x, yR, 0), 0.045, M.estructura), 3)));
    est(perfil("cumbrera", V3(x0, yR, 0), V3(x1, yR, 0), 0.06, M.estructura), 4);
    if (m === 0) { est(perfil("posteO", V3(X0, Y0, 0), V3(X0, yR, 0), 0.06, M.estructura), 0); est(perfil("vigaO", V3(X0, yE, -LZ), V3(X0, yE, LZ), 0.055, M.estructura), 2); }
    // CUBIERTA: paredes (la fila de abajo son VENTANAS con bisagra arriba) y techo
    const filas = [[Y0 + 0.06, Y0 + 0.78], [Y0 + 0.78, yE]];
    [-LZ, LZ].forEach((z) => [[x0, xc], [xc, x1]].forEach(([a, b], k) => filas.forEach(([y1, y2], fila) => {
      const w = b - a, h = y2 - y1;
      if (fila === 0) {   // ventana lateral: cuelga de su borde de arriba y se abre hacia afuera [T1]
        const bis = nodo("ventana"); bis.position.set((a + b) / 2, y2, z);
        const v = MB.CreateBox("vent", { width: w - 0.02, height: h - 0.02, depth: 0.005 }, scene); v.parent = bis; v.position.y = -h / 2; v.material = M.cubierta;
        const mar = MB.CreateBox("marcoV", { width: w - 0.02, height: 0.025, depth: 0.025 }, scene); mar.parent = bis; mar.position.y = -h + 0.01; mar.material = M.estructura;
        noClic(bis); const p = pz("cubierta", m, bis, { normal: V3(0, 0, Math.sign(z)) }); ref.ventanas.push({ nodo: bis, lado: Math.sign(z) });
        // malla antiáfidos detrás de la ventana
        const ma = MB.CreatePlane("antiafidos", { width: w - 0.03, height: h - 0.03, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); ma.position.set((a + b) / 2, (y1 + y2) / 2, z - Math.sign(z) * 0.02); ma.material = M.antiafidos; ma.isPickable = false; pz("antiafidos", m, ma);
      } else { const n = nodo("panel"); n.position.set((a + b) / 2, (y1 + y2) / 2, z); const v = MB.CreateBox("pared", { width: w - 0.01, height: h - 0.01, depth: 0.005 }, scene); v.parent = n; v.material = M.cubierta; noClic(n); pz("cubierta", m, n, { normal: V3(0, 0, Math.sign(z)) }); }
    })));
    if (m === 0) { [[-LZ, 0], [0, LZ]].forEach(([z1, z2]) => filas.forEach(([y1, y2]) => { const n = nodo("paredO"); n.position.set(X0, (y1 + y2) / 2, (z1 + z2) / 2); n.rotation.y = Math.PI / 2; const v = MB.CreateBox("pO", { width: z2 - z1 - 0.01, height: y2 - y1 - 0.01, depth: 0.005 }, scene); v.parent = n; v.material = M.cubierta; noClic(n); pz("cubierta", 0, n, { normal: V3(-1, 0, 0) }); }));
      const tO = triangulo("gabO", V3(X0, yE, -LZ), V3(X0, yE, LZ), V3(X0, yR, 0), M.cubierta); tO.isPickable = false; pz("cubierta", 0, tO, { normal: V3(-1, 0, 0) }); }
    [-1, 1].forEach((lado) => [[x0, xc], [xc, x1]].forEach(([a, b]) => {
      const n = nodo("techo"); n.position.set((a + b) / 2, yE + (HR - HE) / 2 + 0.035, lado * LZ / 2); n.rotation.x = lado * ang;
      const pl = MB.CreateBox("placa", { width: b - a - 0.005, height: 0.006, depth: largoT + 0.08 }, scene); pl.parent = n; pl.material = M.cubierta; pl.isPickable = false;
      pz("cubierta", m, n, { techo: true, lado });
      // MALLA SOMBRA sobre el techo [T3]
      const sm = nodo("sombra"); sm.position.set((a + b) / 2, yE + (HR - HE) / 2 + 0.09, lado * LZ / 2); sm.rotation.x = lado * ang;
      const sp = MB.CreateBox("malla", { width: b - a - 0.02, height: 0.004, depth: largoT + 0.04 }, scene); sp.parent = sm; sp.material = M.sombra; sp.isPickable = false;
      pz("sombra", m, sm); ref.sombras.push(sm);
    }));
    // LUCARNA: ventila por la cumbrera [T1]
    const lu = nodo("lucarna"); lu.position.set(xc, yR + 0.04, 0);
    [-1, 1].forEach((lado) => { const piv = nodo("piv", lu); piv.rotation.x = lado * ang; const tapa = MB.CreateBox("tapaL", { width: MOD - 0.1, height: 0.012, depth: 0.22 }, scene); tapa.parent = piv; tapa.position.z = lado * 0.11; tapa.material = M.cubierta; ref.lucarnas.push({ piv, lado }); });
    const cumb = MB.CreateBox("cumbreL", { width: MOD - 0.06, height: 0.05, depth: 0.05 }, scene); cumb.parent = lu; cumb.material = M.estructura;
    noClic(lu); pz("lucarna", m, lu);
    // CAPTACIÓN: canaletas en los aleros [T2]
    [-1, 1].forEach((lado) => { const c = MB.CreateCylinder("canaleta", { diameter: 0.1, height: MOD, arc: 0.5, tessellation: 20, enclose: false, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); c.rotation.set(Math.PI, 0, Math.PI / 2); c.position.set(xc, yE + 0.015, lado * (LZ + 0.06)); c.material = M.acero; c.isPickable = false; sombra(c); pz("captacion", m, c); });
    // RIEGO por goteo: líneas y goteros [T2]
    [-0.4, 0.4].forEach((z) => { const tb = tuboTrazable("linea", [V3(x0, Y0 + 0.33, z), V3(x1, Y0 + 0.33, z)], 0.009, M.goteo, false); sombra(tb.malla); pz("riego", m, tb.malla, { tubo: tb.tubo });
      const g = nodo("gotero"); g.position.set(xc, Y0 + 0.33, z); const mt = MB.CreateCylinder("micro", { diameter: 0.006, height: 0.1 }, scene); mt.parent = g; mt.position.y = -0.05; mt.material = M.goteo; const gt = MB.CreateCylinder("got", { diameterTop: 0.016, diameterBottom: 0.006, height: 0.022 }, scene); gt.parent = g; gt.position.y = -0.11; gt.material = M.rojo; noClic(g); pz("riego", m, g); });
  }

  // ---- PARED DEL FONDO: se recorre al expandir ----
  const fin = nodo("fin"); fin.position.x = xFin(0); ref.fin = fin;
  const fEst = nodo("finEst", fin), fCub = nodo("finCub", fin);
  [[-LZ], [LZ], [-0.38], [0.38]].forEach(([z]) => { const p = sombra(perfil("posteF", V3(0, Y0, z), V3(0, yE, z), 0.06, M.estructura)); p.parent = fEst; });
  [perfil("vigaF", V3(0, yE, -LZ), V3(0, yE, LZ), 0.055, M.estructura), perfil("dintel", V3(0, Y0 + 1.45, -0.38), V3(0, Y0 + 1.45, 0.38), 0.045, M.estructura), perfil("gabF", V3(0, yE, 0), V3(0, yR, 0), 0.05, M.estructura)].forEach((p) => { sombra(p); p.parent = fEst; });
  [-LZ, LZ].forEach((z) => { const c = sombra(perfil("cabioF", V3(0, yE, z), V3(0, yR, 0), 0.045, M.estructura)); c.parent = fEst; });
  const pF = []; [[-LZ, -0.38], [0.38, LZ]].forEach(([z1, z2]) => [[Y0 + 0.06, Y0 + 0.78], [Y0 + 0.78, yE]].forEach(([y1, y2]) => pF.push([(y1 + y2) / 2, (z1 + z2) / 2, z2 - z1, y2 - y1]))); pF.push([(Y0 + 1.45 + yE) / 2, 0, 0.76, yE - Y0 - 1.45]);
  pF.forEach(([y, z, w, h]) => { const n = nodo("pF", fCub); n.position.set(0, y, z); n.rotation.y = Math.PI / 2; const v = MB.CreateBox("pFv", { width: w - 0.01, height: h - 0.01, depth: 0.005 }, scene); v.parent = n; v.material = M.cubierta; });
  const tF = triangulo("gabF", V3(0, yE, -LZ), V3(0, yE, LZ), V3(0, yR, 0), M.cubierta); tF.parent = fCub;
  const bis = nodo("puerta", fCub); bis.position.set(0.01, Y0 + 0.02, -0.38); const pv = MB.CreateBox("puertaV", { width: 0.006, height: 1.4, depth: 0.72 }, scene); pv.parent = bis; pv.position.set(0, 0.72, 0.38); pv.material = M.cubierta;
  [[0.02, 0.38, 0.04, 0.76], [1.42, 0.38, 0.04, 0.76], [0.72, 0.02, 1.44, 0.04], [0.72, 0.74, 1.44, 0.04]].forEach(([y, z, a, b]) => { const f = MB.CreateBox("mp", { width: 0.035, height: a, depth: b }, scene); f.parent = bis; f.position.set(0, y, z); f.material = M.estructura; });
  ref.puerta = bis;
  // SALA DE ACLIMATACIÓN (antesala con doble puerta) [T1][T4]
  const sala = nodo("sala", fin);
  [[0.9, -0.55], [0.9, 0.55]].forEach(([x, z]) => { const p = sombra(perfil("posteS", V3(x, Y0, z), V3(x, Y0 + 1.95, z), 0.05, M.estructura)); p.parent = sala; });
  [[0.45, Y0 + 1.97, 0, 0.9, 0.006, 1.12], [0.45, Y0 + 1.0, -0.55, 0.9, 1.9, 0.005], [0.45, Y0 + 1.0, 0.55, 0.9, 1.9, 0.005]].forEach(([x, y, z, w, h, d]) => { const b = MB.CreateBox("salaP", { width: w, height: h, depth: d }, scene); b.parent = sala; b.position.set(x, y, z); b.material = M.cubierta; });
  [[0.9, Y0 + 1.6, -0.36, 0.005, 0.7, 0.4], [0.9, Y0 + 1.6, 0.36, 0.005, 0.7, 0.4], [0.9, Y0 + 1.82, 0, 0.005, 0.26, 0.4]].forEach(([x, y, z, w, h, d]) => { const b = MB.CreateBox("salaF", { width: w, height: h, depth: d }, scene); b.parent = sala; b.position.set(x, y, z); b.material = M.cubierta; });
  const puerta2 = MB.CreateBox("puerta2", { width: 0.04, height: 1.45, depth: 0.7 }, scene); puerta2.parent = sala; puerta2.position.set(0.9, Y0 + 0.74, 0); puerta2.material = M.estructura;
  noClic(fin);
  pz("estructura", "fin", fEst); pz("cubierta", "fin", fCub); pz("sala", "fin", sala);
  // VENTILADOR del Arduino térmico (en la pared del fondo) [T6]
  const vent = nodo("ventilador", fin); vent.position.set(-0.03, Y0 + 1.25, 0.58);
  const aro = MB.CreateTorus("aro", { diameter: 0.34, thickness: 0.03, tessellation: 28 }, scene); aro.parent = vent; aro.rotation.z = Math.PI / 2; aro.material = M.negro;
  const helV = nodo("aspas", vent); ref.aspas = helV;
  for (let k = 0; k < 5; k++) { const a = MB.CreateBox("aspa", { width: 0.01, height: 0.14, depth: 0.05 }, scene); a.parent = helV; a.rotation.x = k * Math.PI * 2 / 5; a.position.set(0, Math.cos(k * Math.PI * 2 / 5) * 0.07, Math.sin(k * Math.PI * 2 / 5) * 0.07); a.material = M.acero; }
  noClic(vent); pz("arduinoTermico", "fin", vent);

  // ---- MACETAS (llanta + tierra) y MANTAS TÉRMICAS ----
  const seccion = [[0.2, 0.02], [0.22, 0], [0.29, 0], [0.305, 0.02], [0.315, 0.06], [0.318, 0.1], [0.315, 0.14], [0.305, 0.18], [0.29, 0.2], [0.22, 0.2], [0.2, 0.18], [0.195, 0.1], [0.2, 0.02]].map(([r, y]) => V3(r, y, 0));
  ref.llantas = []; ref.tierras = [];
  for (let i = 0; i < 8; i++) {
    const p = posMaceta(i);
    const ll = sombra(MB.CreateLathe("llanta" + i, { shape: seccion, tessellation: 64, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene)); ll.material = M.llanta; ll.position.copyFrom(p); ll.rotation.y = rnd() * 6; ref.llantas.push(pz("maceta", i, ll));
    const tr = MB.CreateCylinder("tierra" + i, { diameter: 0.4, height: 0.17, tessellation: 40 }, scene); tr.material = M.pbr("tierra" + i, { tex: M.tierra.albedoTexture, rugoso: 0.95 }); tr.receiveShadows = true;
    tr.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.085, 0)); tr.position.set(p.x, Y0 + 0.01, p.z); ref.tierras.push(pz("maceta", i, tr));
    const mt = MB.CreateCylinder("manta" + i, { diameter: 0.7, height: 0.62, arc: 0.5, tessellation: 24, enclose: false, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
    mt.rotation.set(0, 0, Math.PI / 2); mt.rotation.x = -Math.PI / 2; mt.position.set(p.x, Y0 + 0.2, p.z); mt.material = M.manta; mt.isPickable = false; mt.setEnabled(false); ref.mantas.push(mt);
  }

  // ---- RIEGO (zona oeste): tanque con visor, bomba y tubo principal [T2] ----
  const TQ = V3(-1.58, Y0, -0.42); ref.TQ = TQ;
  const perfilT = [[0, 0], [0.27, 0], [0.29, 0.02], [0.29, 0.25], [0.302, 0.27], [0.29, 0.29], [0.29, 0.58], [0.302, 0.6], [0.29, 0.62], [0.29, 0.86], [0.27, 0.88], [0, 0.88]].map(([r, y]) => V3(r, y, 0));
  const tanque = sombra(MB.CreateLathe("tanque", { shape: perfilT, tessellation: 64 }, scene)); tanque.material = M.tanque; tanque.position.copyFrom(TQ);
  const visor = MB.CreateCylinder("visor", { diameter: 0.04, height: 0.8, tessellation: 20 }, scene); visor.parent = tanque; visor.position.set(0.12, 0.44, -0.3); visor.material = M.visor;
  const aguaV = MB.CreateCylinder("aguaVisor", { diameter: 0.03, height: 0.78, tessellation: 16 }, scene); aguaV.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.39, 0)); aguaV.parent = tanque; aguaV.position.set(0.12, 0.05, -0.3); aguaV.material = M.agua; ref.aguaVisor = aguaV;
  ref.tanque = pz("riego", "base", tanque);
  const BM = V3(-1.56, Y0, 0.38), bomba = nodo("bomba"); bomba.position.copyFrom(BM);
  const bb = sombra(MB.CreateBox("baseB", { width: 0.34, height: 0.03, depth: 0.2 }, scene)); bb.parent = bomba; bb.position.y = 0.015; bb.material = M.acero;
  const motor = sombra(MB.CreateCylinder("motor", { diameter: 0.15, height: 0.22, tessellation: 32 }, scene)); motor.parent = bomba; motor.rotation.z = Math.PI / 2; motor.position.set(-0.05, 0.12, 0); motor.material = M.motor;
  for (let i = 0; i < 9; i++) { const a = MB.CreateTorus("aleta", { diameter: 0.152, thickness: 0.012, tessellation: 24 }, scene); a.parent = bomba; a.rotation.z = Math.PI / 2; a.position.set(-0.14 + i * 0.022, 0.12, 0); a.material = M.motor; }
  const cab = sombra(MB.CreateCylinder("cabezal", { diameter: 0.17, height: 0.08, tessellation: 32 }, scene)); cab.parent = bomba; cab.rotation.z = Math.PI / 2; cab.position.set(0.1, 0.12, 0); cab.material = M.acero;
  ref.bomba = pz("riego", "base", bomba);
  const t1 = tuboTrazable("succion", [V3(TQ.x + 0.29, Y0 + 0.07, TQ.z), V3(TQ.x + 0.36, Y0 + 0.07, TQ.z + 0.05), V3(-1.36, Y0 + 0.08, 0.2), V3(-1.42, Y0 + 0.12, 0.38), V3(BM.x + 0.16, Y0 + 0.12, BM.z)], 0.016, M.pvc); sombra(t1.malla); pz("riego", "base", t1.malla, { tubo: t1.tubo });
  const t2 = tuboTrazable("principal", [V3(BM.x + 0.1, Y0 + 0.2, BM.z), V3(BM.x + 0.1, Y0 + 0.33, BM.z), V3(-1.3, Y0 + 0.33, 0.4), V3(X0, Y0 + 0.33, 0.4), V3(X0 + 0.02, Y0 + 0.33, 0), V3(X0 + 0.02, Y0 + 0.33, -0.4)], 0.012, M.goteo); sombra(t2.malla); pz("riego", "base", t2.malla, { tubo: t2.tubo });

  // ---- CAPTACIÓN (bajante + cisterna IBC) [T2] ----
  const cis = nodo("cisterna"); cis.position.set(-2.45, 0, 0.3);
  const cuerpoC = sombra(MB.CreateBox("ibc", { width: 0.8, height: 0.85, depth: 0.8 }, scene)); cuerpoC.parent = cis; cuerpoC.position.y = 0.55; cuerpoC.material = M.ibc;
  const pallet = sombra(MB.CreateBox("pallet", { width: 0.84, height: 0.12, depth: 0.84 }, scene)); pallet.parent = cis; pallet.position.y = 0.06; pallet.material = M.estructura;
  pz("captacion", "base", cis);
  const baj = tuboTrazable("bajante", [V3(X0 - 0.02, Y0 + HE, -LZ - 0.06), V3(-1.9, Y0 + HE - 0.1, -LZ - 0.06), V3(-2.3, Y0 + 1.1, -0.3), V3(-2.45, 1.0, 0.1)], 0.03, M.pvc); sombra(baj.malla); pz("captacion", "base", baj.malla, { tubo: baj.tubo });
  const alT = tuboTrazable("aTanque", [V3(-2.05, 0.18, 0.2), V3(-1.95, 0.1, -0.1), V3(-1.88, 0.15, -0.42)], 0.016, M.pvc); sombra(alT.malla); pz("captacion", "base", alT.malla, { tubo: alT.tubo });

  // ---- COMPOSTERA (caja de tablas) [T5] ----
  const cp = nodo("compostera"); cp.position.set(-2.45, 0, -0.85);
  for (let k = 0; k < 5; k++) [[0, -0.3, 0.64, 0.03], [0, 0.3, 0.64, 0.03], [-0.3, 0, 0.03, 0.64], [0.3, 0, 0.03, 0.64]].forEach(([x, z, w, d]) => { const t = sombra(MB.CreateBox("tabla", { width: w, height: 0.09, depth: d }, scene)); t.parent = cp; t.position.set(x, 0.06 + k * 0.11, z); t.material = M.estructura; });
  const relleno = MB.CreateBox("relleno", { width: 0.56, height: 0.5, depth: 0.56 }, scene); relleno.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.25, 0)); relleno.parent = cp; relleno.position.y = 0.02; relleno.material = M.composta; relleno.scaling.y = 0.2; ref.relleno = relleno;
  noClic(cp); ref.compostera = pz("compostera", "base", cp);

  // ---- ARDUINO: caja con dos pantallas (OLED de riego y LCD térmica) [T6] ----
  const CJ = V3(-1.58, Y0, 0.02);
  const posteC = sombra(perfil("posteCaja", V3(CJ.x, Y0, CJ.z), V3(CJ.x, Y0 + 1.25, CJ.z), 0.05, M.acero)); pz("arduino", "base", posteC);
  const caja = nodo("caja"); caja.position.set(CJ.x, Y0 + 1.02, CJ.z - 0.1);
  const cu = sombra(MB.CreateBox("cajaC", { width: 0.34, height: 0.4, depth: 0.13 }, scene)); cu.parent = caja; cu.material = M.caja;
  const led = MB.CreateSphere("led", { diameter: 0.014 }, scene); led.parent = caja; led.position.set(0.14, 0.17, -0.067); led.material = M.ledVerde;
  ref.caja = pz("arduino", "base", caja);
  const pantalla = (nombre, w, h, fondo) => { const dt = new BABYLON.DynamicTexture(nombre, { width: 256, height: 128 }, scene, false); const mat = new BABYLON.StandardMaterial(nombre + "M", scene); mat.diffuseTexture = dt; mat.emissiveTexture = dt; mat.disableLighting = true; const pl = MB.CreatePlane(nombre, { width: w, height: h }, scene); pl.material = mat; pl.parent = caja; return { pl, dt, fondo }; };
  ref.oled = pantalla("oled", 0.14, 0.07, "#000"); ref.oled.pl.position.set(-0.07, 0.08, -0.067); pz("arduinoRiego", "base", ref.oled.pl);
  ref.lcd = pantalla("lcd", 0.16, 0.06, "#2E7FD8"); ref.lcd.pl.position.set(0.0, -0.08, -0.067); pz("arduinoTermico", "base", ref.lcd.pl);
  const m0 = posMaceta(0);
  const cR = tuboTrazable("cableR", [V3(CJ.x, Y0 + 0.8, CJ.z - 0.1), V3(-1.3, Y0 + 0.12, -0.2), V3(X0 - 0.02, Y0 + 0.1, -0.22), V3(m0.x - 0.3, Y0 + 0.02, -0.76), V3(m0.x + 0.13, Y0 + 0.22, -0.6), V3(m0.x + 0.1, Y0 + 0.3, -0.53)], 0.0055, M.amarillo); sombra(cR.malla); pz("arduinoRiego", "base", cR.malla, { tubo: cR.tubo });
  const sensor = nodo("sensor"); sensor.position.set(m0.x + 0.1, Y0 + 0.1, m0.z - 0.13); const sp = sombra(MB.CreateBox("yl69", { width: 0.023, height: 0.098, depth: 0.002 }, scene)); sp.parent = sensor; sp.material = M.negro; noClic(sensor); pz("arduinoRiego", "base", sensor);
  const cT = tuboTrazable("cableT", [V3(CJ.x + 0.08, Y0 + 0.8, CJ.z - 0.1), V3(-1.3, Y0 + 1.6, -0.03), V3(X0 + 0.03, Y0 + HR - 0.12, -0.03), V3(-0.65, Y0 + HR - 0.05, -0.03), V3(-0.6, Y0 + 1.58, -0.03)], 0.0055, M.rojo); sombra(cT.malla); pz("arduinoTermico", "base", cT.malla, { tubo: cT.tubo });
  const pant = nodo("dht22"); pant.position.set(-0.6, Y0 + 1.45, -0.03);
  for (let i = 0; i < 6; i++) { const pl = sombra(MB.CreateCylinder("plato", { diameterTop: 0.1, diameterBottom: 0.13, height: 0.012, tessellation: 24 }, scene)); pl.parent = pant; pl.position.y = i * 0.022; pl.material = M.blanco; }
  noClic(pant); pz("arduinoTermico", "base", pant);

  // ---- TRAMPAS AMARILLAS (control biológico/cultural de mosca blanca) [T4] ----
  ref.trampas = [];
  for (let m = 0; m < MAX_MOD; m++) [-0.4, 0.4].forEach((z) => { const tr = MB.CreatePlane("trampa", { width: 0.1, height: 0.16, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); tr.position.set(xIni(m) + 0.25, Y0 + 0.8, z); tr.material = M.trampa; tr.isPickable = false; tr.setEnabled(false); ref.trampas.push({ tr, m }); });

  // ---- DRON ----
  const dron = nodo("dron"); dron.position.set(-1.6, 2.7, 0.9);
  const cuerpo = sombra(MB.CreateBox("dronC", { width: 0.26, height: 0.08, depth: 0.18 }, scene)); cuerpo.parent = dron; cuerpo.material = M.dron;
  ref.helices = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const br = MB.CreateBox("brazo", { width: 0.2, height: 0.02, depth: 0.02 }, scene); br.parent = dron; br.position.set(sx * 0.14, 0.01, sz * 0.1); br.rotation.y = sx * sz * 0.6; br.material = M.dron; const h = MB.CreateDisc("helice", { radius: 0.11, tessellation: 24, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene); h.parent = dron; h.rotation.x = Math.PI / 2; h.position.set(sx * 0.22, 0.05, sz * 0.16); h.material = M.helice; ref.helices.push(h); });
  const rayo = MB.CreateCylinder("rayo", { diameterTop: 0.04, diameterBottom: 0.5, height: 1, tessellation: 24 }, scene); rayo.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, -0.5, 0)); rayo.parent = dron; rayo.material = M.rayo; rayo.isPickable = false; rayo.setEnabled(false); ref.rayo = rayo;
  noClic(dron); ref.dron = pz("dron", "base", dron);

  // ---- partículas reutilizables ----
  const gotaTex = new BABYLON.DynamicTexture("gota", { width: 64, height: 64 }, scene, false);
  { const g = gotaTex.getContext(), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(230,240,250,.8)"); gr.addColorStop(1, "rgba(220,230,240,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); gotaTex.hasAlpha = true; gotaTex.update(); }
  ref.gotaTex = gotaTex;
  ref.goteo = Array.from({ length: 8 }, (_, i) => { const p = posMaceta(i), ps = new BABYLON.ParticleSystem("goteo", 150, scene); ps.particleTexture = gotaTex; ps.emitter = V3(p.x, Y0 + 0.21, p.z); ps.direction1 = V3(0, -0.2, 0); ps.direction2 = V3(0, -0.3, 0); ps.gravity = V3(0, -9.81, 0); ps.minSize = 0.007; ps.maxSize = 0.01; ps.minLifeTime = 0.08; ps.maxLifeTime = 0.1; ps.color1 = new BABYLON.Color4(0.75, 0.88, 1, 0.9); ps.color2 = new BABYLON.Color4(0.65, 0.82, 1, 0.8); ps.colorDead = new BABYLON.Color4(0.7, 0.85, 1, 0); ps.emitRate = 0; ps.start(); return ps; });
}

/* ---- efectos de clima: lluvia, viento ---- */
function crearEfectosClima() {
  const tx = new BABYLON.DynamicTexture("gotaLluvia", { width: 16, height: 64 }, scene, false);
  { const g = tx.getContext(), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(220,235,250,0)"); gr.addColorStop(1, "rgba(220,235,250,.9)"); g.fillStyle = gr; g.fillRect(6, 0, 4, 64); tx.hasAlpha = true; tx.update(); }
  const ll = new BABYLON.ParticleSystem("lluvia", 6000, scene); ll.particleTexture = tx; ll.emitter = V3(0.5, 7, 0.5);
  ll.minEmitBox = V3(-7, 0, -5); ll.maxEmitBox = V3(7, 0, 6); ll.direction1 = V3(-0.4, -1, 0.1); ll.direction2 = V3(-0.3, -1, 0.2); ll.minEmitPower = 9; ll.maxEmitPower = 11; ll.gravity = V3(0, -4, 0);
  ll.minSize = 0.015; ll.maxSize = 0.025; ll.minScaleY = 6; ll.maxScaleY = 10; ll.minLifeTime = 0.6; ll.maxLifeTime = 0.75; ll.billboardMode = BABYLON.ParticleSystem.BILLBOARDMODE_STRETCHED;
  ll.color1 = new BABYLON.Color4(0.8, 0.86, 0.95, 0.45); ll.color2 = new BABYLON.Color4(0.8, 0.86, 0.95, 0.3); ll.colorDead = new BABYLON.Color4(0.8, 0.86, 0.95, 0); ll.emitRate = 0; ll.start(); ref.lluvia = ll;
  // hojas que vuelan con viento fuerte
  const hv = new BABYLON.ParticleSystem("hojas", 300, scene); hv.particleTexture = ref.gotaTex; hv.emitter = V3(-6, 1, 0.5); hv.minEmitBox = V3(0, -0.8, -4); hv.maxEmitBox = V3(0, 2, 5);
  hv.direction1 = V3(4, 0.3, 0.4); hv.direction2 = V3(6, 1, -0.4); hv.minEmitPower = 1; hv.maxEmitPower = 2; hv.minSize = 0.03; hv.maxSize = 0.06; hv.minLifeTime = 2.5; hv.maxLifeTime = 3.5;
  hv.color1 = new BABYLON.Color4(0.45, 0.55, 0.2, 0.9); hv.color2 = new BABYLON.Color4(0.6, 0.45, 0.2, 0.9); hv.colorDead = new BABYLON.Color4(0.5, 0.5, 0.2, 0); hv.emitRate = 0; hv.start(); ref.hojasViento = hv;
  // Fase 2: nieve (copos lentos que bajan meciéndose) para el invierno
  const copo = new BABYLON.DynamicTexture("copo", { width: 32, height: 32 }, scene, false);
  { const g = copo.getContext(), gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); copo.hasAlpha = true; copo.update(); }
  const nv = new BABYLON.ParticleSystem("nieve", 2500, scene); nv.particleTexture = copo; nv.emitter = V3(0.5, 4.5, 0.5);
  nv.minEmitBox = V3(-7, 0, -5); nv.maxEmitBox = V3(7, 0, 6); nv.direction1 = V3(-0.3, -1, -0.2); nv.direction2 = V3(0.3, -1, 0.2); nv.minEmitPower = 1.2; nv.maxEmitPower = 1.7; nv.gravity = V3(0, -0.3, 0);
  nv.minSize = 0.07; nv.maxSize = 0.12; nv.minLifeTime = 3; nv.maxLifeTime = 4; nv.preWarmCycles = 60; nv.preWarmStepOffset = 5; nv.color1 = new BABYLON.Color4(1, 1, 1, 0.95); nv.color2 = new BABYLON.Color4(0.92, 0.95, 1, 0.85); nv.colorDead = new BABYLON.Color4(1, 1, 1, 0);
  nv.emitRate = 0; nv.start(); ref.nieve = nv;
}
// Nubecita de partículas (polvo al construir, rocío al aplicar, chispas)
function nube(pos, { tam = 1, color = [0.85, 0.8, 0.7], cantidad = 50, subir = 0.6 } = {}) {
  if (reduceMotion) return;
  const ps = new BABYLON.ParticleSystem("efecto", cantidad + 10, scene); ps.particleTexture = ref.gotaTex; ps.emitter = pos;
  ps.minEmitBox = V3(-0.3 * tam, 0, -0.3 * tam); ps.maxEmitBox = V3(0.3 * tam, 0.1 * tam, 0.3 * tam); ps.direction1 = V3(-1, subir, -1); ps.direction2 = V3(1, subir * 2, 1); ps.gravity = V3(0, -0.5, 0);
  ps.minSize = 0.06 * tam; ps.maxSize = 0.14 * tam; ps.minLifeTime = 0.5; ps.maxLifeTime = 0.9; ps.minEmitPower = 0.3; ps.maxEmitPower = 0.8;
  ps.color1 = new BABYLON.Color4(color[0], color[1], color[2], 0.6); ps.color2 = new BABYLON.Color4(color[0] * 0.9, color[1] * 0.9, color[2] * 0.9, 0.45); ps.colorDead = new BABYLON.Color4(color[0], color[1], color[2], 0);
  ps.manualEmitCount = cantidad; ps.targetStopDuration = 1; ps.disposeOnStop = true; ps.start();
}

/* ---- animación al construir un sistema en ciertos módulos ---- */
function animarSistema(sistema, modulos) {
  const lista = piezas.filter((p) => p.sistema === sistema && modulos.includes(p.modulo));
  lista.forEach((p, i) => {
    if (p.tubo) trazar(p, { retraso: 0.3 + i * 0.05 });
    else if (p.losa) crecer(p.nodo, { dur: 0.7, retraso: i * 0.05 });
    else if (sistema === "estructura" && p.orden != null) crecer(p.nodo, { retraso: p.orden * 0.3 + (i % 6) * 0.03, dur: 0.55 });
    else if (sistema === "cubierta" && p.normal) deslizar(p.nodo, { desde: [p.normal.x * 1.2, 0.3, p.normal.z * 1.2], retraso: i * 0.04, dur: 0.6 });
    else if (p.nodo.name === "tanque" || p.nodo.name === "cisterna") { caer(p.nodo); luego(0.45, () => nube(p.nodo.position.clone(), { tam: 0.8 })); }
    else deslizar(p.nodo, { desde: [0, 1.2, 0], retraso: 0.2 + i * 0.05, dur: 0.7 });
  });
  if (sistema === "cimiento") luego(0.4, () => nube(V3(-0.6, Y0, 0), { tam: 2.2 }));
}
function animarMaceta(i) {
  const ll = ref.llantas[i].nodo, ti = ref.tierras[i].nodo;
  tween(0, 1.0, (e) => (ll.position.y = ll.metadata.final.pos.y + 1.5 * (1 - e)), { ease: EASE.rebote, alIniciar: () => ll.setEnabled(true) });
  luego(0.4, () => nube(posMaceta(i), { tam: 0.6 })); crecer(ti, { retraso: 0.9, dur: 0.6, ease: EASE.frenar });
}

/* ---- cámara ---- */
let camaraLibre = false;
function vistaGeneral() {
  let x0 = -2.6, x1 = xFin(juego.modulos - 1);
  zonasConstruidas().forEach((k) => { const Z = CONFIG.construccion[k].zona; x0 = Math.min(x0, Z.x - Z.ancho / 2); x1 = Math.max(x1, Z.x + Z.ancho / 2); });   // Paso 2: que se vean las zonas
  return { alpha: -Math.PI / 2 + 0.3, beta: 1.0, radio: Math.max(7.0 + 1.3 * (juego.modulos - 1), (x1 - x0) * 0.95 + 1.2), objetivo: V3((x0 + x1) / 2, 0.0, 0.2) };
}
function camaraA({ alpha, beta, radio, objetivo }, dur = 1.4) {
  camaraLibre = false; const a0 = camara.alpha, b0 = camara.beta, r0 = camara.radius, t0 = camara.target.clone();
  let da = alpha - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
  if (reduceMotion) { camara.target.copyFrom(objetivo); camara.alpha = a0 + da; camara.beta = beta; camara.radius = radio; return; }
  tween(0, dur, (e) => { if (camaraLibre) return; camara.target.copyFrom(BABYLON.Vector3.Lerp(t0, objetivo, e)); camara.alpha = a0 + da * e; camara.beta = b0 + (beta - b0) * e; camara.radius = r0 + (radio - r0) * e; });
}
