/* Invernadero Tycoon 3D · js/graficos.js
   v2.1 · GRÁFICOS AVANZADOS
   - Agua del tanque con material PBR: refracción (índice 1.33), transparencia y ondas animadas (mapa de normales).
     El tanque ahora es de plástico translúcido: se ve el nivel real del agua por dentro.
   - Condensación: gotas que aparecen bajo el plástico del techo cuando el aire está saturado (según js/fisica.js)
     y gotean sobre las macetas; el plástico se empaña.
   - Rendimiento: si el juego va lento (menos de ~28 cuadros por segundo), baja la calidad sola una vez.
   Script clásico: se carga después de piezas.js; app.js llama a crearGraficos() y actualizarGraficos(dt, t). */
"use strict";
const graf = { agua: null, superficie: null, matAgua: null, ondas: null, gotas: null, goteo: null, nivelGotas: 0, clave: "", fps: [], bajado: false };

/* ---- textura de ondas: un mapa de normales hecho con código ----
   Altura h(x, y) = suma de senos en varias direcciones (se repite sin costuras).
   La normal de cada pixel sale de la pendiente de h: n = normalizar(−∂h/∂x, −∂h/∂y, 1), guardada como color RGB. */
function texturaOndas(tam = 256) {
  const tex = new BABYLON.DynamicTexture("ondas", { width: tam, height: tam }, scene, true), g = tex.getContext(), img = g.createImageData(tam, tam);
  const ondas = [[3, 1, 0.5], [-2, 3, 0.35], [5, -2, 0.25], [1, 6, 0.18], [-7, -3, 0.12]];   // [kx, ky, amplitud] en ciclos por textura
  for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
    let dx = 0, dy = 0;
    for (const [kx, ky, a] of ondas) { const f = 2 * Math.PI * (kx * x + ky * y) / tam, c = Math.cos(f) * a * 2 * Math.PI / tam * 18; dx += c * kx; dy += c * ky; }
    const n = Math.hypot(dx, dy, 1), k = (y * tam + x) * 4;
    img.data[k] = (-dx / n * 0.5 + 0.5) * 255; img.data[k + 1] = (-dy / n * 0.5 + 0.5) * 255; img.data[k + 2] = (1 / n * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); tex.update(false); tex.wrapU = tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  return tex;
}

/* ---- agua del tanque ---- */
function crearAguaTanque() {
  const tanque = ref.tanque && ref.tanque.nodo; if (!tanque) return;
  // material del agua: PBR dieléctrico casi liso, con refracción del entorno (n = 1.33) y ondas
  const m = new BABYLON.PBRMaterial("aguaReal", scene);
  m.albedoColor = LIN("#0E4A6E"); m.metallic = 0; m.roughness = 0.04;
  m.indexOfRefraction = 1.33;                                   // reflejo de Fresnel: de lado refleja más, de frente deja ver
  m.subSurface.isRefractionEnabled = true; m.subSurface.refractionIntensity = 0.75;
  m.subSurface.indexOfRefraction = 1.33; m.subSurface.tintColor = LIN("#4FB3E8"); m.subSurface.tintColorAtDistance = 0.6;
  m.alpha = 0.82; m.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
  graf.ondas = texturaOndas(CALIDAD.movil ? 128 : 256); graf.ondas.uScale = graf.ondas.vScale = 1.2;
  m.bumpTexture = graf.ondas; m.bumpTexture.level = 0.25;
  graf.matAgua = m;
  // tanque de plástico translucido (HDPE): deja ver el nivel del agua
  const mt = M.pbr("tanqueTranslucido", { color: "#2F6FC2", alfa: 0.42, rugoso: 0.3, dobleCara: true });
  mt.indexOfRefraction = 1.5; tanque.material = mt; tanque.alphaIndex = 2;
  // columna de agua (se escala en Y con el nivel) y superficie con ondas
  const col = BABYLON.MeshBuilder.CreateCylinder("aguaTanque", { diameter: 0.55, height: 0.85, tessellation: 48 }, scene);
  col.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0.425, 0)); col.parent = tanque; col.position.y = 0.012; col.material = m; col.isPickable = false; col.alphaIndex = 1;
  const sup = BABYLON.MeshBuilder.CreateDisc("superficieAgua", { radius: 0.274, tessellation: 48 }, scene);
  sup.rotation.x = Math.PI / 2; sup.parent = tanque; sup.material = m; sup.isPickable = false; sup.alphaIndex = 1;
  graf.agua = col; graf.superficie = sup;
  if (ref.aguaVisor) ref.aguaVisor.material = m;
}
function actualizarAguaTanque(dt) {
  if (!graf.agua) return;
  const nivel = clamp(juego.agua / capAgua(), 0, 1), y = 0.012 + 0.85 * nivel;
  graf.agua.scaling.y = Math.max(0.001, nivel); graf.superficie.position.y = y; graf.superficie.setEnabled(nivel > 0.01);
  // ondas: más rápidas si llueve, si la bomba está regando o con viento
  const C = CONFIG.climas[juego.clima], bombeando = typeof riego !== "undefined" && riego.activo;
  const v = (reduceMotion ? 0.2 : 1) * (0.012 + (C.lluvia ? 0.05 : 0) + (bombeando ? 0.04 : 0) + (C.viento ? 0.03 : 0)) * Math.max(0.25, Math.min(3, juego.velocidad || 0.25));
  graf.ondas.uOffset += dt * v; graf.ondas.vOffset += dt * v * 0.7;
  graf.matAgua.bumpTexture.level = 0.2 + (C.lluvia ? 0.4 : 0) + (bombeando ? 0.25 : 0);
}

/* ---- condensación bajo el techo ---- */
function crearCondensacion() {
  const MB = BABYLON.MeshBuilder;
  const gota = MB.CreateSphere("gotaTecho", { diameter: 1, segments: CALIDAD.movil ? 3 : 5 }, scene);
  const m = M.pbr("gotaM", { color: "#EAF6FF", alfa: 0.5, rugoso: 0.03 }); m.indexOfRefraction = 1.33; m.environmentIntensity = 1.4;
  gota.material = m; gota.isPickable = false; gota.alwaysSelectAsActiveMesh = true;   // las instancias cubren todo el techo
  gota.thinInstanceSetBuffer("matrix", new Float32Array(16), 16, false); gota.setEnabled(false);   // apagada hasta que haya condensación
  graf.gotas = gota;
  // goteo del techo: partículas que caen sobre las macetas
  const ps = new BABYLON.ParticleSystem("goteoTecho", 300, scene); ps.particleTexture = ref.gotaTex;
  ps.emitter = V3(0, 0, 0); ps.minEmitBox = V3(0, 0, 0); ps.maxEmitBox = V3(0, 0, 0);
  ps.direction1 = V3(0, -0.2, 0); ps.direction2 = V3(0, -0.4, 0); ps.gravity = V3(0, -9.8, 0);
  ps.minSize = 0.008; ps.maxSize = 0.016; ps.minLifeTime = 0.45; ps.maxLifeTime = 0.6; ps.minEmitPower = 0.1; ps.maxEmitPower = 0.3;
  ps.color1 = new BABYLON.Color4(0.85, 0.93, 1, 0.9); ps.color2 = new BABYLON.Color4(0.75, 0.88, 1, 0.7); ps.colorDead = new BABYLON.Color4(0.8, 0.9, 1, 0);
  ps.emitRate = 0; ps.start(); graf.goteo = ps;
}
// Pone las gotas bajo los paneles del techo de los módulos construidos. Se rehace solo cuando cambia el invernadero.
function colocarGotas() {
  const yE = Y0 + HE, mods = juego.modulos, n = CALIDAD.gotasTecho, mats = new Float32Array(mods * n * 16), mx = new BABYLON.Matrix();
  let semillaG = 11; const azar = () => (semillaG = (semillaG * 16807) % 2147483647) / 2147483647;
  // orden intercalado (gota k de cada módulo) para que al mostrar solo una parte se repartan parejo
  let j = 0;
  for (let k = 0; k < n; k++) for (let m = 0; m < mods; m++) {
    const lado = azar() < 0.5 ? -1 : 1, u = 0.05 + azar() * 0.9;                    // u: 0 = alero, 1 = cumbrera
    const x = xIni(m) + 0.03 + azar() * (MOD - 0.06), z = lado * LZ * (1 - u), y = yE + 0.035 + u * (HR - HE) - 0.012;
    const d = 0.009 + Math.pow(azar(), 2) * 0.022;                                  // muchas chiquitas, pocas grandes (un poco exageradas para que se vean)
    BABYLON.Matrix.ComposeToRef(V3(d, d * 0.55, d), BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X, lado * Math.atan2(HR - HE, LZ)), V3(x, y, z), mx);
    mx.copyToArray(mats, j++ * 16);
  }
  graf.gotas.thinInstanceSetBuffer("matrix", mats, 16, false);
  graf.goteo.minEmitBox = V3(X0 + 0.05, yE + 0.05, -LZ * 0.85); graf.goteo.maxEmitBox = V3(xFin(mods - 1) - 0.05, yE + 0.3, LZ * 0.85);
}
function actualizarCondensacion(dt) {
  if (!graf.gotas) return;
  const hay = tiene("cubierta"), clave = juego.modulos + (hay ? "c" : "");
  if (clave !== graf.clave) { graf.clave = clave; colocarGotas(); }
  // qué tanto se condensa: el balance de vapor (js/fisica.js) da los litros por hora; la humedad alta también empaña
  const F = juego.fisica, cond = hay && F ? clamp(F.condLh / 0.04, 0, 1) : 0, hr = hay ? clamp((juego.hrIn - 86) / 12, 0, 1) : 0;
  const meta = Math.max(cond, hr * 0.7);
  // las gotas aparecen rápido y se evaporan despacio (sobre todo con sol)
  const k = meta > graf.nivelGotas ? 0.9 : 0.15 + (esDeDia() ? 0.2 : 0);
  graf.nivelGotas += (meta - graf.nivelGotas) * (1 - Math.exp(-dt * k * Math.max(0.3, juego.velocidad || 0.3)));
  const total = juego.modulos * CALIDAD.gotasTecho, lejos = camara.radius > CALIDAD.lodLejos + 2;   // LOD: de lejos no se dibujan
  const nGotas = hay && !lejos ? Math.round(total * graf.nivelGotas) : 0;
  // OJO: con 0 instancias Babylon dibuja la malla original (una esfera de 1 m en el origen); por eso se apaga
  graf.gotas.setEnabled(nGotas > 0); if (nGotas > 0) graf.gotas.thinInstanceCount = nGotas;
  graf.goteo.emitRate = hay && juego.velocidad > 0 && !reduceMotion ? Math.max(0, graf.nivelGotas - 0.45) * 40 * juego.modulos : 0;
  // el plástico se empaña con la condensación
  if (hay) { const base = juego.materiales.cubierta === "policarbonato" ? 0.5 : 0.34; M.cubierta.alpha = typeof LAB3D !== "undefined" && LAB3D.activo ? 0.07 : base + 0.1 * graf.nivelGotas; }   // en la repetición 3D el plástico casi desaparece para ver la maceta
}

/* ---- rendimiento: baja la calidad una sola vez si el juego va lento ---- */
function vigilarRendimiento(dt) {
  if (graf.bajado || document.hidden) return;
  graf.fps.push(dt); if (graf.fps.length < 240) return;
  const prom = graf.fps.length / graf.fps.reduce((a, b) => a + b, 0); graf.fps = [];
  if (prom >= 28) return;
  graf.bajado = true;
  try {
    pipeline.samples = 1; pipeline.bloomEnabled = false;
    engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 1));
    sombras.filteringQuality = BABYLON.ShadowGenerator.QUALITY_LOW; const mapa = sombras.getShadowMap(); if (mapa) mapa.resize(1024);
    if (ref.brizna) ref.brizna.thinInstanceCount = Math.min(ref.brizna.thinInstanceCount, 6000);
    console.info(`Rendimiento: ${prom.toFixed(0)} cuadros/s → calidad gráfica reducida.`);
  } catch (e) { console.warn(e); }
}

function crearGraficos() { crearAguaTanque(); crearCondensacion(); }
function actualizarGraficos(dt) { actualizarAguaTanque(dt); actualizarCondensacion(dt); vigilarRendimiento(dt); }
