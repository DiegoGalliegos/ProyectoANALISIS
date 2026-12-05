/* Invernadero Tycoon 3D · js/banco.js
   BANCO DE PRUEBAS: la maqueta de laboratorio donde se prueban los programas (fase T) y el diseño
   bioclimático (fase A) antes de usarlos en el invernadero del juego. Usa las mismas ecuaciones que
   js/fisica.js (balance de calor, Priestley-Taylor, condensación, riego por caudal, pH y N-P-K) en un
   modelo pequeño que se puede correr varios días en milisegundos.
   Incluye la programación por bloques (INV.bloques): editor, ejecución y traducción a código Arduino.
   v2.5: las ecuaciones físicas vienen de FIS_COMUN (js/fisica.js) y la bomba con su protección es INV.riego,
   la MISMA que usa el juego. Las diferencias que se dejaron a propósito (tamaño, maceta, caudal, suelo, clima)
   están explicadas en el README («Coherencia entre la maqueta y el juego») y se comprueban en js/pruebas.js. */
"use strict";
window.INV = window.INV || {};
INV.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
INV.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* ---- modelo físico de la maqueta (INV.sim) ---- */
(function (INV) {
  const clamp = INV.clamp;

  /* ---- constantes y ecuaciones: v2.5 · las MISMAS del juego (FIS_COMUN, en js/fisica.js) ---- */
  const { LAMBDA, RHO_CP, vaporSat } = FIS_COMUN;

  /* ---- el invernadero de la maqueta ---- */
  const GEOM = {
    pisoM2: 0.27,          // tabla de 60 × 45 cm
    volumenM3: 0.064,      // túnel de radio 30 cm y 45 cm de largo
    cubiertaM2: 0.71,      // plástico del arco + las dos tapas
    profRaiz: 0.15,        // m · profundidad de la tierra en la llanta
    thetaCC: 0.32,         // capacidad de campo (fracción de volumen)
    thetaPMP: 0.12,        // punto de marchitez permanente
    thetaSat: 0.45,        // saturación
    capCalor: 40000,       // J/K · tierra mojada + aire + estructura
    tanqueL: 4             // garrafón de 4 L
  };
  const AGUA_UTIL = (GEOM.thetaCC - GEOM.thetaPMP) * GEOM.profRaiz * 1000;        // 30 mm de agua aprovechable
  const AGUA_MAX = (GEOM.thetaSat - GEOM.thetaPMP) * GEOM.profRaiz * 1000;        // 49.5 mm hasta saturar

  // Cubiertas: transmisividad solar (τ) y coeficiente de pérdida de calor U (W/m²·K)
  const CUBIERTAS = {
    polietileno:   { nombre: "Polietileno", tau: 0.85, U: 6.5 },
    policarbonato: { nombre: "Policarbonato", tau: 0.78, U: 3.5 }
  };
  // Cultivos: rangos de pH, N-P-K (índice 0–100 del kit de prueba) y temperatura
  const CULTIVOS = {
    lechuga:  { nombre: "Lechuga",  ph: [6.0, 7.0], N: [60, 85], P: [35, 60], K: [45, 70], t: [7, 30] },
    rabano:   { nombre: "Rábano",   ph: [6.0, 7.0], N: [35, 60], P: [45, 70], K: [55, 80], t: [8, 32] },
    cilantro: { nombre: "Cilantro", ph: [6.2, 7.0], N: [50, 75], P: [35, 60], K: [40, 65], t: [10, 32] }
  };

  /* ---- clima de afuera ---- */
  // Temperatura: mínima a las 5 h y máxima a las 15 h. Sol: de 6 h a 19 h.
  function climaExterior(hora, c) {
    let f;
    if (hora >= 5 && hora <= 15) f = (1 - Math.cos(Math.PI * (hora - 5) / 10)) / 2;
    else { const h = hora < 5 ? hora + 24 : hora; f = (1 + Math.cos(Math.PI * (h - 15) / 14)) / 2; }
    const T = c.tMin + (c.tMax - c.tMin) * f;
    const G = hora > 6 && hora < 19 ? c.gMax * (1 - 0.75 * c.nubes) * Math.sin(Math.PI * (hora - 6) / 13) : 0;
    const HR = clamp(c.hrMedia + 18 * (1 - f) - 9, 20, 98);
    return { T, G, HR };
  }
  const CLIMA_BASE = { tMin: 11, tMax: 24, gMax: 850, nubes: 0.3, hrMedia: 55 };

  /* ---- crear un estado nuevo ---- */
  function crear(op = {}) {
    const clima = Object.assign({}, CLIMA_BASE, op.clima);
    const diseno = Object.assign({ cubierta: "polietileno", sombra: 0, ventilacionPct: 25, orientacion: "este-oeste", color: "claro", masaTermica: false, mantaNocturna: false }, op.diseno);
    const suelo = Object.assign({ ph: 6.5, N: 65, P: 45, K: 55 }, op.suelo);
    const s = {
      minuto: 0, hora: op.horaInicio ?? 8, dia: 1, clima, diseno,
      cultivo: op.cultivo || "lechuga", areaSuelo: op.areaSuelo || 0.126, caudal: op.caudal || 80,
      W: AGUA_UTIL * (op.humedadInicial ?? 0.6),        // mm de agua aprovechable (empieza al 60 % si no se indica)
      tanque: GEOM.tanqueL, ph: suelo.ph, N: suelo.N, P: suelo.P, K: suelo.K,
      Tin: 0, rhoV: 0, HRin: 60, crecimiento: 0.25, salud: 90,
      bomba: false, bombaActiva: false, pulsoSeg: 0, ventana: 0, manta: false, minBomba: 0, espera: 0, fallas: 0, bloqueado: false,
      totales: { riegoL: 0, etL: 0, condL: 0, drenL: 0, minEnRango: 0, minutos: 0, tanqueVacio: false, tMax: -99, tMin: 99, minBombaMax: 0, bloqueos: 0 }
    };
    const ext = climaExterior(s.hora, clima);
    s.Tin = ext.T + 2; s.rhoV = vaporSat(s.Tin) * 0.6;
    return s;
  }

  /* ---- sensores ---- */
  const humedadSuelo = (s) => clamp(s.W / AGUA_UTIL * 100, 0, 100);          // lo que lee el sensor (0–100 %)
  const lecturaA0 = (s) => Math.round(520 - humedadSuelo(s) / 100 * 260);    // número crudo del sensor (seco 520, mojado 260)
  const esDeDia = (s) => s.hora > 6.5 && s.hora < 18.5;

  /* ---- factores de la planta ---- */
  function factorPh(ph, cultivo) { const [a, b] = CULTIVOS[cultivo].ph; if (ph >= a && ph <= b) return 1; return clamp(1 - (ph < a ? a - ph : ph - b) * 0.35, 0.3, 1); }
  function factorNutrientes(s) {   // ley del mínimo: manda el nutriente más escaso
    const C = CULTIVOS[s.cultivo];
    // v2.5: la escasez responde igual que en el juego (sin un nutriente no hay crecimiento: antes quedaba un mínimo de 0.1)
    const f = (v, [a, b]) => v < a ? FIS_COMUN.respuestaNutriente(v / a) : v > b * 1.4 ? 0.8 : 1;
    return Math.min(f(s.N, C.N), f(s.P, C.P), f(s.K, C.K));
  }
  // Coeficiente de estrés hídrico Ks (FAO-56 ec. 84, con p = 0.5)
  const Ks = (W) => FIS_COMUN.ks(W / AGUA_UTIL);                       // la misma función que el juego

  /* ---- un paso de simulación (dtMin minutos) ---- */
  function paso(s, dtMin = 1) {
    const dt = dtMin * 60, D = s.diseno, cub = CUBIERTAS[D.cubierta], C = CULTIVOS[s.cultivo];
    const ext = climaExterior(s.hora, s.clima);
    // --- radiación que entra ---
    const orient = D.orientacion === "este-oeste" ? 1 : 0.94;
    const Gin = ext.G * cub.tau * (1 - D.sombra) * orient;            // W/m² bajo la cubierta
    // --- evapotranspiración (Priestley-Taylor) en mm/h ---
    const ETpt = Gin > 0 ? FIS_COMUN.etPriestleyTaylor(Gin, s.Tin) : FIS_COMUN.ET_NOCHE;   // misma ecuación que el juego
    const Kc = 0.6 + 0.45 * s.crecimiento;                             // coeficiente de cultivo: crece con la planta
    const ET = ETpt * Kc * Ks(s.W);                                     // mm/h reales
    const etMm = Math.min(s.W, ET * dtMin / 60);                       // no se evapora más agua de la que hay
    s.W -= etMm; s.totales.etL += etMm * s.areaSuelo;
    // --- riego por caudal: litros = caudal × tiempo; lámina = litros ÷ área ---
    //     «pulsoSeg» = riego por tiempo (bloque «regar N litros»); «bomba» = encendida hasta que la apaguen
    //     v2.5: la bomba avanza con INV.riego.avanzar(), la MISMA función que usa el juego
    if (s.pulsoSeg > 0 || s.bomba) { if (s.tanque <= 0.001) s.totales.tanqueVacio = true; }
    const L = INV.riego.avanzar(s, dt, s.caudal, s.tanque);
    if (L > 0) { s.tanque -= L; s.W += L / s.areaSuelo; s.totales.riegoL += L; }
    s.totales.minBombaMax = Math.max(s.totales.minBombaMax || 0, s.minBomba);
    // --- drenaje: lo que pasa de capacidad de campo se escurre y arrastra nutrientes ---
    if (s.W > AGUA_UTIL) {
      const exceso = (s.W - AGUA_UTIL) * Math.min(1, dtMin / 25) + Math.max(0, s.W - AGUA_MAX);
      s.W -= exceso; s.totales.drenL += exceso * s.areaSuelo;
      s.N = Math.max(0, s.N - exceso * 0.8); s.K = Math.max(0, s.K - exceso * 0.25);
    }
    // --- ventilación: renovaciones de aire por hora ---
    const V = GEOM.volumenM3, N = 2 + s.ventana * D.ventilacionPct * 12, Q = N * V / 3600;
    // --- vapor de agua: lo pone la evapotranspiración, lo quita la ventilación ---
    const fuente = ET * s.areaSuelo / 3600 * 1000;                     // g/s de vapor
    const rhoAfuera = vaporSat(ext.T) * ext.HR / 100;
    const rhoEq = rhoAfuera + fuente / Q;
    s.rhoV = rhoEq + (s.rhoV - rhoEq) * Math.exp(-(Q / V) * dt);
    // --- condensación en el techo: el plástico está entre la temperatura de adentro y la de afuera ---
    const U = cub.U * (s.manta ? 0.6 : 1);
    const Tcub = s.Tin - (s.Tin - ext.T) * (cub.U > 5 ? 0.6 : 0.45);
    let condG = 0;
    const tope = Math.min(vaporSat(Tcub), vaporSat(s.Tin));
    if (s.rhoV > tope) { condG = (s.rhoV - tope) * V; s.rhoV = tope; }
    s.W += condG / 1000 / s.areaSuelo; s.totales.condL += condG / 1000;   // las gotas regresan a la tierra
    s.HRin = clamp(s.rhoV / vaporSat(s.Tin) * 100, 5, 100);
    // --- balance de calor ---
    const absorcion = D.color === "oscuro" ? 0.85 : 0.75;
    const capCalor = GEOM.capCalor + (D.masaTermica ? 33000 : 0);       // dos garrafones de agua como masa térmica
    const ganancia = Gin * GEOM.pisoM2 * absorcion;                     // W que entran del sol
    const perdidaCub = U * GEOM.cubiertaM2 * (s.Tin - ext.T);            // W por el plástico
    const perdidaVent = Q * RHO_CP * (s.Tin - ext.T);                    // W que se lleva el aire
    const latente = LAMBDA * (fuente - condG / dt) / 1000;               // W gastados en evaporar (lo condensado los devuelve)
    s.Tin += (ganancia - perdidaCub - perdidaVent - latente) / capCalor * dt;
    // --- química y planta ---
    const luz = Gin / 500, horas = dtMin / 60;
    const fT = s.Tin >= C.t[0] && s.Tin <= C.t[1] ? 1 : 0.3;
    const crece = 0.004 * clamp(luz, 0, 1) * fT * Ks(s.W) * factorNutrientes(s) * factorPh(s.ph, s.cultivo);
    s.crecimiento = Math.min(1, s.crecimiento + crece * horas);
    s.N = Math.max(0, s.N - 0.02 * crece / 0.004 * horas); s.P = Math.max(0, s.P - 0.008 * crece / 0.004 * horas); s.K = Math.max(0, s.K - 0.015 * crece / 0.004 * horas);
    let d = 0;
    if (Ks(s.W) < 0.6) d -= (0.6 - Ks(s.W)) * 10;                       // sed
    if (s.W > AGUA_UTIL * 1.08) d -= 2.5;                                // raíces encharcadas
    if (s.Tin > C.t[1] + 2) d -= (s.Tin - C.t[1] - 2) * 1.5;             // calor
    if (s.Tin < C.t[0] - 1) d -= (C.t[0] - 1 - s.Tin) * 1.5;             // frío
    if (factorNutrientes(s) < 0.6) d -= 1;
    if (factorPh(s.ph, s.cultivo) < 0.8) d -= 0.5;
    s.salud = clamp(s.salud + (d === 0 ? 1.5 : d) * horas, 0, 100);
    // --- reloj y totales ---
    const h = humedadSuelo(s);
    s.totales.minutos += dtMin; if (h >= 40 && h <= 80) s.totales.minEnRango += dtMin;
    s.totales.tMax = Math.max(s.totales.tMax, s.Tin); s.totales.tMin = Math.min(s.totales.tMin, s.Tin);
    s.minuto += dtMin; s.hora += dtMin / 60; if (s.hora >= 24) { s.hora -= 24; s.dia++; }
    s.ext = ext; s.Gin = Gin; s.ET = ET; s.condG = condG;
    return s;
  }

  /* ---- correr varias horas con un controlador (programa de bloques o reglas) ---- */
  //     pasos de 10 s (dtMin = 1/6) para que el riego por caudal sea preciso; el controlador «lee y decide» en cada paso
  function correr(s, minutos, controlador, muestreo = 10, dtMin = 1 / 6) {
    const hist = [], n = Math.round(minutos / dtMin), cada = Math.max(1, Math.round(muestreo / dtMin));
    let regoEnMuestra = false;
    for (let i = 0; i < n; i++) {
      if (controlador) controlador(s);
      paso(s, dtMin);
      regoEnMuestra = regoEnMuestra || s.bombaActiva;
      if (i % cada === 0) { hist.push({ min: s.minuto, dia: s.dia, hora: s.hora, h: humedadSuelo(s), tIn: s.Tin, tOut: s.ext.T, hr: s.HRin, bomba: regoEnMuestra, ventana: s.ventana, tanque: s.tanque, salud: s.salud }); regoEnMuestra = false; }
    }
    return hist;
  }

  /* ---- química del suelo (fase S) ---- */
  const ENMIENDAS = {
    cal:      { nombre: "Cal agrícola", efecto: "sube el pH", aplicar: (s) => { s.ph += 0.45 * (8.3 - s.ph) / 2.5; } },
    azufre:   { nombre: "Azufre", efecto: "baja el pH", aplicar: (s) => { s.ph -= 0.45 * (s.ph - 4.5) / 2.5; } },
    composta: { nombre: "Composta", efecto: "N, P y K poco a poco; acerca el pH a 6.8", aplicar: (s) => { s.N += 6; s.P += 4; s.K += 5; s.ph += (6.8 - s.ph) * 0.15; } },
    N:        { nombre: "Nitrógeno (N)", efecto: "+12 de N; acidifica un poco", aplicar: (s) => { s.N += 12; s.ph -= 0.05; } },
    P:        { nombre: "Fósforo (P)", efecto: "+12 de P", aplicar: (s) => { s.P += 12; } },
    K:        { nombre: "Potasio (K)", efecto: "+12 de K", aplicar: (s) => { s.K += 12; } }
  };
  function evaluarSuelo(suelo, cultivo) {
    const C = CULTIVOS[cultivo], en = (v, [a, b]) => v >= a && v <= b;
    return { ph: en(suelo.ph, C.ph), N: en(suelo.N, C.N), P: en(suelo.P, C.P), K: en(suelo.K, C.K), get npk() { return this.N && this.P && this.K; } };
  }

  INV.sim = { crear, paso, correr, climaExterior, humedadSuelo, lecturaA0, esDeDia, ENMIENDAS, evaluarSuelo, factorNutrientes, factorPh, Ks,
    GEOM, CUBIERTAS, CULTIVOS, CLIMA_BASE, AGUA_UTIL };
})(window.INV);

/* ==========================================================================
   v2.5 · INV.riego: la bomba y su PROTECCIÓN, iguales en la maqueta y en el juego.
   - avanzar(e, dtSeg, caudalLh, tanqueL): mueve la bomba dtSeg segundos a su caudal y devuelve los litros que salieron.
     Lleva la cuenta de los minutos seguidos que lleva encendida (minBomba) y del tiempo de espera tras una falla.
   - falla(e): la bomba pasó del tiempo máximo → se apaga. POLÍTICA DE RECUPERACIÓN EXPLÍCITA:
       1.ª y 2.ª falla seguidas: espera ESPERA_MIN minutos antes de volver a intentar (por si el agua tardaba en llegar);
       3.ª falla seguida: BLOQUEO hasta que una persona revise (sensor, tanque, manguera) y rearme el riego.
     Antes, tras apagar por tiempo podía volver a encender en el siguiente ciclo si el sensor seguía marcando seco.
   - Un riego que termina bien (la regla «apagar» o un pulso completo) reinicia la cuenta de fallas.
   ========================================================================== */
(function (INV) {
  const ESPERA_MIN = 30, MAX_FALLAS = 3;
  const bloqueado = (e) => !!e.bloqueado || (e.espera || 0) > 0;
  function falla(e) {
    e.bomba = false; e.pulsoSeg = 0; e.minBomba = 0; e.fallas = (e.fallas || 0) + 1;
    if (e.totales) e.totales.bloqueos = (e.totales.bloqueos || 0) + 1;
    if (e.fallas >= MAX_FALLAS) e.bloqueado = true; else e.espera = ESPERA_MIN;
  }
  function avanzar(e, dtSeg, caudalLh, tanqueL) {
    if (e.espera > 0) e.espera = Math.max(0, e.espera - dtSeg / 60);
    let seg = 0;
    if (e.pulsoSeg > 0) { seg = Math.min(dtSeg, e.pulsoSeg); e.pulsoSeg -= seg; if (e.pulsoSeg <= 1e-9) { e.pulsoSeg = 0; e.fallas = 0; } }   // pulso completo = riego bien terminado
    else if (e.bomba) seg = dtSeg;
    e.bombaActiva = seg > 0;
    if (!seg) { e.minBomba = 0; return 0; }
    e.minBomba = (e.minBomba || 0) + seg / 60;
    return Math.max(0, Math.min(tanqueL, caudalLh * seg / 3600));
  }
  const rearmar = (e) => { e.bloqueado = false; e.fallas = 0; e.espera = 0; };
  INV.riego = { avanzar, falla, bloqueado, rearmar, ESPERA_MIN, MAX_FALLAS };
})(window.INV);

/* ---- programación por bloques (INV.bloques) ---- */
(function (INV) {
  const H = (s) => INV.sim.humedadSuelo(s);
  // Tipos de bloque. «texto» usa {x}, {l}… para los números editables; «evaluar» es la regla.
  const TIPOS = {
    encender:   { color: "T", texto: "SI humedad del suelo < {x} % → ENCENDER bomba", params: { x: { def: 40, min: 5, max: 95, paso: 1, u: "%" } },
                  evaluar: (s, p) => { if (H(s) < p.x && !INV.riego.bloqueado(s)) s.bomba = true; }, arduino: (p) => `if (humedad < ${p.x} && !riegoBloqueado()) bombaON();` },
    apagar:     { color: "T", texto: "SI humedad del suelo ≥ {x} % → APAGAR bomba", params: { x: { def: 60, min: 5, max: 100, paso: 1, u: "%" } },
                  evaluar: (s, p) => { if (H(s) >= p.x) { if (s.bomba) s.fallas = 0; s.bomba = false; } }, arduino: (p) => `if (humedad >= ${p.x}) { bombaOFF(); fallas = 0; }   // riego terminado bien` },
    regar:      { color: "M", texto: "SI humedad del suelo < {x} % → REGAR {l} L por caudal", params: { x: { def: 45, min: 5, max: 95, paso: 1, u: "%" }, l: { def: 0.2, min: 0.05, max: 2, paso: 0.05, u: "L" } },
                  evaluar: (s, p) => { if (H(s) < p.x && !(s.pulsoSeg > 0) && !INV.riego.bloqueado(s)) s.pulsoSeg = p.l / s.caudal * 3600; },
                  arduino: (p, cfg) => `if (humedad < ${p.x} && !riegoBloqueado()) regarLitros(${p.l});   // ${Math.round(p.l / cfg.caudal * 3600)} s a ${cfg.caudal} L/h` },
    maximo:     { color: "E", texto: "SI la bomba lleva más de {m} min → APAGAR (seguridad)", params: { m: { def: 2, min: 0.5, max: 30, paso: 0.5, u: "min" } },
                  evaluar: (s, p) => { if (s.minBomba > p.m) INV.riego.falla(s); },
                  arduino: (p) => `if (bombaEncendida && millis() - inicioRiego > ${Math.round(p.m * 60000)}UL) fallaRiego();   // apaga y bloquea (ver protección)` },
    tanque:     { color: "E", texto: "SI el tanque tiene menos de {l} L → APAGAR bomba", params: { l: { def: 0.3, min: 0, max: 3, paso: 0.1, u: "L" } },
                  evaluar: (s, p) => { if (s.tanque < p.l) { s.bomba = false; s.pulsoSeg = 0; } }, arduino: (p) => `if (litrosTanque() < ${p.l}) bombaOFF();   // sensor de nivel` },
    abrir:      { color: "S", texto: "SI temperatura > {t} °C → ABRIR ventana", params: { t: { def: 28, min: 10, max: 40, paso: 1, u: "°C" } },
                  evaluar: (s, p) => { if (s.Tin > p.t) s.ventana = 1; }, arduino: (p) => `if (temp > ${p.t}) abrirVentana();` },
    cerrar:     { color: "S", texto: "SI temperatura < {t} °C → CERRAR ventana", params: { t: { def: 22, min: 5, max: 35, paso: 1, u: "°C" } },
                  evaluar: (s, p) => { if (s.Tin < p.t) s.ventana = 0; }, arduino: (p) => `if (temp < ${p.t}) cerrarVentana();` },
    noche:      { color: "A", texto: "SI es de noche → CERRAR ventana", params: {},
                  evaluar: (s) => { if (!INV.sim.esDeDia(s)) s.ventana = 0; }, arduino: () => `if (esDeNoche()) cerrarVentana();   // fotorresistencia` }
  };
  const nuevo = (tipo) => ({ tipo, p: Object.fromEntries(Object.entries(TIPOS[tipo].params).map(([k, d]) => [k, d.def])) });
  const textoPlano = (b) => TIPOS[b.tipo].texto.replace(/\{(\w+)\}/g, (_, k) => b.p[k]);

  // El controlador revisa todas las reglas en orden en cada ciclo
  function crearControlador(programa) {
    return (s) => programa.forEach((b) => TIPOS[b.tipo].evaluar(s, b.p));
  }

  // Traducción a código Arduino (la misma lógica que los bloques, incluida la protección con bloqueo)
  function aArduino(programa, cfg) {
    const reglas = programa.map((b) => "  " + TIPOS[b.tipo].arduino(b.p, cfg)).join("\n") || "  // (programa vacío: agrega bloques)";
    const R = INV.riego;
    return `// Programa generado desde los bloques · bomba de ${cfg.caudal} L/h
// Protección: si la bomba pasa del tiempo máximo, se apaga y espera ${R.ESPERA_MIN} min antes de volver a intentar.
// Después de ${R.MAX_FALLAS} fallas seguidas queda BLOQUEADA hasta que alguien revise y presione el botón de rearme.
int fallas = 0; bool bloqueado = false; unsigned long finEspera = 0;
bool riegoBloqueado() { return bloqueado || (long)(millis() - finEspera) < 0; }   // resta segura aunque millis() se reinicie
void fallaRiego() { bombaOFF(); fallas++; if (fallas >= ${R.MAX_FALLAS}) bloqueado = true; else finEspera = millis() + ${R.ESPERA_MIN}UL * 60000UL; }
void loop() {
  if (digitalRead(PIN_REARME) == LOW) { bloqueado = false; fallas = 0; finEspera = 0; }   // botón de rearme
  // 1. LEER
  int lectura = analogRead(A0);
  int humedad = map(lectura, 520, 260, 0, 100);   // regla de tres
  float temp = dht.readTemperature();
  // 2. DECIDIR y 3. ACTUAR
${reglas}
  delay(10000);   // revisar cada 10 segundos
}`;
  }

  // Editor: paleta para agregar bloques y lista ordenable con números editables
  function editor(caja, programa, alCambiar) {
    const pintar = () => {
      caja.innerHTML = `<div class="paleta" role="group" aria-label="Bloques disponibles">${Object.entries(TIPOS).map(([k, t]) =>
        `<button class="bloque mini b-${t.color}" data-agregar="${k}" title="Agregar este bloque">+ ${INV.esc(t.texto.replace(/\{(\w+)\}/g, "…"))}</button>`).join("")}</div>
        <ol class="programa" aria-label="Tu programa (se revisa de arriba abajo en cada ciclo)">${programa.length ? programa.map((b, i) => {
          const t = TIPOS[b.tipo];
          const html = INV.esc(t.texto).replace(/\{(\w+)\}/g, (_, k) => { const d = t.params[k]; return `<input type="number" inputmode="decimal" aria-label="${k}" data-i="${i}" data-k="${k}" min="${d.min}" max="${d.max}" step="${d.paso}" value="${b.p[k]}">`; });
          return `<li class="bloque b-${t.color}"><span class="n">${i + 1}</span><span class="txt">${html}</span><span class="ctl"><button data-subir="${i}" aria-label="Subir" ${i ? "" : "disabled"}>▲</button><button data-bajar="${i}" aria-label="Bajar" ${i < programa.length - 1 ? "" : "disabled"}>▼</button><button data-quitar="${i}" aria-label="Quitar">✕</button></span></li>`;
        }).join("") : `<li class="vacio">Toca un bloque de arriba para agregarlo a tu programa.</li>`}</ol>`;
    };
    caja.addEventListener("click", (e) => {
      const a = e.target.closest("[data-agregar]"), q = e.target.closest("[data-quitar]"), su = e.target.closest("[data-subir]"), ba = e.target.closest("[data-bajar]");
      if (a) programa.push(nuevo(a.dataset.agregar));
      else if (q) programa.splice(+q.dataset.quitar, 1);
      else if (su) { const i = +su.dataset.subir; [programa[i - 1], programa[i]] = [programa[i], programa[i - 1]]; }
      else if (ba) { const i = +ba.dataset.bajar; [programa[i + 1], programa[i]] = [programa[i], programa[i + 1]]; }
      else return;
      pintar(); alCambiar();
    });
    caja.addEventListener("change", (e) => {
      const inp = e.target.closest("input[data-i]"); if (!inp) return;
      const b = programa[+inp.dataset.i], d = TIPOS[b.tipo].params[inp.dataset.k];
      // v2.4: el cero es un valor válido (por ejemplo, «tanque con menos de 0 L»); solo un valor vacío o no numérico usa el predeterminado
      const n = parseFloat(String(inp.value).replace(",", "."));
      const v = INV.clamp(Number.isFinite(n) ? n : d.def, d.min, d.max); b.p[inp.dataset.k] = v; inp.value = v; alCambiar();
    });
    pintar();
    return { pintar };
  }

  INV.bloques = { TIPOS, nuevo, textoPlano, crearControlador, aArduino, editor };
})(window.INV);
