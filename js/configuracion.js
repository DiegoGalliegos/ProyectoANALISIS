/* Invernadero Tycoon 3D · js/configuracion.js
   Configuración del juego: 50 plantas, CONFIG, construcciones, tecnologías, mercado.
   Script clásico: se carga en orden desde index.html y comparte el ámbito global. */
"use strict";
/* ==========================================================================
   PARTE 1 · ESTADO DEL JUEGO Y CONFIGURACIÓN
   Todo lo editable está en CONFIG. Las 6 tesis del proyecto están marcadas
   con [T1]…[T6] donde se aplican:
   [T1] Diseño: invernadero tipo capilla, materiales, ventilación lateral y cenital (INIA Boletín 321; Barrios, FUCOA)
   [T2] Agua: riego por goteo y captación de agua de lluvia (INIA 321; Guía Qorichacra cap. IV)
   [T3] Clima: temperatura y humedad por cultivo, malla sombra, manta térmica (Guía Qorichacra 5.3.9)
   [T4] Manejo Integrado de Plagas: monitoreo, umbral, control biológico/cultural/químico, EPP, carencia (SENASICA 2019)
   [T5] Suelo y nutrición: pH, N-P-K, composta (Demaestri y Viale 2018)
   [T6] Automatización con Arduino: riego por humedad del suelo y control térmico con pantallas (Benítez et al., ACOFI 2025)
   ========================================================================== */
/* ==========================================================================
   JUEGAZO · PASO 1 · BASE DE DATOS DE 50 PLANTAS
   Cada planta tiene los datos de juego que pide el diseño:
     id, name, category, unlockLevel, growthTime (horas de juego), waterNeeds (low/med/high),
     nutrientNeeds (low/med/high), seedPrice, baseSellPrice, xpReward
   y además «art» (el/la), «icon» y «look» (cómo se ve en 3D).
   Balance: los primeros niveles son baratos y rápidos; los altos son caros y lentos,
   pero dejan mucha más ganancia por hora (de ~$1/h en nivel 1 a ~$4.7/h en nivel 20).
   ========================================================================== */
const PLANTAS = [
  // ---- HORTALIZAS ----
  { id: "rabano",     name: "Rábano",     art: "el", category: "hortalizas", unlockLevel: 1, growthTime: 30, waterNeeds: "med",  nutrientNeeds: "low",  seedPrice: 5,  baseSellPrice: 45,  xpReward: 12, icon: "i-rabano",   look: { modelo: "raiz", hoja: "#3F7F32", fruto: "#C8264E", raiz: [0.035, 0.04] }, temp: [8, 26] },
  { id: "lechuga",    name: "Lechuga",    art: "la", category: "hortalizas", unlockLevel: 1, growthTime: 44, waterNeeds: "high", nutrientNeeds: "med",  seedPrice: 8,  baseSellPrice: 70,  xpReward: 14, icon: "i-lechuga",  look: { modelo: "roseta", hoja: "#7DB84A" }, temp: [8, 25] },
  { id: "zanahoria",  name: "Zanahoria",  art: "la", category: "hortalizas", unlockLevel: 2, growthTime: 34, waterNeeds: "med",  nutrientNeeds: "low",  seedPrice: 9,  baseSellPrice: 49,  xpReward: 15, icon: "🥕", look: { modelo: "raiz", hoja: "#3E8E3A", fruto: "#F07A1A", raiz: [0.022, 0.075] } },
  { id: "jitomate",   name: "Jitomate",   art: "el", category: "hortalizas", unlockLevel: 3, growthTime: 76, waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 15, baseSellPrice: 150, xpReward: 23, icon: "i-jitomate", look: { modelo: "tomatera", hoja: "#3C7A33", fruto: "#D4291C" }, temp: [15, 30], hr: [40, 60] },
  { id: "cebolla",    name: "Cebolla",    art: "la", category: "hortalizas", unlockLevel: 2, growthTime: 34, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 9,  baseSellPrice: 49,  xpReward: 15, icon: "🧅", look: { modelo: "raiz", hoja: "#5E9E4A", fruto: "#E9D2B4", raiz: [0.045, 0.042] } },
  { id: "papa",       name: "Papa",       art: "la", category: "hortalizas", unlockLevel: 3, growthTime: 39, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 13, baseSellPrice: 65,  xpReward: 18, icon: "🥔", look: { modelo: "raiz", hoja: "#3E7F35", fruto: "#A87A4A", raiz: [0.046, 0.036] } },
  { id: "pimiento",   name: "Pimiento",   art: "el", category: "hortalizas", unlockLevel: 4, growthTime: 43, waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 19, baseSellPrice: 82,  xpReward: 21, icon: "🫑", look: { modelo: "tomatera", hoja: "#3A7A30", fruto: "#2FA83A", forma: [1, 1.3, 1] } },
  { id: "pepino",     name: "Pepino",     art: "el", category: "hortalizas", unlockLevel: 4, growthTime: 43, waterNeeds: "high", nutrientNeeds: "med",  seedPrice: 19, baseSellPrice: 82,  xpReward: 21, icon: "🥒", look: { modelo: "rastrera", hoja: "#3F7F2A", fruto: "#3F7F2A", forma: [0.8, 0.7, 2.4] } },
  { id: "berenjena",  name: "Berenjena",  art: "la", category: "hortalizas", unlockLevel: 5, growthTime: 47, waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 24, baseSellPrice: 100, xpReward: 24, icon: "🍆", look: { modelo: "tomatera", hoja: "#3F6E35", fruto: "#4B2A5E", forma: [0.9, 1.7, 0.9] } },
  { id: "calabaza",   name: "Calabaza",   art: "la", category: "hortalizas", unlockLevel: 6, growthTime: 51, waterNeeds: "high", nutrientNeeds: "high", seedPrice: 31, baseSellPrice: 121, xpReward: 27, icon: "🎃", look: { modelo: "rastrera", hoja: "#4E8F3A", fruto: "#E8821E", tam: 2.4, forma: [1.2, 0.8, 1.2] } },
  // ---- FRUTAS ----
  { id: "fresa",      name: "Fresa",      art: "la", category: "frutas", unlockLevel: 2,  growthTime: 60,  waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 12, baseSellPrice: 110, xpReward: 18, icon: "i-fresa", look: { modelo: "rastrera", hoja: "#3E8E3A", fruto: "#E2303C" }, temp: [10, 27] },
  { id: "sandia",     name: "Sandía",     art: "la", category: "frutas", unlockLevel: 6,  growthTime: 69,  waterNeeds: "high", nutrientNeeds: "high", seedPrice: 31, baseSellPrice: 153, xpReward: 30, icon: "🍉", look: { modelo: "rastrera", hoja: "#3E7F2E", fruto: "#2F6E2A", tam: 3, forma: [1, 0.85, 1.35] }, luz: "sol" },
  { id: "melon",      name: "Melón",      art: "el", category: "frutas", unlockLevel: 5,  growthTime: 63,  waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 24, baseSellPrice: 126, xpReward: 26, icon: "🍈", look: { modelo: "rastrera", hoja: "#4E8F3A", fruto: "#D8C27A", tam: 2.2 }, luz: "sol" },
  { id: "pina",       name: "Piña",       art: "la", category: "frutas", unlockLevel: 8,  growthTime: 80,  waterNeeds: "low",  nutrientNeeds: "med",  seedPrice: 46, baseSellPrice: 210, xpReward: 36, icon: "🍍", look: { modelo: "pina", hoja: "#4E7F4A", fruto: "#D9A23A" }, luz: "sol", temp: [18, 34] },
  { id: "uva",        name: "Uva",        art: "la", category: "frutas", unlockLevel: 7,  growthTime: 75,  waterNeeds: "low",  nutrientNeeds: "med",  seedPrice: 38, baseSellPrice: 181, xpReward: 33, icon: "🍇", look: { modelo: "tomatera", hoja: "#4E8F3A", fruto: "#5B2E7A", tam: 0.55 } },
  { id: "manzana",    name: "Manzana",    art: "la", category: "frutas", unlockLevel: 9,  growthTime: 86,  waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 54, baseSellPrice: 243, xpReward: 39, icon: "🍎", look: { modelo: "arbol", hoja: "#3E8E3A", fruto: "#C8261C" } },
  { id: "naranja",    name: "Naranja",    art: "la", category: "frutas", unlockLevel: 9,  growthTime: 86,  waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 54, baseSellPrice: 243, xpReward: 39, icon: "🍊", look: { modelo: "arbol", hoja: "#2E7D3A", fruto: "#F08A1A" } },
  { id: "pera",       name: "Pera",       art: "la", category: "frutas", unlockLevel: 10, growthTime: 92,  waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 63, baseSellPrice: 278, xpReward: 42, icon: "🍐", look: { modelo: "arbol", hoja: "#4E8F3A", fruto: "#B8C43A", forma: [1, 1.3, 1] } },
  { id: "durazno",    name: "Durazno",    art: "el", category: "frutas", unlockLevel: 11, growthTime: 97,  waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 73, baseSellPrice: 314, xpReward: 46, icon: "🍑", look: { modelo: "arbol", hoja: "#3E8E3A", fruto: "#F2A07A" } },
  { id: "mango",      name: "Mango",      art: "el", category: "frutas", unlockLevel: 12, growthTime: 103, waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 82, baseSellPrice: 353, xpReward: 49, icon: "🥭", look: { modelo: "arbol", hoja: "#2E6E30", fruto: "#F2B33A", forma: [1, 1.25, 0.9] }, luz: "sol", temp: [18, 36] },
  // ---- HIERBAS ----
  { id: "albahaca",   name: "Albahaca",   art: "la", category: "hierbas", unlockLevel: 1, growthTime: 24, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 5,  baseSellPrice: 30,  xpReward: 12, icon: "🌿", look: { modelo: "hierba", hoja: "#3E9A3A", ancho: 0.55 } },
  { id: "menta",      name: "Menta",      art: "la", category: "hierbas", unlockLevel: 2, growthTime: 28, waterNeeds: "high", nutrientNeeds: "low",  seedPrice: 9,  baseSellPrice: 42,  xpReward: 14, icon: "🌱", look: { modelo: "hierba", hoja: "#5DBB63", ancho: 0.5 } },
  { id: "oregano",    name: "Orégano",    art: "el", category: "hierbas", unlockLevel: 3, growthTime: 31, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 13, baseSellPrice: 54,  xpReward: 17, icon: "🌿", look: { modelo: "hierba", hoja: "#5E8E4A", ancho: 0.35 } },
  { id: "romero",     name: "Romero",     art: "el", category: "hierbas", unlockLevel: 4, growthTime: 34, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 19, baseSellPrice: 69,  xpReward: 20, icon: "🌲", look: { modelo: "hierba", hoja: "#4F6E4A", ancho: 0.12 } },
  { id: "cilantro",   name: "Cilantro",   art: "el", category: "hierbas", unlockLevel: 2, growthTime: 28, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 9,  baseSellPrice: 42,  xpReward: 14, icon: "🌿", look: { modelo: "hierba", hoja: "#4FA04A", ancho: 0.45 } },
  { id: "perejil",    name: "Perejil",    art: "el", category: "hierbas", unlockLevel: 3, growthTime: 31, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 13, baseSellPrice: 54,  xpReward: 17, icon: "🌿", look: { modelo: "hierba", hoja: "#3F8A3A", ancho: 0.4 } },
  { id: "tomillo",    name: "Tomillo",    art: "el", category: "hierbas", unlockLevel: 5, growthTime: 38, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 24, baseSellPrice: 86,  xpReward: 23, icon: "🌱", look: { modelo: "hierba", hoja: "#6E8E5A", ancho: 0.18 } },
  { id: "salvia",     name: "Salvia",     art: "la", category: "hierbas", unlockLevel: 6, growthTime: 41, waterNeeds: "low",  nutrientNeeds: "med",  seedPrice: 31, baseSellPrice: 103, xpReward: 26, icon: "🍃", look: { modelo: "hierba", hoja: "#8EA88A", ancho: 0.4 } },
  { id: "eneldo",     name: "Eneldo",     art: "el", category: "hierbas", unlockLevel: 4, growthTime: 34, waterNeeds: "med",  nutrientNeeds: "low",  seedPrice: 19, baseSellPrice: 69,  xpReward: 20, icon: "🌾", look: { modelo: "hierba", hoja: "#6FA84A", ancho: 0.08, fruto: "#F5D23A" } },
  { id: "lavanda",    name: "Lavanda",    art: "la", category: "hierbas", unlockLevel: 7, growthTime: 44, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 38, baseSellPrice: 122, xpReward: 29, icon: "💜", look: { modelo: "hierba", hoja: "#7E9A7A", ancho: 0.12, fruto: "#9B7BD8" } },
  // ---- FLORES ----
  { id: "girasol",        name: "Girasol",         art: "el", category: "flores", unlockLevel: 3,  growthTime: 50, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 9,  baseSellPrice: 75,  xpReward: 20, icon: "i-girasol", look: { modelo: "flor", hoja: "#3E8E3A", fruto: "#F5C518", centro: "#5A3A1C", altura: 0.9, petalos: 16, petalo: [0.06, 0.022], radio: 0.08 }, luz: "sol", temp: [14, 34] },
  { id: "rosa",           name: "Rosa",            art: "la", category: "flores", unlockLevel: 6,  growthTime: 51, waterNeeds: "med",  nutrientNeeds: "high", seedPrice: 31, baseSellPrice: 121, xpReward: 27, icon: "🌹", look: { modelo: "flor", hoja: "#2E6E30", fruto: "#C8261C", centro: "#8A1010", altura: 0.55, petalos: 12, petalo: [0.035, 0.028], radio: 0.03 } },
  { id: "tulipan",        name: "Tulipán",         art: "el", category: "flores", unlockLevel: 5,  growthTime: 47, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 24, baseSellPrice: 100, xpReward: 24, icon: "🌷", look: { modelo: "flor", hoja: "#4E8F3A", fruto: "#E8453A", centro: "#F5C518", altura: 0.45, petalos: 6, petalo: [0.032, 0.04], radio: 0.02 } },
  { id: "orquidea",       name: "Orquídea",        art: "la", category: "flores", unlockLevel: 9,  growthTime: 64, waterNeeds: "high", nutrientNeeds: "med",  seedPrice: 54, baseSellPrice: 195, xpReward: 36, icon: "🌸", look: { modelo: "flor", hoja: "#3E7F35", fruto: "#C77DD8", centro: "#FFF1C2", altura: 0.5, petalos: 5, petalo: [0.045, 0.03], radio: 0.035 }, luz: "sombra", temp: [15, 28] },
  { id: "margarita",      name: "Margarita",       art: "la", category: "flores", unlockLevel: 2,  growthTime: 34, waterNeeds: "med",  nutrientNeeds: "low",  seedPrice: 9,  baseSellPrice: 49,  xpReward: 15, icon: "🌼", look: { modelo: "flor", hoja: "#4E8F3A", fruto: "#FFFFFF", centro: "#F5C518", altura: 0.4, petalos: 18, petalo: [0.035, 0.01], radio: 0.04 } },
  { id: "lirio",          name: "Lirio",           art: "el", category: "flores", unlockLevel: 7,  growthTime: 55, waterNeeds: "high", nutrientNeeds: "med",  seedPrice: 38, baseSellPrice: 143, xpReward: 30, icon: "💮", look: { modelo: "flor", hoja: "#3E8E3A", fruto: "#F28A2E", centro: "#6B3E1F", altura: 0.6, petalos: 6, petalo: [0.05, 0.02], radio: 0.04 } },
  { id: "clavel",         name: "Clavel",          art: "el", category: "flores", unlockLevel: 4,  growthTime: 43, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 19, baseSellPrice: 82,  xpReward: 21, icon: "🏵️", look: { modelo: "flor", hoja: "#5E8E6A", fruto: "#F28AB2", centro: "#E85A9C", altura: 0.45, petalos: 22, petalo: [0.025, 0.015], radio: 0.02 } },
  { id: "girasolGigante", name: "Girasol Gigante", art: "el", category: "flores", unlockLevel: 8,  growthTime: 60, waterNeeds: "high", nutrientNeeds: "high", seedPrice: 46, baseSellPrice: 169, xpReward: 34, icon: "🌻", look: { modelo: "flor", hoja: "#3E8E3A", fruto: "#F5B700", centro: "#4A2A12", altura: 1.35, petalos: 24, petalo: [0.09, 0.03], radio: 0.12 }, luz: "sol" },
  { id: "amapola",        name: "Amapola",         art: "la", category: "flores", unlockLevel: 5,  growthTime: 47, waterNeeds: "low",  nutrientNeeds: "low",  seedPrice: 24, baseSellPrice: 100, xpReward: 24, icon: "🌺", look: { modelo: "flor", hoja: "#5E8E4A", fruto: "#E5332A", centro: "#1A1A1A", altura: 0.45, petalos: 5, petalo: [0.04, 0.035], radio: 0.03 } },
  { id: "jazmin",         name: "Jazmín",          art: "el", category: "flores", unlockLevel: 10, growthTime: 68, waterNeeds: "med",  nutrientNeeds: "med",  seedPrice: 63, baseSellPrice: 222, xpReward: 40, icon: "🤍", look: { modelo: "flor", hoja: "#2E6E30", fruto: "#FAFAF4", centro: "#F5E6A0", altura: 0.5, petalos: 5, petalo: [0.03, 0.012], radio: 0.025 } },
  // ---- EXÓTICAS / LEGENDARIAS (nivel 10+) ----
  { id: "jitomateAzul",    name: "Jitomate Azul",    art: "el", category: "exoticas", unlockLevel: 10, growthTime: 102, waterNeeds: "med",      nutrientNeeds: "high", seedPrice: 63,  baseSellPrice: 361, xpReward: 44, icon: "🫐", look: { modelo: "tomatera", hoja: "#2E6E5A", fruto: "#2D3FC8", brillo: "#3F5BFF" } },
  { id: "calabazaGigante", name: "Calabaza Gigante", art: "la", category: "exoticas", unlockLevel: 11, growthTime: 108, waterNeeds: "high",     nutrientNeeds: "high", seedPrice: 73,  baseSellPrice: 408, xpReward: 47, icon: "🎃", look: { modelo: "rastrera", hoja: "#4E8F3A", fruto: "#E87A12", tam: 4.5, forma: [1.2, 0.85, 1.2] } },
  { id: "frutaDragon",     name: "Fruta Dragón",     art: "la", category: "exoticas", unlockLevel: 12, growthTime: 115, waterNeeds: "low",      nutrientNeeds: "med",  seedPrice: 82,  baseSellPrice: 460, xpReward: 50, icon: "🐉", look: { modelo: "cactus", hoja: "#5FA458", fruto: "#E83E8C" }, luz: "sol", temp: [15, 38] },
  { id: "plantaCarnivora", name: "Planta Carnívora", art: "la", category: "exoticas", unlockLevel: 13, growthTime: 121, waterNeeds: "high",     nutrientNeeds: "low",  seedPrice: 93,  baseSellPrice: 512, xpReward: 54, icon: "🪴", look: { modelo: "helecho", hoja: "#6FAF3A", fruto: "#C8261C" } },
  { id: "arbolCristal",    name: "Árbol de Cristal", art: "el", category: "exoticas", unlockLevel: 14, growthTime: 127, waterNeeds: "med",      nutrientNeeds: "high", seedPrice: 104, baseSellPrice: 567, xpReward: 57, icon: "💎", look: { modelo: "arbol", hoja: "#7FD8FF", fruto: "#E6FBFF", brillo: "#4FC8FF", cristal: true } },
  { id: "florFuego",       name: "Flor de Fuego",    art: "la", category: "exoticas", unlockLevel: 15, growthTime: 134, waterNeeds: "low",      nutrientNeeds: "high", seedPrice: 115, baseSellPrice: 628, xpReward: 60, icon: "🔥", look: { modelo: "flor", hoja: "#6E3A1A", fruto: "#FF5A1F", centro: "#FFD27A", altura: 0.6, petalos: 10, petalo: [0.05, 0.022], radio: 0.04, brillo: "#FF3A00" }, luz: "sol" },
  { id: "hongoLuminoso",   name: "Hongo Luminoso",   art: "el", category: "exoticas", unlockLevel: 16, growthTime: 140, waterNeeds: "high",     nutrientNeeds: "med",  seedPrice: 127, baseSellPrice: 688, xpReward: 64, icon: "🍄", look: { modelo: "hongo", hoja: "#E8E2D0", fruto: "#4FE0FF", brillo: "#2FC8FF" }, luz: "sombra", temp: [8, 24] },
  { id: "cactusDorado",    name: "Cactus Dorado",    art: "el", category: "exoticas", unlockLevel: 17, growthTime: 146, waterNeeds: "very_low", nutrientNeeds: "low",  seedPrice: 140, baseSellPrice: 751, xpReward: 67, icon: "🌵", look: { modelo: "cactus", hoja: "#C8A43A", fruto: "#F5C518", brillo: "#6B4A00" }, temp: [10, 40] },
  { id: "semillaEstelar",  name: "Semilla Estelar",  art: "la", category: "exoticas", unlockLevel: 19, growthTime: 159, waterNeeds: "med",      nutrientNeeds: "high", seedPrice: 166, baseSellPrice: 889, xpReward: 73, icon: "⭐", look: { modelo: "flor", hoja: "#2E4E6E", fruto: "#FFE27A", centro: "#FFFFFF", altura: 0.7, petalos: 5, petalo: [0.06, 0.02], radio: 0.03, brillo: "#FFC81A", chispas: true } },
  { id: "bayaTiempo",      name: "Baya del Tiempo",  art: "la", category: "exoticas", unlockLevel: 20, growthTime: 165, waterNeeds: "med",      nutrientNeeds: "high", seedPrice: 180, baseSellPrice: 960, xpReward: 77, icon: "⏳", look: { modelo: "tomatera", hoja: "#3E3A6E", fruto: "#7C5CD6", tam: 0.7, brillo: "#6B3FFF", chispas: true } }
];
const CATEGORIAS = { hortalizas: { nombre: "Hortalizas", icono: "🥬" }, frutas: { nombre: "Frutas", icono: "🍓" }, hierbas: { nombre: "Hierbas", icono: "🌿" }, flores: { nombre: "Flores", icono: "🌸" }, exoticas: { nombre: "Exóticas", icono: "✨" } };
const NIVEL_TXT = { very_low: "Muy baja", low: "Baja", med: "Media", high: "Alta" };
// Convierte PLANTAS al formato que usa el motor del juego (CONFIG.cultivos)
function cultivosDesdePlantas() {
  const tempCat = { hortalizas: [10, 28], frutas: [12, 32], hierbas: [10, 30], flores: [10, 28], exoticas: [12, 32] };
  const riegoPorAgua = { very_low: { ideal: [15, 35], max: 50, sed: 6 }, low: { ideal: [30, 55], max: 75, sed: 12 }, high: { ideal: [65, 90], max: 100, sed: 35 } };
  const consumo = { low: 0.6, med: 1, high: 1.6 };
  const out = {};
  PLANTAS.forEach((pl) => {
    const [tMin, tMax] = pl.temp || tempCat[pl.category], [hrMin, hrMax] = pl.hr || [40, 80];
    const notas = [];
    if (pl.luz === "sombra") notas.push("Necesita sombra: con sol directo (10:00 a 16:00 en días soleados) se quema. Pon la malla sombra.");
    if (pl.luz === "sol") notas.push("Necesita sol directo: con malla sombra o en días nublados crece muy lento.");
    if (pl.waterNeeds === "very_low") notas.push("Casi no necesita agua: si la tierra pasa de 50 % se pudre. ¡Riega poquito!");
    if (pl.waterNeeds === "low") notas.push("Pide poca agua: si la tierra pasa de 75 % se pudre.");
    out[pl.id] = { nombre: pl.name, art: pl.art, categoria: pl.category, nivel: pl.unlockLevel, precio: pl.seedPrice, venta: pl.baseSellPrice, horas: pl.growthTime, xp: pl.xpReward,
      agua: pl.waterNeeds, nutr: pl.nutrientNeeds, consumo: consumo[pl.nutrientNeeds], tMin, tMax, hrMin, hrMax, icono: pl.icon, color: pl.look.hoja, look: pl.look,
      luz: pl.luz, riego: riegoPorAgua[pl.waterNeeds], nota: notas.join(" ") || null };
  });
  return out;
}

const CONFIG = {
  // JUEGAZO · Paso 1: experiencia (XP) y niveles. XP para pasar del nivel n al n+1 = base + porNivel × n
  niveles: { xpBase: 30, xpPorNivel: 25, xpPedido: 20, xpMutante: 2 },
  dineroInicial: 200,
  // Dificultad por etapas: días 1–3 sin desastres ni plagas; días 4–5 solo eventos leves; desde el 6, todo.
  dificultad: { diasDeGracia: 3, diasSoloLeves: 5, segundosAviso: 30 },
  // FASE 1 · Minijuegos de habilidad
  minijuegos: {
    riego: { velocidad: 24, litrosPorPunto: 0.3, ideal: [60, 85] },   // % de humedad por segundo · litros por cada 1 % · zona verde
    bichos: { minimo: 3, maximo: 5, tope: 8, castigo: 8 }               // bichos al aparecer · máximo normal · máximo con castigos · +% de plaga al tocar sin tratamiento
  },
  // FASE 2 · Estaciones del año. Cada una dura «diasPorEstacion» días de juego y cambia:
  //   temp (°C que se suman afuera), crecimiento (multiplicador), horas de sol, precios de venta,
  //   probabilidad de cada clima (en %) y el color del paisaje.
  // FASE 4 · Pedidos (contratos) de clientes. Pagan más que vender suelto, pero tienen fecha límite.
  //   Cumplir sube la reputación; fallar o rechazar la baja. La reputación aumenta lo que pagan los pedidos nuevos.
  pedidos: {
    clientes: ["Restaurante La Huerta", "Mercado escolar", "Cafetería del centro", "Comedor comunitario", "Tienda de la esquina"],
    clientesFlores: ["Vivero Las Palmas", "Florería del parque", "Decoración de eventos"],
    premio: 1.5, repInicial: 50, repGana: 8, repPierde: 10, repRechazo: 3
  },
  // FASE 4 · Árbol de mejoras permanentes (se compran una sola vez). «requiere» puede ser una construcción u otra mejora.
  mejoras: {
    solar:      { nombre: "Paneles solares", precio: 180, nivel: 1, requiere: ["cubierta"], icono: "i-solar", color: "#DCEFFB",
                  desc: "Convierten la luz del sol en electricidad: la luz de los Arduino y del calefactor cuesta 75 % menos.", luz: 0.25 },
    aspersores: { nombre: "Aspersores automáticos", precio: 220, nivel: 1, requiere: ["riego"], icono: "i-aspersor", color: "#DCEFFB",
                  desc: "Riegan poco a poco (+8 % por hora) cuando la tierra baja de la zona ideal de cada cultivo. Usan agua del tanque.", porHora: 8 },
    camara1:    { nombre: "Cámara de crecimiento I", precio: 300, nivel: 2, requiere: ["solar"], icono: "i-led", color: "#ECE5FB",
                  desc: "Luces LED de cultivo alimentadas por los paneles: +10 % de velocidad de crecimiento para siempre.", crecimiento: 0.10 },
    cargadorDron: { nombre: "Cargador solar del dron", precio: 150, nivel: 2, requiere: ["solar", "dron"], icono: "i-bateria", color: "#FFF1C2",
                  desc: "Los paneles cargan la batería del dron mientras hay sol (+10 % por hora). Ya no tendrás que recargarlo a mano." },
    camara2:    { nombre: "Cámara de crecimiento II", precio: 600, nivel: 3, requiere: ["camara1", "aspersores"], icono: "i-led", color: "#ECE5FB",
                  desc: "Más luces LED y riego preciso: otro +10 % de crecimiento (+20 % en total).", crecimiento: 0.10 }
  },
  // FASE 3 · Semillas mutantes: al cosechar hay 10 % de probabilidad de obtener una.
  //   Tardan 1.5 veces más, gastan el doble de nutrientes y se venden 3 veces más caro.
  mutaciones: {
    probabilidad: 0.10, venta: 3, tiempo: 1.5, nutrientes: 2,
    variantes: {
      rabano:   { nombre: "Rábano dorado",    fruto: "#E8B91A" },
      lechuga:  { nombre: "Lechuga morada",   hoja: "#7A3D8F" },
      fresa:    { nombre: "Fresa blanca",     fruto: "#F4EFE6" },
      jitomate: { nombre: "Jitomate negro",   fruto: "#2A1A22" },
      zanahoria:{ nombre: "Zanahoria morada", fruto: "#6B2A7A" },
      rosa:     { nombre: "Rosa azul",        fruto: "#2D6FD0" },
      sandia:   { nombre: "Sandía amarilla",  fruto: "#E8D23A" },
      girasol:  { nombre: "Girasol rojo",     fruto: "#C8261C" }
    }
  },
  estaciones: {
    diasPorEstacion: 4,
    lista: [
      { id: "primavera", nombre: "Primavera", icono: "i-flor", temp: 0, crecimiento: 1.15, amanecer: 6, anochecer: 19,
        pasto: [0.62, 0.68, 0.55], arbusto: "#3A6A2A", precios: { rabano: 1, lechuga: 1, fresa: 0.9, jitomate: 1 },
        climas: { soleado: 45, nublado: 20, lluvia: 22, viento: 8, fresco: 5 },
        consejo: "Primavera: buen clima y crecimiento rápido (+15 %). ¡Es el mejor momento para sembrar!" },
      { id: "verano", nombre: "Verano", icono: "i-sol", temp: 4, crecimiento: 1.0, amanecer: 5.5, anochecer: 20,
        pasto: [0.72, 0.68, 0.45], arbusto: "#3F5F22", precios: { rabano: 0.9, lechuga: 0.85, fresa: 1, jitomate: 0.9 },
        climas: { soleado: 40, calor: 25, nublado: 10, lluvia: 15, viento: 10 },
        consejo: "Verano: mucho sol y olas de calor (las plantas pierden agua el doble de rápido). Ventila y usa malla sombra." },
      { id: "otono", nombre: "Otoño", icono: "i-hoja", temp: -2, crecimiento: 0.9, amanecer: 6.5, anochecer: 18,
        pasto: [0.8, 0.66, 0.44], arbusto: "#9A5A1E", precios: { rabano: 1.05, lechuga: 1.1, fresa: 1.2, jitomate: 1.1 },
        climas: { soleado: 30, nublado: 25, lluvia: 25, viento: 15, fresco: 5 },
        consejo: "Otoño: más lluvia y viento. Revisa que la cubierta esté firme y aprovecha la captación de lluvia." },
      { id: "invierno", nombre: "Invierno", icono: "i-helada", temp: -5, crecimiento: 0.6, amanecer: 7, anochecer: 17.5,
        pasto: [0.74, 0.76, 0.74], arbusto: "#4B5A44", precios: { rabano: 1.25, lechuga: 1.3, fresa: 1.4, jitomate: 1.5 },
        climas: { soleado: 30, nublado: 25, lluvia: 10, fresco: 20, helada: 15 },
        consejo: "Invierno: frío, días cortos y crecimiento lento, pero las cosechas valen mucho más. Ten listos la manta térmica y el calefactor." }
    ]
  },
  meta: 3000,
  // 1 día de juego = 150 s reales a 1× (2.5 minutos): tranquilo para pensar. 2× y 4× lo aceleran.
  tiempo: { segundosPorDia: 150, horaInicio: 7, amanecer: 6, anochecer: 19 },

  // ---- Tienda de construcción ----
  // [T1] materiales: la madera cuesta ~1/4 del metal pero dura menos (INIA 321)
  construccion: {
    cimiento:   { nombre: "Cimiento", precio: 30, icono: "i-losa", color: "#EDEBE6", desc: "Losa nivelada con 2–4 % de pendiente para que escurra el agua.", fuente: "Guía Qorichacra 2.5" },
    estructura: { nombre: "Estructura tipo capilla", icono: "i-madera", color: "#F4E5D6", requiere: "cimiento", desc: "Techo de dos aguas. La madera es barata pero dura ~5 años; el metal cuesta 4 veces más y dura ~25.", fuente: "INIA Boletín 321",
                  opciones: { madera: { nombre: "Madera", precio: 35 }, metal: { nombre: "Metal", precio: 110 } } },
    cubierta:   { nombre: "Cubierta", icono: "i-cubierta", color: "#E1F4F8", requiere: "estructura", desc: "Atrapa el calor del sol. El polietileno es barato pero el viento lo rompe; el policarbonato aísla mejor y dura más.", fuente: "INIA 2020, Abarca y Aguirre",
                  opciones: { polietileno: { nombre: "Polietileno", precio: 30 }, policarbonato: { nombre: "Policarbonato", precio: 95 } } },
    riego:      { nombre: "Riego por goteo", precio: 45, icono: "i-tanque", color: "#DCEFFB", requiere: "cimiento", desc: "Tanque de 120 L, bomba y goteros. Sin él no puedes regar. El goteo gasta mucho menos agua que regar a mano, que desperdicia ~40 %.", fuente: "Guía Qorichacra cap. IV; Benítez et al." },
    captacion:  { nombre: "Captación de lluvia", precio: 40, icono: "i-lluvia", color: "#E6EEF7", requiere: "cubierta", desc: "Canaletas y cisterna: cuando llueve, el tanque se llena gratis.", fuente: "INIA Boletín 321" },
    lucarna:    { nombre: "Ventana cenital (lucarna)", precio: 35, icono: "i-lucarna", color: "#FBEBD0", requiere: "cubierta", desc: "El aire caliente sube y sale por arriba; entra aire fresco por los lados. Baja mucho la temperatura.", fuente: "INIA 321 §3.5" },
    sombra:     { nombre: "Malla sombra", precio: 20, icono: "i-sombra", color: "#DDF5DF", requiere: "cubierta", desc: "Se despliega en las horas de más calor. Baja la temperatura y el golpe de sol.", fuente: "Guía Qorichacra 5.3.9" },
    manta:      { nombre: "Manta térmica", precio: 20, icono: "i-manta", color: "#E8EEF8", requiere: "cimiento", desc: "Se pone sobre las plantas en noches frías: las mantiene 6 °C más calientes. Salva de las heladas.", fuente: "Guía Qorichacra 5.3.9" },
    calefactor: { nombre: "Calefactor", precio: 40, luz: 3, icono: "i-calor", color: "#FBE7DE", requiere: "cimiento", desc: "Calentador eléctrico: +8 °C dentro del invernadero cubierto (+6 °C sin cubierta). Cuesta $3 de luz cada día que esté encendido.", fuente: "Guía Qorichacra 5.3.9" },
    antiafidos: { nombre: "Malla antiáfidos", precio: 45, icono: "i-malla", color: "#ECE5FB", requiere: "cubierta", desc: "Malla fina en las ventanas: entran muchos menos pulgones y moscas blancas.", fuente: "Guía Qorichacra 1.2.3" },
    sala:       { nombre: "Sala de aclimatación", precio: 50, icono: "i-puerta", color: "#E1F4F8", requiere: "cubierta", desc: "Doble puerta a la entrada: las plagas entran menos.", fuente: "Guía Qorichacra 3.8" },
    compostera: { nombre: "Compostera", precio: 35, icono: "i-composta", color: "#F4E5D6", requiere: "cimiento", desc: "Convierte los restos de cosecha en composta gratis para tus macetas.", fuente: "Demaestri y Viale, cap. 5" },
    epp:        { nombre: "Equipo de protección (EPP)", precio: 40, icono: "i-epp", color: "#E8EEF8", requiere: null, desc: "Overol, guantes, lentes y mascarilla. Obligatorio para aplicar plaguicidas químicos.", fuente: "SENASICA 2019, Parte II" },
    arduinoRiego:   { nombre: "Arduino de riego", precio: 120, icono: "i-chip", color: "#DCEFFB", requiere: "riego", desc: "Arduino UNO + sensor de humedad de suelo YL-69 + pantalla OLED. Riega solo cuando baja del umbral.", fuente: "Benítez et al., ACOFI 2025" },
    arduinoTermico: { nombre: "Arduino térmico", precio: 140, icono: "i-chip", color: "#FBE7DE", requiere: "cubierta", desc: "Micro Arduino Pro + DHT22 + ventilador + pantalla LCD. Ventila solo si pasa de la temperatura máxima.", fuente: "Benítez et al., ACOFI 2025" },
    dron:       { nombre: "Dron automático", precio: 1000, icono: "i-dron", color: "#ECE5FB", requiere: "riego", desc: "Siembra y cosecha solo: vuela a la planta, guarda la cosecha en la caja y la vende en el puesto. Cobra $5 por acción y gasta batería." }
  },
  maceta: { precio: 15 },
  expansiones: [250, 450, 700],
  // FASE 5 · el dron vuela de verdad: planta → caja de almacén → puesto de venta. Gasta batería en cada viaje.
  dron: { tarifa: 5, segundosEntreAcciones: 1.8, bateria: { max: 100, porCosecha: 14, porAccion: 8, recargaSegundos: 3, solarPorHora: 10 } },
  // FASE 5 · Decoración (solo estética, sin efecto en el juego): se coloca en una cuadrícula sobre el pasto
  decoracion: {
    celda: 0.5,
    items: {
      piedra:    { nombre: "Camino de piedras",    precio: 8,  icono: "i-piedra", desc: "Losas de piedra para trazar senderos." },
      farol:     { nombre: "Farol LED",            precio: 20, icono: "i-farol",  desc: "Se enciende solo cuando oscurece." },
      jardinera: { nombre: "Jardinera con flores", precio: 15, icono: "i-flor",   desc: "Flores de colores para alegrar el huerto." },
      banca:     { nombre: "Banca de madera",      precio: 30, icono: "i-banca",  desc: "Un lugar para sentarse junto al invernadero." }
    },
    colores: { original: { nombre: "Original", hex: "" }, rojo: { nombre: "Rojo", hex: "#D9483A" }, azul: { nombre: "Azul", hex: "#2D6FD0" },
               amarillo: { nombre: "Amarillo", hex: "#E8B91A" }, verde: { nombre: "Verde", hex: "#2FA84F" }, morado: { nombre: "Morado", hex: "#7C5CD6" } },
    precioColor: 15
  },
  electricidadPorDia: 2,                // cada Arduino cuesta esto por día de luz eléctrica [T6]

  // ---- Cultivos: se generan desde PLANTAS (50 plantas) ----
  cultivos: cultivosDesdePlantas(),

  // ---- Agua [T2] ----
  agua: { capacidad: 120, goteo: 6, precioRelleno: 5, lluviaLitrosHora: 30, lluviaSinCaptacion: 4 },   // solo se riega con agua del tanque; la lluvia lo llena (mucho más con captación)
  suelo: {                                   // [T5]
    aguaPorRiego: 20, humedadInicial: 30, encharcada: 90, secadoBase: 1.6, umbralSed: 25, horasSinAgua: 10,   // cada riego sube 20 %; más de 100 % ahoga
    nutrientesIniciales: 70, consumoPorHora: 0.12, extraccionCosecha: 6,   // la tierra alcanza para ~5 cosechas sin abonar
    composta: { precio: 2, nutrientes: 22, ph: 0.25 },
    fertilizante: { precio: 5, nutrientes: 30 },        // químico: rápido, pero >100 % quema (fitotoxicidad)
    corregirPh: { precio: 5, paso: 0.6 }, phIdeal: [6.0, 7.0]
  },

  // ---- Plagas [T4]: MIP. La población sube de 0 a 100; se ve a simple vista desde 35. ----
  plagas: {
    probPorHora: 0.006, umbralAccion: 30, visible: 35, crecimientoPorHora: 3.2,
    tipos: {
      pulgon:  { nombre: "Pulgón", color: [0.45, 0.75, 0.25], sintoma: "Bichitos verdes bajo las hojas; hojas enroscadas.", cuando: "En cualquier momento; entran por ventanas sin malla.",
                 bio: { nombre: "Mariquitas", precio: 12 }, cultural: { nombre: "Lavar con agua", efecto: 25 }, quimico: { nombre: "Jabón potásico", precio: 15, banda: "verde", carencia: 12 } },
      mosca:   { nombre: "Mosca blanca", color: [0.95, 0.95, 0.95], sintoma: "Moscas blancas diminutas que vuelan al mover la planta.", cuando: "Con calor (más de 26 °C).",
                 bio: { nombre: "Trampas amarillas", precio: 8 }, cultural: { nombre: "Quitar hojas bajas", efecto: 20 }, quimico: { nombre: "Insecticida", precio: 18, banda: "amarillo", carencia: 72 } },
      hongo:   { nombre: "Hongo (oídio)", color: [0.9, 0.9, 0.95], sintoma: "Polvo blanco sobre las hojas.", cuando: "Con humedad del aire alta (más de 80 %).",
                 bio: { nombre: "Trichoderma", precio: 10 }, cultural: { nombre: "Quitar hojas enfermas", efecto: 35 }, quimico: { nombre: "Fungicida de azufre", precio: 15, banda: "azul", carencia: 48 } },
      arana:   { nombre: "Araña roja", color: [0.85, 0.2, 0.15], sintoma: "Puntitos rojos y telarañas finas.", cuando: "Con calor seco (más de 28 °C y aire seco).",
                 bio: { nombre: "Ácaros depredadores", precio: 14 }, cultural: { nombre: "Subir la humedad", efecto: 20 }, quimico: { nombre: "Acaricida", precio: 20, banda: "amarillo", carencia: 72 } }
    },
    biologicoMaximo: 60               // el control biológico solo funciona si la plaga está debajo de esto
  },
  bpa: { bono: 1.15, diasParaCertificar: 5 },
  // Economía: una planta sana vende al 100 %; una enferma, nunca menos del 70 %.
  // Red de seguridad: si te quedas sin dinero y sin plantas, recibes un apoyo (máx. uno por día de juego).
  economia: { ventaMinima: 0.7, rescate: { monto: 20, cadaHoras: 24 } },
  climas: {                                          // [T3] pronóstico diario
    soleado: { nombre: "Soleado",      base: 21, amp: 7, luz: 1.0,  hr: 50, icono: "i-sol" },
    nublado: { nombre: "Nublado",      base: 17, amp: 4, luz: 0.5,  hr: 70, icono: "i-nube" },
    lluvia:  { nombre: "Lluvia",       base: 15, amp: 3, luz: 0.35, hr: 90, icono: "i-lluvia", lluvia: true },
    calor:   { nombre: "Ola de calor", base: 30, amp: 7, luz: 1.0,  hr: 35, icono: "i-calor" },
    helada:  { nombre: "Helada",       base: 8,  amp: 9, luz: 0.9,  hr: 60, icono: "i-helada" },
    fresco:  { nombre: "Frente frío leve", base: 12, amp: 6, luz: 0.8, hr: 60, icono: "i-helada" },   // evento leve: frío, pero no congela
    viento:  { nombre: "Viento fuerte",base: 18, amp: 5, luz: 0.8,  hr: 55, icono: "i-viento", viento: true }
  }
};


/* ==========================================================================
   JUEGAZO · PASO 2 · CONSTRUCCIÓN AMPLIADA (66 elementos en 5 pestañas)
   y ÁRBOL TECNOLÓGICO (51 mejoras en 3 ramas).
   Construcciones y tecnologías usan las MISMAS claves de efecto (ver EFECTOS_TXT).
   ef("clave") suma el efecto de todo lo construido y de toda la tecnología investigada.
   ========================================================================== */
const CATS_CONSTRUCCION = {
  estructura:     { nombre: "Estructura",     icono: "🏗️" },
  agua:           { nombre: "Agua",           icono: "💧" },
  clima:          { nombre: "Clima",          icono: "🌡️" },
  automatizacion: { nombre: "Automatización", icono: "🤖" },
  decoracion:     { nombre: "Decoración",     icono: "🎨" }
};
// Las construcciones que ya existían: se les asigna categoría y quedan desde el Nivel 1 (así el tutorial no cambia)
Object.entries({
  cimiento: "estructura", estructura: "estructura", cubierta: "estructura", sala: "estructura",
  riego: "agua", captacion: "agua",
  lucarna: "clima", sombra: "clima", manta: "clima", calefactor: "clima", antiafidos: "clima",
  compostera: "automatizacion", epp: "automatizacion", arduinoRiego: "automatizacion", arduinoTermico: "automatizacion", dron: "automatizacion"
}).forEach(([k, cat]) => Object.assign(CONFIG.construccion[k], { cat, nivel: CONFIG.construccion[k].nivel || 1 }));

// Construcciones nuevas. «zona» = se construye como un área 3D separada en el terreno (x, z, ancho, fondo).
Object.assign(CONFIG.construccion, {
  // ---- ESTRUCTURA ----
  cobertizo:         { cat: "estructura", nivel: 2, precio: 60, icono: "🛖", color: "#F4E5D6", requiere: "cimiento", efecto: { reparacion: 0.4 },
                       nombre: "Cobertizo de herramientas", desc: "Guarda escaleras, cinta y repuestos: reparar la cubierta sale más barato." },
  huertoExterior:    { cat: "estructura", nivel: 2, precio: 180, icono: "🥬", color: "#DDF5DF", requiere: "cimiento", efecto: { crec_hortalizas: 0.10, renta: 12 },
                       zona: { tipo: "huerto", x: 5.9, z: -1.5, ancho: 2.4, fondo: 1.8 },
                       nombre: "Huerto exterior", desc: "Camas de cultivo al aire libre con hortalizas de temporada. Produce y vende solo cada día." },
  bodega:            { cat: "estructura", nivel: 3, precio: 140, icono: "📦", color: "#E6EEF7", requiere: "cimiento", efecto: { venta: 0.05 },
                       nombre: "Bodega fría", desc: "Las cosechas se guardan frescas y llegan al mercado en mejor estado." },
  cercaPerimetral:   { cat: "estructura", nivel: 3, precio: 70, icono: "🚧", color: "#F4E5D6", requiere: "cimiento", efecto: { resistenciaPlagas: 0.05, protViento: 0.10 },
                       nombre: "Cerca perimetral", desc: "Frena un poco el viento y evita que entren animales que traen plagas." },
  invernaderoFlores: { cat: "estructura", nivel: 4, precio: 420, icono: "🌷", color: "#FDE6F0", requiere: "cubierta", efecto: { crec_flores: 0.15, venta_flores: 0.10, renta: 25 },
                       zona: { tipo: "flores", x: 5.9, z: 1.45, ancho: 2.4, fondo: 1.9 },
                       nombre: "Invernadero de flores", desc: "Túnel de plástico lechoso (difunde la luz) para flores de corte. Produce flores para vender cada día." },
  oficina:           { cat: "estructura", nivel: 5, precio: 260, icono: "🏢", color: "#E8EEF8", requiere: "cimiento", efecto: { pedidos: 0.10 },
                       nombre: "Oficina de ventas", desc: "Negocias mejor con los clientes: los pedidos pagan más." },
  invernaderoHidro:  { cat: "estructura", nivel: 6, precio: 650, icono: "🧪", color: "#DCEFFB", requiere: "riego", efecto: { ahorroAgua: 0.10, crec_hierbas: 0.15, renta: 35 },
                       zona: { tipo: "hidro", x: -5.9, z: -1.6, ancho: 2.2, fondo: 1.8 },
                       nombre: "Invernadero hidropónico", desc: "Plantas en tubos con agua y nutrientes, sin tierra. Recicla el agua y produce hierbas." },
  viveroExoticas:    { cat: "estructura", nivel: 10, precio: 1200, icono: "🌵", color: "#ECE5FB", requiere: "cubierta", efecto: { crec_exoticas: 0.15, mutacion: 0.03, renta: 60 },
                       zona: { tipo: "exoticas", x: -5.9, z: 1.5, ancho: 2.2, fondo: 1.9 },
                       nombre: "Vivero de exóticas", desc: "Sala de vidrio oscuro con luz especial para plantas raras. Aparecen más mutantes." },
  domoGeodesico:     { cat: "estructura", nivel: 14, precio: 2200, icono: "🔮", color: "#E1F4F8", requiere: "cubierta", efecto: { crecimiento: 0.08, crec_frutas: 0.15, renta: 110 },
                       zona: { tipo: "domo", x: 9.0, z: 0.1, ancho: 2.7, fondo: 2.7 },
                       nombre: "Domo geodésico", desc: "Cúpula de triángulos (geometría) con clima tropical: frutales gigantes todo el año." },
  // ---- AGUA ----
  medidorFlujo:      { cat: "agua", nivel: 2, precio: 55, icono: "⏲️", color: "#DCEFFB", requiere: "riego", efecto: { ahorroAgua: 0.10 },
                       nombre: "Medidor de flujo", desc: "Mide cada litro: detectas fugas y riegas sin desperdicio." },
  tanque200:         { cat: "agua", nivel: 3, precio: 120, icono: "🛢️", color: "#DCEFFB", requiere: "riego", efecto: { capacidad: 80 },
                       nombre: "Tanque de 200 L", desc: "Un tanque más grande junto al primero: +80 L de agua guardada." },
  filtroArena:       { cat: "agua", nivel: 4, precio: 90, icono: "🧽", color: "#E6EEF7", requiere: "riego", efecto: { resistenciaPlagas: 0.05 },
                       nombre: "Filtro de arena", desc: "Agua limpia, sin hongos ni algas: las plantas enferman menos." },
  canaletas:         { cat: "agua", nivel: 4, precio: 80, icono: "🌧️", color: "#E6EEF7", requiere: "captacion", efecto: { lluvia: 0.5 },
                       nombre: "Canaletas dobles", desc: "Más superficie para juntar lluvia: +50 % de agua de lluvia." },
  bombaSolar:        { cat: "agua", nivel: 5, precio: 210, icono: "🔆", color: "#FFF1C2", requiere: "riego", efecto: { aguaPorHora: 1.5 },
                       nombre: "Bomba solar", desc: "Saca agua de la cisterna con energía del sol: +1.5 L por hora gratis." },
  nebulizadores:     { cat: "agua", nivel: 6, precio: 160, icono: "🌫️", color: "#DCEFFB", requiere: "cubierta", efecto: { humedadAire: 8 },
                       nombre: "Nebulizadores", desc: "Gotitas finísimas que suben la humedad cuando el aire está seco (la araña roja la odia)." },
  tanque500:         { cat: "agua", nivel: 8, precio: 300, icono: "🛢️", color: "#DCEFFB", requiere: "tanque200", efecto: { capacidad: 200 },
                       nombre: "Tanque de 500 L", desc: "Depósito grande de polietileno: +200 L." },
  pozo:              { cat: "agua", nivel: 9, precio: 450, icono: "🕳️", color: "#E6EEF7", requiere: "riego", efecto: { aguaPorHora: 4 },
                       nombre: "Pozo profundo", desc: "Agua subterránea todo el día: +4 L por hora." },
  reciclador:        { cat: "agua", nivel: 11, precio: 520, icono: "♻️", color: "#DDF5DF", requiere: "riego", efecto: { ahorroAgua: 0.15 },
                       nombre: "Reciclador de agua", desc: "Recoge el agua que escurre de las macetas, la filtra y la reutiliza." },
  cisterna:          { cat: "agua", nivel: 13, precio: 700, icono: "🏺", color: "#DCEFFB", requiere: "tanque500", efecto: { capacidad: 400 },
                       nombre: "Cisterna subterránea", desc: "Gran depósito bajo tierra: +400 L y el agua se mantiene fresca." },
  // ---- CLIMA ----
  estacionMeteo:     { cat: "clima", nivel: 3, precio: 150, icono: "📡", color: "#E8EEF8", requiere: null, efecto: { pronostico: 1 },
                       nombre: "Estación meteorológica", desc: "Termómetro, veleta y pluviómetro: conoces el clima de pasado mañana." },
  ventiladores:      { cat: "clima", nivel: 4, precio: 130, icono: "🌀", color: "#E1F4F8", requiere: "cubierta", efecto: { enfriar: 2 },
                       nombre: "Ventiladores de circulación", desc: "Mueven el aire: al ventilar baja 2 °C más." },
  cortinaViento:     { cat: "clima", nivel: 5, precio: 110, icono: "🌲", color: "#DDF5DF", requiere: "cimiento", efecto: { protViento: 0.3 },
                       nombre: "Cortina rompevientos", desc: "Fila de árboles y malla que frena el viento antes de llegar a la cubierta." },
  mallaGranizo:      { cat: "clima", nivel: 6, precio: 180, icono: "🧊", color: "#E8EEF8", requiere: "cubierta", efecto: { protViento: 0.3, protClima: 0.15 },
                       nombre: "Malla antigranizo", desc: "Red fuerte sobre el techo: protege del granizo y de las ráfagas." },
  pantallaTermica:   { cat: "clima", nivel: 7, precio: 260, icono: "🌙", color: "#ECE5FB", requiere: "cubierta", efecto: { calorNoche: 3 },
                       nombre: "Pantalla térmica", desc: "Cortina aluminizada que se cierra de noche y guarda el calor: +3 °C." },
  deshumidificador:  { cat: "clima", nivel: 8, precio: 240, icono: "💨", color: "#E1F4F8", requiere: "cubierta", efecto: { humedadMax: -10 },
                       nombre: "Deshumidificador", desc: "Seca el aire cuando pasa de 75 %: menos hongos." },
  calefactorGas:     { cat: "clima", nivel: 9, precio: 320, icono: "🔥", color: "#FBE7DE", requiere: "calefactor", efecto: { calefExtra: 4 },
                       nombre: "Calefactor de gas", desc: "Refuerzo para el invierno: el calefactor calienta 4 °C más." },
  masaTermica:       { cat: "clima", nivel: 1, precio: 35, icono: "🛢️", color: "#DCEFFB", requiere: "cubierta", efecto: { masaTermica: 250 },
                       nombre: "Masa térmica (bidones de agua)", desc: "Bidones de agua oscuros dentro del invernadero: guardan el calor del día y lo sueltan de noche (diseño bioclimático)." },
  climatizador:      { cat: "clima", nivel: 12, precio: 650, icono: "❄️", color: "#DCEFFB", requiere: "cubierta", efecto: { enfriar: 3, calorNoche: 2 },
                       nombre: "Climatizador inteligente", desc: "Enfría de día y templa de noche según los sensores." },
  // ---- AUTOMATIZACIÓN ----
  sensorNutrientes:  { cat: "automatizacion", nivel: 4, precio: 170, icono: "🧫", color: "#F4E5D6", requiere: "riego", efecto: { autoNutrir: 1 },
                       nombre: "Dosificador de nutrientes", desc: "Sensor de conductividad: cuando faltan nutrientes agrega composta (o $2 de abono)." },
  sensorPlagas:      { cat: "automatizacion", nivel: 5, precio: 190, icono: "📷", color: "#ECE5FB", requiere: "cubierta", efecto: { detector: 1 },
                       nombre: "Cámara detectora de plagas", desc: "Revisa las hojas con visión artificial y avisa desde el 5 % de plaga." },
  hangarDron:        { cat: "automatizacion", nivel: 7, precio: 260, icono: "🛬", color: "#ECE5FB", requiere: "dron", efecto: { dronCargaHora: 15 },
                       nombre: "Hangar del dron", desc: "Base con cargador: la batería sube +15 % por hora, de día y de noche." },
  cintaTransportadora:{ cat: "automatizacion", nivel: 9, precio: 380, icono: "🛤️", color: "#E8EEF8", requiere: "dron", efecto: { dronTarifa: 2, venta: 0.03 },
                       nombre: "Cinta transportadora", desc: "Lleva la cosecha al puesto de venta: el dron cobra $2 menos y todo llega más fresco." },
  brazoSembrador:    { cat: "automatizacion", nivel: 10, precio: 420, icono: "🦾", color: "#DCEFFB", requiere: "riego", efecto: { autoSembrar: 1 },
                       nombre: "Brazo sembrador", desc: "Al cosechar, vuelve a sembrar el mismo cultivo si tienes semillas guardadas." },
  cosechadora:       { cat: "automatizacion", nivel: 12, precio: 700, icono: "🚜", color: "#FFF1C2", requiere: "cimiento", efecto: { autoCosecha: 1 },
                       nombre: "Cosechadora automática", desc: "Cosecha y vende sola las plantas listas, sin tarifa." },
  polinizador:       { cat: "automatizacion", nivel: 13, precio: 800, icono: "🐝", color: "#FFF1C2", requiere: "cubierta", efecto: { crec_frutas: 0.10, crec_flores: 0.10 },
                       nombre: "Robot polinizador", desc: "Mini robots que pasan el polen de flor en flor: frutas y flores crecen más rápido." },
  centroControl:     { cat: "automatizacion", nivel: 15, precio: 1200, icono: "🖥️", color: "#E8EEF8", requiere: "arduinoRiego", efecto: { dronRapido: 0.25, ahorroLuz: 0.2 },
                       nombre: "Centro de control IA", desc: "Coordina dron, luces y bombas: todo más rápido y con menos electricidad." }
});

// Decoración: las de antes desde el Nivel 1; «atractivo» hace que los clientes paguen un poco más en los pedidos
Object.entries({ piedra: 1, farol: 2, jardinera: 2, banca: 3 }).forEach(([k, a]) => Object.assign(CONFIG.decoracion.items[k], { nivel: 1, atractivo: a }));
Object.assign(CONFIG.decoracion.items, {
  espantapajaros: { nombre: "Espantapájaros", precio: 25,  nivel: 2,  atractivo: 2,  icono: "🧑‍🌾", desc: "Un guardián simpático para el huerto." },
  fuente:         { nombre: "Fuente de piedra", precio: 60, nivel: 3,  atractivo: 5,  icono: "⛲", desc: "Agua que corre: relaja a los visitantes." },
  arbolito:       { nombre: "Árbol frutal",    precio: 35,  nivel: 3,  atractivo: 3,  icono: "🌳", desc: "Un pequeño árbol con frutos rojos." },
  colmena:        { nombre: "Colmena",         precio: 45,  nivel: 4,  atractivo: 3,  icono: "🐝", desc: "Cajas de abejas: el huerto se ve vivo." },
  pergola:        { nombre: "Pérgola con enredadera", precio: 70, nivel: 5, atractivo: 6, icono: "🌿", desc: "Estructura de madera cubierta de hojas." },
  estanque:       { nombre: "Estanque",        precio: 90,  nivel: 6,  atractivo: 7,  icono: "🪷", desc: "Pequeño estanque con nenúfares." },
  molino:         { nombre: "Molino de viento", precio: 120, nivel: 8, atractivo: 9,  icono: "🌬️", desc: "Sus aspas giran con el viento." },
  estatua:        { nombre: "Estatua del agrónomo", precio: 150, nivel: 10, atractivo: 11, icono: "🗿", desc: "Homenaje a quienes cultivan la tierra." },
  arcoFlores:     { nombre: "Arco de flores",  precio: 180, nivel: 12, atractivo: 14, icono: "💐", desc: "Un arco cubierto de flores para la entrada." }
});

// Orden de cada pestaña del menú «Construir». «expandir» y «color» son especiales; «deco:x» se coloca en el pasto.
const LISTA_CONSTRUIR = {
  estructura: ["cimiento", "estructura", "cubierta", "sala", "expandir", "cobertizo", "huertoExterior", "bodega", "cercaPerimetral", "invernaderoFlores", "oficina", "invernaderoHidro", "viveroExoticas", "domoGeodesico"],
  agua: ["riego", "captacion", "medidorFlujo", "tanque200", "filtroArena", "canaletas", "bombaSolar", "nebulizadores", "tanque500", "pozo", "reciclador", "cisterna"],
  clima: ["lucarna", "sombra", "manta", "calefactor", "antiafidos", "masaTermica", "estacionMeteo", "ventiladores", "cortinaViento", "mallaGranizo", "pantallaTermica", "deshumidificador", "calefactorGas", "climatizador"],
  automatizacion: ["compostera", "epp", "arduinoRiego", "arduinoTermico", "dron", "sensorNutrientes", "sensorPlagas", "hangarDron", "cintaTransportadora", "brazoSembrador", "cosechadora", "polinizador", "centroControl"],
  decoracion: ["deco:piedra", "deco:farol", "deco:jardinera", "deco:banca", "color", "deco:espantapajaros", "deco:fuente", "deco:arbolito", "deco:colmena", "deco:pergola", "deco:estanque", "deco:molino", "deco:estatua", "deco:arcoFlores"]
};

/* ---- ÁRBOL TECNOLÓGICO: 3 ramas × 17 mejoras = 51 ----
   fila = escalón del árbol (se dibuja de arriba hacia abajo). requiere = tecnologías (o construcciones) que hacen falta antes.
   Las 5 mejoras de la Fase 4 (solar, aspersores, cámaras y cargador) ahora viven dentro del árbol con su mismo modelo 3D. */
const RAMAS = {
  agricultura: { nombre: "Agricultura", icono: "🌾", color: "#2FA84F", claro: "#DDF5DF", desc: "Crecimiento, riego, nutrientes y semillas." },
  ingenieria:  { nombre: "Ingeniería",  icono: "⚙️", color: "#2D6FD0", claro: "#DCEAFB", desc: "Drones, energía, bombas y predicción del clima." },
  ciencia:     { nombre: "Ciencia",     icono: "🧬", color: "#7C5CD6", claro: "#ECE5FB", desc: "Genética, plagas y protección de las plantas." }
};
const legado = (k, extra) => Object.assign({ nombre: CONFIG.mejoras[k].nombre, precio: CONFIG.mejoras[k].precio, nivel: CONFIG.mejoras[k].nivel, requiere: CONFIG.mejoras[k].requiere, desc: CONFIG.mejoras[k].desc }, extra);
const TECNOLOGIAS = {
  // ---------------- AGRICULTURA ----------------
  a_semillas:        { rama: "agricultura", fila: 1, icono: "🌱", nombre: "Semillas seleccionadas", precio: 80, nivel: 1, requiere: [], efecto: { descSemillas: 0.10 }, desc: "Compras semillas certificadas directo al productor." },
  aspersores:        legado("aspersores", { rama: "agricultura", fila: 1, icono: "💦", texto: "riega solo +8 %/h cuando la tierra se seca" }),
  a_composta:        { rama: "agricultura", fila: 2, icono: "🪱", nombre: "Composta enriquecida", precio: 110, nivel: 2, requiere: ["a_semillas"], efecto: { composta: 0.5 }, desc: "Lombrices y restos bien mezclados: composta más nutritiva." },
  a_hidro:           { rama: "agricultura", fila: 2, icono: "🚰", nombre: "Riego hidropónico", precio: 250, nivel: 3, requiere: ["aspersores"], efecto: { ahorroAgua: 0.20 }, desc: "El agua llega directo a la raíz: las plantas consumen 20 % menos." },
  a_hortalizas:      { rama: "agricultura", fila: 3, icono: "🥕", nombre: "Hortalizas precoces", precio: 180, nivel: 3, requiere: ["a_composta"], efecto: { crec_hortalizas: 0.15 }, desc: "Variedades de ciclo corto." },
  a_hierbas:         { rama: "agricultura", fila: 3, icono: "🌿", nombre: "Hierbas vigorosas", precio: 200, nivel: 4, requiere: ["a_composta"], efecto: { crec_hierbas: 0.15 }, desc: "Esquejes de plantas madre fuertes." },
  a_liberacion:      { rama: "agricultura", fila: 3, icono: "💊", nombre: "Fertilizante de liberación lenta", precio: 220, nivel: 4, requiere: ["a_hidro"], efecto: { ahorroNutrientes: 0.30 }, desc: "Libera nutrientes poco a poco: la tierra dura más." },
  a_frutales:        { rama: "agricultura", fila: 4, icono: "🍎", nombre: "Frutales injertados", precio: 300, nivel: 5, requiere: ["a_hortalizas"], efecto: { crec_frutas: 0.15 }, desc: "Injertos sobre raíces resistentes." },
  a_flores:          { rama: "agricultura", fila: 4, icono: "🌸", nombre: "Flores de exposición", precio: 300, nivel: 5, requiere: ["a_hierbas"], efecto: { crec_flores: 0.10, venta_flores: 0.10 }, desc: "Flores más grandes y de colores intensos." },
  a_mayoreo:         { rama: "agricultura", fila: 4, icono: "🛒", nombre: "Compra al mayoreo", precio: 350, nivel: 6, requiere: ["a_liberacion"], efecto: { descSemillas: 0.15 }, desc: "Convenio con una cooperativa de semillas." },
  a_mutacion1:       { rama: "agricultura", fila: 5, icono: "✨", nombre: "Potenciador de mutación I", precio: 400, nivel: 6, requiere: ["a_frutales"], efecto: { mutacion: 0.05 }, desc: "Polinización cruzada controlada." },
  a_exoticas:        { rama: "agricultura", fila: 5, icono: "🌵", nombre: "Aclimatación exótica", precio: 600, nivel: 8, requiere: ["a_flores"], efecto: { crec_exoticas: 0.15 }, desc: "Las plantas raras se adaptan a tu clima." },
  a_nft:             { rama: "agricultura", fila: 5, icono: "🧪", nombre: "Hidroponía NFT", precio: 650, nivel: 8, requiere: ["a_mayoreo"], efecto: { ahorroAgua: 0.15 }, desc: "Una película delgada de agua recircula sin parar." },
  a_mutacion2:       { rama: "agricultura", fila: 6, icono: "🌟", nombre: "Potenciador de mutación II", precio: 800, nivel: 10, requiere: ["a_mutacion1"], efecto: { mutacion: 0.05 }, desc: "Selección de las plantas madre más raras." },
  a_bioestimulantes: { rama: "agricultura", fila: 6, icono: "⚗️", nombre: "Bioestimulantes", precio: 850, nivel: 10, requiere: ["a_exoticas"], efecto: { crecimiento: 0.10 }, desc: "Extractos de algas que activan el crecimiento." },
  a_organica:        { rama: "agricultura", fila: 6, icono: "🏅", nombre: "Certificación orgánica", precio: 1000, nivel: 12, requiere: ["a_nft"], efecto: { venta: 0.10 }, desc: "Sello orgánico: todo se vende 10 % más caro." },
  a_doble:           { rama: "agricultura", fila: 7, icono: "🎁", nombre: "Cosecha doble", precio: 1500, nivel: 14, requiere: ["a_mutacion2", "a_bioestimulantes"], efecto: { dobleCosecha: 0.15 }, desc: "A veces una planta da el doble de frutos." },
  // ---------------- INGENIERÍA ----------------
  solar:             legado("solar", { rama: "ingenieria", fila: 1, icono: "☀️", texto: "−75 % costo de la luz eléctrica" }),
  i_bomba:           { rama: "ingenieria", fila: 1, icono: "⛽", nombre: "Bomba de agua grande", precio: 150, nivel: 2, requiere: ["riego"], efecto: { capacidad: 60, rellenoDesc: 0.4 }, desc: "Llena el tanque más rápido y con menos luz." },
  camara1:           legado("camara1", { rama: "ingenieria", fila: 2, icono: "💡", texto: "+10 % crecimiento con luces LED" }),
  cargadorDron:      legado("cargadorDron", { rama: "ingenieria", fila: 2, icono: "🔋", texto: "el sol carga el dron +10 %/h" }),
  i_eficiencia:      { rama: "ingenieria", fila: 2, icono: "🔆", nombre: "Paneles de alta eficiencia", precio: 250, nivel: 3, requiere: ["solar"], efecto: { ahorroLuz: 0.5, dronSolar: 1 }, desc: "Celdas monocristalinas: el doble de energía." },
  camara2:           legado("camara2", { rama: "ingenieria", fila: 3, icono: "💡", texto: "otro +10 % de crecimiento" }),
  i_litio:           { rama: "ingenieria", fila: 3, icono: "🔋", nombre: "Baterías de litio", precio: 200, nivel: 3, requiere: ["cargadorDron"], efecto: { dronBateria: 0.25 }, desc: "Más energía con menos peso." },
  i_meteo:           { rama: "ingenieria", fila: 3, icono: "🛰️", nombre: "Predicción del clima IoT", precio: 280, nivel: 4, requiere: ["i_eficiencia"], efecto: { pronostico: 1 }, desc: "Sensores conectados a internet: sabes el clima de pasado mañana." },
  i_helices:         { rama: "ingenieria", fila: 4, icono: "🚁", nombre: "Hélices de fibra de carbono", precio: 300, nivel: 5, requiere: ["i_litio"], efecto: { dronRapido: 0.35 }, desc: "Hélices ligeras: el dron trabaja más rápido." },
  i_presion:         { rama: "ingenieria", fila: 4, icono: "🧯", nombre: "Bomba de alta presión", precio: 380, nivel: 6, requiere: ["i_bomba"], efecto: { capacidad: 100 }, desc: "Llena un tanque presurizado: +100 L." },
  i_rutas:           { rama: "ingenieria", fila: 4, icono: "🗺️", nombre: "Software de rutas", precio: 350, nivel: 6, requiere: ["i_litio"], efecto: { dronTarifa: 2 }, desc: "El dron calcula el camino más corto: cobra $2 menos." },
  i_carga:           { rama: "ingenieria", fila: 5, icono: "🏋️", nombre: "Dron de carga pesada", precio: 520, nivel: 8, requiere: ["i_helices"], efecto: { dronBateria: 0.25 }, desc: "Motores más eficientes: otro −25 % de batería." },
  i_red:             { rama: "ingenieria", fila: 5, icono: "🔌", nombre: "Red eléctrica inteligente", precio: 600, nivel: 9, requiere: ["i_meteo"], efecto: { ahorroLuz: 0.3 }, desc: "Usa la luz cuando es más barata." },
  i_cosechadora:     { rama: "ingenieria", fila: 5, icono: "🚜", nombre: "Cosechadora automática", precio: 900, nivel: 10, requiere: ["i_rutas"], efecto: { autoCosecha: 1 }, desc: "Un brazo robótico cosecha y vende solo, sin tarifa." },
  i_satelite:        { rama: "ingenieria", fila: 6, icono: "📡", nombre: "Satélite meteorológico", precio: 1100, nivel: 12, requiere: ["i_red"], efecto: { protViento: 0.4, protClima: 0.3 }, desc: "Avisos tempranos: cierras todo antes de la tormenta." },
  i_super:           { rama: "ingenieria", fila: 6, icono: "⚡", nombre: "Supercargador", precio: 1200, nivel: 13, requiere: ["i_carga"], efecto: { dronCargaHora: 25 }, desc: "El dron se recarga +25 %/h en su base." },
  i_fabrica:         { rama: "ingenieria", fila: 6, icono: "🏭", nombre: "Fábrica autónoma", precio: 1800, nivel: 15, requiere: ["i_carga", "i_cosechadora"], efecto: { dronTarifa: 5, dronRapido: 0.2 }, desc: "Todo se automatiza: el dron ya casi no cobra." },
  // ---------------- CIENCIA ----------------
  c_suelos:          { rama: "ciencia", fila: 1, icono: "🔬", nombre: "Laboratorio de suelos", precio: 100, nivel: 1, requiere: [], efecto: { phDoble: 1 }, desc: "Analizas la tierra: corregir el pH funciona el doble." },
  c_bio:             { rama: "ciencia", fila: 1, icono: "🐞", nombre: "Control biológico avanzado", precio: 150, nivel: 2, requiere: [], efecto: { bioMax: 20, bioDescuento: 0.3 }, desc: "Crías tus propios insectos benéficos." },
  c_genetica1:       { rama: "ciencia", fila: 2, icono: "🧬", nombre: "Laboratorio genético", precio: 300, nivel: 3, requiere: ["c_suelos"], efecto: { mutacion: 0.05 }, desc: "Estudias el ADN de tus mejores plantas." },
  c_resistentes:     { rama: "ciencia", fila: 2, icono: "🛡️", nombre: "Variedades resistentes", precio: 250, nivel: 3, requiere: ["c_bio"], efecto: { resistenciaPlagas: 0.25 }, desc: "Plantas que las plagas atacan menos." },
  c_feromonas:       { rama: "ciencia", fila: 2, icono: "🪤", nombre: "Trampas de feromonas", precio: 250, nivel: 4, requiere: ["c_bio"], efecto: { plagaLenta: 0.25 }, desc: "Confunden a los insectos: las plagas crecen más lento." },
  c_revivir1:        { rama: "ciencia", fila: 3, icono: "🚑", nombre: "Rescate de plantas I", precio: 450, nivel: 6, requiere: ["c_genetica1"], efecto: { revivir: 0.25 }, desc: "Hormonas de emergencia: a veces una planta que muere se salva." },
  c_sellado:         { rama: "ciencia", fila: 3, icono: "🏠", nombre: "Invernadero sellado", precio: 320, nivel: 5, requiere: ["c_resistentes"], efecto: { protViento: 0.3, calorNoche: 2 }, desc: "Juntas y burletes: no entra viento ni se escapa el calor." },
  c_carencia:        { rama: "ciencia", fila: 3, icono: "🧴", nombre: "Plaguicidas biodegradables", precio: 280, nivel: 5, requiere: ["c_feromonas"], efecto: { carencia: 0.5 }, desc: "Se degradan rápido: la mitad de periodo de carencia." },
  c_mutantes:        { rama: "ciencia", fila: 4, icono: "💎", nombre: "Genética de mutantes", precio: 500, nivel: 7, requiere: ["c_genetica1"], efecto: { ventaMutante: 0.5 }, desc: "Los mutantes se venden ×3.5 en vez de ×3." },
  c_inmunidad:       { rama: "ciencia", fila: 4, icono: "💉", nombre: "Inmunidad vegetal", precio: 550, nivel: 8, requiere: ["c_resistentes"], efecto: { resistenciaPlagas: 0.25, plagaDano: 0.25 }, desc: "Activas las defensas naturales de la planta." },
  c_helada:          { rama: "ciencia", fila: 4, icono: "🧣", nombre: "Protección contra heladas", precio: 500, nivel: 8, requiere: ["c_sellado"], efecto: { protClima: 0.3, calorNoche: 2 }, desc: "Antitranspirantes y riego antes de la helada." },
  c_genetica2:       { rama: "ciencia", fila: 5, icono: "🧪", nombre: "Laboratorio genético II", precio: 900, nivel: 10, requiere: ["c_mutantes"], efecto: { mutacion: 0.07 }, desc: "Secuenciador propio: muchas más mutaciones." },
  c_revivir2:        { rama: "ciencia", fila: 5, icono: "❤️‍🩹", nombre: "Rescate de plantas II", precio: 800, nivel: 11, requiere: ["c_revivir1"], efecto: { revivir: 0.25 }, desc: "Ahora se salva la mitad de las plantas que iban a morir." },
  c_calor:           { rama: "ciencia", fila: 5, icono: "🥵", nombre: "Resistencia al calor", precio: 560, nivel: 9, requiere: ["c_helada"], efecto: { toleranciaCalor: 3 }, desc: "Variedades que aguantan 3 °C más." },
  c_organico:        { rama: "ciencia", fila: 6, icono: "🍃", nombre: "Control orgánico total", precio: 1000, nivel: 12, requiere: ["c_carencia", "c_inmunidad"], efecto: { bioGratis: 1 }, desc: "Tu propia biofábrica: el control biológico sale gratis." },
  c_clonacion:       { rama: "ciencia", fila: 6, icono: "🧫", nombre: "Clonación de tejidos", precio: 1400, nivel: 14, requiere: ["c_genetica2"], efecto: { clonar: 0.2 }, desc: "Cultivo in vitro: al cosechar puedes obtener una semilla gratis." },
  c_bioingenieria:   { rama: "ciencia", fila: 7, icono: "🏆", nombre: "Bioingeniería", precio: 2500, nivel: 17, requiere: ["c_clonacion", "c_revivir2"], efecto: { plagaDano: 0.5, saludExtra: 3, crecimiento: 0.05 }, desc: "La cima de la ciencia: plantas casi invencibles." }
};

/* ---- suma de efectos (se recalcula solo cuando construyes o investigas algo) ---- */
const _ef = { obj: null, n: -1, val: {} };
function efectosTotales() {
  const c = juego.construido, n = Object.keys(c).length;
  if (_ef.obj === c && _ef.n === n) return _ef.val;
  const val = {}, sumar = (e) => e && Object.entries(e).forEach(([k, v]) => (val[k] = (val[k] || 0) + v));
  Object.keys(c).forEach((k) => { if (!c[k]) return; sumar((CONFIG.construccion[k] || {}).efecto); sumar((TECNOLOGIAS[k] || {}).efecto); });
  _ef.obj = c; _ef.n = n; _ef.val = val; return val;
}
const ef = (k) => efectosTotales()[k] || 0;
const capAgua = () => CONFIG.agua.capacidad + ef("capacidad");
const precioRelleno = () => Math.max(1, Math.round(CONFIG.agua.precioRelleno * (1 - Math.min(0.8, ef("rellenoDesc")))));
const precioSemilla = (k) => Math.max(1, Math.round(CONFIG.cultivos[k].precio * Math.max(0.3, 1 - ef("descSemillas"))));
const atractivo = () => juego.deco.reduce((s, d) => s + (CONFIG.decoracion.items[d.tipo].atractivo || 1), 0);
const bonoAtractivo = () => Math.min(0.2, atractivo() * 0.01);   // cada punto de atractivo = +1 % en pedidos (máx. +20 %)

/* ---- textos de los efectos (para el menú y la bitácora) ---- */
const pct = (v) => Math.round(v * 100) + " %";
const EFECTOS_TXT = {
  crecimiento: (v) => `+${pct(v)} crecimiento de todo`, ahorroAgua: (v) => `−${pct(v)} consumo de agua`, capacidad: (v) => `+${v} L de tanque`,
  aguaPorHora: (v) => `+${v} L de agua por hora`, lluvia: (v) => `+${pct(v)} agua de lluvia`, descSemillas: (v) => `−${pct(v)} precio de semillas`,
  venta: (v) => `+${pct(v)} precio de venta`, ventaMutante: (v) => `mutantes ×${(CONFIG.mutaciones.venta + v).toFixed(1)}`, mutacion: (v) => `+${pct(v)} semillas mutantes`,
  resistenciaPlagas: (v) => `−${pct(v)} aparición de plagas`, plagaLenta: (v) => `plagas ${pct(v)} más lentas`, plagaDano: (v) => `−${pct(v)} daño de plagas`,
  bioMax: (v) => `control biológico hasta ${CONFIG.plagas.biologicoMaximo + v} %`, bioDescuento: (v) => `−${pct(v)} precio del control biológico`, bioGratis: () => "control biológico gratis",
  carencia: (v) => `−${pct(v)} periodo de carencia`, composta: (v) => `composta +${pct(v)} nutrientes`, ahorroNutrientes: (v) => `−${pct(v)} consumo de nutrientes`,
  ahorroLuz: (v) => `−${pct(v)} costo de luz`, dronBateria: (v) => `dron −${pct(v)} batería`, dronRapido: (v) => `dron ${pct(v)} más rápido`,
  dronTarifa: (v) => `tarifa del dron −$${v}`, dronSolar: (v) => `carga solar del dron ×${1 + v}`, dronCargaHora: (v) => `dron +${v} %/h en su base`,
  pronostico: () => "pronóstico de pasado mañana", autoCosecha: () => "cosecha y vende sola", autoSembrar: () => "resiembra automática", autoNutrir: () => "abona sola",
  detector: () => "detecta plagas desde el 5 %", revivir: (v) => `${pct(v)} de salvar una planta`, protViento: (v) => `−${pct(v)} daño del viento`,
  protClima: (v) => `−${pct(v)} daño por helada y calor`, calorNoche: (v) => `+${v} °C de noche`, enfriar: (v) => `−${v} °C al ventilar`, calefExtra: (v) => `calefactor +${v} °C`,
  humedadAire: (v) => `+${v} % humedad si el aire está seco`, humedadMax: (v) => `${v} % humedad si hay exceso`, toleranciaCalor: (v) => `aguantan +${v} °C`,
  renta: (v) => `produce $${v} por día`, pedidos: (v) => `+${pct(v)} pago de pedidos`, reparacion: (v) => `−${pct(v)} costo de reparar`,
  rellenoDesc: (v) => `−${pct(v)} costo de llenar el tanque`, dobleCosecha: (v) => `${pct(v)} de cosecha doble`, clonar: (v) => `${pct(v)} de semilla gratis al cosechar`,
  phDoble: () => "corregir pH ×2", masaTermica: (v) => `+${v} kJ/°C de calor guardado (noches más templadas)`, saludExtra: () => "recuperan salud más rápido"
};
function textoEfecto(x) {
  if (x.texto) return x.texto;
  return Object.entries(x.efecto || {}).map(([k, v]) => {
    const m = k.match(/^(crec|venta)_(.+)$/);
    if (m) return `${m[1] === "crec" ? "+" + pct(v) + " crecimiento de" : "+" + pct(v) + " venta de"} ${CATEGORIAS[m[2]].nombre.toLowerCase()}`;
    return EFECTOS_TXT[k] ? EFECTOS_TXT[k](v) : k;
  }).join(" · ");
}


/* ==========================================================================
   JUEGAZO · PASO 3 · MERCADO DINÁMICO, BODEGA Y EVENTOS DE MERCADO
   - Cada día de juego el precio de cada cultivo cambia (entre −30 % y +30 % del precio base).
   - Las cosechas se GUARDAN en la bodega; tú decides cuándo venderlas.
   - Cada pocos días hay un evento de mercado (feria, escasez, caída…) con temporizador.
   ========================================================================== */
CONFIG.mercado = {
  variacion: 0.30,        // el precio se mueve entre 70 % y 130 % del precio base
  paso: 0.11,             // cuánto puede cambiar en un día (sube o baja al azar)
  retorno: 0.22,          // fuerza que regresa el precio hacia el 100 % (no se queda arriba o abajo para siempre)
  dias: 10,               // días que guarda la gráfica
  diasPrevios: 6,         // historial inventado de antes de empezar (para que la gráfica no salga vacía)
  bodega: { base: 20, diasFrescos: 3, perdidaDia: 0.06, minimo: 0.5 },   // 20 lugares; después de 3 días pierde 6 % por día (nunca menos de 50 %)
  eventos: {
    primerDia: 4, cadaDias: [2, 4], duracionHoras: [24, 36],
    lista: [
      { id: "feria",        peso: 3, alcance: "cat",     cats: ["flores"], mult: 2.0, icono: "🎪", texto: () => "¡La feria paga doble por las flores hoy!" },
      { id: "escasez",      peso: 3, alcance: "cultivo",                   mult: 3.0, icono: "📈", texto: (n) => `Escasez de ${n}: precio ×3` },
      { id: "caida",        peso: 3, alcance: "cat",                       mult: 0.5, icono: "📉", texto: (n) => `Caída del mercado de ${n}: −50 % de precio` },
      { id: "restaurantes", peso: 2, alcance: "cat",     cats: ["hierbas"], mult: 1.6, icono: "🍽️", texto: () => "Los restaurantes buscan hierbas frescas: +60 %" },
      { id: "festival",     peso: 2, alcance: "cat",     cats: ["hortalizas"], mult: 1.5, icono: "🥗", texto: () => "Festival de la ensalada: hortalizas +50 %" },
      { id: "sobreoferta",  peso: 2, alcance: "cultivo",                   mult: 0.6, icono: "🧺", texto: (n) => `Sobreoferta de ${n}: −40 %` },
      { id: "exportacion",  peso: 1, alcance: "cat",     cats: ["frutas", "exoticas"], mult: 1.8, icono: "🚢", texto: (n) => `Exportación de ${n}: +80 %` }
    ]
  }
};
// La «Bodega fría» del paso 2 ahora amplía la bodega; se agregan dos ampliaciones más grandes
Object.assign(CONFIG.construccion.bodega, { nombre: "Bodega fría (ampliación)", precio: 140, efecto: { capacidadBodega: 20, frescura: 3 },
  desc: "Cuarto frío junto a la bodega: +20 lugares y las cosechas aguantan 3 días más sin perder valor." });
Object.assign(CONFIG.construccion, {
  bodegaGrande: { cat: "estructura", nivel: 6, precio: 380, icono: "🏚️", color: "#F4E5D6", requiere: "bodega", efecto: { capacidadBodega: 40 },
                  nombre: "Bodega grande", desc: "Galera con estantes y tarimas: +40 lugares para guardar cosechas." },
  centroAcopio: { cat: "estructura", nivel: 11, precio: 900, icono: "🏬", color: "#E6EEF7", requiere: "bodegaGrande", efecto: { capacidadBodega: 80, frescura: 4 },
                  nombre: "Centro de acopio", desc: "Almacén refrigerado de la región: +80 lugares y las cosechas duran 4 días más frescas." }
});
LISTA_CONSTRUIR.estructura.splice(LISTA_CONSTRUIR.estructura.indexOf("bodega") + 1, 0, "bodegaGrande", "centroAcopio");
Object.assign(EFECTOS_TXT, {
  capacidadBodega: (v) => `+${v} lugares en la bodega`,
  frescura: (v) => `las cosechas duran +${v} días frescas`
});
const capBodega = () => CONFIG.mercado.bodega.base + ef("capacidadBodega");

/* ---- historial de precios: un factor por cultivo (1 = precio base) ---- */
function nuevoMercado() {
  const m = { factor: {}, hist: {} }, MC = CONFIG.mercado;
  Object.keys(CONFIG.cultivos).forEach((k) => {
    let f = 1; m.hist[k] = [];
    for (let d = 0; d < MC.diasPrevios; d++) { f = pasoPrecio(f, 0); m.hist[k].push(+f.toFixed(3)); }
    m.factor[k] = f;
  });
  return m;
}
// un día de mercado: el precio camina al azar, pero lo jala de regreso hacia el 100 %
function pasoPrecio(f, golpeCategoria) {
  const MC = CONFIG.mercado;
  const nuevo = f + (1 - f) * MC.retorno + (Math.random() * 2 - 1) * MC.paso + golpeCategoria;
  return Math.min(1 + MC.variacion, Math.max(1 - MC.variacion, nuevo));   // (sin clamp(): esto corre antes de que exista)
}
