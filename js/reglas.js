/* Invernadero Tycoon 3D · js/reglas.js
   Bitácora, dinero y construcción.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ==========================================================================
   PARTE 3 · LÓGICA DEL JUEGO Y MECÁNICAS NUEVAS
   ========================================================================== */

/* ---------- 3.1 Bitácora y BPA (Buenas Prácticas Agrícolas) [T4] ---------- */
// Anota en la bitácora y en el diario en vivo. tipo: "b" bueno · "q" problema · "p" plaga · "c" clima
function registrar(texto, tipo = "") {
  juego.bitacora.unshift({ cuando: `Día ${diaActual()} · ${horaTexto()}`, texto, tipo });
  if (juego.bitacora.length > 120) juego.bitacora.pop();
  if (!$("cajon").hidden && cajonActual === "bitacora") pintarCajon();
  pintarDiario();
}
// Diario: muestra las entradas en orden cronológico (la más nueva abajo)
function pintarDiario() {
  const lista = $("diario-lista"); if (!lista) return;
  const ultimas = juego.bitacora.slice(0, 40).reverse();
  lista.innerHTML = ultimas.length ? ultimas.map((r) => `<div class="ent ${r.tipo}"><span class="cu">${r.cuando}</span>${r.texto}</div>`).join("") : `<div class="ent">Aquí aparecerá todo lo que hagas. Empieza en «Construir».</div>`;
  lista.scrollTop = lista.scrollHeight;
  const u = juego.bitacora[0]; $("diario-ultimo").textContent = u ? `${u.cuando} — ${u.texto}` : "Sin registros todavía.";
}
function plegarDiario(cerrar) { const d = $("diario"); d.classList.toggle("cerrado", cerrar); if (!cerrar) $("diario-lista").scrollTop = 1e6; $("diario-cab").setAttribute("aria-expanded", String(!cerrar)); try { localStorage.setItem("diarioCerrado", cerrar ? "1" : "0"); } catch (e) {} }
$("diario-cab").addEventListener("click", () => plegarDiario(!$("diario").classList.contains("cerrado")));
$("diario-cab").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); plegarDiario(!$("diario").classList.contains("cerrado")); } });
{ let guardado = null; try { guardado = localStorage.getItem("diarioCerrado"); } catch (e) {} plegarDiario(guardado ? guardado === "1" : innerWidth < 1100); }
// Créditos
function abrirCreditos() { $("velo-creditos").hidden = false; $("cr-cerrar").focus(); }
$("b-creditos").addEventListener("click", abrirCreditos); $("b-creditos2").addEventListener("click", abrirCreditos);
$("cr-cerrar").addEventListener("click", () => ($("velo-creditos").hidden = true));
$("velo-creditos").addEventListener("click", (e) => { if (e.target.id === "velo-creditos") $("velo-creditos").hidden = true; });
function infraccion(texto) {
  juego.bpaInfracciones++; juego.bpaDias = 0;
  if (juego.certificado) { juego.certificado = false; aviso("Perdiste la certificación BPA.", "mal"); }
  registrar("Infracción BPA: " + texto, "q"); $("globo-bpa").hidden = false;
}

/* ---------- 3.2 Dinero ---------- */
// cobrar() es la ÚNICA puerta para pagar: si no alcanza, no cobra, avisa y devuelve false.
function cobrar(c, origen) {
  c = Math.max(0, Math.round(c));
  if (!alcanza(c)) return false;
  juego.dinero -= c; if (c) flotante("−$" + c, "#E5533B", origen); pintarEstado(); return true;
}
// gastos que no se pueden rechazar (luz): se cobra hasta donde alcance, nunca menos de $0
function gastoFijo(c) { const pagado = Math.min(juego.dinero, c); juego.dinero -= pagado; return pagado; }
function ganar(c, origen, grande = false) {
  if (c <= 0) return; juego.dinero += c; juego.stats.ganancias += c;
  flotante("+$" + c, "#1F7F3A", origen, grande ? "grande" : ""); pintarEstado();
  const el = document.querySelector(".estado"); el.classList.remove("gano"); void el.offsetWidth; el.classList.add("gano");   // el contador "salta"
}
function alcanza(c) { if (juego.dinero >= c) return true; sinDinero(c); return false; }
let ultimoSinDinero = 0;
function sinDinero(c) {
  const el = document.querySelector(".estado"); el.classList.remove("sin-dinero"); void el.offsetWidth; el.classList.add("sin-dinero"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("sin-dinero"), 1200);
  if (performance.now() - ultimoSinDinero < 800) return; ultimoSinDinero = performance.now();
  aviso(`¡No te alcanza el dinero! Cuesta $${c} y tienes $${Math.floor(juego.dinero)}.`, "mal", "i-moneda");
}

/* ---------- 3.3 Construcción ---------- */
function requisito(k) { const r = CONFIG.construccion[k].requiere; return r && !tiene(r) ? CONFIG.construccion[r].nombre : null; }
function construir(k, opcion, origen) {
  const c = CONFIG.construccion[k];
  if (tiene(k)) return;
  if ((c.nivel || 1) > juego.nivel) { aviso(`🔒 ${c.nombre} requiere Nivel ${c.nivel}.`, "mal"); return; }
  const req = requisito(k); if (req) { aviso("Primero necesitas: " + req, "mal"); return; }
  const precio = c.opciones ? c.opciones[opcion].precio : c.precio;
  if (!alcanza(precio)) return;
  cobrar(precio, origen); juego.construido[k] = true;
  if (c.opciones) { juego.materiales[k] = opcion; aplicarMaterial(k, opcion); }
  const mods = [...Array(juego.modulos).keys(), "base", "fin"];
  animarSistema(k, mods);
  if (k === "cimiento") ref.fantasma.setEnabled(false);
  if (k === "riego") juego.agua = capAgua();
  if (k === "cubierta") juego.integridad = 100;
  if (k === "arduinoRiego" || k === "arduinoTermico") { if (!piezasDe("arduino")[0].nodo.isEnabled()) animarSistema("arduino", ["base"]); }
  registrar(`Construiste: ${c.nombre}${opcion ? " (" + c.opciones[opcion].nombre + ")" : ""}.`, "b");
  const mensajes = { riego: "Riego por goteo listo: el tanque llegó lleno.", captacion: "Ahora la lluvia llena tu tanque gratis.", cubierta: opcion === "polietileno" ? "Cubierta de polietileno: barata, pero cuídala del viento." : "Policarbonato: aísla mejor y resiste el viento.", lucarna: "Abre la lucarna en días calurosos: el aire caliente sale por arriba.", arduinoRiego: "El Arduino ya riega solo según el sensor de humedad.", arduinoTermico: "El Arduino ya ventila solo si hace demasiado calor.", dron: "Dron listo: siembra y cosecha por $5 cada acción." };
  if (mensajes[k]) aviso(mensajes[k], "bien");
  // Paso 2: las zonas aparecen como un área 3D nueva; el resto anota su efecto en la bitácora
  if (c.zona) { crearZona(k, true); registrar(`🏗️ Nueva zona: ${c.nombre}. ${textoEfecto(c)}.`, "b"); aviso(`¡Zona construida: ${c.nombre}!`, "bien grande"); return; }
  if (c.efecto) { registrar(`Efecto de ${c.nombre}: ${textoEfecto(c)}.`, "c"); if (c.efecto.pronostico && !juego.pronostico2) juego.pronostico2 = sortearClima(diaActual() + 2); }
  luego(3, () => camaraA(vistaGeneral(), 1.5));
}
function aplicarMaterial(k, opcion) {
  if (k === "estructura") {
    if (opcion === "metal") { M.estructura.albedoTexture = M.tex.aluminio; M.estructura.metallic = 0.85; M.estructura.roughness = 0.38; }
    else { M.estructura.albedoTexture = M.tex.madera; M.estructura.metallic = 0; M.estructura.roughness = 0.75; }
  } else if (k === "cubierta") {
    if (opcion === "policarbonato") { M.cubierta.albedoTexture = M.tex.policarbonato; M.cubierta.alpha = 0.5; M.cubierta.roughness = 0.25; }
    else { M.cubierta.albedoTexture = M.tex.polietileno; M.cubierta.alpha = 0.34; M.cubierta.roughness = 0.35; }
  }
}
function comprarMaceta(i, origen) {
  if (!tiene("cimiento")) { aviso("Primero construye el cimiento.", "mal"); return; }
  if (i >= lugares() || juego.macetas[i] || !alcanza(CONFIG.maceta.precio)) return;
  cobrar(CONFIG.maceta.precio, origen); juego.macetas[i] = true; animarMaceta(i); registrar(`Maceta ${i + 1} comprada.`);
}
function expandir(origen) {
  if (juego.modulos >= MAX_MOD || !tiene("cimiento")) return;
  const precio = CONFIG.expansiones[juego.modulos - 1]; if (!alcanza(precio)) return;
  cobrar(precio, origen);
  const m = juego.modulos; juego.modulos++;
  const desde = ref.fin.position.x, hasta = xFin(m);
  tween(0, 1.4, (e) => (ref.fin.position.x = desde + (hasta - desde) * e));
  ["cimiento", "estructura", "cubierta", "riego", "captacion", "lucarna", "antiafidos", "sombra", "aspersores", "camara1", "camara2"].forEach((s, k) => { if (tiene(s)) luego(0.3 + k * 0.4, () => animarSistema(s, [m])); });
  camaraA(vistaGeneral(), 1.6); registrar(`Invernadero expandido a ${juego.modulos} módulos.`, "b");
  aviso(`¡Invernadero más grande! Caben ${lugares()} macetas.`, "bien");
}
function reparar(origen) {
  const dano = 100 - juego.integridad; if (dano < 1) return;
  const precio = Math.ceil(dano * (juego.materiales.cubierta === "policarbonato" ? 0.9 : 0.4) * (1 - Math.min(0.8, ef("reparacion"))));   // Paso 2: cobertizo
  if (!alcanza(precio)) return; cobrar(precio, origen); juego.integridad = 100; registrar("Reparaste la cubierta.");
  aviso("Cubierta reparada: ya no se escapa el calor ni entran plagas por los hoyos.", "bien");
}
