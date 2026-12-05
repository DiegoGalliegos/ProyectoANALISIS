/* Invernadero Tycoon 3D · js/plataforma.js
   v2.6 · INTEGRACIÓN CON LA PLATAFORMA STEAM (servidor central)
   Si config/plataforma.js define window.INV_PLATAFORMA = { api, proyecto, login }, el juego trabaja «conectado»:
   - IDENTIDAD: el alumno sale de la SESIÓN autenticada (GET {api}/sesion), no de la dirección. ?alumno y ?profesor
     dejan de ser autorización: el rol lo da la sesión y el SERVIDOR decide qué alumnos puede ver cada docente.
   - SINCRONIZACIÓN: el guardado local sigue siendo el respaldo; cada minuto (y al salir) se sube la partida con el
     contrato general de guardado de proyectos (contratos/guardado-proyecto.schema.json) y su revisión (If-Match).
   - OTRO EQUIPO: al entrar se compara la copia local con la de la nube y se continúa la más nueva.
   - CONFLICTOS: si las dos cambiaron, el alumno elige cuál seguir; la otra queda como respaldo y los eventos y
     evidencias de las dos se JUNTAN (nada de evaluación se pierde).
   - REINTENTOS: eventos, entregas y evaluaciones van a una cola persistente con una clave de idempotencia por envío
     (Idempotency-Key) y espera creciente; el servidor no duplica nada aunque el mismo envío llegue dos veces.
   - ENTREGAS VERSIONADAS: cada entrega lleva su versión y el hash SHA-256 del contenido; queda «confirmada» solo cuando
     el servidor devuelve el recibo con el mismo hash. El docente abre la versión exacta entregada.
   Sin configuración (por ejemplo, abierto con doble clic o en el artifact) funciona en MODO LOCAL, como antes.
   Script clásico: se carga después de evidencias.js y antes de app.js. */
"use strict";
const PLATAFORMA = (() => {
  const CFG = window.INV_PLATAFORMA && window.INV_PLATAFORMA.api ? window.INV_PLATAFORMA : null;
  const P = (CFG && CFG.proyecto) || "invernadero-tycoon-steam";
  const E = { modo: CFG ? "iniciando" : "local", usuario: null, rol: null, texto: null, alumnoVisto: null, entregaVista: null, entregas: [], alumnos: [], error: "", evaluacion: null, ultimaSync: null, estadoSync: "" };
  const uid = () => (crypto && crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  const dispositivo = (() => { try { let d = localStorage.getItem("invernaderoTycoon.dispositivo"); if (!d) { d = uid(); localStorage.setItem("invernaderoTycoon.dispositivo", d); } return d; } catch (e) { return "desconocido"; } })();
  const lsLeer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? def : v; } catch (e) { return def; } };
  const lsEscribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const claveMeta = () => "invernaderoTycoon.sync." + Telemetria.alumno;
  const claveCola = () => "invernaderoTycoon.cola." + Telemetria.alumno;
  const meta = () => Object.assign({ baseRevision: 0, cambios: false }, lsLeer(claveMeta(), {}));
  const guardarMeta = (m) => lsEscribir(claveMeta(), m);

  /* ---- llamada al servidor (misma sesión: credentials «include»; tiempo máximo 10 s) ---- */
  async function api(ruta, { metodo = "GET", cuerpo, idem, siCoincide } = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
    try {
      const h = { Accept: "application/json" };
      if (cuerpo !== undefined) h["Content-Type"] = "application/json";
      if (idem) h["Idempotency-Key"] = idem;
      if (siCoincide != null) h["If-Match"] = String(siCoincide);
      const r = await fetch(CFG.api + ruta, { method: metodo, credentials: "include", headers: h, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), signal: c.signal });
      let json = null; try { json = await r.json(); } catch (e) {}
      return { estado: r.status, json };
    } finally { clearTimeout(t); }
  }
  async function sha256(texto) {
    if (crypto && crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
    throw new Error("Este navegador no puede calcular SHA-256 (se necesita https o localhost).");
  }

  /* ---- contrato general de guardado de proyectos ---- */
  function resumen(estado) {
    const st = (estado && estado.steam) || STEAM._st, j = (estado && estado.juego) || juego, comp = st.completadas || {};
    const apr = st.aprendizajes || [];
    return { dia: Math.floor((j.hora || 0) / 24) + 1, nivel: j.nivel, dinero: Math.floor(j.dinero || 0), cosechas: (j.stats || {}).cosechas || 0,
      fases: Object.fromEntries(["M", "S", "E", "T", "A"].map((f) => [f, !!comp[f]])),
      evidencias: { experimentos: (st.experimentos || []).length, comparaciones: (st.comparaciones || []).length, explicaciones: Object.keys(st.explicaciones || {}).length,
        lecciones: apr.length, lecciones_revisadas: apr.filter((x) => x.revisada).length },
      entregas: (st.entregas || []).length };
  }
  function contrato(estado = datosPartida()) {
    return { esquema: "plataforma.guardado-proyecto/1", proyecto: { id: P, version: window.INV_DATOS.manifiesto.version }, alumno: Telemetria.alumno, dispositivo,
      revision_base: meta().baseRevision, actualizado: new Date().toISOString(), resumen: resumen(estado), estado };
  }
  // Junta dos copias: la elegida manda en el estado del juego; eventos y evidencias se unen por id (no se pierde evidencia)
  function fusionar(elegida, otra) {
    const r = JSON.parse(JSON.stringify(elegida)), porId = (a, b) => { const m = new Map(); (a || []).concat(b || []).forEach((x) => { if (x && x.id != null && !m.has(x.id)) m.set(x.id, x); }); return [...m.values()]; };
    r.telemetria = porId(elegida.telemetria, otra.telemetria).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
    if (r.steam && otra.steam) {
      ["experimentos", "comparaciones", "aprendizajes", "entregas"].forEach((k) => (r.steam[k] = porId(r.steam[k], otra.steam[k])));
      r.steam.explicaciones = Object.assign({}, otra.steam.explicaciones || {}, r.steam.explicaciones || {});
    }
    return r;
  }

  /* ---- diálogo de conflicto: el alumno decide (no se adivina) ---- */
  function dialogoConflicto(local, nube, fechaNube) {
    return new Promise((resolver) => {
      const d = document.createElement("div"); d.className = "velo-conflicto"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
      const fila = (t, a) => { const r = resumen(a); return `<div class="tarjeta conf-col"><b>${t}</b><small>día ${r.dia} · nivel ${r.nivel} · $${r.dinero} · ${r.cosechas} cosechas</small><small>fases: ${Object.entries(r.fases).filter(([, v]) => v).map(([f]) => f).join(", ") || "ninguna"} · ${r.evidencias.experimentos} experimentos</small></div>`; };
      d.innerHTML = `<div class="tarjeta conf-caja"><h2>Tu partida cambió en dos lugares</h2><p>Jugaste en este equipo y también hay una copia más nueva en la plataforma (guardada ${escHTML(new Date(fechaNube || Date.now()).toLocaleString("es-MX"))}). ¿Cuál quieres continuar?</p>
        <div class="conf-cols">${fila("En este equipo", local)}${fila("En la plataforma", nube)}</div>
        <p class="nota">La otra copia se guarda como respaldo. Los eventos, experimentos y lecciones de las dos se juntan: no se pierde evidencia.</p>
        <div class="acciones"><button class="boton verde" data-conf="local">Seguir con la de este equipo</button><button class="boton" data-conf="nube">Seguir con la de la plataforma</button></div></div>`;
      d.addEventListener("click", (e) => { const b = e.target.closest("[data-conf]"); if (!b) return; d.remove(); resolver(b.dataset.conf); });
      document.body.appendChild(d); d.querySelector("[data-conf=local]").focus();
    });
  }

  /* ---- cola de envíos con idempotencia y reintentos ---- */
  const cola = () => lsLeer(claveCola(), []);
  const guardarCola = (c) => lsEscribir(claveCola(), c.slice(-500));
  function encolar(item) { const c = cola(); if (!c.some((x) => x.id === item.id)) { c.push(Object.assign({ intentos: 0, proximo: 0 }, item)); guardarCola(c); } procesar(); }
  let procesando = false;
  async function procesar() {
    if (procesando || E.modo !== "conectada") return; procesando = true;
    try {
      let c = cola();
      for (const it of c.slice()) {
        if (it.proximo > Date.now() || it.fallido) continue;
        let r; try { r = await api(it.ruta, { metodo: it.metodo, cuerpo: it.cuerpo, idem: it.id }); } catch (e) { r = { estado: 0 }; }
        c = cola(); const x = c.find((y) => y.id === it.id); if (!x) continue;
        if (r.estado >= 200 && r.estado < 300) { c.splice(c.indexOf(x), 1); guardarCola(c); exito(x, r.json); }
        else if (r.estado === 401) { E.modo = "sin_sesion"; pintarEstado2(); break; }
        else if (r.estado >= 400 && r.estado < 500 && r.estado !== 408 && r.estado !== 429) { x.fallido = r.estado; x.motivo = (r.json && r.json.error) || ""; guardarCola(c); }
        else { x.intentos++; x.proximo = Date.now() + Math.min(300, Math.pow(2, x.intentos)) * 1000; guardarCola(c); }   // 2, 4, 8 … hasta 300 s
      }
    } finally { procesando = false; pintarEstado2(); }
  }
  function exito(it, json) {
    if (it.tipo === "eventos") { const m = meta(); const ya = new Set(m.enviados || []); it.cuerpo.eventos.forEach((e) => ya.add(e.id)); m.enviados = [...ya].slice(-20000); guardarMeta(m); }
    if (it.tipo === "entrega") {
      const e = (STEAM._st.entregas || []).find((x) => x.id === it.id); if (!e) return;
      if (json && json.hash === e.hash) { e.estado = "confirmada"; e.recibo = { version_servidor: json.version, recibida_en: json.recibida_en }; }
      else { e.estado = "rechazada"; e.motivo = "el hash del recibo no coincide"; }
      Telemetria.emitir("entrega_enviada", { fase: e.fase, version: e.version, hash: e.hash, confirmada: e.estado === "confirmada" });
      aviso(e.estado === "confirmada" ? `📤 Entrega v${e.version} confirmada por la plataforma.` : "⚠ La plataforma devolvió un recibo distinto: la entrega no quedó confirmada.", e.estado === "confirmada" ? "bien" : "mal");
      guardarPartida();
    }
  }

  /* ---- sincronizar la partida ---- */
  function marcarCambios() { if (E.modo === "conectada" && E.rol === "alumno") { const m = meta(); if (!m.cambios) { m.cambios = true; guardarMeta(m); } } }
  function enviarEventos() {
    const ya = new Set(meta().enviados || []), enCola = new Set(cola().filter((x) => x.tipo === "eventos").flatMap((x) => x.cuerpo.eventos.map((e) => e.id)));
    const nuevos = Telemetria.eventos.filter((e) => e.alumno === E.usuario.id && !ya.has(e.id) && !enCola.has(e.id)).slice(0, 500);
    if (nuevos.length) encolar({ id: uid(), tipo: "eventos", ruta: "/eventos", metodo: "POST", cuerpo: { proyecto: P, eventos: nuevos } });
  }
  let sincronizando = false;
  async function sincronizar() {
    if (E.modo !== "conectada" || E.rol !== "alumno" || !GUARDADO.activo || sincronizando) return;
    sincronizando = true;
    try {
      enviarEventos();
      const m = meta(); if (!m.cambios) return;
      const r = await api(`/proyectos/${P}/guardado`, { metodo: "PUT", cuerpo: contrato(), siCoincide: m.baseRevision });
      if (r.estado === 200) { m.baseRevision = r.json.revision; m.cambios = false; guardarMeta(m); E.ultimaSync = new Date(); E.estadoSync = "ok"; }
      else if (r.estado === 409) {                                                   // alguien guardó desde otro equipo mientras jugabas
        const nube = r.json.contenido.estado, eleccion = await dialogoConflicto(datosPartida(), nube, r.json.actualizado);
        if (eleccion === "nube") { respaldarPartida("conflicto: se eligió la copia de la plataforma"); const f = fusionar(nube, datosPartida());
          lsEscribir(GUARDADO.clave, f); guardarMeta(Object.assign(m, { baseRevision: r.json.revision, cambios: true })); GUARDADO.activo = false; location.reload(); return; }
        // se sigue con la de este equipo: la de la nube queda como respaldo y su evidencia se suma a la partida en curso
        respaldarPartida("conflicto: se eligió este equipo", JSON.stringify(nube));
        const f = fusionar(datosPartida(), nube), st = STEAM._st;
        ["experimentos", "comparaciones", "aprendizajes", "entregas"].forEach((k) => (st[k] = f.steam[k]));
        Object.keys(f.steam.explicaciones || {}).forEach((k) => { if (!st.explicaciones[k]) st.explicaciones[k] = f.steam.explicaciones[k]; });
        const ids = new Set(Telemetria.eventos.map((e) => e.id)); (nube.telemetria || []).forEach((e) => { if (!ids.has(e.id) && Telemetria.eventoValido(e)) Telemetria.eventos.push(e); });
        guardarPartida();
        guardarMeta(Object.assign(meta(), { baseRevision: r.json.revision, cambios: true })); sincronizando = false; return sincronizar();   // subir la de este equipo encima
      } else if (r.estado === 401) { E.modo = "sin_sesion"; }
      else E.estadoSync = "error";
    } catch (e) { E.estadoSync = "sin_red"; }
    finally { sincronizando = false; pintarEstado2(); }
  }

  /* ---- al entrar: ¿qué copia se carga? ---- */
  async function reconciliar() {
    const m = meta(); let local = null; try { local = JSON.parse(localStorage.getItem(GUARDADO.clave) || "null"); } catch (e) {}
    const r = await api(`/proyectos/${P}/guardado`);
    if (r.estado === 404) { if (local) marcarCambios(); return; }
    if (r.estado !== 200) return;
    const nube = r.json.contenido && r.json.contenido.estado; if (!nube) return;
    if (!local) { E.texto = JSON.stringify(nube); guardarMeta(Object.assign(m, { baseRevision: r.json.revision, cambios: false })); return; }    // otro equipo: se continúa la de la nube
    if (r.json.revision === m.baseRevision) return;                                // la local está al día (o tiene cambios por subir)
    if (r.json.revision > m.baseRevision && !m.cambios) { respaldarPartida("se cargó una copia más nueva de la plataforma"); E.texto = JSON.stringify(nube); guardarMeta(Object.assign(m, { baseRevision: r.json.revision })); return; }
    const eleccion = await dialogoConflicto(local, nube, r.json.actualizado);
    const elegida = eleccion === "nube" ? nube : local, otra = eleccion === "nube" ? local : nube;
    respaldarPartida(`conflicto al entrar: se eligió ${eleccion === "nube" ? "la plataforma" : "este equipo"}`, JSON.stringify(otra));
    E.texto = JSON.stringify(fusionar(elegida, otra)); guardarMeta(Object.assign(m, { baseRevision: r.json.revision, cambios: true }));
  }

  /* ---- arranque ---- */
  async function iniciar() {
    if (!CFG) return;
    let r; try { r = await api("/sesion"); } catch (e) { E.modo = "sin_red"; return; }
    if (r.estado === 401) { E.modo = "sin_sesion"; return; }
    if (r.estado !== 200 || !r.json || !r.json.usuario) { E.modo = "sin_red"; return; }
    E.usuario = r.json.usuario; E.rol = E.usuario.rol; E.modo = "conectada";
    if (E.rol === "docente") {
      MODO_PROFESOR = true; GUARDADO.activo = false;
      try { const a = await api("/docente/alumnos"); E.alumnos = a.estado === 200 ? a.json.alumnos : []; } catch (e) {}
      const alumno = PARAMS_URL.get("alumno"); if (!alumno) return;
      E.alumnoVisto = alumno; Telemetria.identificar(alumno);
      const entrega = PARAMS_URL.get("entrega");
      const g = entrega ? await api(`/entregas/${encodeURIComponent(entrega)}`) : await api(`/alumnos/${encodeURIComponent(alumno)}/guardado`);
      if (g.estado === 403) { E.error = "No tienes permiso para ver a este alumno (lo decide el servidor)."; return; }
      if (g.estado === 200 && entrega) {
        const ok = (await sha256(g.json.contenido_texto)) === g.json.hash;
        if (!ok) { E.error = "La entrega no coincide con su hash: no se abre."; return; }
        E.entregaVista = g.json; E.texto = JSON.stringify(JSON.parse(g.json.contenido_texto).estado);
      } else if (g.estado === 200) E.texto = JSON.stringify(g.json.contenido.estado);
      try { const l = await api(`/alumnos/${encodeURIComponent(alumno)}/entregas`); E.entregas = l.estado === 200 ? l.json.entregas : []; } catch (e) {}
      try { const ev = await api(`/alumnos/${encodeURIComponent(alumno)}/evaluacion`); if (ev.estado === 200 && ev.json) lsEscribir("invernaderoTycoon.evaluacion." + alumno, ev.json); } catch (e) {}
      return;
    }
    // alumno: identidad de la sesión, su propio espacio de guardado
    MODO_PROFESOR = false; Telemetria.identificar(E.usuario.id); GUARDADO.clave = claveDe(E.usuario.id); GUARDADO.activo = true;
    try { await reconciliar(); } catch (e) { console.warn("No se pudo comparar con la plataforma:", e); }
    try { const ev = await api(`/proyectos/${P}/evaluacion`); if (ev.estado === 200) E.evaluacion = ev.json; } catch (e) {}
  }
  function despuesDeCargar() {
    pintarEstado2();
    if (E.modo === "sin_sesion") mostrarAvisoGuardado("No has iniciado sesión en la plataforma: tu avance se guarda solo en este navegador.", CFG.login ? `<a class="boton peq verde" href="${escHTML(CFG.login)}?volver=${encodeURIComponent(location.pathname)}">Iniciar sesión</a><button class="boton peq" data-ag="cerrar">Seguir sin sesión</button>` : "");
    if (E.modo === "sin_red") mostrarAvisoGuardado("No hay conexión con la plataforma: se guarda en este navegador y se sincroniza al volver la conexión.", `<button class="boton peq" data-ag="cerrar">Entendido</button>`);
    if (E.modo !== "conectada" || E.rol !== "alumno") return;
    if (E.evaluacion) { EVID.aplicarEvaluacion(E.evaluacion); }
    setInterval(sincronizar, 60000); setInterval(procesar, 15000);
    document.addEventListener("visibilitychange", () => { if (document.hidden) sincronizar(); });
    marcarCambios(); setTimeout(sincronizar, 3000);
  }

  /* ---- entregas versionadas ---- */
  async function entregar(fase) {
    const st = STEAM._st; if (!Array.isArray(st.entregas)) st.entregas = [];
    const version = st.entregas.filter((x) => x.fase === fase).length + 1, id = uid();
    const e = { id, fase, version, creada: new Date().toISOString(), hash: "", estado: E.modo === "conectada" && E.rol === "alumno" ? "pendiente" : "local" };
    st.entregas.push(e);
    const texto = JSON.stringify(contrato(), filtroJSON);
    try { e.hash = await sha256(texto); } catch (x) { e.hash = "sin-hash"; e.estado = "local"; }
    e.bytes = texto.length;
    if (e.estado === "pendiente") encolar({ id, tipo: "entrega", ruta: "/entregas", metodo: "POST", cuerpo: { id, proyecto: P, fase, version, hash: e.hash, contenido_texto: texto } });
    else aviso(`Entrega v${version} guardada en este equipo. Sin plataforma no hay confirmación del servidor: exporta tu partida para entregarla.`, "bien");
    Telemetria.emitir("entrega_enviada", { fase, version, hash: e.hash.slice(0, 64), confirmada: false });
    guardarPartida();
    return e;
  }

  /* ---- interfaz ---- */
  function pintarEstado2() {
    let el = $("sync-estado"); if (!el) { el = document.createElement("div"); el.id = "sync-estado"; el.className = "sync-estado"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    const pend = E.modo === "conectada" ? cola().length : 0, fall = cola().filter((x) => x.fallido).length;
    const txt = { local: "💾 Modo local (sin plataforma)", iniciando: "☁ Conectando…", sin_sesion: "☁ Sin sesión: solo en este equipo", sin_red: "☁ Sin conexión: se reintenta",
      conectada: E.rol === "docente" ? `👩‍🏫 ${E.usuario.nombre || E.usuario.id} · docente` : `☁ ${E.usuario ? E.usuario.nombre || E.usuario.id : ""} · ${E.estadoSync === "ok" && E.ultimaSync ? "sincronizado " + E.ultimaSync.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }) : E.estadoSync === "sin_red" ? "sin conexión" : "por sincronizar"}${pend ? ` · ${pend} envío(s) en cola` : ""}${fall ? ` · ⚠ ${fall} rechazado(s)` : ""}` }[E.modo];
    el.textContent = txt;
  }
  // Lo que el aviso del modo profesor agrega cuando hay plataforma: alumnos autorizados y entregas versionadas
  function htmlBannerProfesor() {
    if (!CFG || E.rol !== "docente") return "";
    const al = E.alumnos.map((a) => `<a href="?alumno=${encodeURIComponent(a.id)}">${escHTML(a.nombre || a.id)}</a>`).join(" · ");
    const en = E.entregas.map((x) => `<a href="?alumno=${encodeURIComponent(E.alumnoVisto)}&entrega=${encodeURIComponent(x.id)}" class="${E.entregaVista && E.entregaVista.id === x.id ? "sel" : ""}">v${x.version} ${escHTML(x.fase)} · ${escHTML(new Date(x.recibida_en).toLocaleDateString("es-MX"))}</a>`).join(" · ");
    return `${E.error ? `<span class="st-mal">⚠ ${escHTML(E.error)}</span>` : ""}${E.entregaVista ? `<span>Viendo la <b>entrega v${E.entregaVista.version}</b> (${escHTML(E.entregaVista.fase)}) · hash ✓</span>` : ""}
      ${en ? `<span>Entregas: ${en}</span>` : ""}${al ? `<span>Mis alumnos: ${al}</span>` : ""}`;
  }
  function enviarEvaluacion(ev) {
    if (E.modo !== "conectada" || E.rol !== "docente" || !E.alumnoVisto) return;
    encolar({ id: uid(), tipo: "evaluacion", ruta: `/alumnos/${encodeURIComponent(E.alumnoVisto)}/evaluacion`, metodo: "PUT", cuerpo: Object.assign({}, ev, { entrega: E.entregaVista ? E.entregaVista.id : null }) });
  }
  return { iniciar, despuesDeCargar, sincronizar, procesar, entregar, enviarEvaluacion, marcarCambios, fusionar, contrato, resumen, htmlBannerProfesor,
    textoParaCargar: () => E.texto, conectada: () => E.modo === "conectada", get estado() { return E; }, get cola() { return cola(); } };
})();
