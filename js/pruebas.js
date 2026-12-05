/* Invernadero Tycoon 3D · js/pruebas.js
   v2.5 · PRUEBAS AUTOMÁTICAS DE LA SIMULACIÓN (coherencia entre la maqueta de laboratorio y el juego)
   Se corren abriendo  index.html?pruebas=1  (o desde la consola con PRUEBAS.correr()).
   No guardan nada: al terminar se recarga la página para volver a la partida.
   Qué revisan:
     1. Nutrientes agotados: sin un nutriente no hay crecimiento, en la maqueta y en el juego.
     2. Funciones físicas compartidas (FIS_COMUN): las dos simulaciones usan exactamente las mismas.
     3. Mismas decisiones: con la misma lectura del sensor, la bomba hace lo mismo en la maqueta y en el juego.
     4. Equivalencia: un programa aprobado en la maqueta también mantiene la humedad en rango en el juego.
     5. Conservación del agua en el juego: tanque, tierra, charco, drenaje y evapotranspiración.
     6. Conservación del agua en la maqueta.
     7. Mismos resultados con distintas velocidades del juego y pasos de simulación.
     8. Semillas reproducibles: la misma semilla da el mismo experimento.
     9. Protección del Arduino: tras 3 fallas seguidas el riego queda bloqueado (no vuelve a encender solo).
    10. El estado interno de las bombas y del azar se guarda y se recupera.
   Script clásico: se carga después de steam.js. */
"use strict";
const PRUEBAS = (() => {
  const PROGRAMA_BUENO = [{ tipo: "encender", p: { x: 40 } }, { tipo: "apagar", p: { x: 60 } }, { tipo: "maximo", p: { m: 5 } }, { tipo: "tanque", p: { l: 0.3 } }];
  const cerca = (a, b, tol) => Math.abs(a - b) <= tol;

  // Partida de prueba: invernadero con cubierta, riego, Arduino y una lechuga en la maceta 1
  function montar(semilla = 12345) {
    GUARDADO.activo = false;
    reiniciarPartida(semilla);                                  // la semilla se usa desde el suelo y el mercado iniciales
    juego.suelo.forEach((s) => Object.assign(s, { humedad: 55, charco: 0, ph: 6.5, N: 70, P: 50, K: 60, drenadoL: 0, entradaL: 0, etL: 0 }));
    juego.dinero = 1e6; juego.nivel = 20;
    construir("cimiento"); construir("estructura", "madera"); construir("cubierta", "polietileno"); construir("riego"); construir("arduinoRiego");
    comprarMaceta(0); terminarTodo(); sembrar(0, "lechuga");
    juego.agua = capAgua(); ponerVelocidad(0);
  }
  // Corre la simulación del juego sin dibujar (igual que el ciclo principal, en pasos de «paso» horas)
  function simular(horas, paso, { plagas = false, alPaso = null } = {}) {
    let dp = diaActual();
    for (let h = 0; h < horas - 1e-9; h += paso) {
      const dt = Math.min(paso, horas - h); juego.hora += dt;
      if (diaActual() !== dp) { dp = diaActual(); nuevoDia(); }
      if (alPaso) alPaso();
      actualizarClima(dt); arduino(dt); if (plagas) actualizarPlagas(dt); actualizarPlantas(dt);
    }
  }
  const resultados = [];
  function prueba(nombre, fn) {
    try { const r = fn(); resultados.push({ nombre, ok: !!r.ok, detalle: r.detalle || "" }); }
    catch (e) { resultados.push({ nombre, ok: false, detalle: "error: " + (e && e.message) }); console.error(e); }
  }

  function correr() {
    resultados.length = 0;
    const tel0 = Telemetria.eventos.length;

    prueba("1. Nutriente agotado detiene el crecimiento (maqueta y juego)", () => {
      const s = INV.sim.crear({ suelo: { N: 0 }, humedadInicial: 0.7 }), c0 = s.crecimiento;
      INV.sim.correr(s, 24 * 60, null, 60);
      const juegoF = factorNPK({ N: 0, P: 60, K: 60 }, "hortalizas");
      const maquetaF = INV.sim.factorNutrientes({ cultivo: "lechuga", N: 0, P: 50, K: 55 });
      return { ok: s.crecimiento === c0 && juegoF === 0 && maquetaF === 0, detalle: `maqueta: crecimiento ${c0} → ${s.crecimiento.toFixed(4)}, factor ${maquetaF} · juego: factor ${juegoF}` };
    });

    prueba("2. Funciones físicas compartidas", () => {
      const ok = FIS.es === FIS_COMUN.es && FIS.vaporSat === FIS_COMUN.vaporSat && [0, 0.2, 0.5, 0.8].every((x) => INV.sim.Ks(x * INV.sim.AGUA_UTIL) === FIS_COMUN.ks(x))
        && [0, 0.25, 0.5, 1].every((r) => FIS_COMUN.respuestaNutriente(r) === (r <= 0 ? 0 : Math.min(1, r / 0.5)));
      return { ok, detalle: "es, vaporSat, Ks y respuesta a nutrientes: la misma función en js/fisica.js y js/banco.js" };
    });

    prueba("3. Misma lectura → misma decisión de la bomba (maqueta vs. juego)", () => {
      montar(); STEAM._st.t = { cargado: PROGRAMA_BUENO, programa: PROGRAMA_BUENO };
      const serie = Array.from({ length: 360 }, (_, k) => 50 + 35 * Math.sin(k / 30));       // 1 h de lecturas cada 10 s
      const caudal = caudalBomba() * 60, ctl = INV.bloques.crearControlador(PROGRAMA_BUENO);
      const m = INV.sim.crear({ caudal }); m.tanque = 1000; const banco = [];
      serie.forEach((h) => { m.W = h / 100 * INV.sim.AGUA_UTIL; ctl(m); INV.riego.avanzar(m, 10, caudal, m.tanque); banco.push(m.bomba ? 1 : 0); });
      const enJuego = []; juego.agua = 1e5; const s = juego.suelo[0];
      serie.forEach((h) => { s.humedad = h; s.charco = 0; STEAM.ejecutarPrograma(10 / 3600); enJuego.push(juego.riegoCtl[0].bomba ? 1 : 0); juego.plantas[0].viva = true; });
      const dif = banco.filter((b, k) => b !== enJuego[k]).length;
      return { ok: dif === 0, detalle: `${serie.length} ciclos de 10 s · diferencias: ${dif} · encendidos: maqueta ${banco.filter(Boolean).length}, juego ${enJuego.filter(Boolean).length}` };
    });

    prueba("4. Programa aprobado en la maqueta → también funciona en el juego (3 días)", () => {
      // maqueta (igual que la fase T)
      const caudal = caudalBomba() * 60, m = INV.sim.crear({ cultivo: "lechuga", caudal, horaInicio: 6, humedadInicial: 0.3 });
      INV.sim.correr(m, 3 * 24 * 60, INV.bloques.crearControlador(PROGRAMA_BUENO), 20);
      const rangoM = m.totales.minEnRango / m.totales.minutos * 100;
      // juego
      montar(); STEAM._st.t = { cargado: PROGRAMA_BUENO, programa: PROGRAMA_BUENO }; juego.suelo[0].humedad = 30;
      let dentro = 0, total = 0, maxMin = 0;
      simular(72, 0.05, { alPaso: () => { juego.ventanas = true; const p = juego.plantas[0]; if (p) { p.salud = 100; p.viva = true; }
        const h = juego.suelo[0].humedad; total++; if (h >= 40 && h <= 80) dentro++; maxMin = Math.max(maxMin, (juego.riegoCtl[0] || {}).minBombaMax || 0); } });
      const regoJ = juego.stats.litros > 0;
      const rangoJ = dentro / total * 100;
      // se cuenta desde que el programa sube la humedad por primera vez (la tierra empieza seca a propósito)
      return { ok: rangoM >= 70 && rangoJ >= 70 && maxMin <= 5 + 1 / 6 && m.totales.minBombaMax <= 5 + 1 / 6 && m.totales.riegoL > 0 && regoJ,
        detalle: `humedad 40–80 %: maqueta ${rangoM.toFixed(0)} % · juego ${rangoJ.toFixed(0)} % del tiempo · regó: maqueta ${m.totales.riegoL.toFixed(2)} L, juego ${juego.stats.litros.toFixed(2)} L · bomba seguida máx.: maqueta ${m.totales.minBombaMax.toFixed(1)} min, juego ${maxMin.toFixed(1)} min (límite 5)` };
    });

    prueba("5. Conservación del agua en el juego (48 h)", () => {
      montar(); STEAM._st.t = { cargado: PROGRAMA_BUENO, programa: PROGRAMA_BUENO };
      const s = juego.suelo[0], g0 = aguaGuardadaL(s), t0 = juego.agua, l0 = juego.stats.litros;
      simular(48, 0.05, { alPaso: () => { juego.clima = "soleado"; const p = juego.plantas[0]; if (p) { p.salud = 100; p.viva = true; } } });
      const balance = (aguaGuardadaL(s) - g0) - (s.entradaL - s.etL - s.drenadoL), tanque = (t0 - juego.agua) - (juego.stats.litros - l0);
      return { ok: cerca(balance, 0, 1e-6) && cerca(tanque, 0, 1e-6),
        detalle: `maceta: entradas ${s.entradaL.toFixed(2)} L − ET ${s.etL.toFixed(2)} L − drenaje ${s.drenadoL.toFixed(2)} L = Δ guardada (error ${balance.toExponential(1)} L) · tanque: salió ${(t0 - juego.agua).toFixed(2)} L = regado ${(juego.stats.litros - l0).toFixed(2)} L` };
    });

    prueba("6. Conservación del agua en la maqueta (3 días)", () => {
      const m = INV.sim.crear({ caudal: 80, humedadInicial: 0.3 }), W0 = m.W, T0 = m.tanque;   // empieza seca: tiene que regar
      INV.sim.correr(m, 3 * 24 * 60, INV.bloques.crearControlador(PROGRAMA_BUENO), 20);
      const T = m.totales, suelo = (m.W - W0) * m.areaSuelo - (T.riegoL + T.condL - T.etL - T.drenL), tanque = (T0 - m.tanque) - T.riegoL;
      return { ok: cerca(suelo, 0, 1e-6) && cerca(tanque, 0, 1e-9), detalle: `riego ${T.riegoL.toFixed(2)} + condensación ${T.condL.toFixed(3)} − ET ${T.etL.toFixed(2)} − drenaje ${T.drenL.toFixed(2)} L = Δ suelo (error ${suelo.toExponential(1)} L)` };
    });

    prueba("7. Mismos resultados con distintas velocidades y pasos (24 h)", () => {
      // pasos reales del ciclo principal: 1× ≈ 0.0064 h, 4× ≈ 0.0256 h por cuadro, tope 0.25 h
      const final = (paso) => { montar(777); STEAM._st.t = { cargado: PROGRAMA_BUENO, programa: PROGRAMA_BUENO };
        simular(24, paso, { alPaso: () => { const p = juego.plantas[0]; if (p) { p.salud = 100; p.viva = true; } } });
        const p = juego.plantas[0]; return { t: juego.tIn, h: juego.suelo[0].humedad, c: p ? p.crecimiento : 0, co2: juego.co2 }; };
      const a = final(0.0064), b = final(0.0256), c = final(0.25);
      const ok = [b, c].every((x) => cerca(x.t, a.t, 1) && cerca(x.h, a.h, 6) && cerca(x.c, a.c, Math.max(0.01, a.c * 0.05)) && cerca(x.co2, a.co2, 25));
      const m1 = INV.sim.crear(), m2 = INV.sim.crear(); INV.sim.correr(m1, 1440, null, 60, 1 / 6); INV.sim.correr(m2, 1440, null, 60, 1);
      const okM = cerca(m1.totales.tMax, m2.totales.tMax, 1) && cerca(m1.W, m2.W, 0.5);
      return { ok: ok && okM, detalle: `juego T: ${a.t.toFixed(2)} / ${b.t.toFixed(2)} / ${c.t.toFixed(2)} °C · humedad ${a.h.toFixed(1)} / ${b.h.toFixed(1)} / ${c.h.toFixed(1)} % · crecimiento ${a.c.toFixed(3)} / ${b.c.toFixed(3)} / ${c.c.toFixed(3)} · maqueta Tmáx ${m1.totales.tMax.toFixed(2)} vs ${m2.totales.tMax.toFixed(2)} °C (paso 10 s vs 1 min)` };
    });

    prueba("8. Semillas reproducibles", () => {
      const huella = (semilla) => { montar(semilla); simular(96, 0.25, { plagas: true });
        return JSON.stringify([juego.clima, juego.pronostico, Math.round(juego.tIn * 100), juego.plantas[0] && juego.plantas[0].plaga && juego.plantas[0].plaga.tipo, juego.mercado && JSON.stringify(juego.mercado).length, AZAR.estado]); };
      const a = huella(2024), b = huella(2024), c = huella(9999);
      return { ok: a === b && a !== c, detalle: `misma semilla → ${a === b ? "idéntico" : "DISTINTO"} · otra semilla → ${a !== c ? "distinto" : "IGUAL"}` };
    });

    prueba("9. Protección: tras 3 fallas seguidas el riego queda bloqueado", () => {
      // maqueta con el sensor descompuesto (siempre lee seco)
      const prog = [{ tipo: "encender", p: { x: 40 } }, { tipo: "maximo", p: { m: 2 } }], ctl = INV.bloques.crearControlador(prog);
      const m = INV.sim.crear({ caudal: 80 });
      INV.sim.correr(m, 24 * 60, (x) => { x.W = 0; ctl(x); }, 60);
      const minutosM = m.totales.riegoL / 80 * 60;
      // juego con el tanque vacío (la bomba gira en seco y el sensor nunca sube)
      montar(); STEAM._st.t = { cargado: prog, programa: prog }; juego.agua = 0; juego.suelo[0].humedad = 10;
      let encendidos = 0, antes = false;
      simular(6, 0.01, { alPaso: () => { const p = juego.plantas[0]; if (p) { p.salud = 100; p.viva = true; } juego.suelo[0].humedad = 10;
        const e = juego.riegoCtl[0]; if (e && e.bomba && !antes) encendidos++; antes = !!(e && e.bomba); } });
      const bloqueadoJ = !!(juego.riegoCtl[0] && juego.riegoCtl[0].bloqueado);       // se lee ANTES de rearmar
      STEAM.rearmarRiego(); const rearmado = !juego.riegoCtl[0].bloqueado;
      return { ok: m.bloqueado && m.totales.bloqueos === 3 && minutosM <= 3 * 2 + 0.5 && bloqueadoJ && encendidos === 3 && juego.agua === 0 && rearmado,
        detalle: `maqueta: ${m.totales.bloqueos} fallas → ${m.bloqueado ? "BLOQUEADO" : "sin bloqueo"}, ${minutosM.toFixed(1)} min de bomba en 24 h · juego: ${encendidos} arranques en 6 h → ${bloqueadoJ ? "BLOQUEADO" : "sin bloqueo"} · rearme ${rearmado ? "✓" : "✗"}` };
    });

    prueba("10. Se guarda y recupera el estado de las bombas y del azar", () => {
      montar(); juego.riegoCtl[0] = { bomba: true, minBomba: 1.5, pulsoSeg: 12, espera: 7, fallas: 2, bloqueado: false, avisado: false };
      const d = JSON.parse(JSON.stringify(datosPartida(), filtroJSON)), sig = azar();
      const v = validarPartida(d); AZAR.sembrar(v.juego.azarEstado); const sig2 = azar();
      const e = v.juego.riegoCtl[0];
      return { ok: v.ok && e.bomba && e.minBomba === 1.5 && e.pulsoSeg === 12 && e.espera === 7 && e.fallas === 2 && sig === sig2,
        detalle: `bomba ${JSON.stringify(e)} · siguiente número al azar igual al recuperar: ${sig === sig2}` };
    });

    // ---- v2.6: evaluación y plataforma ----
    prueba("11. Errores de la fase M separados por tipo (y la interfaz no cuenta como intento)", () => {
      montar(); STEAM._st.m = null; STEAM._st.desbloqueadas.M = true; STEAM.abrir("M"); const m = STEAM._st.m, e = m.area, tipos = [];
      const intenta = (txt) => { $("st-r-area").value = txt; document.querySelector("[data-st-comprobar='area']").click(); tipos.push((m.ultimoError || {}).area ? m.ultimoError.area.tipo : "ok"); };
      intenta("hola"); intenta((e * 10000).toFixed(1)); intenta((e * 4).toFixed(4)); intenta((e * 1.3).toFixed(4)); intenta(e.toFixed(3));
      cerrarCajon();
      const esperado = ["interfaz", "unidades", "interpretacion", "calculo", "ok"];
      return { ok: JSON.stringify(tipos) === JSON.stringify(esperado) && m.intentos.area === 4, detalle: `${tipos.join(" → ")} · intentos contados: ${m.intentos.area} de 5 respuestas` };
    });
    prueba("12. Al resolver un conflicto no se pierde evidencia de ninguna copia", () => {
      const a = { juego: { dinero: 1 }, steam: { experimentos: [{ id: "a1" }], comparaciones: [], aprendizajes: [{ id: "la" }], entregas: [], explicaciones: { x: { texto: "A" } } }, telemetria: [{ id: "e1", ts: "1" }] };
      const b = { juego: { dinero: 2 }, steam: { experimentos: [{ id: "b1" }, { id: "a1" }], comparaciones: [{ id: "c" }], aprendizajes: [], entregas: [{ id: "eb" }], explicaciones: { x: { texto: "B" }, y: { texto: "B" } } }, telemetria: [{ id: "e2", ts: "2" }, { id: "e1", ts: "1" }] };
      const f = PLATAFORMA.fusionar(a, b);
      const ok = f.juego.dinero === 1 && f.steam.experimentos.length === 2 && f.steam.aprendizajes.length === 1 && f.steam.comparaciones.length === 1 && f.steam.entregas.length === 1
        && f.steam.explicaciones.x.texto === "A" && f.steam.explicaciones.y && f.telemetria.length === 2;
      return { ok, detalle: `estado de la copia elegida · experimentos ${f.steam.experimentos.length}, eventos ${f.telemetria.length}, explicaciones ${Object.keys(f.steam.explicaciones).length} (sin duplicados)` };
    });
    prueba("13. Entregas y evidencias se guardan, se validan y se recuperan", () => {
      montar(); const st = STEAM._st;
      st.experimentos.push({ id: "x1", fase: "A", n: 1, hipotesis: "h".repeat(5000), serie: [1, 2], condiciones: {}, metricas: {} });
      st.entregas.push({ id: "en1", fase: "A", version: 1, hash: "abc", estado: "local" }); st.explicaciones["a-vent"] = { texto: "porque…", criterio: "A-C1" };
      const v = validarPartida(JSON.parse(JSON.stringify(datosPartida(), filtroJSON)));
      return { ok: v.ok && v.steam.experimentos[0].hipotesis.length === 3000 && v.steam.entregas[0].id === "en1" && v.steam.explicaciones["a-vent"].texto === "porque…",
        detalle: "hipótesis recortada a 3 000 caracteres; entrega y explicación intactas" };
    });

    window.RESULTADOS_PRUEBAS = resultados.slice();
    Telemetria.eventos.splice(tel0);                     // las pruebas no dejan telemetría
    return resultados;
  }
  function mostrar() {
    const r = correr(), ok = r.filter((x) => x.ok).length;
    const p = document.createElement("section"); p.className = "tarjeta panel-pruebas"; p.setAttribute("role", "region"); p.setAttribute("aria-label", "Pruebas automáticas");
    p.innerHTML = `<h2>Pruebas automáticas de la simulación · ${ok} de ${r.length}</h2><ol>${r.map((x) => `<li class="${x.ok ? "st-bien" : "st-mal"}"><b>${x.ok ? "✓" : "✗"} ${escHTML(x.nombre)}</b><small>${escHTML(x.detalle)}</small></li>`).join("")}</ol>
      <p class="nota">No se guardó nada. <button class="boton peq" onclick="location.search=''">Volver al juego</button></p>`;
    document.body.appendChild(p);
  }
  return { correr, mostrar, montar, simular };
})();
if (new URLSearchParams(location.search).has("pruebas")) addEventListener("load", () => setTimeout(() => PRUEBAS.mostrar(), 1500));
