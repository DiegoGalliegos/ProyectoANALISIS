/* Invernadero Tycoon 3D · js/progreso.js
   Niveles, tienda de semillas, pedidos y mejoras.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ---------- 3.20 JUEGAZO · Niveles y experiencia ---------- */
const xpNecesaria = (n = juego.nivel) => CONFIG.niveles.xpBase + CONFIG.niveles.xpPorNivel * n;
const desbloqueada = (k) => CONFIG.cultivos[k].nivel <= juego.nivel;
function ganarXP(n, origen) {
  if (!(n > 0)) return;
  juego.xp += n; flotante(`+${n} XP`, "#7C5CD6", origen ? { x: origen.x + 40, y: origen.y + 26 } : null);
  while (juego.xp >= xpNecesaria()) { juego.xp -= xpNecesaria(); juego.nivel++; subirNivel(); }
}
let subidaTimer = 0;
function subirNivel() {
  const n = juego.nivel, nuevas = Object.values(CONFIG.cultivos).filter((c) => c.nivel === n);
  $("subida-n").textContent = n; $("subida-t").textContent = `Ahora eres Nivel ${n}`;
  $("subida-d").innerHTML = nuevas.length ? "Desbloqueaste: " + nuevas.map((c) => `${icono(c.icono, 18)} <b style="font-size:13.5px;color:var(--tinta)">${c.nombre}</b>`).join(", ") : "Sigue cosechando para desbloquear más plantas.";
  $("subida").hidden = false; clearTimeout(subidaTimer); subidaTimer = setTimeout(() => ($("subida").hidden = true), 3800);
  if (!reduceMotion && ref.dron) estallido(V3(0, 1.4, 0));
  registrar(`¡Nivel Subido! Ahora eres Nivel ${n}.` + (nuevas.length ? ` Nuevas semillas: ${nuevas.map((c) => c.nombre).join(", ")}.` : ""), "b");
}
$("subida").addEventListener("click", () => ($("subida").hidden = true));

/* ---------- 3.21 JUEGAZO · Mega-tienda de semillas (50 plantas en 5 pestañas) ---------- */
let tiendaCat = "hortalizas", tiendaMaceta = null;
function abrirTienda(i = null) { tiendaMaceta = i; cajonActual = null; abrirCajon("semillas"); }
function comprarSemillas(k, n, origen) {
  const c = CONFIG.cultivos[k];
  if (!desbloqueada(k)) { aviso(`🔒 ${c.nombre} requiere Nivel ${c.nivel}.`, "mal"); return; }
  const ps = precioSemilla(k); if (!cobrar(ps * n, origen)) return;
  juego.semillas[k] = (juego.semillas[k] || 0) + n;
  registrar(`Compraste ${n} semilla${n > 1 ? "s" : ""} de ${c.nombre.toLowerCase()} por $${ps * n}.`, "b");
  aviso(`Compraste ${n} × ${c.nombre}. Tócale a una maceta vacía para sembrarla.`, "bien", c.icono);
}
function htmlTienda() {
  const lista = Object.entries(CONFIG.cultivos).filter(([, c]) => c.categoria === tiendaCat).sort((a, b) => a[1].nivel - b[1].nivel);
  const destino = tiendaMaceta != null && juego.macetas[tiendaMaceta] && !juego.plantas[tiendaMaceta] ? tiendaMaceta : null;
  const enc = destino != null ? `<p class="nota">Eligiendo semilla para la <b>maceta ${destino + 1}</b>. También puedes comprar sobres para después.</p>` : `<p class="nota">Las semillas que compres quedan guardadas: toca una maceta vacía para sembrarlas.</p>`;
  return enc + `<div class="tienda-grid">` + lista.map(([k, c]) => {
    const bloq = c.nivel > juego.nivel, tienes = juego.semillas[k] || 0, venta = precioHoy(k);
    const luz = c.luz === "sombra" ? `<span class="etiqueta-luz">🌥 sombra</span>` : c.luz === "sol" ? `<span class="etiqueta-luz">☀ sol</span>` : "";
    const acciones = bloq ? `<div class="candado">🔒 Requiere Nivel ${c.nivel}</div>`
      : `<div class="acciones">${destino != null ? `<button class="boton verde peq" data-sembrar="${k}" ${juego.dinero < precioSemilla(k) && !tienes ? "disabled" : ""}>${tienes ? "Sembrar (tienes)" : `Sembrar aquí · $${precioSemilla(k)}`}</button>` : ""}<button class="boton ${destino != null ? "" : "verde "}peq" data-semilla="${k}" data-n="1" ${juego.dinero < precioSemilla(k) ? "disabled" : ""}>Comprar · $${precioSemilla(k)}</button><button class="boton peq" data-semilla="${k}" data-n="5" ${juego.dinero < precioSemilla(k) * 5 ? "disabled" : ""}>×5 · $${precioSemilla(k) * 5}</button>${tienes ? `<span class="tienes">Tienes ${tienes}</span>` : ""}</div>`;
    return `<div class="semilla ${bloq ? "bloq" : ""}"><span class="foto">${bloq ? "🔒" : icono(c.icono, 40)}</span><div><b>${c.nombre}</b>${luz}
      <div class="datos"><span>⏱ Tiempo: <strong>${c.horas} h</strong></span><span>⭐ Recompensa: <strong>${c.xp} XP</strong></span><span>💧 Agua: <strong>${NIVEL_TXT[c.agua]}</strong></span><span>🌱 Nutrientes: <strong>${NIVEL_TXT[c.nutr]}</strong></span><span>Semilla: <strong>$${precioSemilla(k)}</strong></span><span>Se vende en: <strong>$${venta}</strong></span></div>${acciones}</div></div>`;
  }).join("") + `</div>`;
}

/* ---------- 3.16 Pedidos de clientes y reputación (Fase 4) ---------- */
const textoPlazo = (h) => { h = Math.max(0, h); const d = Math.floor(h / 24), hh = Math.floor(h % 24); return d ? `${d} d ${hh} h` : `${hh} h`; };
function generarPedidos() {
  if (!juego.tutorialHecho && diaActual() < 2) return;
  const P = CONFIG.pedidos, d = diaActual(), max = d <= 3 ? 1 : d <= 7 ? 2 : 3;
  const posibles = Object.keys(CONFIG.cultivos).filter((k) => desbloqueada(k) && (CONFIG.cultivos[k].luz !== "sombra" || tiene("sombra")));   // solo plantas desbloqueadas; sin malla sombra, nada que pida sombra
  while (juego.contratos.length < max) {
    const tipo = posibles[Math.floor(azar() * posibles.length)], c = CONFIG.cultivos[tipo];
    const cantidad = 1 + Math.floor(azar() * Math.min(3, 1 + Math.floor(d / 4)));
    const lista = c.categoria === "flores" ? P.clientesFlores : P.clientes, cliente = lista[Math.floor(azar() * lista.length)];
    const plazo = Math.ceil(c.horas * 1.7 + 12 * cantidad + 24);                       // horas de juego para cumplir
    const recompensa = Math.round(cantidad * c.venta * P.premio * (0.8 + juego.reputacion / 250) * (1 + ef("pedidos") + bonoAtractivo()) / 5) * 5;   // Paso 2: oficina y decoración
    juego.contratos.push({ id: ++juego.idPedido, cliente, tipo, cantidad, entregadas: 0, vence: juego.hora + plazo, recompensa, avisado: false });
    registrar(`Nuevo pedido de ${cliente}: ${cantidad} × ${c.nombre.toLowerCase()} en ${textoPlazo(plazo)}. Paga $${recompensa}.`, "c");
    aviso(`📋 Nuevo pedido: ${cliente} quiere ${cantidad} × ${c.nombre.toLowerCase()} por $${recompensa}.`, "", "i-contrato");
  }
}
const pedidoPara = (tipo) => juego.contratos.filter((k) => k.tipo === tipo && k.entregadas < k.cantidad).sort((a, b) => a.vence - b.vence)[0] || null;
function entregarPedido(k, origen, nombre) {
  k.entregadas++;
  if (k.entregadas < k.cantidad) {
    flotante(`Pedido ${k.entregadas}/${k.cantidad}`, "#8A6400", origen);
    registrar(`Entregaste ${nombre} al pedido de ${k.cliente} (${k.entregadas}/${k.cantidad}).`, "b");
    aviso(`Entregaste ${nombre} a ${k.cliente}: ${k.entregadas} de ${k.cantidad}.`, "bien", "i-contrato");
    return;
  }
  juego.contratos = juego.contratos.filter((x) => x !== k); juego.pedidosCumplidos++;
  juego.reputacion = Math.min(100, juego.reputacion + CONFIG.pedidos.repGana);
  ganar(k.recompensa, origen, true); ganarXP(CONFIG.niveles.xpPedido, origen);
  registrar(`¡Pedido cumplido! ${k.cliente} pagó $${k.recompensa}. Reputación +${CONFIG.pedidos.repGana}.`, "b");
  aviso(`¡Pedido cumplido! ${k.cliente} te pagó $${k.recompensa}. Tu reputación sube.`, "bien grande", "i-contrato");
}
function revisarPedidos() {
  juego.contratos.slice().forEach((k) => {
    const resta = k.vence - juego.hora;
    if (resta <= 0) {
      juego.contratos = juego.contratos.filter((x) => x !== k); juego.reputacion = Math.max(0, juego.reputacion - CONFIG.pedidos.repPierde);
      registrar(`Fallaste el pedido de ${k.cliente} (${k.entregadas}/${k.cantidad} ${CONFIG.cultivos[k.tipo].nombre.toLowerCase()}). Reputación −${CONFIG.pedidos.repPierde}.`, "q");
      aviso(`Se venció el pedido de ${k.cliente}. Tu reputación baja.`, "mal", "i-contrato");
    } else if (resta < 12 && !k.avisado) { k.avisado = true; aviso(`¡Quedan menos de 12 horas para el pedido de ${k.cliente}!`, "mal", "i-contrato"); }
  });
}
function rechazarPedido(id) {
  const k = juego.contratos.find((x) => x.id === id); if (!k) return;
  juego.contratos = juego.contratos.filter((x) => x !== k); juego.reputacion = Math.max(0, juego.reputacion - CONFIG.pedidos.repRechazo);
  registrar(`Rechazaste el pedido de ${k.cliente}. Reputación −${CONFIG.pedidos.repRechazo}.`, "q");
}

/* ---------- 3.17 Árbol de mejoras (Fase 4) ---------- */
const factorLuz = () => (tiene("solar") ? CONFIG.mejoras.solar.luz : 1) * Math.max(0.05, 1 - ef("ahorroLuz"));
const bonoCrecimiento = () => 1 + ef("crecimiento") + (tiene("camara1") ? CONFIG.mejoras.camara1.crecimiento : 0) + (tiene("camara2") ? CONFIG.mejoras.camara2.crecimiento : 0);
const nombreRequisito = (k) => (CONFIG.construccion[k] || CONFIG.mejoras[k]).nombre;
const requisitosMejora = (k) => CONFIG.mejoras[k].requiere.filter((r) => !tiene(r)).map(nombreRequisito);
function comprarMejoraVieja(k, origen) {   // (Fase 4) reemplazada por comprarTecnologia()
  const m = CONFIG.mejoras[k]; if (tiene(k)) return;
  const faltan = requisitosMejora(k); if (faltan.length) { aviso("Primero necesitas: " + faltan.join(" y "), "mal"); return; }
  if (!cobrar(m.precio, origen)) return;
  juego.construido[k] = true;
  animarSistema(k, [...Array(juego.modulos).keys(), "base", "fin"]);
  registrar(`Mejora instalada: ${m.nombre}.`, "b"); aviso(`¡Mejora instalada: ${m.nombre}!`, "bien grande", m.icono);
  luego(2.5, () => camaraA(vistaGeneral(), 1.5));
}
// Aspersores: suben la humedad poco a poco hasta la mitad de la zona ideal de cada cultivo (respeta al cactus)
const giroAspersor = Array(8).fill(0);
function aspersores(horas) {
  if (!tiene("aspersores")) return;
  const A = CONFIG.mejoras.aspersores, L = CONFIG.minijuegos.riego.litrosPorPunto;
  juego.plantas.forEach((p, i) => {
    if (!p || !p.viva || p.cosechando) return;
    const s = juego.suelo[i], R = riegoDe(p.tipo), meta = (R.ideal[0] + R.ideal[1]) / 2;
    if (s.humedad >= R.ideal[0] + 2) return;
    const sube = Math.min(A.porHora * horas, meta - s.humedad), litros = sube * L;
    if (sube <= 0 || juego.agua < litros) return;
    juego.agua -= litros; s.humedad += sube; s.entradaL = (s.entradaL || 0) + litros; juego.stats.litros += litros; p.horasSinAgua = 0; giroAspersor[i] = 1.5;
  });
}
// Modelos 3D: paneles solares detrás del invernadero, un aspersor por maceta y luces LED de cultivo bajo el techo
function crearMejoras3D() {
  const MB = BABYLON.MeshBuilder;
  const celdas = new BABYLON.DynamicTexture("celdas", { width: 256, height: 256 }, scene, true);
  { const g = celdas.getContext(); g.fillStyle = "#14325E"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#8FB7E0"; g.lineWidth = 3; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y <= 256; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } celdas.update(); }
  const mSolar = M.pbr("solar", { tex: celdas, metal: 0.4, rugoso: 0.15, barniz: true });
  const solar = new BABYLON.TransformNode("paneles", scene); solar.position.set(-0.5, 0, 1.75);
  [-0.55, 0.55].forEach((x) => {
    const panel = MB.CreateBox("panel", { width: 1.0, height: 0.03, depth: 0.6 }, scene); panel.parent = solar; panel.position.set(x, 0.75, 0); panel.rotation.x = -0.55; panel.material = mSolar; sombras.addShadowCaster(panel);
    [-0.35, 0.35].forEach((dx) => { const pata = MB.CreateCylinder("pataSolar", { diameter: 0.035, height: 0.75 }, scene); pata.parent = solar; pata.position.set(x + dx, 0.37, 0.12); pata.material = M.acero; });
  });
  mallasDe(solar).forEach((m) => (m.isPickable = false)); pz("solar", "base", solar);
  ref.aspersores = [];
  for (let i = 0; i < 8; i++) {
    const pm = posMaceta(i), n = new BABYLON.TransformNode("aspersor", scene); n.position.set(pm.x + 0.27, Y0, pm.z);
    const tubo = MB.CreateCylinder("tuboAsp", { diameter: 0.014, height: 0.5 }, scene); tubo.parent = n; tubo.position.y = 0.25; tubo.material = M.pvc;
    const cabeza = new BABYLON.TransformNode("cabezaAsp", scene); cabeza.parent = n; cabeza.position.y = 0.5;
    const brazo = MB.CreateBox("brazoAsp", { width: 0.09, height: 0.012, depth: 0.012 }, scene); brazo.parent = cabeza; brazo.material = M.motor;
    const tapa = MB.CreateSphere("tapaAsp", { diameter: 0.025, segments: 8 }, scene); tapa.parent = cabeza; tapa.material = M.acero;
    mallasDe(n).forEach((m) => (m.isPickable = false)); pz("aspersores", Math.floor(i / 2), n); ref.aspersores.push(cabeza);
  }
  const led1 = M.pbr("led1", { color: "#2A0F33", brillo: "#D24BFF" }), led2 = M.pbr("led2", { color: "#0F2A33", brillo: "#7FD8FF" });
  for (let m = 0; m < MAX_MOD; m++) [-0.4, 0.4].forEach((z) => {
    [["camara1", led1, Y0 + 1.42, -0.06], ["camara2", led2, Y0 + 1.42, 0.06]].forEach(([sis, mat, y, dz]) => {
      const barra = MB.CreateBox("led", { width: MOD - 0.2, height: 0.025, depth: 0.04 }, scene); barra.position.set(xIni(m) + MOD / 2, y, z + dz); barra.material = mat; barra.isPickable = false; pz(sis, m, barra);
    });
  });
}
function actualizarAspersores(dt) {
  if (!ref.aspersores) return;
  ref.aspersores.forEach((c, i) => { if (giroAspersor[i] > 0) { giroAspersor[i] -= dt; c.rotation.y += dt * 9; } });
}
