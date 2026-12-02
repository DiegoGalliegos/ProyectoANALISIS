/* Invernadero Tycoon 3D · js/laboratorio.js
   v2.2 · SIMULACIÓN EN 3D INTERACTIVA
   1) Equipo tocable: el sensor de humedad YL-69, las pantallas del Arduino, la bomba y el calefactor
      se pueden tocar en 3D para ver su estado en vivo (lectura, caudal, potencia, umbral…).
   2) Repetición 3D de las pruebas STEAM: la prueba de 3 días de la fase T y el día de prueba de la fase A
      ya no son solo texto y gráfica. Se «reproducen» sobre la maceta 1 del invernadero:
      - la tierra se oscurece o se aclara según la humedad;
      - los goteros gotean cuando la bomba está encendida;
      - la planta se pone amarilla y se encoge con el estrés;
      - una etiqueta flotante y el panel muestran hora, humedad, temperatura, bomba y bidón;
      - se puede pausar, adelantar con la barra y tocar la planta o el sensor para leer el valor de ese momento.
   Script clásico: se carga después de graficos.js; app.js llama a LAB3D.preparar(). */
"use strict";
const LAB3D = (() => {
  const R = { activo: false, hist: null, f: 0, play: true, vel: 1, tipo: "t", titulo: "", temp: null, real: null, prev: null, obs: null, sensor: null };
  const fx = (n, d = 0) => Number(n).toFixed(d);
  const muestra = () => R.hist[Math.min(R.hist.length - 1, Math.floor(R.f))];
  const hora = (h) => `Día ${h.dia ?? 1} · ${String(Math.floor(h.hora)).padStart(2, "0")}:${String(Math.round((h.hora % 1) * 60) % 60).padStart(2, "0")}`;
  const lectura = (h) => [`${hora(h)}`, h.h != null ? `humedad ${fx(h.h)} %` : "", `${fx(h.tIn, 1)} °C dentro`, h.tOut != null ? `${fx(h.tOut, 1)} °C afuera` : "",
    `bomba ${h.bomba ? "ENCENDIDA" : "apagada"}`, h.ventana ? "ventana abierta" : "", h.tanque != null ? `bidón ${fx(h.tanque, 1)} L` : "", h.salud != null ? `salud ${fx(h.salud)} %` : ""].filter(Boolean);

  /* ---- 1) equipo tocable en 3D ---- */
  function preparar() {
    // sensor YL-69: es muy delgado, así que se agrega una «caja invisible» más grande para que sea fácil tocarlo
    const pSensor = piezasDe("arduinoRiego").find((p) => p.nodo.name === "sensor");
    if (pSensor) {
      const caja = BABYLON.MeshBuilder.CreateBox("sensorToque", { width: 0.09, height: 0.18, depth: 0.09 }, scene); caja.parent = pSensor.nodo; caja.position.y = 0.03;
      // invisible pero tocable: material con alfa 0 (la animación de construir cambia «visibility», no el material)
      const inv = new BABYLON.StandardMaterial("invisible", scene); inv.alpha = 0; inv.disableDepthWrite = true; caja.material = inv;
      R.sensor = pSensor.nodo;
      registrarClic([caja, ...mallasDe(pSensor.nodo).filter((m) => m !== caja)], { color: "#9CF6FF",
        pista: () => ["Sensor de humedad YL-69", R.activo ? `Repetición: ${muestra().h != null ? fx(muestra().h) + " %" : "—"}` : `Maceta 1: ${juego.macetas[0] ? Math.round(juego.suelo[0].humedad) + " %" : "sin maceta"} · umbral ${juego.umbralRiego} %`],
        alClic: (o) => abrirRadial(o.x, o.y, "Sensor de humedad YL-69", () => R.activo ? `<div class="nota">${lectura(muestra()).join("<br>")}</div>`
          : `<div class="mini">${barra("Lectura", juego.suelo[0].humedad, "var(--agua)", Math.round(juego.suelo[0].humedad) + " %")}${barra("Umbral", juego.umbralRiego, "var(--oro)", juego.umbralRiego + " %")}</div>
             <span class="nota">Dos puntas metálicas miden cuánta corriente pasa por la tierra: más agua = más corriente. Arriba del umbral el Arduino no riega. Charco sin infiltrar: ${(juego.suelo[0].charco || 0).toFixed(2)} L.</span>`, []) });
    }
    // pantallas OLED (riego) y LCD (térmica)
    if (ref.oled) registrarClic([ref.oled.pl], { color: "#9CF6FF", pista: () => ["Pantalla OLED del riego", "Clic para ver las lecturas de todas las macetas."],
      alClic: (o) => abrirRadial(o.x, o.y, "Arduino de riego · lecturas", () => `<div class="mini">${juego.macetas.map((m, i) => m ? barra("M" + (i + 1), juego.suelo[i].humedad, juego.suelo[i].humedad < juego.umbralRiego ? "var(--oro)" : "var(--agua)", Math.round(juego.suelo[i].humedad) + " %") : "").join("")}</div><span class="nota">Umbral ${juego.umbralRiego} % · bomba ${caudalBomba()} L/min.</span>`, []) });
    if (ref.lcd) registrarClic([ref.lcd.pl], { color: "#9CF6FF", pista: () => ["Pantalla LCD · DHT22", `${juego.tIn.toFixed(1)} °C · ${Math.round(juego.hrIn)} % HR`],
      alClic: (o) => abrirRadial(o.x, o.y, "Sensor DHT22 (temperatura y humedad del aire)", () => `<div class="mini">${barra("Temp.", juego.tIn / 45 * 100, juego.tIn > juego.umbralTemp ? "var(--coral)" : "var(--hoja)", juego.tIn.toFixed(1) + " °C")}${barra("Humedad", juego.hrIn, "var(--agua)", Math.round(juego.hrIn) + " %")}${barra("CO₂", (juego.co2 ?? 420) / 10, "var(--hoja)", Math.round(juego.co2 ?? 420) + " ppm")}</div><span class="nota">Ventilador ${juego.ventilador ? "ENCENDIDO" : "apagado"} · se enciende arriba de ${juego.umbralTemp} °C y se apaga 6 °C abajo (histéresis).</span>`, []) });
    // bomba
    if (ref.bomba) registrarClic(mallasDe(ref.bomba.nodo), { color: "#5AA8E6", pista: () => ["Bomba de riego", `${caudalBomba()} L/min · ${riego.activo || R.activo && muestra().bomba ? "encendida" : "apagada"}`],
      alClic: (o) => abrirRadial(o.x, o.y, "Bomba de riego 12 V", () => `<div class="mini">${barra("Tanque", juego.agua / capAgua() * 100, "var(--agua)", Math.round(juego.agua) + " L")}</div><span class="nota">Caudal ${caudalBomba()} L/min = ${Math.round(caudalBomba() * 60)} L/h. Un riego automático de ${CONFIG.agua.goteo} L tarda ${(CONFIG.agua.goteo / caudalBomba()).toFixed(1)} min. En total has bombeado ${juego.stats.litros.toFixed(1)} L.</span>`, []) });
    // calefactor
    const pCal = piezasDe("calefactor")[0];
    if (pCal) registrarClic(mallasDe(pCal.nodo), { color: "#FF8A5B", pista: () => ["Calefactor", juego.calefactor ? `ENCENDIDO · ${FIS.calefactorW} W` : "apagado"],
      alClic: (o) => abrirRadial(o.x, o.y, "Calefactor eléctrico", () => `<span class="nota">${juego.calefactor ? "Encendido" : "Apagado"} · ${FIS.calefactorW} W de calor. Pérdida del invernadero ahora: ${juego.fisica ? juego.fisica.perdidaWK + " W por cada °C" : "—"}, así que sube la temperatura unos ${juego.fisica ? (FIS.calefactorW / juego.fisica.perdidaWK).toFixed(1) : "?"} °C.</span>`, []) });
  }

  /* ---- 2) repetición 3D de una prueba ---- */
  function panel() {
    let p = $("lab3d"); if (p) return p;
    p = document.createElement("section"); p.id = "lab3d"; p.className = "tarjeta lab3d"; p.setAttribute("aria-label", "Repetición 3D de la prueba");
    p.innerHTML = `<h3 id="lab3d-t"></h3><div class="datos" id="lab3d-d" aria-live="polite"></div>
      <div class="fila"><button class="boton peq" id="lab3d-play">⏸</button><input type="range" id="lab3d-barra" min="0" value="0" aria-label="Momento de la prueba">
      <button class="boton peq" id="lab3d-vel">×1</button><button class="boton peq" id="lab3d-cerrar">Cerrar</button></div>
      <small class="nota">Toca la planta o el sensor de humedad para leer el valor de ese momento.</small>`;
    document.body.appendChild(p);
    const et = document.createElement("div"); et.id = "lab3d-et"; et.className = "lab3d-etiqueta"; et.hidden = true; document.body.appendChild(et);
    $("lab3d-play").addEventListener("click", () => { R.play = !R.play; if (R.play && R.f >= R.hist.length - 1) R.f = 0; $("lab3d-play").textContent = R.play ? "⏸" : "▶"; });
    $("lab3d-barra").addEventListener("input", (e) => { R.f = +e.target.value; R.play = false; $("lab3d-play").textContent = "▶"; });
    $("lab3d-vel").addEventListener("click", () => { R.vel = R.vel >= 4 ? 1 : R.vel * 2; $("lab3d-vel").textContent = "×" + R.vel; });
    $("lab3d-cerrar").addEventListener("click", cerrar);
    return p;
  }
  function abrir(hist, { titulo = "Repetición", tipo = "t" } = {}) {
    if (!hist || !hist.length) return;
    if (R.activo) cerrar();
    cerrarCajon(); cerrarRadial();
    Object.assign(R, { activo: true, hist, f: 0, play: true, vel: 1, tipo, titulo, velJuego: juego.velocidad });
    if (juego.velocidad) ponerVelocidad(0);
    // la maceta 1 se muestra aunque no esté comprada (y se regresa como estaba al cerrar)
    const ll = ref.llantas[0].nodo, ti = ref.tierras[0].nodo, tm = ti.material;
    R.prev = { ll: ll.isEnabled(), ti: ti.isEnabled(), esc: ti.scaling.clone(), color: tm.albedoColor.clone(), rug: tm.roughness, sensor: R.sensor ? R.sensor.isEnabled() : null };
    ll.setEnabled(true); ll.position.copyFrom(ll.metadata.final.pos); ti.setEnabled(true); ti.scaling.copyFrom(ti.metadata.final.esc);
    if (R.sensor) { R.sensor.setEnabled(true); R.sensor.position.copyFrom(R.sensor.metadata.final.pos); }
    // planta de la prueba (lechuga, como en la maqueta). Si ya hay una planta real, se esconde mientras tanto.
    R.real = juego.plantas[0]; if (R.real) { R.real.raiz.setEnabled(false); R.real.fijo.setEnabled(false); }
    R.temp = crearPlanta("lechuga", 0); R.temp.crecimiento = 0.8; R.prev.ventanas = juego.ventanas;
    // tocar la planta de la prueba muestra los datos de ese momento (no el menú de la maceta)
    registrarClic(mallasDe(R.temp.raiz), { color: "#74E3A4", pista: () => ["Planta de la prueba", lectura(muestra()).slice(0, 3).join(" · ")],
      alClic: (o) => { R.play = false; $("lab3d-play").textContent = "▶"; abrirRadial(o.x, o.y, "Planta de la prueba · " + hora(muestra()), () => `<div class="nota">${lectura(muestra()).join("<br>")}</div>`, []); } });
    terminarTodo();
    // la cubierta se esconde mientras dura la repetición para ver bien la maceta (se regresa al cerrar)
    R.cubiertas = piezasDe("cubierta").filter((x) => x.nodo.isEnabled()); R.cubiertas.forEach((x) => x.nodo.setEnabled(false));
    const p = panel(); p.hidden = false; $("lab3d-t").textContent = "🧊 " + titulo; $("lab3d-barra").max = hist.length - 1; $("lab3d-play").textContent = "⏸"; $("lab3d-vel").textContent = "×1";
    camaraA({ alpha: -Math.PI / 2 + 0.35, beta: 1.05, radio: 1.7, objetivo: posMaceta(0).add(V3(0, 0.25, 0)) }, 1.2);
    R.ultimo = performance.now();
    R.obs = scene.onBeforeRenderObservable.add(dibujar);
  }
  // se llama antes de dibujar cada cuadro: avanza la repetición y pinta la maceta 1 con los datos de ese momento
  function dibujar() {
    const ahora = performance.now(), dt = Math.min(0.1, (ahora - R.ultimo) / 1000); R.ultimo = ahora;
    if (R.play) { R.f += dt * 6 * R.vel; if (R.f >= R.hist.length - 1) { R.f = R.hist.length - 1; R.play = false; $("lab3d-play").textContent = "▶"; } }
    const h = muestra(), hu = clamp((h.h ?? 60) / 100, 0, 1);
    try { resaltado.removeMesh(ref.llantas[0].nodo); } catch (e) {}   // sin el brillo del tutorial durante la repetición
    // tierra: seca = clara y áspera; mojada = oscura y brillante
    const tm = ref.tierras[0].nodo.material;
    tm.albedoColor = BABYLON.Color3.Lerp(new BABYLON.Color3(0.95, 0.86, 0.76), new BABYLON.Color3(0.38, 0.32, 0.27), hu); tm.roughness = 0.95 - 0.5 * hu;
    // goteo cuando la bomba está encendida
    ref.goteo[0].emitRate = h.bomba && !reduceMotion ? 140 : 0;
    // planta: color y tamaño según salud, sed y calor
    const p = R.temp, salud = clamp((h.salud ?? 100) / 100, 0, 1), sed = h.h != null ? clamp(1 - h.h / 35, 0, 1) : 0, calor = clamp((h.tIn - 30) / 8, 0, 1), frio = clamp((8 - h.tIn) / 8, 0, 1);
    let col = BABYLON.Color3.Lerp(p.base, LIN("#B59A3A"), Math.max(sed, 1 - salud) * 0.8);
    col = BABYLON.Color3.Lerp(col, LIN("#8A6A2A"), calor * 0.5); col = BABYLON.Color3.Lerp(col, LIN("#7FA6C8"), frio * 0.4);
    p.matHoja.albedoColor = col;
    p.raiz.scaling.setAll(0.6 + 0.35 * salud);
    const caida = Math.max(sed, calor * 0.6);
    p.hojas.forEach((x, k) => (x.m.rotation.z = x.base * (1 - caida * 0.7) - caida * 0.6 + 0.02 * Math.sin(ahora / 700 + k)));
    // ventanas de la maqueta → ventanas del invernadero (si existen)
    if (tiene("cubierta")) juego.ventanas = !!h.ventana;
    // textos
    const txt = lectura(h);
    $("lab3d-d").textContent = txt.join(" · "); $("lab3d-barra").value = Math.floor(R.f);
    const et = $("lab3d-et"), pt = puntoMundo(posMaceta(0).add(V3(0, 0.75, 0)));
    et.hidden = false; et.textContent = `${h.h != null ? "💧 " + fx(h.h) + " %  " : ""}🌡 ${fx(h.tIn, 1)} °C  ${h.bomba ? "🚿 bomba" : ""}`; et.style.left = pt.x + "px"; et.style.top = pt.y + "px";
  }
  function cerrar() {
    if (!R.activo) return;
    R.activo = false; scene.onBeforeRenderObservable.remove(R.obs); R.obs = null;
    if (R.temp) { quitarPlanta(R.temp); R.temp = null; }
    if (R.real) { R.real.raiz.setEnabled(true); R.real.fijo.setEnabled(true); R.real = null; }
    const ll = ref.llantas[0].nodo, ti = ref.tierras[0].nodo, tm = ti.material, pv = R.prev;
    ll.setEnabled(pv.ll); ti.setEnabled(pv.ti); ti.scaling.copyFrom(pv.esc); tm.albedoColor = pv.color; tm.roughness = pv.rug;
    if (R.sensor && pv.sensor != null) R.sensor.setEnabled(pv.sensor);
    if (pv.ventanas != null) juego.ventanas = pv.ventanas;
    (R.cubiertas || []).forEach((x) => x.nodo.setEnabled(true)); R.cubiertas = null;
    ref.goteo[0].emitRate = 0;
    $("lab3d").hidden = true; $("lab3d-et").hidden = true;
    if (R.velJuego && !MODO_PROFESOR) ponerVelocidad(R.velJuego);
    camaraA(vistaGeneral(), 1.2);
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && R.activo) cerrar(); });
  return { preparar, abrir, cerrar, get activo() { return R.activo; } };
})();
