/* Invernadero Tycoon 3D · js/fisica.js
   FÍSICA DEL INVERNADERO (versión 2.0): efecto invernadero, ciclo del agua, riego por caudal y suelo N-P-K.
   - Balance de calor: sol que deja pasar la cubierta − pérdidas por el plástico (U·A·ΔT)
     − ventilación (renovaciones de aire · ρ·cp · ΔT) − calor latente de la evapotranspiración (+ calefactor).
   - Ciclo del agua: evapotranspiración de cada maceta (Priestley-Taylor, FAO-56) → vapor en el aire →
     sale por ventilación o se condensa en el techo frío → la condensación gotea de vuelta a las macetas.
   - Riego en litros y lámina (mm = L/m²) según el área de la maceta.
   - Suelo con N, P y K por separado; «nutrientes» = el más escaso (ley del mínimo de Liebig).
   Modelo simplificado para aprender. Fuentes: FAO-56 (Allen et al., 1998) ec. 11, 13 y 84;
   Priestley y Taylor (1972); ASABE EP406.4 (coeficientes U de cubiertas).
   Script clásico: se carga ANTES de nucleo.js porque nuevoJuego() usa nuevoSuelo(). */
"use strict";
/* ==========================================================================
   v2.5 · AZAR REPRODUCIBLE (semilla)
   Todo lo aleatorio de la SIMULACIÓN (clima, plagas, mercado, pedidos, mutaciones, suelo inicial, datos de las fases)
   sale de este generador. Con la misma semilla, el mismo experimento da exactamente los mismos resultados.
   - La semilla se guarda en la partida (juego.semilla) y el estado del generador también (juego.azarEstado).
   - Se puede fijar en la dirección: index.html?semilla=1234 (útil para comparar experimentos en clase).
   - Lo puramente visual (partículas, posiciones de adornos) sigue usando Math.random.
   Generador «mulberry32»: rápido, de 32 bits y con buena distribución para un juego. */
const AZAR = (() => {
  let estado = 1;
  const sembrar = (n) => { estado = (Number(n) >>> 0) || 1; };
  function siguiente() {
    estado = (estado + 0x6D2B79F5) >>> 0;
    let t = estado; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const semillaNueva = () => (Math.floor(Math.random() * 4294967295) >>> 0) || 1;
  return { sembrar, siguiente, semillaNueva, get estado() { return estado; } };
})();
const azar = () => AZAR.siguiente();

/* ==========================================================================
   v2.5 · FÍSICA COMÚN: las MISMAS funciones para la maqueta de laboratorio (js/banco.js) y el juego.
   Si cambia una ecuación, cambia en los dos lados (así no se separan los resultados).
   ========================================================================== */
const FIS_COMUN = {
  LAMBDA: 2.45e6,                                                   // J/kg · calor latente de vaporización (FAO-56)
  GAMMA: 0.066,                                                     // kPa/°C · constante psicrométrica (FAO-56)
  RHO_CP: 1200,                                                     // J/(m³·K) · capacidad calorífica del aire
  es: (T) => 0.6108 * Math.exp(17.27 * T / (T + 237.3)),                         // kPa (FAO-56 ec. 11)
  pendiente: (T) => 4098 * FIS_COMUN.es(T) / Math.pow(T + 237.3, 2),            // kPa/°C (FAO-56 ec. 13)
  vaporSat: (T) => 2165 * FIS_COMUN.es(T) / (T + 273.15),                       // g/m³ de vapor que caben en el aire
  // Evapotranspiración de referencia Priestley-Taylor (mm/h) con la radiación que llega a la planta (W/m²)
  etPriestleyTaylor: (Gin, T) => Gin > 0 ? 1.26 * FIS_COMUN.pendiente(T) / (FIS_COMUN.pendiente(T) + FIS_COMUN.GAMMA) * 0.7 * Gin * 3600 / FIS_COMUN.LAMBDA : 0,
  // Estrés hídrico Ks (FAO-56 ec. 84, p = 0.5): fraccion = agua disponible ÷ agua útil (0–1)
  ks: (fraccion) => fraccion >= 0.5 ? 1 : Math.max(0, Math.min(1, fraccion / 0.5)),
  // Respuesta a un nutriente escaso (ley del mínimo de Liebig). r = lo que hay ÷ lo que necesita el cultivo.
  //   r = 0 → 0 (sin ese nutriente NO hay crecimiento) · sube en línea recta hasta 1 en r = 0.5 · de ahí en adelante, 1.
  //   Igual en el laboratorio y en el juego (antes la maqueta dejaba un mínimo de 0.1).
  respuestaNutriente: (r) => (r <= 0 ? 0 : r < 0.5 ? r / 0.5 : 1),
  ET_NOCHE: 0.02                                                    // mm/h · lo poco que transpira una planta de noche
};

const FIS = {
  LAMBDA: 2.45e6,          // J/kg · calor latente de vaporización (FAO-56)
  GAMMA: 0.066,            // kPa/°C · constante psicrométrica a nivel del mar (FAO-56)
  RHO_CP: 1200,            // J/(m³·K) · capacidad calorífica del aire
  macetaM2: 0.38,          // área de tierra de una llanta de ~70 cm
  aguaUtilMm: 20,          // mm de agua aprovechable en la maceta (= 100 % del sensor)
  gMax: 900,               // W/m² · sol de mediodía con cielo despejado
  calefactorW: 650,        // W del calefactor eléctrico
  // tau = luz visible que deja pasar · U = pérdida total de calor (W/m²·K) · tauIR = calor infrarrojo (onda larga) que deja escapar.
  // El «efecto invernadero» real: el plástico deja entrar la luz, pero detiene parte del infrarrojo que el suelo emite de noche.
  // El polietileno delgado es casi transparente al infrarrojo (noches frías); el policarbonato lo bloquea casi todo.
  cubiertas: { polietileno: { nombre: "Polietileno", tau: 0.85, U: 6.5, tauIR: 0.55 }, policarbonato: { nombre: "Policarbonato", tau: 0.78, U: 3.5, tauIR: 0.03 } },
  // Necesidad de N-P-K por categoría (índice 0–100 del kit de prueba de suelo)
  necesidad: { hortalizas: { N: 60, P: 40, K: 50 }, frutas: { N: 45, P: 45, K: 65 }, hierbas: { N: 50, P: 35, K: 40 }, flores: { N: 40, P: 60, K: 50 }, exoticas: { N: 55, P: 50, K: 60 } },
  es: FIS_COMUN.es, pendiente: FIS_COMUN.pendiente, vaporSat: FIS_COMUN.vaporSat   // las mismas que usa la maqueta (FIS_COMUN)
};
// 1 % del sensor de humedad = 0.2 mm de lámina = 0.076 L en la maceta
FIS.mmPorPunto = FIS.aguaUtilMm / 100;
FIS.litrosPorPunto = FIS.mmPorPunto * FIS.macetaM2;
const litrosAMm = (L) => L / FIS.macetaM2;     // 1 L/m² = 1 mm

/* ---- suelo de una maceta: N, P y K por separado ---- */
function nuevoSuelo(base = {}) {
  // humedad: % del sensor (0 = punto de marchitez, 100 = saturado) · charco: litros sobre la tierra que aún no se infiltran
  const s = { humedad: base.humedad ?? 30, charco: 0, ph: base.ph ?? +(5.7 + azar() * 2.1).toFixed(1), N: base.N ?? 45, P: base.P ?? 40, K: base.K ?? 45, ultimo: null, drenadoL: 0 };
  // «nutrientes» se lee como el más escaso; si alguien suma o resta, se reparte entre los tres
  Object.defineProperty(s, "nutrientes", {
    get() { return Math.min(this.N, this.P, this.K); },
    set(v) { const d = v - Math.min(this.N, this.P, this.K); this.N = Math.max(0, this.N + d); this.P = Math.max(0, this.P + d); this.K = Math.max(0, this.K + d); },
    enumerable: false
  });
  return s;
}
// Factor de crecimiento por nutrientes según el cultivo (ley del mínimo de Liebig).
// r = el nutriente más escaso dividido entre lo que pide el cultivo.
//   r = 0          → 0     (sin nutrientes la planta NO crece: falta materia prima para fabricar hojas)
//   0 < r < 0.5    → sube en línea recta hasta 1
//   0.5 ≤ r ≤ 1    → 1     (suficiente)
//   1 < r < 1.15   → sube hasta 1.3 (suelo bien abonado)
//   r ≥ 1.15       → 1.3
function factorNPK(s, categoria) {
  const n = FIS.necesidad[categoria] || FIS.necesidad.hortalizas;
  const r = Math.max(0, Math.min(s.N / n.N, s.P / n.P, s.K / n.K));
  if (r <= 1) return FIS_COMUN.respuestaNutriente(r);              // escasez: la misma respuesta que la maqueta
  return 1 + 0.3 * Math.min(1, (r - 1) / 0.15);
}
// Lo que extrae la planta al crecer: por cada ciclo completo (crecimiento 0 → 1) se lleva 6 % de lo que pide de cada nutriente
function extraerNPK(s, categoria, dCrec, factor = 1) {
  const n = FIS.necesidad[categoria] || FIS.necesidad.hortalizas, k = 0.06 * dCrec * factor;
  s.N = Math.max(0, s.N - n.N * k); s.P = Math.max(0, s.P - n.P * k); s.K = Math.max(0, s.K - n.K * k);
}
function nutrienteQueFalta(s, categoria) {
  const n = FIS.necesidad[categoria] || FIS.necesidad.hortalizas;
  return [["N", s.N / n.N], ["P", s.P / n.P], ["K", s.K / n.K]].sort((a, b) => a[1] - b[1])[0][0];
}

/* ---- geometría del invernadero del juego (crece con los módulos) ---- */
function geometriaInvernadero() {
  const m = juego.modulos, ancho = MOD * m, fondo = 2 * LZ, techo = Math.hypot(LZ, HR - HE);
  const piso = ancho * fondo, volumen = piso * (HE + HR) / 2;
  const cubierta = ancho * (2 * HE + 2 * techo) + 2 * (fondo * HE + 0.5 * fondo * (HR - HE));
  return { piso, volumen, cubierta, capCalor: piso * 60000 + ef("masaTermica") * 1000 };
}
// Radiación solar afuera (W/m²) según la hora, la estación y el clima del día
function radiacionSolar() {
  const E = estacion(), h = horaDia();
  if (h <= E.amanecer || h >= E.anochecer) return 0;
  return FIS.gMax * CONFIG.climas[juego.clima].luz * Math.sin(Math.PI * (h - E.amanecer) / (E.anochecer - E.amanecer));
}
// Luz que llega a las plantas (W/m²) dentro o fuera del invernadero
function radiacionDentro() {
  const G = radiacionSolar();
  if (!tiene("cubierta")) return G;
  const cub = FIS.cubiertas[juego.materiales.cubierta] || FIS.cubiertas.polietileno;
  return G * cub.tau * (juego.sombraPuesta ? 0.55 : 1);
}
// Evapotranspiración de una maceta en mm/h (Priestley-Taylor × coeficiente de cultivo × estrés hídrico)
function evapotranspiracion(p, s, tIn) {
  const Gin = radiacionDentro();
  if (Gin <= 0) return FIS_COMUN.ET_NOCHE;
  const ETpt = FIS_COMUN.etPriestleyTaylor(Gin, tIn);                       // mm/h · la misma ecuación que la maqueta
  const kc = { very_low: 0.4, low: 0.6, med: 0.85, high: 1.05 }[CONFIG.cultivos[p.tipo].agua] ?? 0.85;
  const Ks = FIS_COMUN.ks(s.humedad / 100);                                   // FAO-56 ec. 84 con p = 0.5 (misma función)
  return ETpt * (0.5 + 0.5 * clamp(p.crecimiento * 1.4, 0, 1)) * kc * Ks;    // las plantas chicas evaporan menos
}

/* ---- balance de calor y de vapor del invernadero (se llama desde actualizarClima) ---- */
function balanceInvernadero(horas, tOut, hrOut) {
  const g = geometriaInvernadero(), dt = horas * 3600;
  const cub = FIS.cubiertas[juego.materiales.cubierta] || FIS.cubiertas.polietileno, integ = juego.integridad / 100;
  const G = radiacionSolar(), Gin = radiacionDentro();
  // pérdidas por la cubierta: los hoyos y la noche cambian U (pantalla térmica / sellado la bajan de noche)
  // Radiación de onda larga (infrarrojo) hacia el cielo, linealizada: hr = 4·ε·σ·T³ ≈ 4.6 W/m²·K.
  // El cielo despejado está ~18 °C más frío que el aire (fórmula de Swinbank); con nubes, solo ~4 °C.
  const hr = 4 * 0.9 * 5.67e-8 * Math.pow(juego.tIn + 273.15, 3);
  const tCielo = tOut - (4 + 14 * Math.min(1, CONFIG.climas[juego.clima].luz));
  const ir = hr * (cub.tauIR ?? 0.3) * g.piso;                               // W/K que se escapan por la «ventana» infrarroja
  // la U de la tabla ya incluye la radiación: la parte por convección y conducción es lo que queda
  let U = Math.max(1, cub.U - ir / g.cubierta) * (1 + (1 - integ) * 1.5);
  if (!esDeDia()) U *= Math.max(0.4, 1 - 0.1 * ef("calorNoche"));
  // renovaciones de aire por hora: fugas + ventanas laterales + lucarna (efecto chimenea) + ventilador
  const N = 1.5 + (1 - integ) * 20 + (juego.ventanas ? 45 : 0) + (juego.lucarnaAbierta ? 25 : 0) + (juego.ventilador ? 40 : 0) + (juego.ventanas || juego.ventilador ? ef("enfriar") * 8 : 0);
  const Q = N * g.volumen / 3600;                                            // m³/s de aire que se cambia
  // agua que evaporan las plantas (kg/s)
  let etKgS = 0;
  juego.plantas.forEach((p, i) => { if (p && p.viva && !p.cosechando) etKgS += evapotranspiracion(p, juego.suelo[i], juego.tIn) * FIS.macetaM2 / 3600; });
  // --- vapor: lo pone la evapotranspiración, lo quita la ventilación, el techo frío lo condensa ---
  const rhoOut = FIS.vaporSat(tOut) * hrOut / 100, fuente = etKgS * 1000;    // g/s
  const rhoEq = rhoOut + fuente / Q;
  juego.rhoV = rhoEq + ((juego.rhoV ?? rhoOut) - rhoEq) * Math.exp(-(Q / g.volumen) * dt);
  const tTecho = juego.tIn - (juego.tIn - tOut) * (cub.U > 5 ? 0.6 : 0.45);
  const tope = Math.min(FIS.vaporSat(tTecho), FIS.vaporSat(juego.tIn));
  let condG = 0;
  if (juego.rhoV > tope) { condG = (juego.rhoV - tope) * g.volumen; juego.rhoV = tope; }
  // la condensación escurre por el plástico y regresa a las macetas con planta (ciclo del agua cerrado)
  const conPlanta = juego.plantas.map((p, i) => (p && p.viva ? i : -1)).filter((i) => i >= 0);
  // v2.5: entra como charco y se cuenta como entrada (antes se recortaba en 100 % y ese agua desaparecía del balance)
  if (condG > 0 && conPlanta.length) conPlanta.forEach((i) => { const s = juego.suelo[i], L = condG / 1000 / conPlanta.length; s.charco = (s.charco || 0) + L; s.entradaL = (s.entradaL || 0) + L; });
  // --- calor ---
  const ganancia = Gin * g.piso * 0.5 +   // la mitad del sol se queda como calor en el aire (el resto se refleja o lo guarda el suelo)
(juego.calefactor ? FIS.calefactorW * (1 + ef("calefExtra") / 8) : 0);
  const latente = FIS.LAMBDA * (etKgS - condG / 1000 / dt);
  const perdidaWK = U * g.cubierta + Q * FIS.RHO_CP + ir;                     // W por cada °C de diferencia
  // temperatura de equilibrio: la ganancia neta se reparte entre las pérdidas; el cielo frío jala hacia abajo
  // tau = inercia térmica (J/K ÷ W/K = segundos): con más masa térmica la temperatura cambia más despacio
  const tEq = tOut + (ganancia - latente + ir * (tCielo - tOut)) / perdidaWK, tau = g.capCalor / perdidaWK;
  juego.tIn = tEq + (juego.tIn - tEq) * Math.exp(-dt / tau);                // solución exacta: estable con cualquier paso
  juego.hrIn = clamp(juego.rhoV / FIS.vaporSat(juego.tIn) * 100, 10, 100);
  // --- CO₂: lo trae la ventilación, lo absorben las hojas de día, lo sueltan de noche (respiración) ---
  balanceCO2(dt, Q, g.volumen);
  // datos para mostrar en la interfaz
  juego.fisica = { G: Math.round(G), Gin: Math.round(Gin), renovaciones: Math.round(N), etLh: +(etKgS * 3600).toFixed(2), condLh: +(condG / 1000 / horas).toFixed(2), perdidaWK: Math.round(perdidaWK),
    irW: Math.round(ir * (juego.tIn - tCielo)), tCielo: +tCielo.toFixed(1), co2: Math.round(juego.co2) };
}

/* ==========================================================================
   v2.1 · SUELO: INFILTRACIÓN (Horton), CAPACIDAD DE CAMPO Y DRENAJE
   El agua del riego NO entra de golpe a la tierra:
   1) cae sobre la superficie y la tierra la absorbe a una velocidad máxima f (mm/h);
   2) lo que no alcanza a entrar se queda como CHARCO y se infiltra después;
   3) arriba de la CAPACIDAD DE CAMPO la gravedad drena el agua por el fondo de la maceta
      y se lleva nitrógeno y potasio (lixiviación).
   Horton (1940): la capacidad de infiltración baja de f0 (suelo seco) a fc (suelo saturado).
   Aquí la escribimos según qué tan lleno está el suelo: f = fc + (f0 − fc)·(1 − θ/100).
   ========================================================================== */
FIS.suelo = {
  f0: 400,          // mm/h · infiltración con la tierra seca (sustrato suelto con composta)
  fc: 40,           // mm/h · infiltración con la tierra saturada
  cc: 85,           // % del sensor · capacidad de campo: arriba de aquí el agua escurre por gravedad
  kDrenaje: 0.9     // 1/h · qué tan rápido drena el exceso sobre la capacidad de campo
};
// Bomba del riego: caudal en litros por minuto (bomba de 12 V con goteros).
FIS.bomba = { caudalLmin: 1.2 };
const caudalBomba = () => FIS.bomba.caudalLmin;
// Capacidad de infiltración de una maceta (mm/h)
const infiltracionMax = (s) => FIS.suelo.fc + (FIS.suelo.f0 - FIS.suelo.fc) * clamp(1 - s.humedad / 100, 0, 1);
// Toda el agua de la maceta medida en % del sensor (lo que hay en la tierra + el charco de arriba)
const aguaTotal = (s) => s.humedad + (s.charco || 0) / FIS.litrosPorPunto;

// Echa «litros» de agua durante «minutos» sobre la maceta: entra lo que la tierra puede absorber, el resto queda en charco.
// Devuelve los litros que se infiltraron.
function aplicarAgua(s, litros, minutos) {
  s.charco = (s.charco || 0) + litros; s.entradaL = (s.entradaL || 0) + litros;   // v2.5: contador para el balance de agua
  return infiltrar(s, minutos / 60);
}
// Mueve agua del charco a la tierra durante «horas» (respeta la capacidad de infiltración y el espacio libre)
function infiltrar(s, horas) {
  if (!(s.charco > 0)) return 0;
  const puede = infiltracionMax(s) * horas * FIS.macetaM2;          // mm/h · h · m² = L
  const cabe = Math.max(0, (100 - s.humedad) * FIS.litrosPorPunto);
  const entra = Math.min(s.charco, puede, cabe);
  s.charco -= entra; s.humedad += entra / FIS.litrosPorPunto;
  if (s.charco < 1e-4) s.charco = 0;
  return entra;
}
// Drenaje por gravedad: lo que pasa de la capacidad de campo sale por el fondo
// (y si la tierra ya está saturada, el charco también escurre por los hoyos de la maceta)
function drenar(s, horas) {
  const S = FIS.suelo, k = 1 - Math.exp(-S.kDrenaje * horas);
  let salePuntos = 0;
  if (s.humedad > S.cc) { salePuntos = (s.humedad - S.cc) * k; s.humedad -= salePuntos; }
  let saleL = salePuntos * FIS.litrosPorPunto;
  if (s.charco > 0 && s.humedad >= 99) { const c = s.charco * k; s.charco -= c; saleL += c; }
  if (saleL <= 0) return 0;
  // Lixiviación: el agua que sale arrastra nitrato (N, muy móvil) y algo de potasio (K); el fósforo casi no se mueve
  const pts = saleL / FIS.litrosPorPunto;
  s.N = Math.max(0, s.N - pts * 0.4); s.K = Math.max(0, s.K - pts * 0.15); s.drenadoL += saleL;
  return saleL;
}
// Paso del agua del suelo de una maceta (se llama desde actualizarPlantas en cada paso de 15 min)
function aguaSuelo(s, horas) { infiltrar(s, horas); drenar(s, horas); }
// v2.5 · BALANCE DE AGUA de una maceta (litros). Debe cumplirse siempre:
//   agua guardada ahora − agua guardada al inicio = entradas − evapotranspiración − drenaje
//   (entradas = riego + lluvia + aspersores + condensación). Lo usan las pruebas automáticas (js/pruebas.js).
const aguaGuardadaL = (s) => s.humedad * FIS.litrosPorPunto + (s.charco || 0);
// Compatibilidad: antes el exceso se drenaba de golpe; ahora el drenaje es gradual (drenar) y aquí no se hace nada
function lixiviar() {}

/* ==========================================================================
   v2.1 · CO₂ Y FOTOSÍNTESIS
   Las hojas fabrican azúcar con LUZ + CO₂ + AGUA:  6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.
   Fotosíntesis relativa = f(luz) · f(CO₂) · f(agua) · f(temperatura) · f(N-P-K) · f(pH).
   Es un PRODUCTO: si un factor vale 0 (de noche, sin agua, sin nutrientes…), la planta deja de crecer.
   - f(luz): curva de saturación (hipérbola rectangular): con poca luz sube rápido; con mucha, ya casi no.
   - f(CO₂): Michaelis-Menten con punto de compensación Γ = 50 ppm (abajo de eso la planta ya no gana carbono).
   Ambas se normalizan para valer 1 en un día de sol con aire normal (400 ppm).
   ========================================================================== */
FIS.foto = {
  KI: 400,          // µmol/m²·s · luz a la que la fotosíntesis llega a la mitad de su máximo
  Iref: 1300,       // µmol/m²·s · luz de referencia (mediodía soleado bajo plástico)
  gamma: 50,        // ppm · punto de compensación del CO₂
  KC: 350,          // ppm · CO₂ al que se llega a la mitad del máximo
  Cref: 400,        // ppm · CO₂ de referencia
  co2Fuera: 420,    // ppm · aire exterior
  pmaxMaceta: 3,    // µmol CO₂/s que absorbe una planta adulta a pleno sol (lechuga o rábano)
  respiracion: 0.12 // fracción de pmax que la planta respira todo el tiempo (a 20 °C; se duplica cada 10 °C, Q10 = 2)
};
const parDe = (Wm2) => Wm2 * 2.07;            // W/m² de sol → µmol/m²·s de luz útil (PAR ≈ 45 % del sol × 4.6 µmol/J)
function fLuz(par) { const F = FIS.foto; return (par / (par + F.KI)) / (F.Iref / (F.Iref + F.KI)); }
function fCO2(ppm) { const F = FIS.foto, c = Math.max(0, ppm - F.gamma), r = F.Cref - F.gamma; return (c / (c + F.KC)) / (r / (r + F.KC)); }
// Fotosíntesis de una planta. extra = { fT, fN, fPh, fL, parLed }.
// Devuelve { rel, lim, f, par }: rel ≈ 1 en un día ideal; lim = el factor que más la frena (para la interfaz).
function fotosintesis(p, s, extra) {
  const R = riegoDe(p.tipo);
  const par = parDe(radiacionDentro()) + (extra.parLed || 0);
  // agua: estrés lineal abajo del umbral de sed (como Ks de FAO-56) y falta de aire en las raíces si está saturada
  const fW = s.humedad <= 0 ? 0 : s.humedad < R.sed ? s.humedad / R.sed : s.humedad > 95 ? Math.max(0.4, 1 - (s.humedad - 95) * 0.12) : 1;
  const f = {
    luz: fLuz(par) * (extra.fL ?? 1),
    co2: fCO2(tiene("cubierta") ? (juego.co2 ?? FIS.foto.co2Fuera) : FIS.foto.co2Fuera),
    agua: fW, temperatura: extra.fT, nutrientes: extra.fN, ph: extra.fPh
  };
  const rel = Object.values(f).reduce((a, b) => a * b, 1);
  const lim = Object.entries(f).sort((a, b) => a[1] - b[1])[0][0];
  return { rel, lim, f, par };
}
// Calibración: con el clima típico de todo el año (cada estación con sus horas de sol y su mezcla de días soleados,
// nublados, lluviosos…), el modelo nuevo da el MISMO crecimiento total que el modelo anterior. Así no se rompe la
// economía: en promedio las plantas tardan lo mismo; ahora crecen de día y se detienen de noche.
FIS.foto.calibre = (() => {
  const tau = 0.85, paso = 0.05; let viejo = 0, nuevo = 0;
  CONFIG.estaciones.lista.forEach((E) => Object.entries(E.climas).forEach(([k, peso]) => {
    const luz = (CONFIG.climas[k] || CONFIG.climas.soleado).luz;
    for (let h = 0; h < 24; h += paso) {
      const dia = h > E.amanecer && h < E.anochecer;
      viejo += peso * (dia ? luz * tau : 0.08) * 1.6 * paso;                           // fórmula anterior: «sol» constante de día
      const G = dia ? FIS.gMax * luz * Math.sin(Math.PI * (h - E.amanecer) / (E.anochecer - E.amanecer)) : 0;
      nuevo += peso * fLuz(parDe(G * tau)) * paso;
    }
  }));
  return viejo / nuevo;
})();
// Flujo de CO₂ de una planta en µmol/s (positivo = lo suelta al aire, negativo = lo absorbe)
function flujoCO2Planta(p, foto, t) {
  const F = FIS.foto, copa = (0.3 + 0.7 * clamp(p.crecimiento * 1.4, 0, 1)) * (p.tam || 1);   // plantas chicas: menos hojas
  const resp = F.respiracion * F.pmaxMaceta * copa * Math.pow(2, (t - 20) / 10);
  return resp - F.pmaxMaceta * copa * foto.rel;
}
// Balance de CO₂ del aire del invernadero (ppm). Solución exacta, igual que la del calor: estable con cualquier paso.
//   dC/dt = (Q/V)·(Cfuera − C) + S / (V·41.6)       41.6 mol de aire por m³ · S en µmol/s → ppm
function balanceCO2(dt, Q, V) {
  const F = FIS.foto, cOut = F.co2Fuera;
  let S = juego.co2Flujo || 0;                                    // lo calculó actualizarPlantas en el paso anterior
  if (tiene("compostera")) S += 1.5;                              // la composta respira y suelta un poco de CO₂
  const cEq = cOut + S / (Q * 41.6);
  const c0 = juego.co2 ?? cOut;
  juego.co2 = clamp(cEq + (c0 - cEq) * Math.exp(-(Q / V) * dt), 80, 3000);
}

// Litros reales del riego (antes eran números de juego): 20 % de humedad = 1.52 L = 4 mm en la maceta
CONFIG.minijuegos.riego.litrosPorPunto = FIS.litrosPorPunto;
CONFIG.agua.goteo = +(CONFIG.suelo.aguaPorRiego * FIS.litrosPorPunto).toFixed(2);
CONFIG.suelo.abonoSimple = { precio: 4, cantidad: 20 };
