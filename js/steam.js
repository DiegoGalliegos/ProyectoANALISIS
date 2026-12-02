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
  const azar = (l) => l[Math.floor(Math.random() * l.length)];
  const st = { desbloqueadas: { M: true }, completadas: {}, inicio: { M: performance.now() }, vista: "fases", fase: "M", leccion: "L1", respuestas: {}, borrador: {}, m: null, s: null, t: null, a: null };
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
    const d = Math.round(Math.sqrt(FIS.macetaM2 / Math.PI) * 200), lamina = azar([4, 5, 6]), caudal = azar([60, 80, 120]);   // llanta del juego (~70 cm)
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
      + PROB.map((p, i) => { const ok = m.ok[p.k], bloq = i > 0 && !m.ok[PROB[i - 1].k];
        return `<div class="st-card ${ok ? "hecho" : ""} ${bloq ? "bloq" : ""}"><small>Problema ${i + 1} de 3</small><p>${p.preg(m)}</p>${ok ? `<b class="st-bien">✓ ${fmt(p.esp(m), p.dec)} ${p.u}</b>`
          : bloq ? `<small>🔒 Resuelve primero el problema ${i}.</small>`
          : `<div class="acciones"><input class="st-entrada" id="st-r-${p.k}" data-borrador="m-${p.k}" inputmode="decimal" placeholder="Tu respuesta" value="${esc(st.borrador["m-" + p.k] || "")}" aria-label="Respuesta en ${p.u}"><span>${p.u}</span><button class="boton verde peq" data-st-comprobar="${p.k}">Comprobar</button></div>
             ${m.intentos[p.k] ? `<small class="st-mal">✗ Aún no (intento ${m.intentos[p.k]}). Pista: ${p.pista(m)}</small>` : ""}`}</div>`; }).join("")
      + (st.completadas.M ? `<div class="st-card hecho"><b>Tus datos de diseño</b><p>Área ${fmt(m.area, 3)} m² por maceta · ${fmt(m.litros, 2)} L/día (${m.lamina} mm) · bomba de ${m.caudal} L/h → ${Math.round(m.seg)} s de riego. La bomba de ${m.caudal} L/h se usa en la fase T.</p></div>` : "");
  }
  function comprobarM(k) {
    const m = st.m, p = PROB.find((x) => x.k === k), r = num($("st-r-" + k).value), e = p.esp(m);
    m.intentos[k] = (m.intentos[k] || 0) + 1;
    const ok = r != null && Math.abs(r - e) <= Math.max(e * p.tol, k === "area" ? 0.003 : 0.02);
    Telemetria.emitir("matematicas_intento", { problema: k, respuesta: r, esperado: +e.toFixed(4), unidad: p.u, correcto: ok, intento: m.intentos[k] });
    if (ok) { m.ok[k] = true; aviso("¡Correcto!", "bien"); }
    if (PROB.every((x) => m.ok[x.k])) completar("M"); else repintar(true);
  }

  /* ================= FASE S · Ciencia ================= */
  const CULTIVOS_S = ["rabano", "lechuga", "albahaca"];
  function prepararS() {
    if (st.s) return;
    const bajo = () => Math.round(12 + Math.random() * 18), medio = () => Math.round(45 + Math.random() * 12);
    st.s = { cultivo: "rabano", medido: false, suelo: { ph: azar([5.1, 5.4, 7.9, 8.1]), N: bajo(), P: medio(), K: azar([bajo(), medio()]) }, acciones: 0 };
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
      <div class="st-card"><div class="acciones"><button class="boton verde peq" data-st-probar>▶ Probar 3 días en la maqueta</button></div>
        <small>Para aprobar: salud de la planta ≥ 70 %, humedad 40–80 % al menos el 70 % del tiempo, el bidón no se vacía y hay una regla que apaga el riego.</small>
        <div id="st-res">${t.resultado ? htmlResT(t.resultado) : ""}</div><canvas id="st-graf-t" class="st-grafica" aria-label="Humedad y temperatura en la prueba"></canvas>
        <small class="st-leyenda"><i style="background:var(--agua)"></i>humedad del suelo · <i style="background:var(--coral)"></i>temperatura dentro · <i style="background:var(--hoja);opacity:.35"></i>rango 40–80 %</small></div>
      <div class="st-card"><b>El mismo programa en código Arduino</b><pre class="st-codigo" id="st-codigo"></pre></div>`
      + (st.completadas.T ? `<div class="st-card hecho"><b>✓ Programa cargado</b><p>El Arduino de riego de tu invernadero ya sigue estas reglas (puedes verlo en el diario).</p></div>` : "");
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
    INV.bloques.editor(caja, st.t.programa, cod); cod(); if (st.t.hist) graficaT(st.t.hist);
  }
  function probarT() {
    const t = st.t, sc = st.s || { cultivo: "rabano", suelo: undefined };
    const s = INV.sim.crear({ cultivo: "lechuga", areaSuelo: st.m ? st.m.area : FIS.macetaM2, caudal: st.m ? st.m.caudal : 80, suelo: sc.suelo, horaInicio: 6, humedadInicial: 0.42 });
    const hist = INV.sim.correr(s, 3 * 24 * 60, INV.bloques.crearControlador(t.programa), 20), T = s.totales, tipos = t.programa.map((b) => b.tipo);
    const logica = tipos.includes("regar") || (tipos.includes("encender") && (tipos.includes("apagar") || tipos.includes("maximo")));
    const r = { salud: s.salud, enRango: T.minEnRango / T.minutos * 100, tanqueVacio: T.tanqueVacio, tanque: s.tanque, agua: T.riegoL, lamina: T.riegoL / s.areaSuelo, et: T.etL, cond: T.condL, dren: T.drenL, tMax: T.tMax, tMin: T.tMin, logica };
    r.aprobado = r.salud >= 70 && r.enRango >= 70 && !r.tanqueVacio && logica;
    t.resultado = r; t.hist = hist;
    Telemetria.emitir("programa_ejecutado", { bloques: t.programa.map(INV.bloques.textoPlano), dias: 3, resultado: { salud: Math.round(r.salud), agua_L: +r.agua.toFixed(2), lamina_mm: +r.lamina.toFixed(1), tiempo_en_rango: Math.round(r.enRango), tanque_vacio: r.tanqueVacio, condensacion_L: +r.cond.toFixed(2), drenaje_L: +r.dren.toFixed(2) }, aprobado: r.aprobado });
    if (r.aprobado) { t.aprobado = true; t.cargado = t.programa.map((b) => ({ tipo: b.tipo, p: { ...b.p } })); registrar(`STEAM: cargaste tu programa en el Arduino de riego (${t.programa.length} bloques).`, "b"); completar("T"); }
    else { $("st-res").innerHTML = htmlResT(r); graficaT(hist); }
  }
  function graficaT(hist) {
    grafica($("st-graf-t"), { series: [{ datos: hist.map((h) => h.h), color: css("--agua"), grosor: 2.2 }, { datos: hist.map((h) => h.tIn), color: css("--coral"), eje: "der" }],
      izq: [0, 100], der: [0, 50], uIzq: "%", uDer: "°", bandas: [{ desde: 40, hasta: 80, color: css("--hoja") }], sombra: hist.map((h) => h.bomba), colorSombra: css("--agua"),
      x: (i) => hist[i] ? `D${hist[i].dia} ${String(Math.floor(hist[i].hora)).padStart(2, "0")}h` : "" });
  }
  // El Arduino del juego ejecuta el programa aprobado (se llama desde arduino() en simulacion.js cada 15 min de juego)
  const estadoBomba = {};
  function ejecutarPrograma() {
    const prog = st.t && st.t.cargado; if (!prog) return false;
    const riego = INV.bloques.crearControlador(prog.filter((b) => BLOQUES_RIEGO.includes(b.tipo)));
    const climaCtl = INV.bloques.crearControlador(prog.filter((b) => BLOQUES_CLIMA.includes(b.tipo)));
    const caudal = st.m ? st.m.caudal : 80, comun = { Tin: juego.tIn, hora: horaDia(), caudal, tanque: juego.agua };
    // ventanas (una vez para todo el invernadero)
    if (prog.some((b) => BLOQUES_CLIMA.includes(b.tipo)) && tiene("cubierta")) {
      const ad = { ...comun, W: INV.sim.AGUA_UTIL, ventana: juego.ventanas ? 1 : 0 }; climaCtl(ad);
      if (!!ad.ventana !== juego.ventanas) { juego.ventanas = !!ad.ventana; if (tiene("lucarna")) juego.lucarnaAbierta = juego.ventanas; registrar(`Tu programa ${juego.ventanas ? "abrió" : "cerró"} las ventanas (${juego.tIn.toFixed(0)} °C).`, "c"); }
    }
    // riego (cada maceta tiene su propio sensor)
    juego.plantas.forEach((p, i) => {
      if (!p || !p.viva || p.cosechando) return;
      const s = juego.suelo[i], e = estadoBomba[i] || (estadoBomba[i] = { bomba: false, minBomba: 0 });
      const ad = { ...comun, W: s.humedad / 100 * INV.sim.AGUA_UTIL, bomba: e.bomba, pulsoSeg: 0, minBomba: e.minBomba };
      riego(ad);
      let litros = 0;
      if (ad.pulsoSeg > 0) litros = ad.pulsoSeg * caudal / 3600;                       // «regar N litros por caudal»
      else if (ad.bomba) litros = Math.min(CONFIG.agua.goteo, caudal * 0.25 / 8);       // bomba encendida: un goteo por ciclo
      e.bomba = ad.bomba && !(ad.pulsoSeg > 0); e.minBomba = e.bomba ? e.minBomba + 15 : 0;
      if (litros > 0) regarLitros(i, litros);
    });
    return true;
  }
  function regarLitros(i, litros) {
    const p = juego.plantas[i], s = juego.suelo[i];
    if (!tiene("riego") || juego.agua < litros) return;
    juego.agua -= litros; juego.stats.litros += litros; aplicarAgua(s, litros, litros / caudalBomba()); p.horasSinAgua = 0;   // v2.1: infiltración y charco
    const ps = ref.goteo[i]; if (ps) { ps.emitRate = 120; luego(1.2, () => (ps.emitRate = 0)); }
    Telemetria.emitir("riego_aplicado", { maceta: i + 1, litros: +litros.toFixed(2), lamina_mm: +litrosAMm(litros).toFixed(1), metodo: "programa" });
    if (aguaTotal(s) > riegoDe(p.tipo).max) { matar(p, riegoDe(p.tipo).max < 100 ? "pudricion" : "ahogada"); s.humedad = Math.min(100, s.humedad); }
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
  function htmlA() {
    if (!st.a) st.a = { justificacion: "", entregado: false };
    const r = probarA(), d = r.d; st.a.ultimo = r;
    const item = (k, txt) => `<li class="${tiene(k) ? "st-bien" : ""}">${tiene(k) ? "✓" : "○"} ${txt} ${tiene(k) ? "" : `<button class="st-enlace" data-st-construir="${k}">construir</button>`}</li>`;
    return cab("A", "Diseño bioclimático y entrega", "Tu invernadero se prueba en un día difícil: madrugada de 6 °C y tarde soleada de 28 °C. Debe mantenerse entre 10 y 32 °C sin gastar de más. Mejóralo construyendo, explica tus decisiones y entrega tu ficha.", ["L6"])
      + `<div class="st-card"><b>Tu invernadero ahora</b><small>Cubierta de ${FIS.cubiertas[d.cubierta].nombre.toLowerCase()} · ventilación ${d.ventilacionPct} % · sombra ${d.sombra * 100} % · ${d.masaTermica ? "con" : "sin"} masa térmica · ${d.mantaNocturna ? "con" : "sin"} protección nocturna</small>
        <ul class="st-checks">${item("lucarna", "Ventana cenital (efecto chimenea)")}${item("sombra", "Malla sombra (menos calor al mediodía)")}${item("masaTermica", "Masa térmica (guarda el calor del día)")}${item("manta", "Manta térmica (noches frías)")}</ul></div>
      <div class="st-card"><b>Día de prueba</b><ul class="st-checks"><li class="${r.tMax <= 32 ? "st-bien" : "st-mal"}">${r.tMax <= 32 ? "✓" : "✗"} Máxima dentro: ${fmt(r.tMax, 1)} °C (≤ 32)</li><li class="${r.tMin >= 10 ? "st-bien" : "st-mal"}">${r.tMin >= 10 ? "✓" : "✗"} Mínima dentro: ${fmt(r.tMin, 1)} °C (≥ 10)</li></ul>
        <canvas id="st-graf-a" class="st-grafica" aria-label="Temperatura dentro y fuera en el día de prueba"></canvas><small class="st-leyenda"><i style="background:var(--coral)"></i>dentro · <i style="background:var(--suave)"></i>afuera · <i style="background:var(--hoja);opacity:.35"></i>rango 10–32 °C</small>
        <div class="acciones"><button class="boton peq" data-st-3d="a">🧊 Ver el día de prueba en 3D</button></div></div>
      <div class="st-card"><b>Arte</b><small>Color de macetas: ${CONFIG.decoracion.colores[juego.colorMacetas].nombre} · adornos colocados: ${juego.deco.length} (atractivo ${atractivo()}). Cámbialos en «Construir → Decoración».</small></div>
      <div class="st-card"><label for="st-just"><b>Justifica tu diseño</b> (mínimo 80 caracteres): ¿por qué esa ventilación, sombra y protección de noche? Relaciónalo con S, T, E, A o M.</label>
        <textarea id="st-just" rows="4" data-borrador="a-just">${esc(st.borrador["a-just"] || st.a.justificacion)}</textarea><div class="acciones"><small id="st-cuenta">${(st.borrador["a-just"] || "").trim().length} caracteres</small><button class="boton verde peq" data-st-entregar>📄 Entregar diseño</button></div></div>`
      + (st.a.entregado ? htmlFicha() : "");
  }
  function graficaA() {
    const r = st.a && st.a.ultimo; if (!r || !$("st-graf-a")) return;
    grafica($("st-graf-a"), { series: [{ datos: r.hist.map((h) => h.tIn), color: css("--coral"), grosor: 2.2 }, { datos: r.hist.map((h) => h.tOut), color: css("--suave"), guiones: [4, 4] }],
      izq: [0, 50], uIzq: "°", bandas: [{ desde: 10, hasta: 32, color: css("--hoja") }], x: (i) => `${String(Math.floor(r.hist[i].hora)).padStart(2, "0")}h` });
  }
  function entregarA() {
    const just = (st.borrador["a-just"] || "").trim(), r = st.a.ultimo, d = r.d, ok = r.ok && just.length >= 80;
    st.a.justificacion = just;
    Telemetria.emitir("diseno_entregado", { orientacion: d.orientacion, cubierta: d.cubierta, ventilacion_pct: d.ventilacionPct, sombra: d.sombra, color: juego.colorMacetas, masa_termica: d.masaTermica, manta_nocturna: d.mantaNocturna,
      justificacion_caracteres: just.length, t_max: +r.tMax.toFixed(1), t_min: +r.tMin.toFixed(1), aprobado: ok });
    if (!r.ok) { aviso("Tu invernadero todavía no mantiene 10–32 °C. Construye ventilación, sombra o protección de noche.", "mal"); return; }
    if (just.length < 80) { aviso(`Tu justificación tiene ${just.length} caracteres; escribe al menos 80.`, "mal"); return; }
    st.a.entregado = true; completar("A");
  }
  function htmlFicha() {
    const m = st.m, s = st.s, r = st.a.ultimo, d = r.d;
    return `<article class="st-card st-ficha"><small>Ficha de entrega · ${new Date().toLocaleDateString("es-MX")} · alumno ${esc(Telemetria.alumno)}</small><b>Mi invernadero automatizado</b>
      <dl><dt>M</dt><dd>Maceta de ${m.d} cm = ${fmt(m.area, 3)} m² · ${fmt(m.litros, 2)} L/día (${m.lamina} mm) · bomba ${m.caudal} L/h → ${Math.round(m.seg)} s</dd>
      <dt>S</dt><dd>Sustrato pH ${fmt(s.suelo.ph, 1)} · N ${Math.round(s.suelo.N)} · P ${Math.round(s.suelo.P)} · K ${Math.round(s.suelo.K)} (${CONFIG.cultivos[s.cultivo].nombre})</dd>
      <dt>E</dt><dd>${juego.modulos} módulo(s) · ${juego.macetas.filter(Boolean).length} macetas · estructura de ${juego.materiales.estructura || "—"} · ${Object.keys(juego.construido).filter((k) => CONFIG.construccion[k]).length} construcciones</dd>
      <dt>T</dt><dd>${(st.t.cargado || []).map((b) => esc(INV.bloques.textoPlano(b))).join("<br>")}</dd>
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
    const acciones = soloDocumento ? "" : `<div class="rep-acciones"><button class="boton verde peq" data-rep-imprimir>🖨 Imprimir o guardar PDF</button><button class="boton peq" data-rep-descargar>⬇ Descargar reporte (.html)</button><button class="boton peq" data-rep-exportar>💾 Exportar partida (.json)</button><button class="boton peq" data-rep-importar>📂 Importar partida</button></div>`;
    return `${acciones}<div class="st-card"><small>Reporte del alumno · ${new Date().toLocaleString("es-MX")}</small><b class="st-titulo">Alumno: ${esc(Telemetria.alumno)}</b>
        <p class="nota">Día ${diaActual()} de juego · nivel ${juego.nivel} · $${Math.floor(juego.dinero)} · ${juego.stats.cosechas} cosechas · ${Telemetria.eventos.length} eventos registrados</p>
        <div class="st-fases">${fases}</div></div>
      <div class="st-card"><b>¿Por qué cada pieza? (S · T · E · A · M)</b>
        ${P.map((p, i) => { const e = EVIDENCIA[i] || { hecho: () => false, ev: () => "" }, ok = e.hecho();
          return `<section class="rep-pieza ${ok ? "hecha" : ""}"><h4>${ok ? "✓" : "○"} Paso ${i + 1}. ${esc(p.titulo)}</h4>
            ${["S", "T", "E", "A", "M"].map((L) => `<div class="st-fila-steam"><span class="st-letra st-${L}">${L}</span><p>${esc(p[L])}</p></div>`).join("")}
            <div class="rep-evidencia"><b>Mi evidencia:</b> ${e.ev()}</div></section>`; }).join("")}</div>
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
    $("cajon-titulo").textContent = "STEAM · " + ({ fases: "Fases del proyecto", lecciones: "Lecciones", registro: "Registro (telemetría)", reporte: "Reporte del alumno" })[st.vista];
    pest.innerHTML = [["fases", "🧭 Fases"], ["lecciones", "📘 Lecciones"], ["reporte", "📄 Reporte"], ["registro", "📈 Registro"]].map(([k, t]) => `<button data-st-vista="${k}" aria-pressed="${st.vista === k}">${t}</button>`).join("");
    // si el estudiante está escribiendo, no se repinta (para no borrar lo que escribe)
    const foco = document.activeElement;
    if (cuerpo.contains(foco) && foco.matches("input:not([type=radio]), textarea") && cuerpo.dataset.vista === st.vista + st.fase) return;
    cuerpo.dataset.vista = st.vista + st.fase;
    if (st.vista === "lecciones") { cuerpo.innerHTML = htmlLecciones(); return; }
    if (st.vista === "registro") { cuerpo.innerHTML = htmlRegistro(); return; }
    if (st.vista === "reporte") { cuerpo.innerHTML = htmlReporte(false); return; }
    cuerpo.innerHTML = `<div class="st-fases">${ORDEN.map((f, i) => `<button class="st-pill ${st.completadas[f] ? "hecha" : ""} ${st.fase === f ? "sel" : ""}" data-st-fase="${f}" ${st.desbloqueadas[f] ? "" : "disabled"} title="${st.desbloqueadas[f] ? NOMBRE[f] : "Se desbloquea al completar la fase anterior"}"><span class="st-letra st-${f}">${f}</span>${i + 1}. ${NOMBRE[f]} ${st.completadas[f] ? "✓" : st.desbloqueadas[f] ? "" : "🔒"}</button>`).join("")}</div>` + HTML_FASE[st.fase]();
    if (st.fase === "T") montarT();
    if (st.fase === "A") graficaA();
  }
  // clave para que el cajón se repinte solo cuando algo cambia
  const clave = () => [st.vista, st.fase, JSON.stringify(st.completadas), st.leccion, Object.keys(st.respuestas).length, st.vista === "registro" ? Telemetria.eventos.length : "",
    st.fase === "E" ? PIEZAS_E.map((x) => +x.hecho()).join("") : "", st.fase === "A" ? Object.keys(juego.construido).length + juego.colorMacetas + juego.deco.length : "",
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
  envolver("nuevoJuego", (orig, a) => { const r = orig(...a); aplicarSustrato(); Object.keys(estadoBomba).forEach((k) => delete estadoBomba[k]); return r; });

  setInterval(revisarE, 1000);
  Telemetria.emitir("sesion_iniciada", { version: D.manifiesto.version, motor: "Babylon.js " + BABYLON.Engine.Version, pantalla: `${innerWidth}×${innerHeight}` });
  Telemetria.emitir("fase_desbloqueada", { fase: "M" });

  return { pintar, clave, abrir, faseActual, ejecutarPrograma, completadas: st.completadas, programa: () => st.t && st.t.cargado, reporte: documentoReporte, _st: st };
})();
