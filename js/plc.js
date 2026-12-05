/* Invernadero Tycoon 3D · js/plc.js
   v2.3 · RETO PLC «Tu primer programa en 5 pasos» (STEAM → 🔌 PLC)
   Idea tomada de los tutoriales de PLC industriales: se programa una máquina simulada con lógica de
   escalera (ladder), con botón de marcha, botón de paro, luz piloto y pruebas automáticas.
   Aquí la «máquina» es el riego de una maceta vista en 2-D:
     Paso 1 · abrir la maceta en 2-D            Paso 2 · abrir el simulador PLC (entradas y salidas)
     Paso 3 · primer peldaño: presionas Marcha → la bomba corre; sueltas → se detiene
     Paso 4 · enclavar la señal (enclavamiento), agregar Paro y luz piloto
     Paso 5 · correr las pruebas automáticas (incluye paro de emergencia; el sensor de humedad es reto extra)
   Lógica de escalera: cada PELDAÑO tiene ramas en paralelo (O lógico), contactos en serie (Y lógico) y una bobina.
   Contacto normalmente abierto  | |  = pasa si la señal vale 1.   Contacto normalmente cerrado |/| = pasa si vale 0.
   El PLC lee las entradas, resuelve los peldaños de arriba hacia abajo y escribe las salidas (ciclo de escaneo).
   Script clásico: lo usa steam.js (pestaña «PLC»). El estado se guarda en juego.plc (autoguardado). */
"use strict";
const PLC = (() => {
  // Señales: entradas (I) del tablero y salidas o marcas (Q) del PLC
  const SEN = {
    M: { nombre: "Marcha", dir: "I0.0", tipo: "entrada", ayuda: "botón verde, solo mientras lo presionas" },
    P: { nombre: "Paro", dir: "I0.1", tipo: "entrada", ayuda: "botón rojo; vale 1 mientras lo presionas" },
    E: { nombre: "Emergencia", dir: "I0.2", tipo: "entrada", ayuda: "hongo rojo: se queda presionado hasta que lo sueltas" },
    S: { nombre: "Tierra seca", dir: "I0.3", tipo: "entrada", ayuda: "sensor YL-69: vale 1 si la humedad baja de 45 %" },
    B: { nombre: "Bomba", dir: "Q0.0", tipo: "salida", ayuda: "salida al relé de la bomba" },
    L: { nombre: "Piloto", dir: "Q0.1", tipo: "salida", ayuda: "luz verde del tablero" }
  };
  const ARDUINO = { M: "marcha", P: "paro", E: "emergencia", S: "tierraSeca", B: "bomba", L: "piloto" };
  const OPCIONES = [["", "— vacío —"]].concat(Object.keys(SEN).flatMap((k) => [[k, `| | ${SEN[k].nombre} (${SEN[k].dir})`], ["!" + k, `|/| ${SEN[k].nombre} (${SEN[k].dir})`]]));
  const nuevoPeldano = () => ({ a: ["", ""], b: [""], serie: ["", "", ""], bobina: "B" });
  const estado = () => { if (!juego.plc) juego.plc = { pasos: {}, peldanos: [nuevoPeldano()], pruebas: null, completo: false, extra: false }; return juego.plc; };

  /* ---- evaluación del programa (un ciclo de escaneo) ---- */
  const contacto = (c, m) => (c[0] === "!" ? !m[c.slice(1)] : !!m[c]);
  function escanear(peldanos, m) {
    for (const r of peldanos) {
      const ramas = [r.a, r.b].map((x) => x.filter(Boolean)).filter((x) => x.length);
      const paralelo = ramas.length ? ramas.some((x) => x.every((c) => contacto(c, m))) : true;
      const serie = r.serie.filter(Boolean).every((c) => contacto(c, m));
      const hayAlgo = ramas.length || r.serie.some(Boolean);
      if (r.bobina) m[r.bobina] = hayAlgo && paralelo && serie;   // la salida se escribe en el momento (como un PLC real)
    }
    return m;
  }
  // Texto del peldaño, por ejemplo:  ( | | Marcha  O  | | Bomba )  Y  |/| Paro  →  ( Bomba )
  const txtC = (c) => (c[0] === "!" ? "|/| " : "| | ") + SEN[c.replace("!", "")].nombre;
  function textoPeldano(r) {
    const ramas = [r.a, r.b].map((x) => x.filter(Boolean)).filter((x) => x.length);
    const par = ramas.map((x) => x.map(txtC).join(" Y ")).join("  O  "), ser = r.serie.filter(Boolean).map(txtC).join(" Y ");
    return `${ramas.length > 1 ? "( " + par + " )" : par}${par && ser ? "  Y  " : ""}${ser}  →  ( ${SEN[r.bobina].nombre} )`;
  }
  // El mismo programa en C para Arduino
  function aArduino(peldanos) {
    const ex = (c) => (c[0] === "!" ? "!" : "") + ARDUINO[c.replace("!", "")];
    return peldanos.map((r) => {
      const ramas = [r.a, r.b].map((x) => x.filter(Boolean)).filter((x) => x.length);
      const par = ramas.map((x) => x.map(ex).join(" && ")).map((t, _, l) => (l.length > 1 ? `(${t})` : t)).join(" || ");
      const ser = r.serie.filter(Boolean).map(ex).join(" && ");
      const expr = [par && ramas.length > 1 ? `(${par})` : par, ser].filter(Boolean).join(" && ") || "false";
      return `${ARDUINO[r.bobina]} = ${expr};`;
    }).join("\n");
  }

  /* ---- pruebas automáticas: secuencias de entradas y lo que deben hacer las salidas ---- */
  const PRUEBAS = {
    marcha: { t: "Presionar Marcha enciende la bomba", pasos: [[{ M: 1 }, { B: 1 }]] },
    soltarApaga: { t: "Soltar Marcha apaga la bomba (paso 3: todavía sin enclavar)", pasos: [[{ M: 1 }, { B: 1 }], [{ M: 0 }, { B: 0 }]] },
    enclava: { t: "Al soltar Marcha la bomba sigue encendida (enclavamiento)", pasos: [[{ M: 1 }, { B: 1 }], [{ M: 0 }, { B: 1 }]] },
    paro: { t: "Paro apaga la bomba y se queda apagada al soltarlo", pasos: [[{ M: 1 }, {}], [{ M: 0 }, { B: 1 }], [{ P: 1 }, { B: 0 }], [{ P: 0 }, { B: 0 }]] },
    paroGana: { t: "Si presionas Marcha y Paro al mismo tiempo, gana Paro (seguridad)", pasos: [[{ M: 1, P: 1 }, { B: 0 }]] },
    piloto: { t: "La luz piloto se enciende y se apaga con la bomba", pasos: [[{ M: 1 }, { B: 1, L: 1 }], [{ M: 0 }, { L: 1 }], [{ P: 1 }, { B: 0, L: 0 }]] },
    emergencia: { t: "Emergencia apaga todo y no deja arrancar", pasos: [[{ M: 1 }, {}], [{ M: 0 }, { B: 1 }], [{ E: 1 }, { B: 0, L: 0 }], [{ M: 1 }, { B: 0 }]] },
    sensor: { t: "Reto extra: con la tierra mojada no arranca; con la tierra seca, sí", pasos: [[{ S: 0, M: 1 }, { B: 0 }], [{ M: 0 }, {}], [{ S: 1, M: 1 }, { B: 1 }]] }
  };
  const PRUEBAS_PASO = { 3: ["marcha", "soltarApaga"], 4: ["marcha", "enclava", "paro", "paroGana", "piloto"], 5: ["marcha", "enclava", "paro", "paroGana", "piloto", "emergencia"] };
  function correrPrueba(peldanos, id) {
    const pr = PRUEBAS[id], m = { M: 0, P: 0, E: 0, S: 1, B: 0, L: 0 };
    for (let k = 0; k < pr.pasos.length; k++) {
      const [entra, espera] = pr.pasos[k]; Object.assign(m, entra);
      escanear(peldanos, m); escanear(peldanos, m);              // dos ciclos de escaneo
      for (const [s, v] of Object.entries(espera)) if (+!!m[s] !== v) return { ok: false, detalle: `En el paso ${k + 1} se esperaba ${SEN[s].nombre} = ${v} y quedó ${+!!m[s]}.` };
    }
    return { ok: true };
  }

  /* ---- simulación 2-D en vivo ---- */
  const V = { m: { M: 0, P: 0, E: 0, S: 1, B: 0, L: 0 }, hum: 40, raf: 0, ultimo: 0, gotas: [] };
  function cicloVivo(ahora) {
    const cv = $("plc-cv"); if (!cv) { V.raf = 0; return; }
    const dt = Math.min(0.1, (ahora - (V.ultimo || ahora)) / 1000); V.ultimo = ahora;
    // física sencilla: la tierra se seca 1.5 %/s y la bomba la moja 7 %/s
    V.hum = clamp(V.hum + (V.m.B ? 7 : -1.5) * dt, 0, 100); V.m.S = V.hum < 45 ? 1 : 0;
    escanear(estado().peldanos, V.m);
    if (V.m.B && Math.random() < dt * 25) V.gotas.push({ y: 0, x: Math.random() * 20 - 10 });
    V.gotas.forEach((g) => (g.y += dt * 220)); V.gotas = V.gotas.filter((g) => g.y < 70);
    dibujar(cv); pintarES();
    V.raf = requestAnimationFrame(cicloVivo);
  }
  function dibujar(cv) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 520, H = cv.clientHeight || 230;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const css = (n, d) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
    // tanque
    g.fillStyle = "#2F6FC2"; g.globalAlpha = 0.25; g.fillRect(20, 60, 70, 140); g.globalAlpha = 1; g.strokeStyle = "#2F6FC2"; g.strokeRect(20, 60, 70, 140);
    g.fillStyle = "#3E9BE0"; g.fillRect(22, 110, 66, 88);
    // bomba (gira cuando está encendida)
    g.save(); g.translate(130, 185); g.fillStyle = V.m.B ? "#2C8E5A" : "#6B7480"; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill();
    g.rotate(V.m.B ? performance.now() / 120 : 0); g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(0, -9); g.lineTo(0, 9); g.stroke(); g.restore();
    g.fillStyle = css("--tinta", "#22301C"); g.font = "12px sans-serif"; g.fillText("Bomba", 110, 216);
    // tubo y gotero
    g.strokeStyle = V.m.B ? "#3E9BE0" : "#9AA3AA"; g.lineWidth = 5; g.beginPath(); g.moveTo(88, 185); g.lineTo(114, 185); g.moveTo(146, 185); g.lineTo(170, 185); g.lineTo(170, 40); g.lineTo(300, 40); g.lineTo(300, 60); g.stroke();
    V.gotas.forEach((d) => { g.fillStyle = "#3E9BE0"; g.beginPath(); g.arc(300 + d.x * 0.3, 64 + d.y, 3, 0, 7); g.fill(); });
    // maceta (llanta) con la tierra: más oscura = más húmeda
    const h = V.hum / 100;
    g.fillStyle = "#1E1F22"; g.fillRect(230, 130, 140, 70);
    g.fillStyle = `rgb(${Math.round(225 - 120 * h)},${Math.round(200 - 115 * h)},${Math.round(170 - 100 * h)})`; g.fillRect(240, 138, 120, 54);
    // planta (se marchita con la tierra seca)
    const caida = clamp((40 - V.hum) / 40, 0, 1);
    g.strokeStyle = "#3E8E35"; g.lineWidth = 4; g.beginPath(); g.moveTo(300, 138); g.lineTo(300, 105); g.stroke();
    [[-1, 0], [1, 0], [-1, 12], [1, 12]].forEach(([s, dy]) => { g.fillStyle = caida > 0.5 ? "#B5A64A" : "#4FA544"; g.beginPath(); g.ellipse(300 + s * 16, 112 + dy + caida * 14, 16, 6, s * (0.4 + caida), 0, 7); g.fill(); });
    // sensor YL-69 y lectura
    g.fillStyle = "#18191B"; g.fillRect(340, 120, 6, 40); g.fillStyle = css("--tinta", "#22301C"); g.fillText(`Sensor: ${Math.round(V.hum)} % ${V.m.S ? "(seca → I0.3 = 1)" : "(húmeda → I0.3 = 0)"}`, 230, 222);
    // luz piloto
    g.fillStyle = V.m.L ? "#3BFF6A" : "#24402B"; g.beginPath(); g.arc(440, 60, 14, 0, 7); g.fill();
    if (V.m.L) { g.globalAlpha = 0.3; g.beginPath(); g.arc(440, 60, 26, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = css("--tinta", "#22301C"); g.fillText("Piloto Q0.1", 408, 92);
    if (V.m.E) { g.fillStyle = "#E5533B"; g.font = "bold 14px sans-serif"; g.fillText("⚠ PARO DE EMERGENCIA ACTIVADO", 120, 20); }
  }
  function pintarES() {
    document.querySelectorAll("[data-plc-led]").forEach((el) => el.classList.toggle("on", !!V.m[el.dataset.plcLed]));
  }

  /* ---- interfaz ---- */
  const PASOS = [
    ["Abre la maceta en 2-D", "La máquina que vas a programar: tanque, bomba, tubo, gotero, maceta con sensor y luz piloto."],
    ["Abre el simulador PLC", "Las entradas (I) son los botones y el sensor; las salidas (Q) son la bomba y la luz. Presiona un botón: sin programa, nada pasa."],
    ["Escribe tu primer peldaño", "Presiona Marcha → la bomba corre. Suelta → se detiene. Pon un contacto | | Marcha y la bobina ( Bomba )."],
    ["Enclava la señal; agrega Paro y piloto", "Pon | | Bomba en paralelo con Marcha (enclavamiento), |/| Paro en serie y un segundo peldaño | | Bomba → ( Piloto )."],
    ["Corre las pruebas automáticas", "Las pruebas presionan los botones por ti y revisan las salidas. Agrega |/| Emergencia para pasarlas todas."]
  ];
  const esc = (t) => (typeof INV !== "undefined" && INV.esc ? INV.esc(t) : String(t));
  function htmlSlot(i, campo, k, valor) {
    return `<select data-plc-edit="${i}|${campo}|${k}" aria-label="Contacto">${OPCIONES.map(([v, t]) => `<option value="${v}" ${v === valor ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  }
  function htmlPeldano(r, i) {
    return `<div class="plc-peldano"><small>Peldaño ${i + 1}</small>
      <div class="plc-fila"><span class="plc-riel"></span>
        <div class="plc-par"><div>${htmlSlot(i, "a", 0, r.a[0])}${htmlSlot(i, "a", 1, r.a[1])}</div><div class="plc-rama">en paralelo (O): ${htmlSlot(i, "b", 0, r.b[0])}</div></div>
        <div class="plc-serie">en serie (Y): ${r.serie.map((c, k) => htmlSlot(i, "serie", k, c)).join("")}</div>
        <span>→ (</span><select data-plc-edit="${i}|bobina|0" aria-label="Bobina">${["B", "L"].map((k) => `<option value="${k}" ${r.bobina === k ? "selected" : ""}>${SEN[k].nombre} (${SEN[k].dir})</option>`).join("")}</select><span>)</span>
        <span class="plc-riel"></span>${i ? `<button class="boton peq" data-plc-quitar="${i}" aria-label="Quitar peldaño">✕</button>` : ""}</div>
      <code class="plc-txt">${esc(textoPeldano(r))}</code></div>`;
  }
  function html() {
    const st = estado(), paso = [1, 2, 3, 4, 5].find((n) => !st.pasos[n]) || 6;
    const prs = st.pruebas;
    return `<p class="nota">Inspirado en los tutoriales de PLC industriales: programa el riego como si fuera una máquina de fábrica, con <b>lógica de escalera</b>, y compruébalo con <b>pruebas automáticas</b>.</p>
      <ol class="plc-pasos">${PASOS.map(([t, d], k) => `<li class="${st.pasos[k + 1] ? "hecho" : k + 1 === paso ? "sel" : ""}"><b>${st.pasos[k + 1] ? "✓" : k + 1}. ${t}</b><small>${d}</small></li>`).join("")}</ol>
      ${st.pasos[1] ? `<div class="st-card"><b>Maceta en 2-D</b><canvas id="plc-cv" class="plc-cv" aria-label="Maceta, bomba y luz piloto en 2-D"></canvas></div>` : `<div class="st-card"><button class="boton verde peq" data-plc-paso="1">🖥 Paso 1: abrir la maceta en 2-D</button></div>`}
      ${st.pasos[1] && !st.pasos[2] ? `<div class="st-card"><button class="boton verde peq" data-plc-paso="2">🔌 Paso 2: abrir el simulador PLC</button></div>` : ""}
      ${st.pasos[2] ? `<div class="st-card"><b>Simulador PLC</b><div class="plc-es">
          <button class="plc-btn verde" data-plc-pulsa="M">Marcha<br><small>I0.0</small></button>
          <button class="plc-btn rojo" data-plc-pulsa="P">Paro<br><small>I0.1</small></button>
          <button class="plc-btn hongo ${V.m.E ? "on" : ""}" data-plc-hongo>Emergencia<br><small>I0.2</small></button>
          <span class="plc-led" data-plc-led="S">Tierra seca I0.3</span><span class="plc-led" data-plc-led="B">Bomba Q0.0</span><span class="plc-led" data-plc-led="L">Piloto Q0.1</span></div>
        <small>Los botones funcionan mientras los mantienes presionados. La tierra se seca sola; el sensor cambia a 1 abajo de 45 %.</small></div>
      <div class="st-card"><b>Tu programa en escalera</b>${st.peldanos.map(htmlPeldano).join("")}
        <div class="acciones">${st.peldanos.length < 4 ? `<button class="boton peq" data-plc-mas>+ Peldaño</button>` : ""}
        <button class="boton verde peq" data-plc-probar>▶ Correr pruebas automáticas</button></div>
        ${prs ? `<ul class="st-checks">${prs.map((p) => `<li class="${p.ok ? "st-bien" : "st-mal"}">${p.ok ? "✓" : "✗"} ${esc(PRUEBAS[p.id].t)}${p.ok ? "" : `<small> — ${esc(p.detalle)}</small>`}</li>`).join("")}</ul>` : ""}
        ${st.completo ? `<b class="st-bien">✓ ¡Reto PLC completo! La botonera y la luz piloto ya están en tu tablero.</b>` : ""}</div>
      <div class="st-card"><b>El mismo programa en Arduino (C)</b><pre class="st-codigo">${esc(aArduino(st.peldanos))}</pre>
        <small>En el Arduino real esto va dentro de <code>loop()</code>: primero se leen los pines, luego se resuelven las ecuaciones y al final se escriben las salidas.</small></div>` : ""}`;
  }
  function montar() { if (!V.raf && $("plc-cv")) V.raf = requestAnimationFrame(cicloVivo); }
  const repintar = () => { if (typeof cajonActual !== "undefined" && cajonActual === "steam") { const c = $("cajon-cuerpo"), y = c.scrollTop; c.innerHTML = html(); c.scrollTop = y; montar(); } };

  function probar() {
    const st = estado(), paso = !st.pasos[3] ? 3 : !st.pasos[4] ? 4 : 5;
    const ids = PRUEBAS_PASO[paso].concat(paso === 5 ? ["sensor"] : []);
    st.pruebas = ids.map((id) => Object.assign({ id }, correrPrueba(st.peldanos, id)));
    const req = st.pruebas.filter((p) => p.id !== "sensor"), ok = req.every((p) => p.ok);
    if (ok) { st.pasos[paso] = true; if (paso === 5) { st.completo = true; st.extra = st.pruebas.find((p) => p.id === "sensor").ok;
        registrar(`🔌 Reto PLC completo: ${st.peldanos.length} peldaños, ${req.length} pruebas automáticas aprobadas${st.extra ? " y el reto extra del sensor" : ""}.`, "b");
        aviso("¡Reto PLC completo! Tu tablero ya tiene botonera y luz piloto.", "bien grande"); if (typeof ganarXP === "function") ganarXP(25); }
      else aviso(`¡Paso ${paso} aprobado! Sigue con el paso ${paso + 1}.`, "bien"); }
    else aviso(`Pruebas del paso ${paso}: ${req.filter((p) => p.ok).length} de ${req.length}. Revisa las que están en rojo.`, "mal");
    // evento propio del reto PLC (su resultado no es el de la maqueta de 3 días)
    try { Telemetria.emitir("plc_prueba", { paso, pruebas_ok: st.pruebas.filter((p) => p.ok).length, pruebas_total: st.pruebas.length, aprobado: ok, peldanos: st.peldanos.map(textoPeldano).slice(0, 10) }); } catch (e) {}
    repintar();
  }
  // eventos (solo dentro del cajón STEAM)
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t || !t.closest("#cajon")) return;
    const st = estado(); let x;
    if ((x = t.closest("[data-plc-paso]"))) { st.pasos[+x.dataset.plcPaso] = true; return repintar(); }
    if (t.closest("[data-plc-mas]")) { st.peldanos.push(nuevoPeldano()); return repintar(); }
    if ((x = t.closest("[data-plc-quitar]"))) { st.peldanos.splice(+x.dataset.plcQuitar, 1); return repintar(); }
    if (t.closest("[data-plc-probar]")) return probar();
    if (t.closest("[data-plc-hongo]")) { V.m.E = V.m.E ? 0 : 1; t.closest("[data-plc-hongo]").classList.toggle("on", !!V.m.E); return; }
  });
  document.addEventListener("change", (e) => {
    const x = e.target instanceof Element && e.target.closest("[data-plc-edit]"); if (!x) return;
    const [i, campo, k] = x.dataset.plcEdit.split("|"), r = estado().peldanos[+i]; if (!r) return;
    if (campo === "bobina") r.bobina = x.value; else r[campo][+k] = x.value;
    estado().pruebas = null; const c = x.closest(".plc-peldano"); if (c) c.querySelector(".plc-txt").textContent = textoPeldano(r);
    const cod = document.querySelector("#cajon-cuerpo .st-codigo"); if (cod) cod.textContent = aArduino(estado().peldanos);
  });
  // botones de pulso: valen 1 solo mientras se mantienen presionados
  const soltar = () => { V.m.M = 0; V.m.P = 0; document.querySelectorAll("[data-plc-pulsa].on").forEach((b) => b.classList.remove("on")); };
  document.addEventListener("pointerdown", (e) => {
    const b = e.target instanceof Element && e.target.closest("[data-plc-pulsa]"); if (!b) return;
    e.preventDefault(); V.m[b.dataset.plcPulsa] = 1; b.classList.add("on");
    const st = estado(); if (!st.pasos[2]) st.pasos[2] = true;
  });
  ["pointerup", "pointercancel", "blur"].forEach((ev) => addEventListener(ev, soltar));

  const resumen = () => { const st = estado(); return { pasos: [1, 2, 3, 4, 5].filter((n) => st.pasos[n]).length, completo: st.completo, extra: st.extra, peldanos: st.peldanos.map(textoPeldano), pruebas: st.pruebas ? `${st.pruebas.filter((p) => p.ok).length}/${st.pruebas.length}` : "—" }; };
  return { html, montar, clave: () => JSON.stringify(estado().pasos) + estado().completo, resumen, bombaEncendida: () => !!V.m.B && !!V.raf, _escanear: escanear, _prueba: correrPrueba, _estado: estado };
})();
