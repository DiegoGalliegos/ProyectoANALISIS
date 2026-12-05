/* Invernadero Tycoon 3D · js/steam.js
   LAS 5 FASES STEAM: un apartado aparte (botón «STEAM») que NO limita el juego.
   Se puede construir, sembrar y jugar desde el principio; las fases se recorren en orden dentro del apartado
   y dan ventajas al completarse (sustrato corregido, programa propio en el Arduino, ficha de entrega).
   M · Calcula el área de la llanta, los litros por lámina (L/m²) y los segundos de bomba.
   S · Prepara el sustrato: mide y corrige pH y N-P-K + lección L3 → todas las macetas reciben ese sustrato.
   E · Construye en orden las piezas esenciales (cimiento, estructura, cubierta, maceta, riego, Arduino).
   T · Programa el Arduino con bloques, pruébalo 3 días en la maqueta → el Arduino del invernadero usa TU programa.
   A · Diseño bioclimático del invernadero que construiste + justificación → ficha de entrega.
   También: lecciones (6 módulos con preguntas) y registro de telemetría. Todo vive en memoria (sin guardado todavía). */
"use strict";
const STEAM = (() => {
  const D = window.INV_DATOS, ORDEN = ["M", "S", "E", "T", "A"];
  const NOMBRE = { M: "Matemáticas", S: "Ciencia", E: "Ingeniería", T: "Tecnología", A: "Arte y diseño" };
  const esc = INV.esc, fmt = (n, d = 0) => Number(n).toLocaleString("es-MX", { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = (t) => { const v = parseFloat(String(t).replace(",", ".").replace(/[^\d.\-]/g, "")); return Number.isFinite(v) ? v : null; };
  const azarDe = (l) => l[Math.floor(azar() * l.length)];   // v2.5: azar con semilla (js/fisica.js)
  const st = { desbloqueadas: { M: true }, completadas: {}, inicio: { M: performance.now() }, vista: "fases", fase: "M", leccion: "L1", respuestas: {}, borrador: {}, m: null, s: null, t: null, a: null,
    experimentos: [], comparaciones: [], explicaciones: {}, aprendizajes: [], entregas: [] };   // v2.6: evidencias (js/evidencias.js) y entregas (js/plataforma.js)
  INV.sim.GEOM.tanqueL = 20;   // la maqueta de pruebas usa un bidón de 20 L

  /* ---------- avance ---------- */
  function desbloquear(f) { if (f && !st.desbloqueadas[f]) { st.desbloqueadas[f] = true; Telemetria.emitir("fase_desbloqueada", { fase: f }); } }
  function completar(f) {
    if (st.completadas[f]) return;
    st.completadas[f] = true;
    Telemetria.emitir("fase_completada", { fase: f, duracion_s: Math.round((performance.now() - (st.inicio[f] || performance.now())) / 1000) });
    const sig = ORDEN[ORDEN.indexOf(f) + 1]; desbloquear(sig); if (sig) { st.fase = sig; st.inicio[sig] = st.inicio[sig] || performance.now(); }
    const extra = { M: "", S: " Tus macetas ya tienen el sustrato corregido.", E: "", T: " El Arduino del invernadero ya usa tu programa.", A: "" }[f];
    aviso(sig ? `¡Fase ${f} completada!${extra} Se desbloqueó la fase ${sig}: ${NOMBRE[sig]}.` : "¡Completaste las 5 fases STEAM! Revisa tu ficha de entrega.", "bien grande");
    registrar(`STEAM: completaste la fase ${f} (${NOMBRE[f]}).`, "b");
    repintar(true);
  }
  const faseActual = () => ORDEN.find((f) => st.desbloqueadas[f] && !st.completadas[f]) || "A";
  function abrir(fase, vista = "fases") { if (fase && st.desbloqueadas[fase]) st.fase = fase; st.vista = vista; cajonActual = null; abrirCajon("steam"); }
  const repintar = (forzar) => { if (!$("cajon").hidden && cajonActual === "steam") { if (forzar) cajonClave = ""; pintarCajon(); } };
  const cab = (f, titulo, texto, lecciones) => `<div class="st-cab"><span class="st-letra st-${f}">${f}</span><div><small>Fase ${ORDEN.indexOf(f) + 1} de 5 · ${NOMBRE[f]}${st.completadas[f] ? " · ✓ completada" : ""}</small><b>${titulo}</b></div></div><p class="nota">${texto}</p>`
    + (lecciones ? `<p class="nota">📘 Lee ${lecciones.map((l) => `<button class="st-enlace" data-st-leccion="${l}">la lección ${l}</button>`).join(" y ")}.</p>` : "");

  /* ================= FASE M · Matemáticas ================= */
  function prepararM() {
    if (st.m) return;
    const d = Math.round(Math.sqrt(FIS.macetaM2 / Math.PI) * 200), lamina = azarDe([4, 5, 6]), caudal = azarDe([60, 80, 120]);   // llanta del juego (~70 cm)
    const area = Math.PI * Math.pow(d / 200, 2), litros = lamina * area;
    st.m = { d, lamina, caudal, area, litros, seg: litros / caudal * 3600, ok: {}, intentos: {} };
  }
  const PROB = [
    { k: "area", u: "m²", tol: 0.03, dec: 3, preg: (m) => `Tus macetas son llantas con un hueco de <b>${m.d} cm</b> de diámetro. ¿Cuál es el <b>área de cultivo de una maceta en m²</b>?`, pista: (m) => `Radio = ${m.d} ÷ 2 = ${m.d / 2} cm = ${m.d / 200} m. Área = π × r².`, esp: (m) => m.area },
    { k: "litros", u: "L", tol: 0.04, dec: 2, preg: (m) => `Tus plantas necesitan una lámina de <b>${m.lamina} mm al día</b> (1 mm = 1 L/m²). ¿Cuántos <b>litros</b> necesita cada maceta al día?`, pista: (m) => `Litros = ${m.lamina} L/m² × (el área que calculaste).`, esp: (m) => m.litros },
    { k: "tiempo", u: "s", tol: 0.06, dec: 0, preg: (m) => `Tu bomba tiene un caudal de <b>${m.caudal} L/h</b>. ¿Cuántos <b>segundos</b> debe encenderse para dar esos litros?`, pista: (m) => `Tiempo (h) = litros ÷ ${m.caudal}; multiplica por 3 600 para pasar a segundos.`, esp: (m) => m.seg }
  ];
  function htmlM() {
    prepararM(); const m = st.m;
    return cab("M", "Calcula tu invernadero", "Antes de comprar materiales hay que medir. Resuelve los tres cálculos de tu invernadero (puedes seguir jugando mientras tanto). Los números cambian en cada partida.", ["L1"])
      + PROB.map((p, i) => { const ok = m.ok[p.k], bloq = i > 0 && !m.ok[PROB[i - 1].k], ue = (m.ultimoError || {})[p.k];
        return `<div class="st-card ${ok ? "hecho" : ""} ${bloq ? "bloq" : ""}"><small>Problema ${i + 1} de 3</small><p>${p.preg(m)}</p>${ok ? `<b class="st-bien">✓ ${fmt(p.esp(m), p.dec)} ${p.u}</b>${EXPL_M[p.k] ? EVID.explicacionHTML("m-" + p.k, EXPL_M[p.k][0], EXPL_M[p.k][1]) : ""}`
          : bloq ? `<small>🔒 Resuelve primero el problema ${i}.</small>`
          : `<div class="acciones"><input class="st-entrada" id="st-r-${p.k}" data-borrador="m-${p.k}" inputmode="decimal" placeholder="Tu respuesta" value="${esc(st.borrador["m-" + p.k] || "")}" aria-label="Respuesta en ${p.u}"><span>${p.u}</span><button class="boton verde peq" data-st-comprobar="${p.k}">Comprobar</button></div>
             ${ue ? `<small class="st-mal">${ue.tipo === "interfaz" ? "✎" : "✗"} ${ERROR_M[ue.tipo]} ${ue.tipo === "interfaz" ? "(no cuenta como intento)" : `(intento ${m.intentos[p.k] || 0}). Pista: ${p.pista(m)}`}</small>` : ""}`}</div>`; }).join("")
      + (st.completadas.M ? `<div class="st-card hecho"><b>Tus datos de diseño</b><p>Área ${fmt(m.area, 3)} m² por maceta · ${fmt(m.litros, 2)} L/día (${m.lamina} mm) · bomba de ${m.caudal} L/h → ${Math.round(m.seg)} s de riego. La bomba de ${m.caudal} L/h se usa en la fase T.</p></div>` : "");
  }
  // v2.6 · Tipos de error (los separa para el docente; el número de intentos ya no decide el nivel de la rúbrica):
  //   interfaz      → no escribió un número válido (vacío, letras, dos números); NO cuenta como intento
  //   unidades      → el número es correcto pero en otra unidad (×10, ×100, ×10 000, ×60, ×3 600…)
  //   interpretacion→ resolvió otra cosa (diámetro como radio, sin π, perímetro, olvidó el área, dividió al revés)
  //   calculo       → la idea es correcta pero la operación no
  const ERROR_M = { interfaz: "Escribe solo un número (usa punto o coma para los decimales).", unidades: "Parece un error de unidades: revisa en qué unidad te piden el resultado.",
    interpretacion: "Revisa qué te piden: parece que resolviste otra cosa.", calculo: "La idea va bien, pero revisa la operación." };
  const EXPL_M = { area: ["cómo pasaste el área de cm² a m² (¿por qué se divide entre 10 000?).", "M-C1"], tiempo: ["cómo cuidaste las unidades: L/m² × m² = L y L ÷ (L/h) = h → s.", "M-C2"] };
  function clasificarErrorM(k, raw, r, e, m) {
    const t = String(raw || "").trim();
    if (!t || r == null || (t.match(/\d+(?:[.,]\d+)?/g) || []).length > 1) return "interfaz";
    if (r <= 0 || !(e > 0)) return "interpretacion";
    const q = r / e, cerca = (f) => Math.abs(q - f) / f <= 0.06;
    const UNID = [10, 100, 1000, 10000, 60, 3600, 0.1, 0.01, 0.001, 0.0001, 1 / 60, 1 / 3600];
    // factores típicos de interpretación: diámetro como radio (×4 o ÷4), sin π, perímetro en vez de área (2/r), dividir el área en vez de multiplicar (1/área²)
    const INTERP = { area: [4, 0.25, Math.PI, 1 / Math.PI, 2 / (m.d / 200)], litros: [1 / (m.area * m.area)], tiempo: [] }[k] || [];
    if (UNID.some(cerca)) return "unidades";
    if (INTERP.filter((f) => f > 0).some((f) => cerca(f) || UNID.some((u) => cerca(f * u)))) return "interpretacion";
    if (k === "litros" && Math.abs(r - m.lamina) <= 0.06 * m.lamina) return "interpretacion";          // dio la lámina sin multiplicar por el área
    if (k === "tiempo" && Math.abs(r - m.caudal / m.litros) / (m.caudal / m.litros) <= 0.06) return "interpretacion";   // dividió al revés
    return "calculo";
  }
  function comprobarM(k) {
    const m = st.m, p = PROB.find((x) => x.k === k), raw = $("st-r-" + k).value, r = num(raw), e = p.esp(m);
    const ok = r != null && Math.abs(r - e) <= Math.max(e * p.tol, k === "area" ? 0.003 : 0.02);
    const tipo = ok ? null : clasificarErrorM(k, raw, r, e, m);
    if (tipo !== "interfaz") m.intentos[k] = (m.intentos[k] || 0) + 1;                                  // un error de captura no es un intento
    (m.errores = m.errores || {})[k] = ((m.errores || {})[k] || []).concat(tipo ? [tipo] : []).slice(-20);
    (m.ultimoError = m.ultimoError || {})[k] = tipo ? { tipo } : null;
    Telemetria.emitir("matematicas_intento", { problema: k, respuesta: r, esperado: +e.toFixed(4), unidad: p.u, correcto: ok, intento: Math.max(1, m.intentos[k] || 0), tipo_error: tipo });
    if (ok) { m.ok[k] = true; aviso("¡Correcto!", "bien"); }
    if (PROB.every((x) => m.ok[x.k])) completar("M"); else repintar(true);
  }

  /* ================= FASE S · Ciencia ================= */
  const CULTIVOS_S = ["rabano", "lechuga", "albahaca"];
  function prepararS() {
    if (st.s) return;
    const bajo = () => Math.round(12 + azar() * 18), medio = () => Math.round(45 + azar() * 12);
    st.s = { cultivo: "rabano", medido: false, suelo: { ph: azarDe([5.1, 5.4, 7.9, 8.1]), N: bajo(), P: medio(), K: azarDe([bajo(), medio()]) }, acciones: 0 };
  }
  const rangoS = (cultivo) => { const n = FIS.necesidad[CONFIG.cultivos[cultivo].categoria]; return { ph: [6.0, 7.0], N: [n.N, n.N + 30], P: [n.P, n.P + 30], K: [n.K, n.K + 30] }; };
  const evalS = () => { const s = st.s.suelo, r = rangoS(st.s.cultivo), en = (v, [a, b]) => v >= a && v <= b; const o = { ph: en(s.ph, r.ph), N: en(s.N, r.N), P: en(s.P, r.P), K: en(s.K, r.K) }; o.npk = o.N && o.P && o.K; return o; };
  function medidor(nombre, v, [a, b], min, max, dec = 0) {
    const pos = (x) => clamp((x - min) / (max - min) * 100, 0, 100), ok = v >= a && v <= b;
    return `<div class="st-medidor"><div><b>${nombre}</b><span class="${ok ? "st-bien" : "st-mal"}">${fmt(v, dec)} ${ok ? "✓" : "fuera de rango"}</span></div><div class="st-barra"><i class="st-rango" style="left:${pos(a)}%;width:${pos(b) - pos(a)}%"></i><i class="st-marca" style="left:${pos(v)}%"></i></div><small>Rango: ${fmt(a, dec)} – ${fmt(b, dec)}</small></div>`;
  }
  function htmlS() {
    prepararS(); const s = st.s, r = rangoS(s.cultivo), e = evalS(), l3 = aciertos("L3");
    return cab("S", "Prepara el sustrato: pH y N-P-K", "La mezcla 2 : 1 : 1 llegó sin revisar. Elige un cultivo, mide el suelo y corrígelo. Al completar la fase, todas tus macetas reciben este sustrato. También aprueba la lección L3 (ciclo del agua).", ["L2", "L3"])
      + `<div class="st-card"><div class="acciones"><b>Primer cultivo:</b>${CULTIVOS_S.map((k) => `<button class="boton peq ${s.cultivo === k ? "verde" : ""}" data-st-cultivo="${k}">${CONFIG.cultivos[k].nombre}</button>`).join("")}</div>
        ${s.medido ? medidor("pH", s.suelo.ph, r.ph, 4, 9, 1) + medidor("Nitrógeno (N)", s.suelo.N, r.N, 0, 120) + medidor("Fósforo (P)", s.suelo.P, r.P, 0, 120) + medidor("Potasio (K)", s.suelo.K, r.K, 0, 120)
          : `<p>Todavía no sabes cómo está tu tierra. <button class="boton verde peq" data-st-medir>🧪 Medir pH y N-P-K</button></p>`}</div>`
      + (s.medido ? `<div class="st-card"><b>Enmiendas</b><div class="st-enmiendas">${Object.entries(INV.sim.ENMIENDAS).map(([k, x]) => `<button class="boton peq" data-st-enmienda="${k}"><b>${x.nombre}</b><small>${x.efecto}</small></button>`).join("")}</div><small>Aplicaciones: ${s.acciones}. Corrige poco a poco y mira los medidores.</small></div>` : "")
      + (s.medido ? `<div class="st-card">${EVID.explicacionHTML("s-minimo", "qué nutriente limita el crecimiento de tu cultivo y por qué empezaste a corregir por él (ley del mínimo).", "S-C2")}</div>` : "")
      + `<div class="st-card ${l3 >= 3 ? "hecho" : ""}"><b>Ciclo del agua y efecto invernadero</b><p>${l3 >= 3 ? "✓ Lección L3 aprobada." : `Responde bien 3 de 4 preguntas de la lección L3 (llevas ${l3}).`} <button class="st-enlace" data-st-leccion="L3">Abrir L3</button></p></div>`
      + (st.completadas.S ? `<div class="st-card hecho"><b>Sustrato listo</b><p>pH ${fmt(s.suelo.ph, 1)} · N ${Math.round(s.suelo.N)} · P ${Math.round(s.suelo.P)} · K ${Math.round(s.suelo.K)}. Todas tus macetas (y las que compres) usan este sustrato.</p></div>`
        : `<small>Para completar: pH ${e.ph ? "✓" : "✗"} · N-P-K ${e.npk ? "✓" : "✗"} · lección L3 ${l3 >= 3 ? "✓" : "✗"}</small>`);
  }
  function accionS(a) {
    const s = st.s;
    if (a === "medir") s.medido = true; else if (CONFIG.cultivos[a]) s.cultivo = a; else { INV.sim.ENMIENDAS[a].aplicar(s.suelo); s.acciones++; }
    const e = evalS();
    Telemetria.emitir("ciencia_intento", { accion: CONFIG.cultivos[a] ? "cultivo" : a, cultivo: s.cultivo, ph: +s.suelo.ph.toFixed(2), n: Math.round(s.suelo.N), p: Math.round(s.suelo.P), k: Math.round(s.suelo.K), ph_en_rango: e.ph, npk_en_rango: e.npk });
    revisarS();
  }
  function aplicarSustrato() { if (!st.completadas.S) return; const x = st.s.suelo; juego.suelo.forEach((s) => Object.assign(s, { ph: +x.ph.toFixed(1), N: x.N, P: x.P, K: x.K })); }
  function revisarS() {
    const e = evalS();
    if (st.s.medido && e.ph && e.npk && aciertos("L3") >= 3) { completar("S"); aplicarSustrato(); registrar(`Sustrato preparado en todas las macetas: pH ${st.s.suelo.ph.toFixed(1)}, N ${Math.round(st.s.suelo.N)}, P ${Math.round(st.s.suelo.P)}, K ${Math.round(st.s.suelo.K)}.`, "b"); }
    else repintar(true);
  }

  /* ================= FASE E · Ingeniería ================= */
  // piezas esenciales en orden de armado, con el paso de la guía que las justifica
  const PIEZAS_E = [
    { k: "cimiento", nombre: "Cimiento", paso: 0, hecho: () => tiene("cimiento") },
    { k: "estructura", nombre: "Estructura (arcos / capilla)", paso: 2, hecho: () => tiene("estructura") },
    { k: "cubierta", nombre: "Cubierta (efecto invernadero)", paso: 2, hecho: () => tiene("cubierta") },
    { k: "maceta", nombre: "Una maceta (llanta + sustrato)", paso: 1, hecho: () => juego.macetas.some(Boolean) },
    { k: "riego", nombre: "Riego: tanque, bomba y goteros", paso: 3, hecho: () => tiene("riego") },
    { k: "arduinoRiego", nombre: "Cerebro: Arduino, relé, sensores y cables", paso: 4, hecho: () => tiene("arduinoRiego") }
  ];
  let verPasoE = 0;
  function htmlE() {
    const P = D.armado.pasos, hechos = PIEZAS_E.filter((x) => x.hecho()).length, x = PIEZAS_E[verPasoE], paso = P[x.paso];
    return cab("E", "Construye el invernadero en orden", "Construye las piezas esenciales en este orden desde «Construir» (o toca el piso para la maceta). Cada pieza tiene su razón STEAM.", ["L4"])
      + `<div class="st-card"><ol class="st-lista-e">${PIEZAS_E.map((p, i) => `<li class="${p.hecho() ? "hecho" : ""} ${i === verPasoE ? "sel" : ""}"><button data-st-ver-e="${i}">${p.hecho() ? "✓" : i + 1}. ${p.nombre}</button></li>`).join("")}</ol><small>${hechos} de ${PIEZAS_E.length} construidas.</small></div>
      <div class="st-card"><small>¿Por qué ${esc(x.nombre.toLowerCase())}?</small><b>${esc(paso.titulo)}</b><p class="nota">${esc(paso.nino)}</p>
        ${["S", "T", "E", "A", "M"].map((L) => `<div class="st-fila-steam"><span class="st-letra st-${L}">${L}</span><p>${esc(paso[L])}</p></div>`).join("")}
        <p class="st-reto"><b>Reto extra:</b> ${esc(paso.reto)}</p>
        ${x.hecho() ? `<b class="st-bien">✓ Construida</b>` : x.k === "maceta" ? `<small>Toca la burbuja «+ Maceta» sobre el cimiento.</small>` : `<button class="boton verde peq" data-st-construir="${x.k}">Ir a «Construir»: ${esc(CONFIG.construccion[x.k].nombre)}</button>`}</div>`;
  }
  function revisarE() { if (st.desbloqueadas.E && !st.completadas.E && PIEZAS_E.every((x) => x.hecho())) completar("E"); }

  /* ================= FASE T · Tecnología ================= */
  const BLOQUES_RIEGO = ["encender", "apagar", "regar", "maximo", "tanque"], BLOQUES_CLIMA = ["abrir", "cerrar", "noche"];
  function htmlT() {
    if (!st.t) st.t = { programa: [INV.bloques.nuevo("encender")], resultado: null, aprobado: false, hist: null };
    const t = st.t, caudal = st.m ? st.m.caudal : 80;
    return cab("T", "Programa el Arduino con bloques", `Arma las reglas del Arduino y pruébalas 3 días en la <b>maqueta de laboratorio</b> (bidón de 20 L, bomba de ${caudal} L/h). Cuando apruebe, el Arduino de tu invernadero usará tu programa en cada maceta. El programa de ejemplo enciende la bomba… pero nunca la apaga, y no abre la ventana cuando el sol calienta el plástico.`, ["L5"])
      + `<div class="st-card"><div id="st-editor"></div></div>
      <div class="st-card">${EVID.hipotesisHTML("T", "la humedad, la salud de la planta y el agua del bidón")}<div class="acciones"><button class="boton verde peq" data-st-probar ${EVID.hipotesisLista("T") ? "" : "disabled"}>▶ Probar 3 días en la maqueta</button></div>
        <small>Para aprobar: salud de la planta ≥ 70 %, humedad 40–80 % al menos el 70 % del tiempo, el bidón no se vacía y hay una regla que apaga el riego.</small>
        <div id="st-res">${t.resultado ? htmlResT(t.resultado) : ""}</div><canvas id="st-graf-t" class="st-grafica" aria-label="Humedad y temperatura en la prueba"></canvas>
        <small class="st-leyenda"><i style="background:var(--agua)"></i>humedad del suelo · <i style="background:var(--coral)"></i>temperatura dentro · <i style="background:var(--hoja);opacity:.35"></i>rango 40–80 %</small></div>
      <div class="st-card"><b>El mismo programa en código Arduino</b><pre class="st-codigo" id="st-codigo"></pre></div>`
      + EVID.htmlExperimentos("T")
      + (st.completadas.T ? `<div class="st-card hecho"><b>✓ Programa cargado</b><p>El Arduino de riego de tu invernadero ya sigue estas reglas (puedes verlo en el diario). Revisa la tierra cada 10 s, igual que en la maqueta.</p>
          ${macetasBloqueadas().length ? `<p class="st-mal">⚠ Riego bloqueado por seguridad en maceta(s) ${macetasBloqueadas().join(", ")}: la bomba pasó ${INV.riego.MAX_FALLAS} veces del tiempo máximo. Revisa sensor, tanque y manguera.</p><button class="boton verde peq" data-st-rearmar>🔧 Rearmar riego</button>` : ""}</div>` : "");
  }
  function htmlResT(r) {
    const f = (ok, t) => `<li class="${ok ? "st-bien" : "st-mal"}">${ok ? "✓" : "✗"} ${t}</li>`;
    return `<ul class="st-checks">${f(r.salud >= 70, `Salud final: ${Math.round(r.salud)} %`)}${f(r.enRango >= 70, `Humedad en rango: ${Math.round(r.enRango)} % del tiempo`)}${f(!r.tanqueVacio, r.tanqueVacio ? "¡El bidón se vació!" : `Bidón: quedan ${fmt(r.tanque, 1)} L de 20 L`)}${f(r.logica, r.logica ? "La lógica enciende y apaga el riego" : "Falta una regla que apague el riego (o usa «regar N litros»)")}</ul>
      <small>Agua regada ${fmt(r.agua, 2)} L (lámina ${fmt(r.lamina, 1)} mm) · evapotranspiración ${fmt(r.et, 2)} L · condensación que volvió a la tierra ${fmt(r.cond, 2)} L · drenaje ${fmt(r.dren, 2)} L · ${fmt(r.tMin)}–${fmt(r.tMax)} °C</small>
      <b class="${r.aprobado ? "st-bien" : "st-mal"}">${r.aprobado ? "✓ ¡Aprobado!" : "✗ Todavía no: revisa lo que está en rojo."}</b>
      <div class="acciones"><button class="boton peq" data-st-3d="t">🧊 Ver la prueba en 3D (toca la planta o el sensor)</button></div>`;
  }
  function montarT() {
    const caja = $("st-editor"); if (!caja) return;
    const cod = () => { const c = $("st-codigo"); if (c) c.textContent = INV.bloques.aArduino(st.t.programa, { caudal: st.m ? st.m.caudal : 80 }); };
    INV.bloques.editor(caja, st.t.programa, cod); cod(); if (st.t.hist) graficaT(st.t.hist); EVID.graficarComparacion("T");
  }
  function probarT() {
    const t = st.t, sc = st.s || { cultivo: "rabano", suelo: undefined };
    const s = INV.sim.crear({ cultivo: "lechuga", areaSuelo: st.m ? st.m.area : FIS.macetaM2, caudal: st.m ? st.m.caudal : 80, suelo: sc.suelo, horaInicio: 6, humedadInicial: 0.42 });
    const hist = INV.sim.correr(s, 3 * 24 * 60, INV.bloques.crearControlador(t.programa), 20), T = s.totales, tipos = t.programa.map((b) => b.tipo);
    const logica = tipos.includes("regar") || (tipos.includes("encender") && (tipos.includes("apagar") || tipos.includes("maximo")));
    const r = { salud: s.salud, enRango: T.minEnRango / T.minutos * 100, tanqueVacio: T.tanqueVacio, tanque: s.tanque, agua: T.riegoL, lamina: T.riegoL / s.areaSuelo, et: T.etL, cond: T.condL, dren: T.drenL, tMax: T.tMax, tMin: T.tMin, logica };
    r.aprobado = r.salud >= 70 && r.enRango >= 70 && !r.tanqueVacio && logica;
    t.resultado = r; t.hist = hist;
    // v2.6: el resultado queda unido a su hipótesis, al programa, al cultivo y a las condiciones iniciales
    EVID.registrarExperimento({ fase: "T", que: t.programa.map(INV.bloques.textoPlano).join(" · "), cultivo: "lechuga", aprobado: r.aprobado,
      condiciones: { humedad_inicial_pct: 42, area_m2: +(st.m ? st.m.area : FIS.macetaM2).toFixed(3), caudal_Lh: st.m ? st.m.caudal : 80, suelo: sc.suelo ? { ph: +sc.suelo.ph.toFixed(1), N: Math.round(sc.suelo.N), P: Math.round(sc.suelo.P), K: Math.round(sc.suelo.K) } : "base", dias: 3, clima: "día base (11–24 °C)" },
      metricas: { salud_pct: Math.round(r.salud), humedad_en_rango_pct: Math.round(r.enRango), agua_L: +r.agua.toFixed(2), tanque_vacio: r.tanqueVacio },
      textoResultado: `salud ${Math.round(r.salud)} %, humedad en rango ${Math.round(r.enRango)} % del tiempo, ${r.agua.toFixed(2)} L regados${r.tanqueVacio ? ", el bidón se vació" : ""}`,
      resumen: r.aprobado ? "aprobado" : "no aprobado", serie: hist.map((h) => h.h), unidad: "humedad del suelo (%)" });
    Telemetria.emitir("programa_ejecutado", { bloques: t.programa.map(INV.bloques.textoPlano), dias: 3, resultado: { salud: Math.round(r.salud), agua_L: +r.agua.toFixed(2), lamina_mm: +r.lamina.toFixed(1), tiempo_en_rango: Math.round(r.enRango), tanque_vacio: r.tanqueVacio, condensacion_L: +r.cond.toFixed(2), drenaje_L: +r.dren.toFixed(2) }, aprobado: r.aprobado });
    if (r.aprobado) { t.aprobado = true; t.cargado = t.programa.map((b) => ({ tipo: b.tipo, p: { ...b.p } })); registrar(`STEAM: cargaste tu programa en el Arduino de riego (${t.programa.length} bloques).`, "b"); completar("T"); }
    else repintar(true);   // v2.6: se redibuja todo (el cuaderno de experimentos muestra el nuevo intento)
  }
  function graficaT(hist) {
    grafica($("st-graf-t"), { series: [{ datos: hist.map((h) => h.h), color: css("--agua"), grosor: 2.2 }, { datos: hist.map((h) => h.tIn), color: css("--coral"), eje: "der" }],
      izq: [0, 100], der: [0, 50], uIzq: "%", uDer: "°", bandas: [{ desde: 40, hasta: 80, color: css("--hoja") }], sombra: hist.map((h) => h.bomba), colorSombra: css("--agua"),
      x: (i) => hist[i] ? `D${hist[i].dia} ${String(Math.floor(hist[i].hora)).padStart(2, "0")}h` : "" });
  }
  /* El Arduino del juego ejecuta el programa aprobado (se llama desde arduino(horas) en simulacion.js en cada paso).
     v2.5 · MISMO TIEMPO QUE LA MAQUETA: el programa «lee y decide» cada 10 s de juego, igual que en el laboratorio,
     y la bomba avanza con INV.riego.avanzar() a su caudal real (L/h). Antes se revisaba cada 15 min y la bomba
     echaba una cantidad fija por ciclo. El estado de cada bomba (encendida, minutos seguidos, pulso pendiente,
     espera, fallas y bloqueo) vive en juego.riegoCtl, así que se GUARDA y se RECUPERA con la partida. */
  const CICLO_SEG = 10;
  const ctlDe = (i) => { if (!Array.isArray(juego.riegoCtl)) juego.riegoCtl = Array(8).fill(null);
    return juego.riegoCtl[i] || (juego.riegoCtl[i] = { bomba: false, minBomba: 0, pulsoSeg: 0, espera: 0, fallas: 0, bloqueado: false, avisado: false }); };
  function ejecutarPrograma(horas = 0.25) {
    const prog = st.t && st.t.cargado; if (!prog) return false;
    const riego = INV.bloques.crearControlador(prog.filter((b) => BLOQUES_RIEGO.includes(b.tipo)));
    const climaCtl = INV.bloques.crearControlador(prog.filter((b) => BLOQUES_CLIMA.includes(b.tipo)));
    const caudal = caudalBomba() * 60, comun = { Tin: juego.tIn, hora: horaDia(), caudal, tanque: juego.agua };   // la bomba del juego (L/h)
    // ventanas (una vez para todo el invernadero)
    if (prog.some((b) => BLOQUES_CLIMA.includes(b.tipo)) && tiene("cubierta")) {
      const ad = { ...comun, W: INV.sim.AGUA_UTIL, ventana: juego.ventanas ? 1 : 0 }; climaCtl(ad);
      if (!!ad.ventana !== juego.ventanas) { juego.ventanas = !!ad.ventana; if (tiene("lucarna")) juego.lucarnaAbierta = juego.ventanas; registrar(`Tu programa ${juego.ventanas ? "abrió" : "cerró"} las ventanas (${juego.tIn.toFixed(0)} °C).`, "c"); }
    }
    // riego (cada maceta tiene su propio sensor): ciclos de 10 s durante todo el paso de juego
    const ciclos = Math.max(1, Math.round(horas * 3600 / CICLO_SEG)), dtCiclo = horas * 3600 / ciclos;
    juego.plantas.forEach((p, i) => {
      if (!p || !p.viva || p.cosechando) return;
      const s = juego.suelo[i], e = ctlDe(i);
      let litros = 0;
      for (let k = 0; k < ciclos && p.viva; k++) {
        // el sensor lee la tierra en cada ciclo (ya con el agua que entró en los ciclos anteriores)
        const ad = Object.assign({ ...comun, tanque: tiene("riego") ? juego.agua : 0, W: s.humedad / 100 * INV.sim.AGUA_UTIL }, e);
        riego(ad);
        const L = INV.riego.avanzar(ad, dtCiclo, caudal, tiene("riego") ? juego.agua : 0);
        ["bomba", "minBomba", "pulsoSeg", "espera", "fallas", "bloqueado"].forEach((c) => (e[c] = ad[c]));
        e.minBombaMax = Math.max(e.minBombaMax || 0, e.minBomba);   // para las pruebas: lo más que estuvo encendida seguida
        if (L > 0) { litros += L; regarLitros(i, L, dtCiclo / 60, false); }
      }
      if (litros > 0) avisarRiego(i, litros);
      if (e.bloqueado && !e.avisado) { e.avisado = true; registrar(`⚠ Riego de la maceta ${i + 1} BLOQUEADO: la bomba pasó ${INV.riego.MAX_FALLAS} veces del tiempo máximo. Revisa el sensor, el tanque y la manguera, y rearma el riego en «STEAM → Fases → T».`, "q");
        aviso(`⚠ Riego de la maceta ${i + 1} bloqueado por seguridad. Revísalo y rearma en STEAM → T.`, "mal grande"); }
    });
    return true;
  }
  // Rearma el riego de todas las macetas bloqueadas (después de revisar la causa)
  function rearmarRiego() { (juego.riegoCtl || []).forEach((e) => { if (e) { INV.riego.rearmar(e); e.avisado = false; } }); registrar("Riego rearmado: la protección vuelve a empezar desde cero.", "b"); }
  const macetasBloqueadas = () => (juego.riegoCtl || []).map((e, i) => (e && e.bloqueado ? i + 1 : 0)).filter(Boolean);
  // Mete litros a una maceta durante «minutos» de bomba (con infiltración y charco)
  function regarLitros(i, litros, minutos = litros / caudalBomba(), avisar = true) {
    const p = juego.plantas[i], s = juego.suelo[i];
    if (!tiene("riego") || juego.agua < litros) return;
    juego.agua -= litros; juego.stats.litros += litros; aplicarAgua(s, litros, minutos); p.horasSinAgua = 0;   // v2.1: infiltración y charco
    if (avisar) avisarRiego(i, litros);
    if (aguaTotal(s) > riegoDe(p.tipo).max) { matar(p, riegoDe(p.tipo).max < 100 ? "pudricion" : "ahogada"); s.humedad = Math.min(100, s.humedad); }
  }
  // Goteo visible y un solo evento de telemetría por paso de juego (no uno por ciclo de 10 s)
  function avisarRiego(i, litros) {
    const ps = ref.goteo[i]; if (ps) { ps.emitRate = 120; luego(1.2, () => (ps.emitRate = 0)); }
    Telemetria.emitir("riego_aplicado", { maceta: i + 1, litros: +Math.min(500, litros).toFixed(2), lamina_mm: +Math.min(2000, litrosAMm(litros)).toFixed(1), metodo: "programa" });
  }

  /* ================= FASE A · Arte y diseño ================= */
  const DIA_PRUEBA = { tMin: 6, tMax: 28, nubes: 0, gMax: 900, hrMedia: 50 };
  function disenoActual() {
    return { cubierta: juego.materiales.cubierta || "polietileno", sombra: tiene("sombra") ? 0.3 : 0, orientacion: "este-oeste", color: "claro",
      ventilacionPct: Math.min(40, 15 + (tiene("lucarna") ? 15 : 0) + (tiene("ventiladores") ? 10 : 0) + (tiene("arduinoTermico") ? 5 : 0)),
      masaTermica: tiene("masaTermica"), mantaNocturna: tiene("manta") || ef("calorNoche") > 0 };
  }
  function probarA() {
    const d = disenoActual(), s = INV.sim.crear({ cultivo: "lechuga", areaSuelo: FIS.macetaM2, caudal: 80, horaInicio: 0, humedadInicial: 0.5, clima: DIA_PRUEBA, diseno: d });
    const ctrl = (x) => { const dia = INV.sim.esDeDia(x); if (dia && x.Tin > 25) x.ventana = 1; if (!dia || x.Tin < 20) x.ventana = 0; x.manta = !dia && d.mantaNocturna; if (INV.sim.humedadSuelo(x) < 45 && !(x.pulsoSeg > 0)) x.pulsoSeg = 0.4 / x.caudal * 3600; };
    INV.sim.correr(s, 1440, ctrl, 30); s.totales.tMax = -99; s.totales.tMin = 99;
    const hist = INV.sim.correr(s, 1440, ctrl, 15);
    return { d, hist, tMax: s.totales.tMax, tMin: s.totales.tMin, ok: s.totales.tMax <= 32 && s.totales.tMin >= 10 };
  }
  // Decisiones de diseño que el alumno explica (las revisa el docente con la rúbrica A-C1, A-C2 y A-C4)
  const DECISIONES_A = [["a-vent", "tu decisión de VENTILACIÓN (lucarna, ventanas, ventilador): ¿qué hace con el aire caliente y qué viste en el resultado?", "A-C1"],
    ["a-prot", "tu decisión de PROTECCIÓN (malla sombra, masa térmica, manta): ¿contra qué protege, de día o de noche?", "A-C1"],
    ["a-mat", "tus MATERIALES (cubierta, estructura): ¿por qué esos y no otros? Relaciónalo con alguna área STEAM.", "A-C2"],
    ["a-estetica", "tu intención ESTÉTICA Y FUNCIONAL (color de macetas, forma, adornos): ¿para qué y para quién lo diseñaste así?", "A-C4"]];
  function htmlA() {
    if (!st.a) st.a = { justificacion: "", entregado: false };
    const r = st.a.ultimo, d = disenoActual();
    const item = (k, txt) => `<li class="${tiene(k) ? "st-bien" : ""}">${tiene(k) ? "✓" : "○"} ${txt} ${tiene(k) ? "" : `<button class="st-enlace" data-st-construir="${k}">construir</button>`}</li>`;
    const faltan = DECISIONES_A.filter(([k]) => !EVID.explicacion(k).trim()).length;
    return cab("A", "Diseño bioclimático y entrega", "Tu invernadero se prueba en un día difícil: madrugada de 6 °C y tarde soleada de 28 °C. Debe mantenerse entre 10 y 32 °C. Escribe tu hipótesis, prueba, mejora tu diseño, compara tus intentos y explica tus decisiones.", ["L6"])
      + `<div class="st-card"><b>Tu invernadero ahora</b><small>Cubierta de ${FIS.cubiertas[d.cubierta].nombre.toLowerCase()} · ventilación ${d.ventilacionPct} % · sombra ${d.sombra * 100} % · ${d.masaTermica ? "con" : "sin"} masa térmica · ${d.mantaNocturna ? "con" : "sin"} protección nocturna</small>
        <ul class="st-checks">${item("lucarna", "Ventana cenital (efecto chimenea)")}${item("sombra", "Malla sombra (menos calor al mediodía)")}${item("masaTermica", "Masa térmica (guarda el calor del día)")}${item("manta", "Manta térmica (noches frías)")}</ul></div>
      <div class="st-card">${EVID.hipotesisHTML("A", "la temperatura máxima y mínima de tu invernadero")}<div class="acciones"><button class="boton verde peq" data-st-probar-a ${EVID.hipotesisLista("A") ? "" : "disabled"}>▶ Probar mi diseño en el día de prueba</button></div>
        ${r ? `<b>Último día de prueba</b><ul class="st-checks"><li class="${r.tMax <= 32 ? "st-bien" : "st-mal"}">${r.tMax <= 32 ? "✓" : "✗"} Máxima dentro: ${fmt(r.tMax, 1)} °C (≤ 32)</li><li class="${r.tMin >= 10 ? "st-bien" : "st-mal"}">${r.tMin >= 10 ? "✓" : "✗"} Mínima dentro: ${fmt(r.tMin, 1)} °C (≥ 10)</li></ul>
        <canvas id="st-graf-a" class="st-grafica" aria-label="Temperatura dentro y fuera en el día de prueba"></canvas><small class="st-leyenda"><i style="background:var(--coral)"></i>dentro · <i style="background:var(--suave)"></i>afuera · <i style="background:var(--hoja);opacity:.35"></i>rango 10–32 °C</small>
        <div class="acciones"><button class="boton peq" data-st-3d="a">🧊 Ver el día de prueba en 3D</button></div>` : `<small>Todavía no pruebas tu diseño.</small>`}</div>
      ${EVID.htmlExperimentos("A")}
      <div class="st-card"><b>Explica tus decisiones</b><p class="nota">No hay un mínimo de caracteres: tu docente revisa que cada decisión, su explicación y el resultado tengan relación.</p>
        ${DECISIONES_A.map(([k, q, c]) => EVID.explicacionHTML(k, q, c)).join("")}
        <div class="acciones"><small>${faltan ? `Faltan ${faltan} explicaciones.` : "✓ Todas las decisiones tienen explicación."}</small><button class="boton verde peq" data-st-entregar>📄 Entregar diseño</button></div></div>`
      + (st.a.entregado ? htmlFicha() : "");
  }
  // Corre el día de prueba con el diseño de ahora y lo guarda como experimento (con su hipótesis)
  function probarDisenoA() {
    if (!EVID.hipotesisLista("A")) { aviso("Primero escribe tu hipótesis.", "mal"); return; }
    if (!st.a) st.a = { justificacion: "", entregado: false };
    const r = probarA(); st.a.ultimo = r; const d = r.d;
    EVID.registrarExperimento({ fase: "A", que: `${FIS.cubiertas[d.cubierta].nombre}, ventilación ${d.ventilacionPct} %, sombra ${d.sombra * 100} %, ${d.masaTermica ? "con" : "sin"} masa térmica, ${d.mantaNocturna ? "con" : "sin"} manta`,
      cultivo: "lechuga", aprobado: r.ok,
      condiciones: { cubierta: d.cubierta, ventilacion_pct: d.ventilacionPct, sombra: d.sombra, masa_termica: d.masaTermica, manta_nocturna: d.mantaNocturna, orientacion: d.orientacion, color: juego.colorMacetas, clima: "día de prueba 6–28 °C" },
      metricas: { t_max: +r.tMax.toFixed(1), t_min: +r.tMin.toFixed(1) },
      textoResultado: `dentro de ${r.tMin.toFixed(1)} a ${r.tMax.toFixed(1)} °C (meta 10–32 °C)`, resumen: r.ok ? "dentro del rango" : "fuera del rango",
      serie: r.hist.map((h) => h.tIn), unidad: "temperatura dentro (°C)" });
    repintar(true);
  }
  function graficaA() {
    const r = st.a && st.a.ultimo; if (!r || !$("st-graf-a")) return;
    grafica($("st-graf-a"), { series: [{ datos: r.hist.map((h) => h.tIn), color: css("--coral"), grosor: 2.2 }, { datos: r.hist.map((h) => h.tOut), color: css("--suave"), guiones: [4, 4] }],
      izq: [0, 50], uIzq: "°", bandas: [{ desde: 10, hasta: 32, color: css("--hoja") }], x: (i) => `${String(Math.floor(r.hist[i].hora)).padStart(2, "0")}h` });
  }
  // v2.6: la fase A se completa con el diseño dentro del rango, al menos un experimento con hipótesis y las 4 decisiones
  //       explicadas. La CALIDAD de las explicaciones no se mide por su largo: la valora el docente con la rúbrica.
  function entregarA() {
    const r = st.a && st.a.ultimo, exp = EVID.experimentos("A").filter((x) => x.hipotesis);
    if (!r) { aviso("Primero prueba tu diseño (con tu hipótesis).", "mal"); return; }
    const d = r.d, textos = DECISIONES_A.map(([k]) => EVID.explicacion(k).trim()), completas = textos.every(Boolean);
    st.a.justificacion = DECISIONES_A.map(([k], i) => textos[i]).filter(Boolean).join(" · ");
    Telemetria.emitir("diseno_entregado", { orientacion: d.orientacion, cubierta: d.cubierta, ventilacion_pct: d.ventilacionPct, sombra: d.sombra, color: juego.colorMacetas, masa_termica: d.masaTermica, manta_nocturna: d.mantaNocturna,
      justificacion_caracteres: st.a.justificacion.length, t_max: +r.tMax.toFixed(1), t_min: +r.tMin.toFixed(1), aprobado: r.ok && completas && exp.length > 0 });
    if (!r.ok) { aviso("Tu invernadero todavía no mantiene 10–32 °C. Construye ventilación, sombra o protección de noche y vuelve a probar.", "mal"); return; }
    if (!exp.length) { aviso("Registra al menos un experimento con hipótesis.", "mal"); return; }
    if (!completas) { aviso("Explica las 4 decisiones de diseño antes de entregar.", "mal"); return; }
    st.a.entregado = true;
    if (typeof PLATAFORMA !== "undefined") PLATAFORMA.entregar("A");   // entrega versionada (con confirmación si hay servidor)
    completar("A");
  }
  function htmlFicha() {
    const m = st.m, s = st.s, r = st.a.ultimo, d = r.d;
    return `<article class="st-card st-ficha"><small>Ficha de entrega · ${new Date().toLocaleDateString("es-MX")} · alumno ${esc(Telemetria.alumno)}</small><b>Mi invernadero automatizado</b>
      <dl><dt>M</dt><dd>${m ? `Maceta de ${m.d} cm = ${fmt(m.area, 3)} m² · ${fmt(m.litros, 2)} L/día (${m.lamina} mm) · bomba ${m.caudal} L/h → ${Math.round(m.seg)} s` : "Sin datos de la fase M"}</dd>
      <dt>S</dt><dd>${s && s.suelo ? `Sustrato pH ${fmt(s.suelo.ph, 1)} · N ${Math.round(s.suelo.N)} · P ${Math.round(s.suelo.P)} · K ${Math.round(s.suelo.K)} (${CONFIG.cultivos[s.cultivo].nombre})` : "Sin datos de la fase S"}</dd>
      <dt>E</dt><dd>${juego.modulos} módulo(s) · ${juego.macetas.filter(Boolean).length} macetas · estructura de ${juego.materiales.estructura || "—"} · ${Object.keys(juego.construido).filter((k) => CONFIG.construccion[k]).length} construcciones</dd>
      <dt>T</dt><dd>${((st.t && st.t.cargado) || []).map((b) => esc(INV.bloques.textoPlano(b))).join("<br>") || "Sin programa cargado"}</dd>
      <dt>A</dt><dd>${FIS.cubiertas[d.cubierta].nombre} · ventilación ${d.ventilacionPct} % · sombra ${d.sombra * 100} % · ${d.masaTermica ? "con" : "sin"} masa térmica · día de prueba ${fmt(r.tMin, 1)}–${fmt(r.tMax, 1)} °C · macetas ${CONFIG.decoracion.colores[juego.colorMacetas].nombre.toLowerCase()} · ${juego.deco.length} adornos</dd>
      <dt>$</dt><dd>Nivel ${juego.nivel} · $${Math.floor(juego.dinero)} · ${juego.stats.cosechas} cosechas</dd></dl>
      <p><b>Justificación:</b> ${esc(st.a.justificacion)}</p></article>`;
  }

  /* ================= Lecciones y registro ================= */
  const aciertos = (mod) => D.lecciones.modulos.find((m) => m.id === mod).preguntas.filter((p) => st.respuestas[p.id] === p.correcta).length;
  function htmlLecciones() {
    const mods = D.lecciones.modulos, m = mods.find((x) => x.id === st.leccion);
    return `<div class="st-lecciones">${mods.map((x) => `<button class="${x.id === st.leccion ? "sel" : ""}" data-st-leccion="${x.id}"><span class="st-letra st-${x.fase}">${x.fase}</span>${x.id} · ${esc(x.titulo)} <small>${aciertos(x.id)}/${x.preguntas.length}</small></button>`).join("")}</div>
      <div class="st-card"><small>Módulo ${m.id} · Fase ${m.fase} · ${m.minutos} min</small><b class="st-titulo">${esc(m.titulo)}</b>${m.contenido.map((p) => `<p>${esc(p)}</p>`).join("")}
        <div class="st-formulas"><small>Fórmulas e ideas clave</small><ul>${m.formulas.map((f) => `<li><code>${esc(f)}</code></li>`).join("")}</ul></div></div>
      ${m.preguntas.map((p, i) => { const r = st.respuestas[p.id];
        return `<fieldset class="st-pregunta"><legend>${i + 1}. ${esc(p.enunciado)}</legend>${p.opciones.map((o, k) => `<label class="${r === k ? (k === p.correcta ? "bien" : "mal") : ""}"><input type="radio" name="st-${p.id}" data-st-preg="${p.id}" value="${k}" ${r === k ? "checked" : ""}> ${esc(o)}</label>`).join("")}
          ${r != null ? `<small class="${r === p.correcta ? "st-bien" : "st-mal"}">${r === p.correcta ? "✓ Correcto." : "✗ No es esa."} ${esc(p.explicacion)}</small>` : ""}</fieldset>`; }).join("")}
      <small>Fuentes: ${m.fuentes.map(esc).join(" · ")}</small>`;
  }
  function responder(id, k) {
    const mod = D.lecciones.modulos.find((m) => m.preguntas.some((p) => p.id === id)), p = mod.preguntas.find((x) => x.id === id);
    st.respuestas[id] = k;
    Telemetria.emitir("leccion_respondida", { modulo: mod.id, pregunta: id, respuesta: k, correcta: k === p.correcta });
    if (mod.id === "L3" && st.s && st.desbloqueadas.S && !st.completadas.S) revisarS(); else repintar(true);
  }
  function htmlRegistro() {
    const ev = Telemetria.eventos, cuenta = {}; ev.forEach((e) => (cuenta[e.tipo] = (cuenta[e.tipo] || 0) + 1));
    return `<p class="nota">Cada acción importante genera un evento con el formato de <code>telemetry.schema.json</code>. Agrega <code>?alumno=TU-ID</code> a la dirección para identificarte. Los últimos 400 eventos se guardan con tu partida en este navegador.</p>
      <div class="st-chips"><span>Alumno <b>${esc(Telemetria.alumno)}</b></span><span>Sesión <b>${Telemetria.sesion}</b></span><span>Eventos <b>${ev.length}</b></span>${Object.entries(cuenta).map(([t, n]) => `<span>${t} <b>${n}</b></span>`).join("")}</div>
      <table class="guia st-tabla"><tr><th>#</th><th>Tiempo</th><th>Fase</th><th>Tipo</th><th>Datos</th></tr>${ev.slice().reverse().slice(0, 150).map((e) => `<tr><td>${e.id.split("-")[1]}</td><td>${(e.t_ms / 1000).toFixed(0)} s</td><td>${e.fase || "—"}</td><td><code>${e.tipo}</code></td><td><code class="st-datos">${esc(JSON.stringify(e.datos))}</code></td></tr>`).join("")}</table>`;
  }

  /* ================= v2.2 · REPORTE DEL ALUMNO =================
     «¿Por qué cada pieza?»: los 8 pasos de la guía de armado, cada uno con su razón en las cinco dimensiones
     (S, T, E, A, M) y con la EVIDENCIA de lo que el estudiante hizo de verdad en el juego y en las fases.
     Se puede imprimir (o guardar como PDF), descargar como .html y lo ve el profesor en modo solo lectura. */
  const contar = (tipo) => Telemetria.eventos.filter((e) => e.tipo === tipo).length;
  const cub = () => juego.materiales.cubierta ? FIS.cubiertas[juego.materiales.cubierta] : null;
  // Para cada paso de la guía: ¿ya lo hizo? y ¿qué evidencia hay?
  const EVIDENCIA = [
    { hecho: () => tiene("cimiento") && juego.macetas.some(Boolean),
      ev: () => `${tiene("cimiento") ? "Cimiento construido" : "Sin cimiento"} · ${juego.macetas.filter(Boolean).length} maceta(s).` + (st.m && st.m.area ? ` M: maceta de ${st.m.d} cm → ${fmt(st.m.area, 3)} m² de cultivo.` : " Falta la fase M (área).") },
    { hecho: () => juego.plantas.some(Boolean) || juego.stats.cosechas > 0,
      ev: () => (st.s && st.s.suelo ? `S: sustrato corregido a pH ${fmt(st.s.suelo.ph, 1)} · N ${Math.round(st.s.suelo.N)} · P ${Math.round(st.s.suelo.P)} · K ${Math.round(st.s.suelo.K)} para ${CONFIG.cultivos[st.s.cultivo].nombre.toLowerCase()}. ` : "Falta la fase S (pH y N-P-K). ")
        + `${contar("planta_sembrada")} siembras · ${juego.stats.cosechas} cosechas · ${contar("planta_perdida")} plantas perdidas.` },
    { hecho: () => tiene("estructura") && tiene("cubierta"),
      ev: () => `Estructura de ${juego.materiales.estructura || "—"} · cubierta de ${cub() ? cub().nombre.toLowerCase() + ` (deja pasar ${Math.round(cub().tau * 100)} % de la luz, U = ${cub().U} W/m²·K, escapa ${Math.round(cub().tauIR * 100)} % del infrarrojo)` : "—"} · ${juego.modulos} módulo(s).` },
    { hecho: () => tiene("riego"),
      ev: () => `${tiene("riego") ? `Tanque de ${capAgua()} L y bomba de ${caudalBomba()} L/min` : "Sin riego"} · ${fmt(juego.stats.litros, 1)} L regados en total.` + (st.m && st.m.caudal ? ` M: bomba de ${st.m.caudal} L/h → ${Math.round(st.m.seg)} s para una lámina de ${st.m.lamina} mm.` : "") },
    { hecho: () => tiene("arduinoRiego"),
      ev: () => tiene("arduinoRiego") ? `Arduino de riego instalado (umbral ${juego.umbralRiego} %).` : "Todavía no instala el Arduino." },
    { hecho: () => tiene("arduinoRiego") || tiene("arduinoTermico"),
      ev: () => [tiene("arduinoRiego") ? `sensor de humedad YL-69 (umbral ${juego.umbralRiego} %)` : "", tiene("arduinoTermico") ? `DHT22 de temperatura (ventila arriba de ${juego.umbralTemp} °C)` : ""].filter(Boolean).join(" · ") || "Sin sensores todavía." },
    { hecho: () => tiene("arduinoRiego") || tiene("arduinoTermico"),
      ev: () => tiene("arduinoRiego") || tiene("arduinoTermico") ? "Cables de sensores y actuadores conectados a la caja del Arduino." : "Sin cableado todavía." },
    { hecho: () => !!st.completadas.T,
      ev: () => st.t && st.t.cargado ? "T: programa aprobado y cargado → " + st.t.cargado.map((b) => esc(INV.bloques.textoPlano(b))).join(" · ") : st.t && st.t.resultado ? `T: probó su programa (${Math.round(st.t.resultado.enRango)} % del tiempo en rango), aún no aprueba.` : "Falta la fase T (programa por bloques)." }
  ];
  function htmlReporte(soloDocumento) {
    const P = D.armado.pasos, fases = ORDEN.map((f) => `<span class="st-pill ${st.completadas[f] ? "hecha" : ""}"><span class="st-letra st-${f}">${f}</span>${NOMBRE[f]} ${st.completadas[f] ? "✓" : "—"}</span>`).join(" ");
    const lecc = D.lecciones.modulos.map((m) => `<tr><td>${m.id}</td><td>${esc(m.titulo)}</td><td>${aciertos(m.id)} / ${m.preguntas.length}</td></tr>`).join("");
    const entregas = (st.entregas || []).slice().reverse();
    const htmlEntregas = entregas.length ? `<div class="st-card"><b>Mis entregas</b><table class="rep-tabla"><tr><th>Versión</th><th>Fase</th><th>Fecha</th><th>Estado</th><th>Hash</th></tr>${entregas.map((e) => `<tr><td>v${e.version}</td><td>${esc(e.fase)}</td><td>${esc(new Date(e.creada).toLocaleString("es-MX"))}</td><td>${e.estado === "confirmada" ? `✓ confirmada${e.recibo ? " (servidor v" + esc(e.recibo.version_servidor) + ")" : ""}` : e.estado === "pendiente" ? "⏳ por confirmar (se reintenta)" : e.estado === "local" ? "💾 solo en este equipo" : "⚠ " + esc(e.motivo || e.estado)}</td><td><code>${esc(String(e.hash).slice(0, 12))}…</code></td></tr>`).join("")}</table></div>` : "";
    const acciones = soloDocumento ? "" : `<div class="rep-acciones"><button class="boton verde peq" data-rep-entregar>📤 Entregar avance</button><button class="boton verde peq" data-rep-imprimir>🖨 Imprimir o guardar PDF</button><button class="boton peq" data-rep-descargar>⬇ Descargar reporte (.html)</button><button class="boton peq" data-rep-exportar>💾 Exportar partida (.json)</button><button class="boton peq" data-rep-importar>📂 Importar partida</button></div>`;
    return `${acciones}<div class="st-card"><small>Reporte del alumno · ${new Date().toLocaleString("es-MX")}</small><b class="st-titulo">Alumno: ${esc(Telemetria.alumno)}</b>
        <p class="nota">Día ${diaActual()} de juego · nivel ${juego.nivel} · $${Math.floor(juego.dinero)} · ${juego.stats.cosechas} cosechas · ${Telemetria.eventos.length} eventos registrados</p>
        <div class="st-fases">${fases}</div></div>
      <div class="st-card"><b>¿Por qué cada pieza? (S · T · E · A · M)</b>
        ${P.map((p, i) => { const e = EVIDENCIA[i] || { hecho: () => false, ev: () => "" }, ok = e.hecho();
          return `<section class="rep-pieza ${ok ? "hecha" : ""}"><h4>${ok ? "✓" : "○"} Paso ${i + 1}. ${esc(p.titulo)}</h4>
            ${["S", "T", "E", "A", "M"].map((L) => `<div class="st-fila-steam"><span class="st-letra st-${L}">${L}</span><p>${esc(p[L])}</p></div>`).join("")}
            <div class="rep-evidencia"><b>Mi evidencia:</b> ${e.ev()}</div></section>`; }).join("")}</div>
      ${soloDocumento ? "" : htmlEntregas}
      ${typeof PLATAFORMA !== "undefined" ? EVID.htmlEvaluacionRecibida(PLATAFORMA.estado.evaluacion || (MODO_PROFESOR ? EVID.evalDocente() : null)) : ""}
      <div class="st-card"><b>Reto PLC y tablero de control</b>${(() => { const p = PLC.resumen(), t = TABLERO.resumen();
        return `<p>Reto PLC: ${p.pasos} de 5 pasos${p.completo ? " ✓ completo" : ""}${p.extra ? " (con el reto extra del sensor)" : ""} · últimas pruebas ${p.pruebas}.</p>${p.peldanos.length ? `<p><code>${p.peldanos.map(esc).join("<br>")}</code></p>` : ""}
          <p>Tablero: ${t.modulos.length ? t.modulos.map(esc).join(" · ") : "sin módulos"} · pruebas ${t.ok}/${t.total} · ${t.consumo.toFixed(1)} W${t.autonomia ? ` · batería ${t.autonomia.toFixed(0)} h` : ""}.</p>`; })()}</div>
      <div class="st-card"><b>Lecciones</b><table class="rep-tabla"><tr><th>Módulo</th><th>Tema</th><th>Aciertos</th></tr>${lecc}</table></div>
      <div class="st-card"><b>Mi diseño (fase A)</b>${st.a && st.a.entregado ? `<p>${esc(st.a.justificacion)}</p><small>Día de prueba: ${fmt(st.a.ultimo.tMin, 1)}–${fmt(st.a.ultimo.tMax, 1)} °C</small>` : `<p class="nota">Todavía no entrega su diseño.</p>`}</div>
      <div class="st-card"><b>Mi invernadero en números</b><table class="rep-tabla">
        <tr><td>Adentro / afuera</td><td>${fmt(juego.tIn, 1)} °C / ${fmt(juego.tOut, 1)} °C · humedad del aire ${Math.round(juego.hrIn)} %</td></tr>
        <tr><td>CO₂ del aire</td><td>${Math.round(juego.co2 ?? 420)} ppm</td></tr>
        <tr><td>Agua</td><td>${fmt(juego.stats.litros, 1)} L regados · tanque ${Math.round(juego.agua)} L · drenaje ${fmt(juego.suelo.reduce((a, s) => a + (s.drenadoL || 0), 0), 1)} L</td></tr>
        <tr><td>Suelo (promedio)</td><td>${(() => { const ms = juego.suelo.filter((s, i) => juego.macetas[i]); if (!ms.length) return "sin macetas"; const pr = (k) => ms.reduce((a, s) => a + s[k], 0) / ms.length; return `pH ${fmt(pr("ph"), 1)} · N ${Math.round(pr("N"))} · P ${Math.round(pr("P"))} · K ${Math.round(pr("K"))}`; })()}</td></tr>
        <tr><td>Construcciones</td><td>${Object.keys(juego.construido).filter((k) => juego.construido[k]).length} · ${juego.modulos} módulo(s) · ${juego.macetas.filter(Boolean).length} macetas</td></tr>
        <tr><td>Buenas prácticas</td><td>${juego.certificado ? "Certificado BPA" : `${juego.bpaDias} días sin infracciones`} · ${juego.bpaInfracciones} infracciones · ${juego.stats.quimicos} químicos</td></tr></table></div>`;
  }
  // Reporte como documento HTML independiente (para descargar o para el profesor)
  function documentoReporte() {
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Reporte · ${esc(Telemetria.alumno)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:860px;margin:24px auto;padding:0 16px;color:#22301C;background:#fff;line-height:1.45}.st-card{border:1px solid #D8DDD2;border-radius:12px;padding:12px 14px;margin:12px 0}.st-titulo{font-size:20px;display:block}.nota,small{color:#5A6650}
.st-pill{display:inline-block;border:1px solid #D8DDD2;border-radius:99px;padding:2px 10px;margin:2px;font-size:13px}.st-pill.hecha{background:#E6F7EA}.st-letra{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:6px;color:#fff;font-weight:700;margin-right:6px;font-size:12px}
.st-S{background:#2F9E58}.st-T{background:#2D7FD8}.st-E{background:#E08A1E}.st-A{background:#C2418A}.st-M{background:#7C5CD6}.st-fila-steam{display:flex;gap:8px;align-items:flex-start}.st-fila-steam p{margin:2px 0}
.rep-pieza{border-left:4px solid #D8DDD2;padding-left:10px;margin:10px 0}.rep-pieza.hecha{border-left-color:#2F9E58}.rep-pieza h4{margin:0 0 4px}.rep-evidencia{background:#EEF9F1;border-radius:8px;padding:6px 8px;margin-top:6px;font-size:14px}
.rep-tabla{width:100%;border-collapse:collapse;font-size:14px}.rep-tabla td,.rep-tabla th{padding:4px 6px;border-bottom:1px solid #E3E7DE;text-align:left}</style></head>
<body><h1>Invernadero Tycoon 3D · Reporte STEAM</h1>${htmlReporte(true)}</body></html>`;
  }
  function imprimirReporte() {
    document.body.classList.add("imprimir");
    const quitar = () => { document.body.classList.remove("imprimir"); removeEventListener("afterprint", quitar); };
    addEventListener("afterprint", quitar); setTimeout(() => { try { print(); } catch (e) {} setTimeout(quitar, 1500); }, 50);
  }

  /* ================= Pintar el cajón «STEAM» ================= */
  const HTML_FASE = { M: htmlM, S: htmlS, E: htmlE, T: htmlT, A: htmlA };
  function pintar(cuerpo, pest) {
    $("cajon-titulo").textContent = "STEAM · " + ({ fases: "Fases del proyecto", lecciones: "Lecciones", registro: "Registro (telemetría)", reporte: "Reporte del alumno", plc: "Reto PLC en 5 pasos", tablero: "Tablero de control", aprendizajes: "Aprendizajes", evaluar: "Evaluación del docente" })[st.vista];
    pest.innerHTML = [["fases", "🧭 Fases"], ["lecciones", "📘 Lecciones"], ["plc", "🔌 PLC"], ["tablero", "🗄 Tablero"], ["aprendizajes", "💡 Aprendizajes"], ["reporte", "📄 Reporte"], ["registro", "📈 Registro"]].concat(MODO_PROFESOR ? [["evaluar", "✅ Evaluar"]] : []).map(([k, t]) => `<button data-st-vista="${k}" aria-pressed="${st.vista === k}">${t}</button>`).join("");
    // si el estudiante está escribiendo, no se repinta (para no borrar lo que escribe)
    const foco = document.activeElement;
    if (cuerpo.contains(foco) && foco.matches("input:not([type=radio]), textarea") && cuerpo.dataset.vista === st.vista + st.fase) return;
    cuerpo.dataset.vista = st.vista + st.fase;
    if (st.vista === "lecciones") { cuerpo.innerHTML = htmlLecciones(); return; }
    if (st.vista === "registro") { cuerpo.innerHTML = htmlRegistro(); return; }
    if (st.vista === "reporte") { cuerpo.innerHTML = htmlReporte(false); return; }
    // v2.3: reto PLC (lógica de escalera) y tablero tipo homelab
    if (st.vista === "plc") { cuerpo.innerHTML = PLC.html(); PLC.montar(); return; }
    if (st.vista === "tablero") { cuerpo.innerHTML = TABLERO.html(); return; }
    if (st.vista === "aprendizajes") { cuerpo.innerHTML = EVID.htmlAprendizajes(); return; }
    if (st.vista === "evaluar") { cuerpo.innerHTML = EVID.htmlEvaluacion() + EVID.htmlAprendizajes(true); return; }
    cuerpo.innerHTML = `<div class="st-fases">${ORDEN.map((f, i) => `<button class="st-pill ${st.completadas[f] ? "hecha" : ""} ${st.fase === f ? "sel" : ""}" data-st-fase="${f}" ${st.desbloqueadas[f] ? "" : "disabled"} title="${st.desbloqueadas[f] ? NOMBRE[f] : "Se desbloquea al completar la fase anterior"}"><span class="st-letra st-${f}">${f}</span>${i + 1}. ${NOMBRE[f]} ${st.completadas[f] ? "✓" : st.desbloqueadas[f] ? "" : "🔒"}</button>`).join("")}</div>` + HTML_FASE[st.fase]();
    if (st.fase === "T") montarT();
    if (st.fase === "A") { graficaA(); EVID.graficarComparacion("A"); }
  }
  // clave para que el cajón se repinte solo cuando algo cambia
  const clave = () => [st.vista, st.fase, JSON.stringify(st.completadas), st.leccion, Object.keys(st.respuestas).length, st.vista === "registro" ? Telemetria.eventos.length : "",
    st.fase === "E" ? PIEZAS_E.map((x) => +x.hecho()).join("") : "", st.fase === "T" ? macetasBloqueadas().join(",") : "", st.fase === "A" ? Object.keys(juego.construido).length + juego.colorMacetas + juego.deco.length : "",
    st.vista === "plc" ? PLC.clave() : "", st.vista === "aprendizajes" ? (st.aprendizajes || []).length + "/" + (st.experimentos || []).length : "",
    ["T", "A"].includes(st.fase) ? (st.experimentos || []).length + "/" + (st.comparaciones || []).length + (EVID.hipotesisLista(st.fase) ? "h" : "") : "", st.vista === "tablero" ? TABLERO.clave() : "",
    st.vista === "reporte" ? Object.keys(juego.construido).length + "/" + juego.stats.cosechas + "/" + juego.macetas.filter(Boolean).length : ""].join("|");

  /* ---- clics y escritura dentro del cajón ---- */
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#cajon")) return;
    const b = (s) => e.target.closest(s); let x;
    if ((x = b("[data-st-vista]"))) { st.vista = x.dataset.stVista; return repintar(true); }
    // v2.2: repetición 3D de las pruebas y acciones del reporte
    if ((x = b("[data-st-3d]"))) {
      if (x.getAttribute("data-st-3d") === "t" && st.t && st.t.hist) return LAB3D.abrir(st.t.hist, { titulo: "Prueba de tu programa · 3 días en la maqueta", tipo: "t" });
      if (x.getAttribute("data-st-3d") === "a" && st.a && st.a.ultimo) return LAB3D.abrir(st.a.ultimo.hist, { titulo: "Día de prueba de tu diseño (6–28 °C)", tipo: "a" });
      return;
    }
    if (b("[data-rep-imprimir]")) return imprimirReporte();
    if (b("[data-rep-descargar]")) return descargarArchivo(`reporte-${Telemetria.alumno}.html`, documentoReporte(), "text/html");
    if (b("[data-rep-exportar]")) return exportarPartida();
    if (b("[data-rep-importar]")) return importarPartida();
    if (b("[data-rep-entregar]")) { PLATAFORMA.entregar("avance").then(() => repintar(true)); return; }
    if (cajonActual !== "steam") return;
    if ((x = b("[data-st-fase]"))) { st.fase = x.dataset.stFase; st.inicio[st.fase] = st.inicio[st.fase] || performance.now(); return repintar(true); }
    if ((x = b("[data-st-leccion]"))) { st.leccion = x.dataset.stLeccion; st.vista = "lecciones"; Telemetria.emitir("leccion_abierta", { modulo: st.leccion }); repintar(true); $("cajon-cuerpo").scrollTop = 0; return; }
    if ((x = b("[data-st-comprobar]"))) return comprobarM(x.dataset.stComprobar);
    if ((x = b("[data-st-medir]"))) return accionS("medir");
    if ((x = b("[data-st-cultivo]"))) return accionS(x.dataset.stCultivo);
    if ((x = b("[data-st-enmienda]"))) return accionS(x.dataset.stEnmienda);
    if ((x = b("[data-st-ver-e]"))) { verPasoE = +x.dataset.stVerE; return repintar(true); }
    if ((x = b("[data-st-construir]"))) { const k = x.dataset.stConstruir; construirCat = catDe(k) || "estructura"; cajonActual = null; abrirCajon("construir", k); return; }
    if ((x = b("[data-st-probar]"))) return probarT();
    if ((x = b("[data-st-entregar]"))) return entregarA();
    if (b("[data-st-probar-a]")) return probarDisenoA();
    if (b("[data-st-rearmar]")) { rearmarRiego(); return repintar(true); }
  });
  document.addEventListener("change", (e) => { const r = e.target.closest("[data-st-preg]"); if (r) responder(r.dataset.stPreg, +r.value); });
  document.addEventListener("input", (e) => {
    const x = e.target.closest("[data-borrador]"); if (!x) return;
    st.borrador[x.dataset.borrador] = x.value;
    if (x.id === "st-just") $("st-cuenta").textContent = x.value.trim().length + " caracteres";
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".st-entrada")) comprobarM(e.target.id.slice(5)); });

  /* ---- gráfica de líneas en canvas ---- */
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";
  function grafica(cv, { series, izq = [0, 100], der = null, bandas = [], sombra = null, colorSombra = "#2D9CDB", x = null, uIzq = "", uDer = "" }) {
    if (!cv) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 600, H = cv.clientHeight || 180;
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const iz = 36, de = der ? 34 : 8, ar = 8, ab = 18, n = Math.max(...series.map((s) => s.datos.length));
    const X = (i) => iz + (W - iz - de) * (n > 1 ? i / (n - 1) : 0), Y = (v, e) => { const [a, b] = e === "der" ? der : izq; return ar + (H - ar - ab) * (1 - (v - a) / (b - a)); };
    g.font = "11px 'JetBrains Mono', monospace"; g.fillStyle = css("--suave"); g.strokeStyle = "rgba(42,60,30,.12)";
    if (sombra) { g.fillStyle = colorSombra; g.globalAlpha = 0.18; sombra.forEach((on, i) => on && g.fillRect(X(i) - 1, ar, Math.max(2, (W - iz - de) / n + 1), H - ar - ab)); g.globalAlpha = 1; }
    bandas.forEach((b) => { g.fillStyle = b.color; g.globalAlpha = 0.14; g.fillRect(iz, Y(b.hasta), W - iz - de, Y(b.desde) - Y(b.hasta)); g.globalAlpha = 1; });
    g.fillStyle = css("--suave");
    for (let k = 0; k <= 4; k++) { const v = izq[0] + (izq[1] - izq[0]) * k / 4, y = Y(v); g.beginPath(); g.moveTo(iz, y); g.lineTo(W - de, y); g.stroke(); g.textAlign = "right"; g.fillText(Math.round(v) + uIzq, iz - 4, y + 4);
      if (der) { g.textAlign = "left"; g.fillText(Math.round(der[0] + (der[1] - der[0]) * k / 4) + uDer, W - de + 4, y + 4); } }
    if (x) { g.textAlign = "center"; for (let k = 0; k < 6; k++) { const i = Math.round(k * (n - 1) / 5); g.fillText(x(i), X(i), H - 4); } }
    series.forEach((s) => { g.strokeStyle = s.color; g.lineWidth = s.grosor || 1.6; g.setLineDash(s.guiones || []); g.beginPath(); s.datos.forEach((v, i) => (i ? g.lineTo(X(i), Y(v, s.eje)) : g.moveTo(X(i), Y(v, s.eje)))); g.stroke(); g.setLineDash([]); });
  }

  /* ---- candados y telemetría sobre el juego (envuelven funciones existentes) ---- */
  const envolver = (nombre, fn) => { const original = window[nombre]; window[nombre] = function (...a) { return fn(original, a, this); }; };
  envolver("sembrar", (orig, a) => {
    const ok = orig(...a); if (ok) { const p = juego.plantas[a[0]]; Telemetria.emitir("planta_sembrada", { maceta: a[0] + 1, cultivo: a[1], mutante: !!a[4], metodo: a[3] ? "dron" : "manual" }); } return ok;
  });
  envolver("construir", (orig, a) => {
    const [k] = a, antes = tiene(k), r = orig(...a);
    if (!antes && tiene(k)) { const i = PIEZAS_E.findIndex((x) => x.k === k); Telemetria.emitir("objeto_colocado", { paso: i + 1, piezas: [k], orden_correcto: i < 0 || PIEZAS_E.slice(0, i).every((x) => x.hecho()), costo: CONFIG.construccion[k].precio || 0 }); revisarE(); }
    return r;
  });
  envolver("comprarMaceta", (orig, a) => { const antes = juego.macetas[a[0]], r = orig(...a); if (!antes && juego.macetas[a[0]]) { Telemetria.emitir("objeto_colocado", { paso: 4, piezas: ["maceta"], orden_correcto: PIEZAS_E.slice(0, 3).every((x) => x.hecho()), costo: CONFIG.maceta.precio }); aplicarSustrato(); revisarE(); } return r; });
  envolver("colocarDeco", (orig, a) => { const r = orig(...a); if (r) Telemetria.emitir("objeto_colocado", { paso: 0, piezas: ["deco:" + a[0]], orden_correcto: true, costo: CONFIG.decoracion.items[a[0]].precio }); return r; });
  envolver("cosechar", (orig, a) => {
    const p = juego.plantas[a[0]], lista = p && p.viva && p.crecimiento >= 1, b0 = juego.bodega.length, c0 = juego.contratos.map((k) => k.entregadas).join();
    const r = orig(...a);
    if (r && lista) Telemetria.emitir("cosecha_realizada", { maceta: a[0] + 1, cultivo: p.tipo, salud: Math.round(p.salud), destino: p.carencia > 0 ? "sin_valor" : juego.bodega.length > b0 ? "bodega" : juego.contratos.map((k) => k.entregadas).join() !== c0 ? "pedido" : "venta" });
    return r;
  });
  envolver("matar", (orig, a) => { const p = a[0], r = orig(...a); if (!p.viva) Telemetria.emitir("planta_perdida", { maceta: p.i + 1, cultivo: p.tipo, causa: a[1] }); return r; });
  envolver("corregirPh", (orig, a) => { const s = juego.suelo[a[0]], antes = s.ph, r = orig(...a); if (s.ph !== antes) Telemetria.emitir("ciencia_intento", { accion: antes < 6.5 ? "cal" : "azufre", ph: s.ph, n: Math.round(s.N), p: Math.round(s.P), k: Math.round(s.K), ph_en_rango: s.ph >= 6 && s.ph <= 7, npk_en_rango: s.nutrientes >= 40, maceta: a[0] + 1 }); return r; });
  envolver("nuevoJuego", (orig, a) => { const r = orig(...a); aplicarSustrato(); return r; });

  setInterval(revisarE, 1000);
  Telemetria.emitir("sesion_iniciada", { version: D.manifiesto.version, motor: "Babylon.js " + BABYLON.Engine.Version, pantalla: `${innerWidth}×${innerHeight}` });
  Telemetria.emitir("fase_desbloqueada", { fase: "M" });

  // v2.4 · Partida nueva: las fases, respuestas, borradores y programas vuelven al inicio.
  // Los objetos que otros módulos ya tienen (completadas, desbloqueadas, inicio) se vacían sin reemplazarlos.
  function reiniciar() {
    ["desbloqueadas", "completadas", "inicio", "respuestas", "borrador", "explicaciones"].forEach((k) => Object.keys(st[k]).forEach((x) => delete st[k][x]));
    Object.assign(st, { experimentos: [], comparaciones: [], aprendizajes: [], entregas: [] });   // v2.6: evidencias de la partida nueva
    st.desbloqueadas.M = true; st.inicio.M = performance.now();
    Object.assign(st, { vista: "fases", fase: "M", leccion: "L1", m: null, s: null, t: null, a: null });
    juego.riegoCtl = Array(8).fill(null);                              // estado interno del controlador de riego
    verPasoE = 0;
    Telemetria.emitir("sesion_iniciada", { version: D.manifiesto.version, motor: "Babylon.js " + BABYLON.Engine.Version, pantalla: `${innerWidth}×${innerHeight}` });
    Telemetria.emitir("fase_desbloqueada", { fase: "M" });
  }
  return { pintar, clave, abrir, faseActual, ejecutarPrograma, reiniciar, rearmarRiego, macetasBloqueadas, completadas: st.completadas, programa: () => st.t && st.t.cargado, reporte: documentoReporte, _st: st };
})();
