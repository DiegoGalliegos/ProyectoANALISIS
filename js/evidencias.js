/* Invernadero Tycoon 3D · js/evidencias.js
   v2.6 · EVIDENCIAS DE APRENDIZAJE (amplía las rúbricas y el módulo STEAM, no los reemplaza)
   1) HIPÓTESIS antes de cada experimento (fases T y A): «Predigo que… porque…». Sin hipótesis no se corre la prueba.
   2) CUADERNO DE EXPERIMENTOS: cada resultado queda unido a su hipótesis, al programa o diseño, al cultivo y a las
      condiciones iniciales (humedad, clima, caudal, área, suelo y semilla), y el alumno escribe su conclusión.
   3) COMPARACIÓN de dos experimentos lado a lado: qué cambió, qué resultó y por qué uno funcionó mejor.
   4) EXPLICACIONES que piden las rúbricas (conversión de unidades, ley del mínimo, efecto de cada decisión de diseño).
      No se califican por su largo: las revisa el docente.
   5) APRENDIZAJES: la bitácora y los experimentos se convierten en lecciones aprendidas revisables
      (situación → qué pasó → qué aprendí → cómo lo aplicaría) y reutilizables en otros proyectos (formato JSON general).
   6) EVALUACIÓN DOCENTE: en modo profesor, la rúbrica se puntúa por criterio (niveles 1–4) con comentario, incluido el
      criterio «relación entre decisión, explicación y resultado». Se guarda aparte de la partida del alumno.
   Todo vive en el estado STEAM (se guarda con la partida) y se exporta con las entregas (js/plataforma.js).
   Script clásico: se carga después de steam.js. */
"use strict";
const EVID = (() => {
  const st = () => STEAM._st;
  const esc = (t) => INV.esc(t == null ? "" : String(t));
  const fmt = (n, d = 0) => Number(n).toLocaleString("es-MX", { minimumFractionDigits: d, maximumFractionDigits: d });
  const uid = () => (crypto && crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10));
  const lista = (k) => { const s = st(); if (!Array.isArray(s[k])) s[k] = []; return s[k]; };
  const mapa = (k) => { const s = st(); if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {}; return s[k]; };
  const emitir = (tipo, datos) => { try { Telemetria.emitir(tipo, datos); } catch (e) {} };

  /* ---------- 1) hipótesis ---------- */
  const borrador = (k) => (st().borrador[k] || "").trim();
  const hipotesisLista = (fase) => borrador("hip-" + fase).length >= 10;
  function hipotesisHTML(fase, que) {
    return `<div class="ev-hip"><label for="ev-hip-${fase}"><b>Tu hipótesis</b> (antes de probar): ¿qué crees que va a pasar con ${esc(que)} y por qué?</label>
      <textarea id="ev-hip-${fase}" rows="2" data-borrador="hip-${fase}" placeholder="Predigo que… porque…">${esc(st().borrador["hip-" + fase] || "")}</textarea>
      <small>La prueba se activa cuando escribes tu predicción. Después la comparas con el resultado.</small></div>`;
  }

  /* ---------- 2) cuaderno de experimentos ---------- */
  // e = { fase, que (programa o diseño), cultivo, condiciones, resultado, aprobado, serie (para graficar) }
  function registrarExperimento(e) {
    const l = lista("experimentos"), n = l.filter((x) => x.fase === e.fase).length + 1;
    const x = Object.assign({ id: uid(), n, fecha: new Date().toISOString(), hipotesis: borrador("hip-" + e.fase), conclusion: "", semilla: juego.semilla }, e);
    x.serie = (e.serie || []).filter((_, i, a) => i % Math.max(1, Math.ceil(a.length / 96)) === 0).map((v) => Math.round(v * 10) / 10);   // máx. ~96 puntos
    l.push(x); if (l.length > 60) l.splice(0, l.length - 60);
    st().borrador["hip-" + e.fase] = "";
    emitir("experimento_registrado", { fase: e.fase, numero: n, con_hipotesis: !!x.hipotesis, aprobado: !!e.aprobado });
    return x;
  }
  const experimentos = (fase) => lista("experimentos").filter((x) => !fase || x.fase === fase);
  const ultimo = (fase) => experimentos(fase).slice(-1)[0] || null;
  function htmlCondiciones(x) {
    const c = x.condiciones || {};
    return Object.entries(c).map(([k, v]) => `<span>${esc(k)} <b>${esc(typeof v === "object" ? JSON.stringify(v) : v)}</b></span>`).join("");
  }
  function htmlExperimentos(fase) {
    const l = experimentos(fase).slice().reverse();
    if (!l.length) return `<div class="st-card"><b>Cuaderno de experimentos</b><small>Todavía no hay experimentos de esta fase.</small></div>`;
    return `<div class="st-card"><b>Cuaderno de experimentos · fase ${fase}</b>
      ${l.map((x) => `<details class="ev-exp" ${x === l[0] ? "open" : ""}><summary><b>#${x.n}</b> ${x.aprobado ? "✓" : "✗"} · ${new Date(x.fecha).toLocaleString("es-MX")} · ${esc(x.resumen || "")}</summary>
        <p><b>Hipótesis:</b> ${x.hipotesis ? esc(x.hipotesis) : "<i>sin hipótesis</i>"}</p>
        <p><b>Qué se probó:</b> ${esc(x.que || "")}</p>
        <div class="st-chips">${htmlCondiciones(x)}<span>cultivo <b>${esc(x.cultivo || "—")}</b></span><span>semilla <b>${esc(x.semilla)}</b></span></div>
        <p><b>Resultado:</b> ${esc(x.textoResultado || "")}</p>
        <label><b>Conclusión</b>: ¿se cumplió tu hipótesis? ¿qué cambiarías?</label>
        <textarea rows="2" data-ev-conclusion="${x.id}">${esc(x.conclusion)}</textarea></details>`).join("")}
      ${l.length >= 2 ? htmlComparar(fase) : `<small>Corre otro experimento para poder comparar dos.</small>`}</div>`;
  }

  /* ---------- 3) comparar dos experimentos ---------- */
  const sel = { T: [null, null], A: [null, null] };
  function htmlComparar(fase) {
    const l = experimentos(fase); if (l.length < 2) return "";
    if (!sel[fase][0] || !l.find((x) => x.id === sel[fase][0])) sel[fase] = [l[l.length - 2].id, l[l.length - 1].id];
    const [a, b] = sel[fase].map((id) => l.find((x) => x.id === id));
    const opt = (k) => `<select data-ev-sel="${fase}|${k}" aria-label="Experimento ${k + 1}">${l.map((x) => `<option value="${x.id}" ${x.id === sel[fase][k] ? "selected" : ""}>#${x.n} ${x.aprobado ? "✓" : "✗"}</option>`).join("")}</select>`;
    const claves = [...new Set([...Object.keys(a.condiciones || {}), ...Object.keys(b.condiciones || {}), ...Object.keys(a.metricas || {}), ...Object.keys(b.metricas || {})])];
    const val = (x, k) => (x.condiciones && k in x.condiciones ? x.condiciones[k] : x.metricas ? x.metricas[k] : "—");
    const previa = lista("comparaciones").find((c) => c.a === a.id && c.b === b.id);
    return `<div class="ev-comp"><b>Comparar dos experimentos</b><div class="acciones">${opt(0)} vs ${opt(1)}</div>
      <table class="rep-tabla"><tr><th></th><th>#${a.n}</th><th>#${b.n}</th></tr>
        <tr><td>Qué se probó</td><td>${esc(a.que)}</td><td>${esc(b.que)}</td></tr>
        ${claves.map((k) => { const va = val(a, k), vb = val(b, k), dif = JSON.stringify(va) !== JSON.stringify(vb);
          return `<tr class="${dif ? "ev-dif" : ""}"><td>${esc(k)}</td><td>${esc(typeof va === "object" ? JSON.stringify(va) : va)}</td><td>${esc(typeof vb === "object" ? JSON.stringify(vb) : vb)}</td></tr>`; }).join("")}
        <tr><td>Resultado</td><td>${esc(a.textoResultado)}</td><td>${esc(b.textoResultado)}</td></tr></table>
      <canvas class="st-grafica" id="ev-graf-${fase}" aria-label="Las dos series superpuestas"></canvas>
      <label for="ev-comp-${fase}"><b>¿Por qué uno funcionó mejor que el otro?</b> Relaciona lo que cambiaste con lo que pasó.</label>
      <textarea id="ev-comp-${fase}" rows="3" data-ev-comp="${fase}|${a.id}|${b.id}">${esc(previa ? previa.explicacion : "")}</textarea>
      <small>${previa ? `Guardada el ${new Date(previa.fecha).toLocaleString("es-MX")}.` : "Se guarda mientras escribes."}</small></div>`;
  }
  function graficarComparacion(fase) {
    const cv = $("ev-graf-" + fase); if (!cv) return;
    const l = experimentos(fase), [a, b] = sel[fase].map((id) => l.find((x) => x.id === id)); if (!a || !b) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 520, H = 150; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const todos = a.serie.concat(b.serie), min = Math.min(...todos, 0), max = Math.max(...todos, 1);
    [[a, "#2D7FD8"], [b, "#E5533B"]].forEach(([x, c]) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath();
      x.serie.forEach((v, i) => { const px = 30 + (W - 40) * i / Math.max(1, x.serie.length - 1), py = 10 + (H - 30) * (1 - (v - min) / (max - min || 1)); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); });
    g.fillStyle = "#5A6650"; g.font = "11px sans-serif"; g.fillText(`#${a.n} azul · #${b.n} rojo · ${a.unidad || ""}`, 30, H - 4);
  }

  /* ---------- 4) explicaciones que piden las rúbricas ---------- */
  function explicacionHTML(clave, pregunta, criterio) {
    const e = mapa("explicaciones")[clave];
    return `<div class="ev-expl"><label for="ev-x-${clave}"><b>Explica</b> ${pregunta}</label>
      <textarea id="ev-x-${clave}" rows="2" data-ev-expl="${clave}|${criterio}">${esc(e ? e.texto : "")}</textarea>
      <small>Esta explicación la revisa tu docente (criterio ${esc(criterio)}). No importa lo larga: importa que se entienda tu razonamiento.</small></div>`;
  }
  const explicacion = (clave) => (mapa("explicaciones")[clave] || {}).texto || "";

  /* ---------- 5) aprendizajes (lecciones aprendidas reutilizables) ---------- */
  // Sugerencias: experimentos que fallaron o con conclusión, y problemas de la bitácora del juego
  function sugerencias() {
    const usados = new Set(lista("aprendizajes").map((x) => x.fuente));
    const ex = experimentos().filter((x) => (!x.aprobado || x.conclusion) && !usados.has("exp:" + x.id)).slice(-6)
      .map((x) => ({ fuente: "exp:" + x.id, titulo: `Experimento #${x.n} de la fase ${x.fase}`, situacion: `${x.que} · ${x.textoResultado}`, area: x.fase }));
    const bit = (juego.bitacora || []).filter((r) => r.tipo === "q").slice(0, 6).filter((r) => !usados.has("bit:" + r.cuando + r.texto))
      .map((r) => ({ fuente: "bit:" + r.cuando + r.texto, titulo: r.texto.slice(0, 60), situacion: `${r.cuando}: ${r.texto}`, area: "" }));
    return ex.concat(bit);
  }
  function htmlAprendizajes(docente = false) {
    const l = lista("aprendizajes"), sug = docente ? [] : sugerencias();
    const ajenas = leerAjenas();
    return `<p class="nota">Convierte lo que pasó (experimentos, problemas de la bitácora) en <b>lecciones aprendidas</b>: situación → qué pasó → qué aprendí → cómo lo aplicaría. Tu docente las revisa y se pueden llevar a otros proyectos.</p>
      ${sug.length ? `<div class="st-card"><b>Sugerencias para convertir en lección</b>${sug.map((x, i) => `<div class="ev-sug"><span>${esc(x.titulo)}</span><button class="boton peq" data-ev-sug="${i}">+ Convertir en lección</button></div>`).join("")}</div>` : ""}
      ${docente ? "" : `<div class="acciones"><button class="boton verde peq" data-ev-nueva>+ Nueva lección</button><button class="boton peq" data-ev-exportar>⬇ Exportar (.json)</button><button class="boton peq" data-ev-importar>📂 Importar de otro proyecto</button></div>`}
      ${l.length ? l.slice().reverse().map((x) => htmlLeccion(x, docente)).join("") : `<small>Todavía no hay lecciones.</small>`}
      ${ajenas.length ? `<div class="st-card"><b>De otros proyectos (solo lectura)</b>${ajenas.map((x) => `<details class="ev-exp"><summary>${esc(x.titulo)} <small>· ${esc(x.proyecto || "")}</small></summary><p><b>Situación:</b> ${esc(x.situacion)}</p><p><b>Aprendizaje:</b> ${esc(x.aprendizaje)}</p><p><b>Cómo aplicarlo:</b> ${esc(x.aplicacion)}</p></details>`).join("")}</div>` : ""}`;
  }
  const CAMPOS = [["titulo", "Título", 1], ["situacion", "Situación", 2], ["que_paso", "Qué pasó", 2], ["aprendizaje", "Qué aprendí", 2], ["aplicacion", "Cómo lo aplicaría en otro proyecto", 2]];
  function htmlLeccion(x, docente) {
    const ev = docente || MODO_PROFESOR;
    return `<article class="st-card ev-leccion ${x.revisada ? "hecho" : ""}"><small>${x.revisada ? "✓ Revisada por el docente" : "Pendiente de revisión"} · ${esc(x.area || "general")} · ${new Date(x.fecha).toLocaleDateString("es-MX")}</small>
      ${CAMPOS.map(([k, t, filas]) => ev ? `<p><b>${t}:</b> ${esc(x[k])}</p>` : `<label><b>${t}</b><textarea rows="${filas}" data-ev-lec="${x.id}|${k}">${esc(x[k])}</textarea></label>`).join("")}
      ${x.comentario ? `<p class="ev-coment"><b>Comentario del docente:</b> ${esc(x.comentario)}</p>` : ""}
      ${ev ? `<div class="ev-docente"><label>Comentario<textarea rows="2" data-ev-revcom="${x.id}">${esc(evalDocente().lecciones[x.id] ? evalDocente().lecciones[x.id].comentario : "")}</textarea></label><button class="boton verde peq" data-ev-revisar="${x.id}">✓ Marcar revisada</button></div>` : `<button class="boton peq" data-ev-borrar="${x.id}">Quitar</button>`}</article>`;
  }
  function nuevaLeccion(base = {}) {
    const x = Object.assign({ id: uid(), fecha: new Date().toISOString(), titulo: "", situacion: "", que_paso: "", aprendizaje: "", aplicacion: "", area: "", fuente: "", revisada: false, comentario: "" }, base);
    lista("aprendizajes").push(x); emitir("leccion_registrada", { origen: base.fuente ? base.fuente.split(":")[0] : "manual" }); return x;
  }
  // formato general para llevar lecciones a otros proyectos
  function exportarAprendizajes() {
    const datos = { esquema: "plataforma.lecciones-aprendidas/1", proyecto: "invernadero-tycoon-steam", alumno: Telemetria.alumno, fecha: new Date().toISOString(),
      lecciones: lista("aprendizajes").map((x) => ({ id: x.id, titulo: x.titulo, area_steam: x.area, situacion: x.situacion, que_paso: x.que_paso, aprendizaje: x.aprendizaje, aplicacion: x.aplicacion, revisada: x.revisada, etiquetas: ["invernadero", x.area].filter(Boolean) })) };
    descargarArchivo(`lecciones-${Telemetria.alumno}.json`, JSON.stringify(datos, null, 2));
  }
  const CLAVE_AJENAS = "invernaderoTycoon.leccionesAjenas";
  const leerAjenas = () => { try { return JSON.parse(localStorage.getItem(CLAVE_AJENAS) || "[]"); } catch (e) { return []; } };
  function importarAprendizajes() {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
    inp.addEventListener("change", () => { const f = inp.files && inp.files[0]; if (!f) return; if (f.size > 1024 * 1024) { aviso("El archivo pesa más de 1 MB.", "mal"); return; }
      f.text().then((t) => { let d; try { d = JSON.parse(t); } catch (e) { d = null; }
        if (!d || d.esquema !== "plataforma.lecciones-aprendidas/1" || !Array.isArray(d.lecciones)) { aviso("Ese archivo no es de lecciones aprendidas.", "mal"); return; }
        const txt = (v) => String(v == null ? "" : v).slice(0, 2000);
        const nuevas = d.lecciones.slice(0, 200).map((x) => ({ titulo: txt(x.titulo), situacion: txt(x.situacion), aprendizaje: txt(x.aprendizaje), aplicacion: txt(x.aplicacion), proyecto: txt(d.proyecto) }));
        try { localStorage.setItem(CLAVE_AJENAS, JSON.stringify(leerAjenas().concat(nuevas).slice(-300))); } catch (e) {}
        aviso(`Se agregaron ${nuevas.length} lecciones de «${txt(d.proyecto)}».`, "bien"); repintar(); }); });
    inp.click();
  }

  /* ---------- 6) evaluación docente (se guarda aparte de la partida del alumno) ---------- */
  const claveEval = () => "invernaderoTycoon.evaluacion." + Telemetria.alumno;
  function evalDocente() { let e = null; try { e = JSON.parse(localStorage.getItem(claveEval()) || "null"); } catch (x) {} return e && typeof e === "object" ? Object.assign({ criterios: {}, lecciones: {} }, e) : { criterios: {}, lecciones: {} }; }
  function guardarEval(e) { e.fecha = new Date().toISOString(); e.alumno = Telemetria.alumno; try { localStorage.setItem(claveEval(), JSON.stringify(e)); } catch (x) {} if (typeof PLATAFORMA !== "undefined") PLATAFORMA.enviarEvaluacion(e); }
  // criterio nuevo que pide la revisión: relación entre decisión, explicación y resultado
  const CRITERIO_RELACION = { id: "X-REL", nombre: "Relación decisión → explicación → resultado", evidencia: "experimentos, comparaciones y explicaciones",
    descriptores: ["Decide sin explicar o sin mirar el resultado.", "Explica, pero la explicación no corresponde a lo que pasó.", "Explica cada decisión y la conecta con el resultado observado.", "Usa el resultado para corregir su decisión y lo explica con conceptos (unidades, ley del mínimo, balance de calor)."] };
  function htmlEvaluacion() {
    const R = window.INV_DATOS.rubricas, e = evalDocente();
    const crit = R.rubricas.flatMap((r) => r.criterios.map((c) => Object.assign({ fase: r.fase }, c)));   // incluye la rúbrica transversal RUB-X
    const evid = (c) => {
      const x = mapa("explicaciones"), ex = Object.values(x).filter((v) => v.criterio === c.id);
      return ex.length ? ex.map((v) => `<blockquote>${esc(v.texto)}</blockquote>`).join("") : "";
    };
    return `<div class="st-card"><b>Evaluación del docente</b><p class="nota">Elige el nivel de cada criterio con la evidencia a la vista. Se guarda aparte de la partida del alumno${typeof PLATAFORMA !== "undefined" && PLATAFORMA.conectada() ? " y se envía a la plataforma" : " (en este navegador; con la plataforma se envía al servidor)"}.</p>
      ${crit.map((c) => { const v = e.criterios[c.id] || {};
        return `<fieldset class="ev-crit"><legend><span class="st-letra st-${c.fase === "X" ? "A" : c.fase}">${c.fase === "X" ? "★" : c.fase}</span> ${esc(c.nombre)} <small>(${esc(c.evidencia)})</small></legend>${evid(c)}
          ${c.descriptores.map((d, i) => `<label><input type="radio" name="ev-c-${c.id}" data-ev-nivel="${c.id}" value="${i + 1}" ${v.nivel === i + 1 ? "checked" : ""}> <b>${i + 1}</b> ${esc(d)}</label>`).join("")}
          <textarea rows="1" placeholder="Comentario" data-ev-ccom="${c.id}">${esc(v.comentario || "")}</textarea></fieldset>`; }).join("")}
      <small>${e.fecha ? "Última evaluación: " + new Date(e.fecha).toLocaleString("es-MX") : "Sin evaluar todavía."}</small></div>`;
  }

  /* ---------- eventos ---------- */
  const repintar = () => { if (typeof cajonActual !== "undefined" && cajonActual === "steam") { cajonClave = ""; pintarCajon(); } };
  let tEscritura = 0;
  document.addEventListener("input", (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return; let x;
    if ((x = t.closest("[data-ev-conclusion]"))) { const ex = lista("experimentos").find((y) => y.id === x.dataset.evConclusion); if (ex) ex.conclusion = x.value.slice(0, 3000); }
    if ((x = t.closest("[data-ev-comp]"))) { const [fase, a, b] = x.dataset.evComp.split("|"), l = lista("comparaciones");
      let c = l.find((y) => y.a === a && y.b === b); if (!c) { c = { id: uid(), fase, a, b }; l.push(c); } c.explicacion = x.value.slice(0, 3000); c.fecha = new Date().toISOString();
      clearTimeout(tEscritura); tEscritura = setTimeout(() => emitir("comparacion_registrada", { fase, caracteres: Math.min(3000, c.explicacion.length) }), 1500); }
    if ((x = t.closest("[data-ev-expl]"))) { const [clave, criterio] = x.dataset.evExpl.split("|"); mapa("explicaciones")[clave] = { texto: x.value.slice(0, 3000), criterio, fecha: new Date().toISOString() };
      const largo = x.value.length;                               // se lee ahora: «x» cambia en las líneas siguientes
      clearTimeout(tEscritura); tEscritura = setTimeout(() => emitir("explicacion_registrada", { criterio, clave, caracteres: Math.min(3000, largo) }), 1500); }
    if ((x = t.closest("[data-ev-lec]"))) { const [id, k] = x.dataset.evLec.split("|"), l = lista("aprendizajes").find((y) => y.id === id); if (l) l[k] = x.value.slice(0, 3000); }
    if ((x = t.closest("[data-ev-ccom]"))) { const e2 = evalDocente(); (e2.criterios[x.dataset.evCcom] = e2.criterios[x.dataset.evCcom] || {}).comentario = x.value.slice(0, 2000); guardarEval(e2); }
    if ((x = t.closest("[data-ev-revcom]"))) { const e2 = evalDocente(); (e2.lecciones[x.dataset.evRevcom] = e2.lecciones[x.dataset.evRevcom] || {}).comentario = x.value.slice(0, 2000); guardarEval(e2); }
  });
  document.addEventListener("change", (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return; let x;
    if ((x = t.closest("[data-ev-sel]"))) { const [fase, k] = x.dataset.evSel.split("|"); sel[fase][+k] = x.value; repintar(); }
    if ((x = t.closest("[data-ev-nivel]"))) { const e2 = evalDocente(); (e2.criterios[x.dataset.evNivel] = e2.criterios[x.dataset.evNivel] || {}).nivel = +x.value; guardarEval(e2); }
  });
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null; if (!t || !t.closest("#cajon")) return; let x;
    if (t.closest("[data-ev-nueva]")) { nuevaLeccion(); return repintar(); }
    if ((x = t.closest("[data-ev-sug]"))) { const s = sugerencias()[+x.dataset.evSug]; if (s) nuevaLeccion(s); return repintar(); }
    if ((x = t.closest("[data-ev-borrar]"))) { const l = lista("aprendizajes"), i = l.findIndex((y) => y.id === x.dataset.evBorrar); if (i >= 0) l.splice(i, 1); return repintar(); }
    if (t.closest("[data-ev-exportar]")) return exportarAprendizajes();
    if (t.closest("[data-ev-importar]")) return importarAprendizajes();
    if ((x = t.closest("[data-ev-revisar]"))) { const e2 = evalDocente(); (e2.lecciones[x.dataset.evRevisar] = e2.lecciones[x.dataset.evRevisar] || {}).revisada = true; guardarEval(e2); aviso("Lección marcada como revisada.", "bien"); return; }
  });
  // lo que el docente evaluó (desde la plataforma o este navegador) se refleja en las lecciones del alumno
  function aplicarEvaluacion(ev) {
    if (!ev || !ev.lecciones) return;
    lista("aprendizajes").forEach((x) => { const r = ev.lecciones[x.id]; if (r) { if (r.revisada) x.revisada = true; if (r.comentario) x.comentario = String(r.comentario).slice(0, 2000); } });
  }
  // Lo que el alumno ve de su evaluación (niveles y comentarios del docente, con el descriptor del nivel)
  function htmlEvaluacionRecibida(ev) {
    if (!ev || !ev.criterios || !Object.keys(ev.criterios).length) return "";
    const crit = window.INV_DATOS.rubricas.rubricas.flatMap((r) => r.criterios);
    return `<div class="st-card"><b>Evaluación de tu docente</b>${ev.fecha ? `<small> · ${esc(new Date(ev.fecha).toLocaleString("es-MX"))}</small>` : ""}<table class="rep-tabla"><tr><th>Criterio</th><th>Nivel</th><th>Comentario</th></tr>
      ${Object.entries(ev.criterios).map(([id, v]) => { const c = crit.find((x) => x.id === id); const n = Number(v.nivel);
        return `<tr><td>${esc(c ? c.nombre : id)}</td><td>${n >= 1 && n <= 4 ? `${n} · ${esc(c ? c.descriptores[n - 1] : "")}` : "—"}</td><td>${esc(v.comentario || "")}</td></tr>`; }).join("")}</table></div>`;
  }
  return { htmlEvaluacionRecibida, hipotesisHTML, hipotesisLista, registrarExperimento, experimentos, ultimo, htmlExperimentos, graficarComparacion, explicacionHTML, explicacion,
    htmlAprendizajes, htmlEvaluacion, evalDocente, aplicarEvaluacion, CRITERIO_RELACION };
})();
