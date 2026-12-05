/* ARCHIVO GENERADO por herramientas/generar_datos.py — no lo edites a mano.
   Fuente: manifest.json, lecciones.json, objectives.json, rubrics.json,
   telemetry.schema.json y datos/pasos.json. */
window.INV_DATOS = {
 "manifiesto": {
  "slug": "invernadero-tycoon-steam",
  "nombre": "Invernadero Tycoon 3D · STEAM",
  "version": "2.6.0",
  "descripcion": "Juego 3D tipo tycoon con un apartado STEAM aparte: el estudiante juega libremente y, cuando quiere, recorre cinco fases (calcular, preparar el suelo, construir, programar con bloques y diseñar) que dan ventajas dentro del juego.",
  "idioma": "es",
  "niveles": [
   "primaria",
   "secundaria"
  ],
  "edades": "8 a 15 años",
  "portada": "assets/portada.svg",
  "entrada": "index.html",
  "sin_conexion": true,
  "motor": {
   "nombre": "Babylon.js",
   "version": "9.31.3",
   "archivos": [
    "vendor/babylon/babylon.js",
    "vendor/babylon/babylon.skyMaterial.min.js",
    "vendor/babylon/environmentSpecular.env"
   ],
   "licencia": "Apache-2.0"
  },
  "objetivos": [
   "Calcular área de cultivo y riego por caudal (L/m²) antes de armar.",
   "Diagnosticar y corregir el pH y el balance N-P-K del sustrato.",
   "Armar el invernadero en orden, entendiendo la función de cada pieza.",
   "Programar con bloques la lógica de riego con histéresis y validarla en simulación.",
   "Diseñar el invernadero con criterios bioclimáticos y entregar una ficha justificada."
  ],
  "steam": {
   "M": {
    "nombre": "Matemáticas",
    "fase": 1,
    "temas": [
     "área del círculo",
     "conversión cm² → m²",
     "lámina de riego L/m²",
     "caudal y tiempo"
    ],
    "lecciones": [
     "L1"
    ],
    "objetivos": [
     "OBJ-M1",
     "OBJ-M2"
    ]
   },
   "S": {
    "nombre": "Ciencia",
    "fase": 2,
    "temas": [
     "sustrato",
     "pH",
     "N-P-K",
     "ciclo del agua",
     "efecto invernadero"
    ],
    "lecciones": [
     "L2",
     "L3"
    ],
    "objetivos": [
     "OBJ-S1",
     "OBJ-S2",
     "OBJ-S3"
    ]
   },
   "E": {
    "nombre": "Ingeniería",
    "fase": 3,
    "temas": [
     "estructura",
     "ensamblaje en orden",
     "riego por goteo",
     "circuitos seguros"
    ],
    "lecciones": [
     "L4"
    ],
    "objetivos": [
     "OBJ-E1",
     "OBJ-E2"
    ]
   },
   "T": {
    "nombre": "Tecnología",
    "fase": 4,
    "temas": [
     "sensores",
     "Arduino",
     "programación por bloques",
     "histéresis"
    ],
    "lecciones": [
     "L5"
    ],
    "objetivos": [
     "OBJ-T1",
     "OBJ-T2"
    ]
   },
   "A": {
    "nombre": "Arte y diseño",
    "fase": 5,
    "temas": [
     "diseño bioclimático",
     "orientación",
     "color y materiales",
     "ficha de entrega"
    ],
    "lecciones": [
     "L6"
    ],
    "objetivos": [
     "OBJ-A1",
     "OBJ-A2"
    ]
   }
  },
  "fases": [
   {
    "id": "M",
    "orden": 1,
    "nombre": "Calcular",
    "desbloquea": "S"
   },
   {
    "id": "S",
    "orden": 2,
    "nombre": "Preparar el sustrato (las macetas lo reciben)",
    "desbloquea": "E"
   },
   {
    "id": "E",
    "orden": 3,
    "nombre": "Construir en orden",
    "desbloquea": "T"
   },
   {
    "id": "T",
    "orden": 4,
    "nombre": "Programar el Arduino con bloques (el juego usa el programa)",
    "desbloquea": "A"
   },
   {
    "id": "A",
    "orden": 5,
    "nombre": "Diseño bioclimático y entrega",
    "desbloquea": null
   }
  ],
  "parametros_url": {
   "alumno": "Identificador del estudiante que se copia en cada evento de telemetría (?alumno=ID).",
   "profesor": "Modo profesor de solo lectura: ?profesor=1&alumno=ID abre la partida guardada de ese alumno y su reporte.",
   "calidad": "Calidad gráfica: ?calidad=baja o ?calidad=alta.",
   "semilla": "Semilla del azar de la simulación (?semilla=1234) para repetir un experimento.",
   "pruebas": "Corre las pruebas automáticas de la simulación (?pruebas=1); no guarda nada."
  },
  "contrato": {
   "lecciones": "lecciones.json",
   "objetivos": "objectives.json",
   "rubricas": "rubrics.json",
   "telemetria": "telemetry.schema.json"
  },
  "pendiente": [
   "Implementar en la plataforma real las rutas de docs/integracion-plataforma.md con su base de datos y su inicio de sesión"
  ],
  "fuentes_tipograficas": {
   "familias": [
    "Baloo 2",
    "Atkinson Hyperlegible",
    "JetBrains Mono"
   ],
   "carpeta": "vendor/fuentes",
   "licencia": "OFL-1.1"
  },
  "modulos": [
   "js/configuracion.js",
   "js/fisica.js",
   "js/nucleo.js",
   "js/escena.js",
   "js/reglas.js",
   "js/simulacion.js",
   "js/piezas.js",
   "js/graficos.js",
   "js/laboratorio.js",
   "js/interfaz.js",
   "js/decoracion.js",
   "js/progreso.js",
   "js/construccion.js",
   "js/mercado.js",
   "js/telemetria.js",
   "js/banco.js",
   "js/plc.js",
   "js/tablero.js",
   "js/steam.js",
   "js/evidencias.js",
   "js/guardado.js",
   "js/plataforma.js",
   "js/pruebas.js",
   "js/app.js"
  ],
  "fases_opcionales": "Las fases STEAM no bloquean el juego; se desbloquean en orden solo dentro del apartado STEAM.",
  "guardado": {
   "tipo": "localStorage",
   "clave": "invernaderoTycoon.partida.v1",
   "cada_segundos": 10,
   "incluye": [
    "partida",
    "avance STEAM",
    "telemetría (últimos 400 eventos)"
   ],
   "por_alumno": true,
   "exportar_importar": "archivo .json",
   "seguro": [
    "nunca borra una partida que falla",
    "copia de respaldo antes de importar o reemplazar",
    "validación completa antes de reconstruir",
    "límite de 3 MB en importaciones",
    "sin mezcla de identidades entre alumnos",
    "aviso persistente si no se puede guardar"
   ]
  },
  "simulacion": {
   "suelo": "infiltración tipo Horton, charco, capacidad de campo 85 %, drenaje y lixiviación de N y K",
   "riego": "bomba 1.2 L/min; minijuego 1 s = 1 min de bomba",
   "calor": "balance con sol, convección por la cubierta, radiación infrarroja al cielo, ventilación, calor latente e inercia térmica",
   "co2": "balance de CO₂ del aire: ventilación, fotosíntesis y respiración",
   "crecimiento": "fotosíntesis = luz × CO₂ × agua × temperatura × N-P-K × pH, calibrada con el clima anual",
   "salud": "daño por estrés y recuperación proporcional a la fotosíntesis"
  },
  "calidad_grafica": {
   "parametro_url": "?calidad=baja | ?calidad=alta",
   "lod": "hojas simplificadas de lejos; frutos y flores se ocultan a distancia",
   "automatica": "baja la calidad si hay menos de 28 cuadros por segundo"
  },
  "reporte": {
   "ubicacion": "STEAM → Reporte",
   "contenido": [
    "8 pasos con justificación S·T·E·A·M y evidencia del alumno",
    "lecciones",
    "diseño",
    "números del invernadero"
   ],
   "salidas": [
    "imprimir/PDF",
    ".html"
   ]
  },
  "retos_extra": {
   "plc": "Tu primer programa en 5 pasos: lógica de escalera con marcha, paro, enclavamiento, piloto, emergencia y pruebas automáticas",
   "tablero": "Tablero de control tipo homelab: riel DIN, potencia, corriente, respaldo, 8 pruebas eléctricas, vista 3D y galería del grupo"
  },
  "coherencia_simulacion": {
   "compartido": [
    "FIS_COMUN (ecuaciones físicas)",
    "INV.riego (bomba y protección)",
    "ciclo de control de 10 s"
   ],
   "proteccion": "2 esperas de 30 min y bloqueo a la 3.ª falla; rearme manual",
   "pruebas": 10
  },
  "plataforma": {
   "config": "config/plataforma.js",
   "contrato_guardado": "contratos/guardado-proyecto.schema.json",
   "documentacion": "docs/integracion-plataforma.md",
   "servidor_referencia": "herramientas/servidor_plataforma.py"
  }
 },
 "lecciones": {
  "version": "2.0.0",
  "descripcion": "Seis módulos teóricos del Invernadero automatizado STEAM. Cada módulo pertenece a una fase y termina con preguntas de opción múltiple. «correcta» es el índice (desde 0) de la opción correcta.",
  "modulos": [
   {
    "id": "L1",
    "fase": "M",
    "titulo": "Medir para cultivar: área, volumen y caudal",
    "minutos": 20,
    "objetivos": [
     "OBJ-M1",
     "OBJ-M2"
    ],
    "contenido": [
     "Antes de armar hay que medir. La maceta es una llanta acostada: el hueco donde va la tierra es un círculo. Su área es A = π × r², donde r es el radio (la mitad del diámetro).",
     "En riego se usa el metro cuadrado (m²). Para pasar de centímetros cuadrados a metros cuadrados se divide entre 10 000, porque 1 m = 100 cm y 1 m² = 100 × 100 cm².",
     "La lámina de riego dice cuánta agua cae sobre cada metro cuadrado. 1 litro repartido en 1 m² forma una capa de 1 mm de alto, así que 1 L/m² = 1 mm. Si una planta necesita 5 mm al día, hay que darle 5 L por cada metro cuadrado.",
     "El caudal es cuánta agua mueve la bomba por unidad de tiempo, por ejemplo 80 L/h. Tiempo de riego = litros necesarios ÷ caudal. Con 0.6 L y una bomba de 80 L/h: 0.6 ÷ 80 = 0.0075 h, que son 27 segundos."
    ],
    "formulas": [
     "A = π × r²",
     "1 m² = 10 000 cm²",
     "1 L/m² = 1 mm de lámina",
     "litros = lámina (mm) × área (m²)",
     "tiempo = litros ÷ caudal"
    ],
    "fuentes": [
     "Allen, R. G., Pereira, L. S., Raes, D. y Smith, M. (1998). Crop evapotranspiration. FAO Irrigation and Drainage Paper 56. FAO, Roma."
    ],
    "preguntas": [
     {
      "id": "L1-P1",
      "enunciado": "La llanta tiene un hueco de 40 cm de diámetro. ¿Cuál es su área aproximada?",
      "opciones": [
       "126 cm²",
       "1 257 cm²",
       "5 027 cm²",
       "40 cm²"
      ],
      "correcta": 1,
      "explicacion": "El radio es 20 cm: π × 20² ≈ 1 257 cm²."
     },
     {
      "id": "L1-P2",
      "enunciado": "¿Cuántos metros cuadrados son 2 500 cm²?",
      "opciones": [
       "25 m²",
       "2.5 m²",
       "0.25 m²",
       "0.025 m²"
      ],
      "correcta": 2,
      "explicacion": "Se divide entre 10 000: 2 500 ÷ 10 000 = 0.25 m²."
     },
     {
      "id": "L1-P3",
      "enunciado": "Una lámina de riego de 4 mm sobre 0.5 m² equivale a…",
      "opciones": [
       "2 L",
       "8 L",
       "0.4 L",
       "4 L"
      ],
      "correcta": 0,
      "explicacion": "1 mm = 1 L/m², así que 4 L/m² × 0.5 m² = 2 L."
     },
     {
      "id": "L1-P4",
      "enunciado": "La bomba mueve 60 L/h. ¿Cuánto tarda en regar 1 L?",
      "opciones": [
       "6 s",
       "60 s",
       "10 min",
       "1 h"
      ],
      "correcta": 1,
      "explicacion": "1 ÷ 60 h = 1/60 h = 1 minuto = 60 s."
     }
    ]
   },
   {
    "id": "L2",
    "fase": "S",
    "titulo": "El suelo vivo: sustrato, pH y N-P-K",
    "minutos": 25,
    "objetivos": [
     "OBJ-S1",
     "OBJ-S2"
    ],
    "contenido": [
     "El sustrato («la masa») es una mezcla de tierra, composta y arena. La tierra guarda agua y minerales, la composta aporta materia orgánica y nutrientes, y la arena deja pasar el aire y el agua sobrante.",
     "El pH mide qué tan ácido o básico es el suelo, en una escala de 0 a 14 donde 7 es neutro. La mayoría de las hortalizas absorben mejor los nutrientes con un pH entre 6.0 y 7.0. Fuera de ese rango los nutrientes siguen en la tierra, pero la raíz casi no los puede tomar.",
     "Para subir el pH de un suelo ácido se agrega cal agrícola; para bajarlo en un suelo alcalino se agrega azufre o materia orgánica. Los cambios son lentos, por eso se corrige poco a poco y se vuelve a medir.",
     "Los tres nutrientes principales se escriben N-P-K. El nitrógeno (N) forma hojas verdes; el fósforo (P) ayuda a las raíces y las flores; el potasio (K) fortalece frutos y defensas. La planta crece al ritmo del nutriente que más le falta (ley del mínimo de Liebig).",
     "El agua que escurre por el fondo de la maceta arrastra nitrógeno: regar de más no solo desperdicia agua, también lava los nutrientes."
    ],
    "formulas": [
     "pH ideal para hortalizas: 6.0 – 7.0",
     "Crecimiento limitado por el nutriente más escaso (ley del mínimo)"
    ],
    "fuentes": [
     "Brady, N. C. y Weil, R. R. (2017). The Nature and Properties of Soils (15.ª ed.). Pearson.",
     "Demaestri, M. y Viale, S. Guía de cultivo en invernadero, caps. 4 y 5 (documento técnico del proyecto)."
    ],
    "preguntas": [
     {
      "id": "L2-P1",
      "enunciado": "Un suelo tiene pH 5.2. ¿Qué conviene agregar?",
      "opciones": [
       "Azufre",
       "Cal agrícola",
       "Sal",
       "Más arena"
      ],
      "correcta": 1,
      "explicacion": "pH 5.2 es ácido; la cal lo sube hacia el rango 6.0–7.0."
     },
     {
      "id": "L2-P2",
      "enunciado": "¿Qué nutriente da sobre todo hojas verdes?",
      "opciones": [
       "Nitrógeno (N)",
       "Fósforo (P)",
       "Potasio (K)",
       "Calcio (Ca)"
      ],
      "correcta": 0,
      "explicacion": "El nitrógeno forma la clorofila y las hojas."
     },
     {
      "id": "L2-P3",
      "enunciado": "La planta tiene mucho N y K pero muy poco P. ¿Cómo crecerá?",
      "opciones": [
       "Muy rápido",
       "Al ritmo del fósforo, que es el que falta",
       "Igual que siempre",
       "Solo de noche"
      ],
      "correcta": 1,
      "explicacion": "Ley del mínimo: el nutriente más escaso pone el límite."
     },
     {
      "id": "L2-P4",
      "enunciado": "¿Para qué sirve la arena en la mezcla 2 : 1 : 1?",
      "opciones": [
       "Para dar nutrientes",
       "Para subir el pH",
       "Para que el agua drene y entre aire",
       "Para que la tierra pese menos"
      ],
      "correcta": 2,
      "explicacion": "La arena evita que la tierra se apelmace y ahogue las raíces."
     }
    ]
   },
   {
    "id": "L3",
    "fase": "S",
    "titulo": "El ciclo del agua y el efecto invernadero",
    "minutos": 25,
    "objetivos": [
     "OBJ-S3"
    ],
    "contenido": [
     "Dentro del invernadero ocurre un ciclo del agua en miniatura: la bomba lleva agua a la tierra, las raíces la toman, las hojas la sueltan como vapor (transpiración) y la tierra también la pierde (evaporación). A las dos juntas se les llama evapotranspiración.",
     "El vapor se queda en el aire. Cuando el plástico del techo se enfría, sobre todo de noche, el aire que lo toca baja de su punto de rocío y el vapor se condensa en gotitas que escurren de vuelta a la tierra.",
     "Efecto invernadero: la luz del sol atraviesa el plástico y calienta la tierra y las hojas. Ese calor sale con dificultad porque el plástico frena el aire caliente. El balance es: calor que entra (sol) − calor que se pierde por el techo − calor que se lleva el aire al ventilar − calor que se gasta en evaporar agua.",
     "Abrir una ventana cambia mucho el balance: entra aire fresco, sale aire caliente y húmedo, baja la temperatura y baja la humedad. Por eso se ventila al mediodía y se cierra en la noche.",
     "Mientras más caliente y soleado, más agua evapora la planta: el riego depende del clima, no solo de un número fijo."
    ],
    "formulas": [
     "Evapotranspiración (Priestley-Taylor): ET = 1.26 × Δ ÷ (Δ + γ) × Rn ÷ λ",
     "Presión de vapor de saturación: es = 0.6108 × e^(17.27 T ÷ (T + 237.3)) kPa",
     "Balance de calor: entra el sol; sale por el techo (U × ΔT), por la ventilación y por la evaporación"
    ],
    "fuentes": [
     "Allen, R. G. et al. (1998). FAO Irrigation and Drainage Paper 56, ecuaciones 11 y 13.",
     "Priestley, C. H. B. y Taylor, R. J. (1972). On the assessment of surface heat flux and evaporation using large-scale parameters. Monthly Weather Review, 100(2), 81–92.",
     "ASABE EP406.4: Heating, Ventilating and Cooling Greenhouses."
    ],
    "preguntas": [
     {
      "id": "L3-P1",
      "enunciado": "¿Por qué aparecen gotas en el techo por la noche?",
      "opciones": [
       "Porque llueve adentro",
       "Porque el plástico frío condensa el vapor del aire",
       "Porque la bomba salpica",
       "Porque el plástico suda"
      ],
      "correcta": 1,
      "explicacion": "El aire húmedo toca el plástico frío, baja de su punto de rocío y el vapor se vuelve líquido."
     },
     {
      "id": "L3-P2",
      "enunciado": "Evapotranspiración es…",
      "opciones": [
       "El agua que sale de la bomba",
       "La evaporación del suelo más la transpiración de las hojas",
       "La lluvia dentro del invernadero",
       "El agua que se escurre por el fondo"
      ],
      "correcta": 1,
      "explicacion": "Se suman las dos salidas de agua hacia el aire."
     },
     {
      "id": "L3-P3",
      "enunciado": "Al abrir la ventana a mediodía, la temperatura dentro…",
      "opciones": [
       "Sube",
       "Baja, porque sale el aire caliente",
       "No cambia",
       "Se vuelve igual a 0 °C"
      ],
      "correcta": 1,
      "explicacion": "La ventilación saca calor y humedad."
     },
     {
      "id": "L3-P4",
      "enunciado": "En un día caluroso y soleado, la planta necesita…",
      "opciones": [
       "Menos agua",
       "La misma agua que de noche",
       "Más agua, porque evapora más",
       "Nada de agua"
      ],
      "correcta": 2,
      "explicacion": "Con más energía del sol, la evapotranspiración aumenta."
     }
    ]
   },
   {
    "id": "L4",
    "fase": "E",
    "titulo": "Estructuras y circuitos: armar con seguridad",
    "minutos": 20,
    "objetivos": [
     "OBJ-E1",
     "OBJ-E2"
    ],
    "contenido": [
     "El arco es una de las formas más fuertes: reparte el peso y el empuje del viento hacia los apoyos. Por eso los invernaderos de túnel usan arcos a la misma distancia.",
     "La base reparte el peso de la tierra mojada, que puede pasar de 10 kg. Si el peso se concentra en un punto, la tabla se dobla.",
     "Un circuito necesita un camino cerrado: la corriente sale por 5V, pasa por el componente y regresa por GND. Unir 5V con GND sin nada en medio es un cortocircuito.",
     "Un pin del Arduino UNO entrega muy poca corriente (se recomiendan unos 20 mA). La bomba pide alrededor de 200 mA, por eso el Arduino no la enciende directo: usa un relé, un interruptor que se activa con una señal pequeña.",
     "El agua y la electricidad no se mezclan: la placa y el relé van en una caja cerrada, lejos del tanque. Siempre se revisa con un adulto antes de conectar la energía."
    ],
    "formulas": [
     "Potencia: P = V × I",
     "Ley de Ohm: V = I × R"
    ],
    "fuentes": [
     "Arduino. Arduino UNO R3 — documentación técnica (corriente por pin de E/S).",
     "Guía Qorichacra de construcción de invernaderos, sección 2 (documento técnico del proyecto)."
    ],
    "preguntas": [
     {
      "id": "L4-P1",
      "enunciado": "¿Por qué el Arduino usa un relé para la bomba?",
      "opciones": [
       "Porque la bomba pide más corriente de la que da un pin",
       "Porque el relé hace la bomba más rápida",
       "Porque el relé mide la humedad",
       "Por decoración"
      ],
      "correcta": 0,
      "explicacion": "Un pin da unos 20 mA y la bomba pide unos 200 mA."
     },
     {
      "id": "L4-P2",
      "enunciado": "Con 5 V y 0.2 A, ¿cuánta potencia usa la bomba?",
      "opciones": [
       "0.04 W",
       "1 W",
       "25 W",
       "5.2 W"
      ],
      "correcta": 1,
      "explicacion": "P = V × I = 5 × 0.2 = 1 W."
     },
     {
      "id": "L4-P3",
      "enunciado": "¿Qué pasa si unes 5V con GND directamente?",
      "opciones": [
       "Nada",
       "Se prende la bomba",
       "Un cortocircuito",
       "Se mide la temperatura"
      ],
      "correcta": 2,
      "explicacion": "La corriente no tiene nada que la limite: es un corto."
     },
     {
      "id": "L4-P4",
      "enunciado": "¿Por qué el techo tiene forma de arco?",
      "opciones": [
       "Porque usa menos plástico",
       "Porque reparte el peso y el empuje del viento",
       "Porque es más barato pintarlo",
       "Porque así cabe el Arduino"
      ],
      "correcta": 1,
      "explicacion": "El arco lleva las fuerzas hacia los apoyos."
     }
    ]
   },
   {
    "id": "L5",
    "fase": "T",
    "titulo": "Sensores, Arduino y programación por bloques",
    "minutos": 25,
    "objetivos": [
     "OBJ-T1",
     "OBJ-T2"
    ],
    "contenido": [
     "Un sistema automático repite tres pasos sin parar: leer (sensores), decidir (programa) y actuar (bomba, ventilador).",
     "El sensor de humedad de suelo da un número: más alto con tierra seca y más bajo con tierra mojada. Con una regla de tres se convierte a porcentaje: humedad % = (SECO − lectura) ÷ (SECO − MOJADO) × 100.",
     "La decisión se escribe con desigualdades. «Si humedad < 40 % → bomba encendida». Si apagamos en el mismo número, la bomba prende y apaga a cada segundo; por eso se usa un margen (histéresis): se apaga hasta llegar a 40 % + margen.",
     "Regar por tiempo y caudal es más preciso que regar «hasta que se vea mojado»: si la bomba da 80 L/h y quieres 0.6 L, la enciendes 27 segundos.",
     "Los bloques de programación son la misma lógica que el código Arduino, pero se arman sin escribir. Cada bloque corresponde a una instrucción: SI … ENTONCES …, ENCENDER BOMBA, ESPERAR."
    ],
    "formulas": [
     "humedad % = (SECO − lectura) ÷ (SECO − MOJADO) × 100",
     "si humedad < X → ON; si humedad ≥ X + margen → OFF"
    ],
    "fuentes": [
     "Benítez et al. (2025). Sistema de riego automatizado con Arduino. ACOFI (documento técnico del proyecto).",
     "Arduino. Referencia del lenguaje: analogRead(), map(), digitalWrite()."
    ],
    "preguntas": [
     {
      "id": "L5-P1",
      "enunciado": "SECO = 520, MOJADO = 260 y la lectura es 390. ¿Qué humedad marca?",
      "opciones": [
       "25 %",
       "50 %",
       "75 %",
       "39 %"
      ],
      "correcta": 1,
      "explicacion": "(520 − 390) ÷ 260 × 100 = 50 %."
     },
     {
      "id": "L5-P2",
      "enunciado": "¿Para qué sirve el margen (histéresis)?",
      "opciones": [
       "Para que la bomba no prenda y apague a cada segundo",
       "Para medir la temperatura",
       "Para gastar más agua",
       "Para que el sensor no se oxide"
      ],
      "correcta": 0,
      "explicacion": "Separa el punto de encendido del de apagado."
     },
     {
      "id": "L5-P3",
      "enunciado": "¿Cuál es el orden del ciclo de control?",
      "opciones": [
       "Actuar → leer → decidir",
       "Leer → decidir → actuar",
       "Decidir → actuar → leer",
       "Solo actuar"
      ],
      "correcta": 1,
      "explicacion": "Primero se mide, luego se decide y al final se actúa."
     },
     {
      "id": "L5-P4",
      "enunciado": "La bomba da 120 L/h. Para 0.5 L, ¿cuántos segundos se enciende?",
      "opciones": [
       "5 s",
       "15 s",
       "30 s",
       "60 s"
      ],
      "correcta": 1,
      "explicacion": "0.5 ÷ 120 h = 0.00417 h × 3 600 = 15 s."
     }
    ]
   },
   {
    "id": "L6",
    "fase": "A",
    "titulo": "Diseño bioclimático: forma, orientación y color",
    "minutos": 20,
    "objetivos": [
     "OBJ-A1",
     "OBJ-A2"
    ],
    "contenido": [
     "El diseño bioclimático usa el sol, el viento y los materiales para que el invernadero se mantenga en buen clima con poca energía.",
     "Orientación: con la cumbrera de este a oeste, la cara larga mira al sol del mediodía y entra más luz en invierno; con la cumbrera de norte a sur la luz es más pareja durante el día.",
     "Ventilación: las aberturas deben sumar alrededor de una cuarta parte del área lateral para sacar el calor. Las ventanas arriba (lucarnas) aprovechan que el aire caliente sube (efecto chimenea).",
     "Materiales y color: un plástico más transparente deja pasar más luz y calor; una malla sombra baja la temperatura en verano. Los colores claros reflejan calor y los oscuros lo absorben.",
     "La presentación también es diseño: una ficha clara, con colores que significan algo (rojo = energía, azul = agua), ayuda a que otros entiendan y repliquen el proyecto."
    ],
    "formulas": [
     "Área de ventilación ≈ 25 % del área lateral"
    ],
    "fuentes": [
     "Guía Qorichacra de invernaderos, secciones 2.1–2.3 y 5.3.9 (documento técnico del proyecto).",
     "INIA (2020). Construcción de invernaderos con polietileno y policarbonato, Boletín 321, §3.5."
    ],
    "preguntas": [
     {
      "id": "L6-P1",
      "enunciado": "¿Por qué las ventanas altas ayudan a enfriar?",
      "opciones": [
       "Porque el aire caliente sube y sale por arriba",
       "Porque entra más sol",
       "Porque son más bonitas",
       "Porque frenan el viento"
      ],
      "correcta": 0,
      "explicacion": "Es el efecto chimenea."
     },
     {
      "id": "L6-P2",
      "enunciado": "¿Qué aporta una malla sombra en verano?",
      "opciones": [
       "Más calor",
       "Baja la temperatura y el golpe de sol",
       "Más humedad en la tierra",
       "Nada"
      ],
      "correcta": 1,
      "explicacion": "Bloquea parte de la radiación."
     },
     {
      "id": "L6-P3",
      "enunciado": "Un color claro en la estructura…",
      "opciones": [
       "Absorbe más calor",
       "Refleja más calor",
       "Hace crecer más rápido la planta",
       "Atrae plagas"
      ],
      "correcta": 1,
      "explicacion": "Los colores claros reflejan más radiación."
     },
     {
      "id": "L6-P4",
      "enunciado": "Las aberturas para ventilar deben sumar cerca de…",
      "opciones": [
       "1 % del área lateral",
       "25 % del área lateral",
       "100 % del área",
       "No hacen falta"
      ],
      "correcta": 1,
      "explicacion": "Así se renueva el aire caliente con suficiente rapidez."
     }
    ]
   }
  ]
 },
 "objetivos": {
  "version": "2.0.0",
  "descripcion": "Objetivos de aprendizaje por fase. «evidencia» indica qué eventos de telemetría (telemetry.schema.json) demuestran el logro y con qué condición.",
  "objetivos": [
   {
    "id": "OBJ-M1",
    "fase": "M",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Calcula el área de cultivo de la maceta circular y la expresa en metros cuadrados.",
    "evidencia": {
     "evento": "matematicas_intento",
     "condicion": "problema = 'area' y correcto = true"
    }
   },
   {
    "id": "OBJ-M2",
    "fase": "M",
    "nivel": [
     "secundaria"
    ],
    "descripcion": "Calcula los litros de riego a partir de la lámina (L/m²) y el tiempo de bomba a partir del caudal (L/h).",
    "evidencia": {
     "evento": "matematicas_intento",
     "condicion": "problema en ['litros', 'tiempo'] y correcto = true"
    }
   },
   {
    "id": "OBJ-S1",
    "fase": "S",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Mide el pH del sustrato y lo corrige con cal o azufre hasta el rango 6.0–7.0.",
    "evidencia": {
     "evento": "ciencia_intento",
     "condicion": "ph_en_rango = true al terminar la fase"
    }
   },
   {
    "id": "OBJ-S2",
    "fase": "S",
    "nivel": [
     "secundaria"
    ],
    "descripcion": "Equilibra nitrógeno, fósforo y potasio para el cultivo elegido aplicando la ley del mínimo.",
    "evidencia": {
     "evento": "ciencia_intento",
     "condicion": "npk_en_rango = true al terminar la fase"
    }
   },
   {
    "id": "OBJ-S3",
    "fase": "S",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Explica el ciclo del agua y el efecto invernadero dentro del modelo (evapotranspiración, condensación, balance de calor).",
    "evidencia": {
     "evento": "leccion_respondida",
     "condicion": "modulo = 'L3' con al menos 3 respuestas correctas"
    }
   },
   {
    "id": "OBJ-E1",
    "fase": "E",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Construye en orden las piezas esenciales: cimiento, estructura, cubierta, maceta, riego y Arduino.",
    "evidencia": {
     "evento": "objeto_colocado",
     "condicion": "las 6 piezas esenciales con orden_correcto = true"
    }
   },
   {
    "id": "OBJ-E2",
    "fase": "E",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Explica la función de las piezas y las reglas de seguridad eléctrica.",
    "evidencia": {
     "evento": "leccion_respondida",
     "condicion": "modulo = 'L4' con al menos 3 respuestas correctas"
    }
   },
   {
    "id": "OBJ-T1",
    "fase": "T",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Programa con bloques la regla de riego con umbral y margen (histéresis).",
    "evidencia": {
     "evento": "programa_ejecutado",
     "condicion": "el programa incluye un bloque de encendido y uno de apagado"
    }
   },
   {
    "id": "OBJ-T2",
    "fase": "T",
    "nivel": [
     "secundaria"
    ],
    "descripcion": "Valida su programa en la maqueta de laboratorio (3 días, bidón de 20 L) antes de cargarlo al Arduino del invernadero.",
    "evidencia": {
     "evento": "programa_ejecutado",
     "condicion": "aprobado = true"
    }
   },
   {
    "id": "OBJ-A1",
    "fase": "A",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Mejora su invernadero (ventilación, sombra, masa térmica, protección nocturna) para mantener 10–32 °C en el día de prueba.",
    "evidencia": {
     "evento": "diseno_entregado",
     "condicion": "aprobado = true"
    }
   },
   {
    "id": "OBJ-A2",
    "fase": "A",
    "nivel": [
     "primaria",
     "secundaria"
    ],
    "descripcion": "Entrega una ficha de diseño con una justificación escrita de sus decisiones.",
    "evidencia": {
     "evento": "diseno_entregado",
     "condicion": "justificacion_caracteres >= 80"
    }
   }
  ]
 },
 "rubricas": {
  "version": "2.6.0",
  "descripcion": "Rúbricas por fase. Cuatro niveles de desempeño; cada criterio dice qué observar y qué evidencia de telemetría lo respalda.",
  "niveles": [
   {
    "id": 1,
    "nombre": "Inicial"
   },
   {
    "id": 2,
    "nombre": "En desarrollo"
   },
   {
    "id": 3,
    "nombre": "Logrado"
   },
   {
    "id": 4,
    "nombre": "Destacado"
   }
  ],
  "rubricas": [
   {
    "id": "RUB-M",
    "fase": "M",
    "objetivos": [
     "OBJ-M1",
     "OBJ-M2"
    ],
    "criterios": [
     {
      "id": "M-C1",
      "nombre": "Área de cultivo",
      "evidencia": "matematicas_intento (problema = area, tipo_error) + explicacion_registrada (M-C1)",
      "descriptores": [
       "No llega al resultado.",
       "Llega a un resultado con errores de unidades o de interpretación que no corrige (por ejemplo, deja el área en cm²).",
       "Calcula el área en m²; si se equivocó, fue en el cálculo o en la captura, y lo corrigió.",
       "Calcula el área en m² y explica con sus palabras por qué se divide entre 10 000 al pasar de cm² a m²."
      ]
     },
     {
      "id": "M-C2",
      "nombre": "Litros y tiempo de riego",
      "evidencia": "matematicas_intento (problema = litros / tiempo, tipo_error) + explicacion_registrada (M-C2)",
      "descriptores": [
       "No relaciona lámina, área y caudal.",
       "Calcula los litros pero no el tiempo, o confunde horas, minutos y segundos.",
       "Calcula litros y tiempo; los errores que tuvo fueron de cálculo o de captura y los corrigió.",
       "Calcula ambos y explica las unidades: L/m² × m² = L y L ÷ (L/h) = h."
      ]
     }
    ]
   },
   {
    "id": "RUB-S",
    "fase": "S",
    "objetivos": [
     "OBJ-S1",
     "OBJ-S2",
     "OBJ-S3"
    ],
    "criterios": [
     {
      "id": "S-C1",
      "nombre": "Corrección del pH",
      "evidencia": "ciencia_intento",
      "descriptores": [
       "Aplica enmiendas sin medir.",
       "Corrige el pH pero se pasa del rango.",
       "Deja el pH entre 6.0 y 7.0.",
       "Lo deja en rango con el mínimo de aplicaciones y mide antes y después."
      ]
     },
     {
      "id": "S-C2",
      "nombre": "Balance N-P-K",
      "evidencia": "ciencia_intento + explicacion_registrada (S-C2)",
      "descriptores": [
       "No identifica qué nutriente falta.",
       "Corrige un nutriente y descuida otro.",
       "Deja N, P y K en el rango del cultivo.",
       "Explica con la ley del mínimo por qué empezó por ese nutriente."
      ]
     },
     {
      "id": "S-C3",
      "nombre": "Ciclo del agua y efecto invernadero",
      "evidencia": "leccion_respondida (L3)",
      "descriptores": [
       "0–1 respuestas correctas.",
       "2 respuestas correctas.",
       "3 respuestas correctas.",
       "4 respuestas correctas."
      ]
     }
    ]
   },
   {
    "id": "RUB-E",
    "fase": "E",
    "objetivos": [
     "OBJ-E1",
     "OBJ-E2"
    ],
    "criterios": [
     {
      "id": "E-C1",
      "nombre": "Secuencia de armado",
      "evidencia": "objeto_colocado",
      "descriptores": [
       "No completa las piezas esenciales.",
       "Las completa fuera de orden.",
       "Completa las 6 piezas en orden.",
       "Las completa en orden y amplía el invernadero."
      ]
     },
     {
      "id": "E-C2",
      "nombre": "Función de las piezas",
      "evidencia": "leccion_respondida (L4)",
      "descriptores": [
       "0–1 respuestas correctas en L4.",
       "2 respuestas correctas.",
       "3 respuestas correctas.",
       "4 respuestas correctas y explica el uso del relé."
      ]
     }
    ]
   },
   {
    "id": "RUB-T",
    "fase": "T",
    "objetivos": [
     "OBJ-T1",
     "OBJ-T2"
    ],
    "criterios": [
     {
      "id": "T-C1",
      "nombre": "Lógica con bloques",
      "evidencia": "programa_ejecutado",
      "descriptores": [
       "El programa no riega.",
       "Riega pero no se apaga solo (sin margen).",
       "Usa encendido y apagado con margen.",
       "Agrega una regla extra (ventilación o tiempo máximo) que mejora el resultado."
      ]
     },
     {
      "id": "T-C2",
      "nombre": "Validación en simulación",
      "evidencia": "programa_ejecutado (resultado) + experimento_registrado (hipótesis y conclusión)",
      "descriptores": [
       "La planta muere o el tanque se vacía.",
       "La planta vive pero pasa mucho tiempo fuera de rango.",
       "Aprueba en la maqueta: salud ≥ 70 %, humedad en rango ≥ 70 % del tiempo, bidón sin vaciarse.",
       "Aprueba y su conclusión compara el resultado con su hipótesis (y con otro intento) para explicar por qué funcionó."
      ]
     }
    ]
   },
   {
    "id": "RUB-A",
    "fase": "A",
    "objetivos": [
     "OBJ-A1",
     "OBJ-A2"
    ],
    "criterios": [
     {
      "id": "A-C1",
      "nombre": "Diseño bioclimático",
      "evidencia": "experimento_registrado (A) + explicacion_registrada (A-C1)",
      "descriptores": [
       "El clima simulado sale del rango.",
       "Solo controla el calor o solo el frío.",
       "Mantiene 10–32 °C en el día de prueba.",
       "Mantiene el rango y explica el efecto de cada decisión con lo que observó en sus experimentos."
      ]
     },
     {
      "id": "A-C2",
      "nombre": "Justificación de las decisiones",
      "evidencia": "explicacion_registrada (A-C1, A-C2, A-C4) — la revisa el docente; el largo no cuenta",
      "descriptores": [
       "Sin justificación.",
       "Describe sus decisiones sin explicar por qué.",
       "Explica cada decisión (ventilación, protección, materiales) con su efecto esperado.",
       "Relaciona cada decisión con el resultado de sus experimentos y con una de las cinco áreas STEAM."
      ]
     },
     {
      "id": "A-C3",
      "nombre": "Comparación de diseños",
      "evidencia": "comparacion_registrada (A) + dos experimento_registrado",
      "descriptores": [
       "No compara diseños.",
       "Corre dos diseños pero no dice qué cambió.",
       "Compara dos diseños y señala qué cambió y qué resultó distinto.",
       "Explica por qué uno funcionó mejor con conceptos (radiación, ventilación, inercia térmica)."
      ]
     },
     {
      "id": "A-C4",
      "nombre": "Intención estética y funcional",
      "evidencia": "explicacion_registrada (A-C4) + color de macetas, adornos y ficha",
      "descriptores": [
       "No toma decisiones estéticas.",
       "Elige colores o adornos sin explicar para qué.",
       "Explica para qué y para quién eligió colores, forma y adornos.",
       "Une la intención estética con la función (por ejemplo, color claro para no calentar la maceta) y la muestra en la ficha."
      ]
     }
    ],
    "evidencias_arte_diseno": [
     "Decisiones de diseño explicadas (ventilación, protección, materiales, estética)",
     "Experimentos del día de prueba con hipótesis y conclusión",
     "Comparación de al menos dos diseños",
     "Ficha de entrega con colores, adornos y materiales elegidos"
    ]
   },
   {
    "id": "RUB-X",
    "fase": "X",
    "nombre": "Transversal",
    "objetivos": [],
    "criterios": [
     {
      "id": "X-REL",
      "nombre": "Relación decisión → explicación → resultado",
      "evidencia": "experimentos, comparaciones y explicaciones (cuaderno de experimentos)",
      "descriptores": [
       "Decide sin explicar o sin mirar el resultado.",
       "Explica, pero la explicación no corresponde a lo que pasó.",
       "Explica cada decisión y la conecta con el resultado observado.",
       "Usa el resultado para corregir su decisión y lo explica con conceptos (unidades, ley del mínimo, balance de calor)."
      ]
     },
     {
      "id": "X-APR",
      "nombre": "Lecciones aprendidas",
      "evidencia": "leccion_registrada + revisión del docente",
      "descriptores": [
       "No registra aprendizajes.",
       "Registra lo que pasó sin decir qué aprendió.",
       "Dice qué aprendió de un error o experimento.",
       "Dice cómo aplicaría lo aprendido en otro proyecto."
      ]
     }
    ]
   }
  ],
  "principios": [
   "El número de intentos no decide el nivel: se miran el tipo de error (cálculo, unidades, interpretación, interfaz) y la explicación. Acertar a la primera no prueba por sí solo mayor comprensión.",
   "El largo de un texto no es evidencia de calidad: las explicaciones las valora el docente con el descriptor.",
   "Cada experimento se evalúa junto con su hipótesis, su configuración y su conclusión."
  ]
 },
 "telemetria": {
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "invernadero-automatizado-steam/telemetry.schema.json",
  "title": "Evento de telemetría · Invernadero automatizado STEAM",
  "description": "Cada acción relevante del estudiante en el juego emite un evento con estos campos comunes y un objeto «datos» que depende del tipo. js/telemetria.js valida los campos obligatorios antes de registrar.",
  "type": "object",
  "required": [
   "v",
   "id",
   "tipo",
   "ts",
   "t_ms",
   "sesion",
   "alumno",
   "fase",
   "datos"
  ],
  "properties": {
   "v": {
    "const": 1,
    "description": "Versión del formato del evento."
   },
   "id": {
    "type": "string",
    "description": "Identificador único del evento dentro de la sesión (sesion-número)."
   },
   "tipo": {
    "enum": [
     "sesion_iniciada",
     "fase_desbloqueada",
     "fase_completada",
     "leccion_abierta",
     "leccion_respondida",
     "matematicas_intento",
     "ciencia_intento",
     "objeto_colocado",
     "pieza_inspeccionada",
     "programa_ejecutado",
     "diseno_entregado",
     "planta_sembrada",
     "cosecha_realizada",
     "planta_perdida",
     "riego_aplicado",
     "error",
     "plc_prueba",
     "explicacion_registrada",
     "experimento_registrado",
     "comparacion_registrada",
     "leccion_registrada",
     "entrega_enviada"
    ]
   },
   "ts": {
    "type": "string",
    "format": "date-time",
    "description": "Fecha y hora ISO 8601 del navegador."
   },
   "t_ms": {
    "type": "integer",
    "minimum": 0,
    "description": "Milisegundos desde que empezó la sesión."
   },
   "sesion": {
    "type": "string",
    "description": "Identificador aleatorio de la sesión."
   },
   "alumno": {
    "type": "string",
    "description": "Valor del parámetro ?alumno=ID de la URL, o «anonimo»."
   },
   "fase": {
    "enum": [
     "M",
     "S",
     "E",
     "T",
     "A",
     null
    ],
    "description": "Fase activa cuando ocurrió el evento."
   },
   "datos": {
    "type": "object"
   }
  },
  "allOf": [
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "sesion_iniciada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "version",
        "motor"
       ],
       "properties": {
        "version": {
         "type": "string",
         "maxLength": 20
        },
        "motor": {
         "type": "string",
         "maxLength": 60
        },
        "pantalla": {
         "type": "string",
         "maxLength": 20
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "enum": [
        "fase_desbloqueada",
        "fase_completada"
       ]
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "fase"
       ],
       "properties": {
        "fase": {
         "enum": [
          "M",
          "S",
          "E",
          "T",
          "A"
         ]
        },
        "duracion_s": {
         "type": "number",
         "minimum": 0
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "leccion_abierta"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "modulo"
       ],
       "properties": {
        "modulo": {
         "type": "string",
         "maxLength": 10
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "leccion_respondida"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "modulo",
        "pregunta",
        "respuesta",
        "correcta"
       ],
       "properties": {
        "modulo": {
         "type": "string",
         "maxLength": 10
        },
        "pregunta": {
         "type": "string",
         "maxLength": 20
        },
        "respuesta": {
         "type": "integer",
         "minimum": 0,
         "maximum": 9
        },
        "correcta": {
         "type": "boolean"
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "matematicas_intento"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "problema",
        "respuesta",
        "esperado",
        "unidad",
        "correcto",
        "intento"
       ],
       "properties": {
        "problema": {
         "enum": [
          "area",
          "litros",
          "tiempo"
         ]
        },
        "respuesta": {
         "type": [
          "number",
          "null"
         ]
        },
        "esperado": {
         "type": "number",
         "minimum": 0
        },
        "unidad": {
         "type": "string",
         "maxLength": 10
        },
        "correcto": {
         "type": "boolean"
        },
        "intento": {
         "type": "integer",
         "minimum": 1,
         "maximum": 1000
        },
        "tipo_error": {
         "type": [
          "string",
          "null"
         ],
         "enum": [
          null,
          "calculo",
          "unidades",
          "interpretacion",
          "interfaz"
         ],
         "description": "v2.6: tipo de error cuando la respuesta no es correcta; los de interfaz no cuentan como intento."
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "ciencia_intento"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "accion",
        "ph",
        "n",
        "p",
        "k",
        "ph_en_rango",
        "npk_en_rango"
       ],
       "properties": {
        "accion": {
         "enum": [
          "medir",
          "cal",
          "azufre",
          "composta",
          "N",
          "P",
          "K",
          "cultivo",
          "fertilizante"
         ]
        },
        "cultivo": {
         "type": "string",
         "maxLength": 30
        },
        "ph": {
         "type": "number",
         "minimum": 0,
         "maximum": 14
        },
        "n": {
         "type": "number",
         "minimum": 0,
         "maximum": 200
        },
        "p": {
         "type": "number",
         "minimum": 0,
         "maximum": 200
        },
        "k": {
         "type": "number",
         "minimum": 0,
         "maximum": 200
        },
        "ph_en_rango": {
         "type": "boolean"
        },
        "npk_en_rango": {
         "type": "boolean"
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "objeto_colocado"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "paso",
        "piezas",
        "orden_correcto"
       ],
       "properties": {
        "paso": {
         "type": "integer",
         "minimum": 0,
         "maximum": 8
        },
        "piezas": {
         "type": "array",
         "items": {
          "type": "string",
          "maxLength": 40
         },
         "maxItems": 20
        },
        "orden_correcto": {
         "type": "boolean"
        },
        "costo": {
         "type": "number",
         "minimum": 0
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "pieza_inspeccionada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "pieza"
       ],
       "properties": {
        "pieza": {
         "type": "string",
         "maxLength": 40
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "programa_ejecutado"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "bloques",
        "dias",
        "resultado",
        "aprobado"
       ],
       "properties": {
        "bloques": {
         "type": "array",
         "items": {
          "type": "string",
          "maxLength": 200
         },
         "maxItems": 50
        },
        "dias": {
         "type": "number",
         "minimum": 0,
         "maximum": 30
        },
        "aprobado": {
         "type": "boolean"
        },
        "resultado": {
         "type": "object",
         "required": [
          "salud",
          "agua_L",
          "lamina_mm",
          "tiempo_en_rango",
          "tanque_vacio"
         ],
         "properties": {
          "salud": {
           "type": "number",
           "minimum": 0,
           "maximum": 100
          },
          "agua_L": {
           "type": "number",
           "minimum": 0
          },
          "lamina_mm": {
           "type": "number",
           "minimum": 0
          },
          "tiempo_en_rango": {
           "type": "number",
           "minimum": 0,
           "maximum": 100
          },
          "tanque_vacio": {
           "type": "boolean"
          },
          "condensacion_L": {
           "type": "number",
           "minimum": 0
          },
          "drenaje_L": {
           "type": "number",
           "minimum": 0
          }
         }
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "diseno_entregado"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "orientacion",
        "cubierta",
        "ventilacion_pct",
        "sombra",
        "color",
        "justificacion_caracteres",
        "t_max",
        "t_min",
        "aprobado"
       ],
       "properties": {
        "orientacion": {
         "type": "string",
         "maxLength": 30
        },
        "cubierta": {
         "type": "string",
         "maxLength": 30
        },
        "ventilacion_pct": {
         "type": "number",
         "minimum": 0,
         "maximum": 100
        },
        "sombra": {
         "type": "number",
         "minimum": 0,
         "maximum": 1
        },
        "color": {
         "type": "string",
         "maxLength": 30
        },
        "justificacion_caracteres": {
         "type": "integer",
         "minimum": 0
        },
        "t_max": {
         "type": "number",
         "minimum": -50,
         "maximum": 90
        },
        "t_min": {
         "type": "number",
         "minimum": -50,
         "maximum": 90
        },
        "aprobado": {
         "type": "boolean"
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "planta_sembrada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "maceta",
        "cultivo"
       ],
       "properties": {
        "maceta": {
         "type": "integer",
         "minimum": 1,
         "maximum": 8
        },
        "cultivo": {
         "type": "string",
         "maxLength": 30
        },
        "mutante": {
         "type": "boolean"
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "cosecha_realizada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "maceta",
        "cultivo",
        "salud",
        "destino"
       ],
       "properties": {
        "maceta": {
         "type": "integer",
         "minimum": 1,
         "maximum": 8
        },
        "cultivo": {
         "type": "string",
         "maxLength": 30
        },
        "salud": {
         "type": "number",
         "minimum": 0,
         "maximum": 100
        },
        "destino": {
         "enum": [
          "bodega",
          "pedido",
          "venta",
          "sin_valor"
         ]
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "planta_perdida"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "maceta",
        "cultivo",
        "causa"
       ],
       "properties": {
        "maceta": {
         "type": "integer",
         "minimum": 1,
         "maximum": 8
        },
        "cultivo": {
         "type": "string",
         "maxLength": 30
        },
        "causa": {
         "type": "string",
         "maxLength": 30
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "riego_aplicado"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "maceta",
        "litros",
        "lamina_mm",
        "metodo"
       ],
       "properties": {
        "maceta": {
         "type": "integer",
         "minimum": 1,
         "maximum": 8
        },
        "litros": {
         "type": "number",
         "minimum": 0,
         "maximum": 500
        },
        "lamina_mm": {
         "type": "number",
         "minimum": 0,
         "maximum": 2000
        },
        "metodo": {
         "enum": [
          "manual",
          "boton",
          "arduino",
          "programa"
         ]
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "error"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "mensaje"
       ],
       "properties": {
        "mensaje": {
         "type": "string",
         "maxLength": 200
        },
        "origen": {
         "type": "string",
         "maxLength": 120
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "plc_prueba"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "paso",
        "pruebas_ok",
        "pruebas_total",
        "aprobado"
       ],
       "properties": {
        "paso": {
         "type": "integer",
         "minimum": 3,
         "maximum": 5
        },
        "pruebas_ok": {
         "type": "integer",
         "minimum": 0,
         "maximum": 20
        },
        "pruebas_total": {
         "type": "integer",
         "minimum": 1,
         "maximum": 20
        },
        "aprobado": {
         "type": "boolean"
        },
        "peldanos": {
         "type": "array",
         "maxItems": 10,
         "items": {
          "type": "string",
          "maxLength": 200
         }
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "explicacion_registrada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "criterio",
        "caracteres"
       ],
       "properties": {
        "criterio": {
         "type": "string",
         "maxLength": 10
        },
        "clave": {
         "type": "string",
         "maxLength": 30
        },
        "caracteres": {
         "type": "integer",
         "minimum": 0,
         "maximum": 3000
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "experimento_registrado"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "fase",
        "numero",
        "con_hipotesis",
        "aprobado"
       ],
       "properties": {
        "fase": {
         "enum": [
          "T",
          "A"
         ]
        },
        "numero": {
         "type": "integer",
         "minimum": 1
        },
        "con_hipotesis": {
         "type": "boolean"
        },
        "aprobado": {
         "type": "boolean"
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "comparacion_registrada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "fase",
        "caracteres"
       ],
       "properties": {
        "fase": {
         "enum": [
          "T",
          "A"
         ]
        },
        "caracteres": {
         "type": "integer",
         "minimum": 0,
         "maximum": 3000
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "leccion_registrada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "origen"
       ],
       "properties": {
        "origen": {
         "enum": [
          "manual",
          "exp",
          "bit"
         ]
        }
       }
      }
     }
    }
   },
   {
    "if": {
     "properties": {
      "tipo": {
       "const": "entrega_enviada"
      }
     }
    },
    "then": {
     "properties": {
      "datos": {
       "required": [
        "fase",
        "version",
        "hash",
        "confirmada"
       ],
       "properties": {
        "fase": {
         "enum": [
          "M",
          "S",
          "E",
          "T",
          "A",
          "avance"
         ]
        },
        "version": {
         "type": "integer",
         "minimum": 1
        },
        "hash": {
         "type": "string",
         "maxLength": 64
        },
        "confirmada": {
         "type": "boolean"
        }
       }
      }
     }
    }
   }
  ]
 },
 "armado": {
  "descripcion": "Pasos del armado (fase E usa los pasos 1 a 7; el paso 8 es la lógica, que se trabaja en la fase T). Cada paso trae su justificación en las cinco áreas STEAM y un reto para secundaria.",
  "pasos": [
   {
    "titulo": "La base: tabla y llanta",
    "corto": "Base",
    "piezas": [
     "tabla",
     "llanta"
    ],
    "nino": "Pon una tabla firme sobre la mesa. Encima acuesta la llanta reciclada: será la maceta gigante donde vivirán tus plantas. Forra el fondo con plástico y hazle agujeritos.",
    "materiales": [
     "Tabla 60 × 45 cm",
     "Llanta reciclada",
     "Plástico para el fondo",
     "Pintura"
    ],
    "S": "Las raíces necesitan aire. Los agujeros del fondo dejan salir el agua de más para que no se pudran.",
    "T": "Reciclar es tecnología: le damos un nuevo uso a una llanta que iba a la basura.",
    "E": "La tabla reparte el peso de la tierra mojada, que puede pasar de 10 kg, para que nada se doble ni se rompa.",
    "A": "Pinta la llanta con tus colores. El diseño hace que el proyecto sea tuyo.",
    "M": "Ya calculaste el área en la fase M: ese número dice cuántas plantas caben y cuánta agua necesitan.",
    "reto": "¿Cuánta tierra cabe? V = π × r² × h. Con r = 20 cm y h = 15 cm salen unos 18 850 cm³, casi 19 litros.",
    "camara": [
     0,
     0.3,
     0,
     5.2
    ]
   },
   {
    "titulo": "La masa: tierra y plantas",
    "corto": "Tierra",
    "piezas": [
     "tierra"
    ],
    "nino": "Mezcla la masa: tierra, composta y arena, con el pH y los nutrientes que corregiste en la fase S. Llena la llanta y siembra 3 plantitas.",
    "materiales": [
     "Tierra",
     "Composta",
     "Arena",
     "3 plantitas o semillas"
    ],
    "S": "Fotosíntesis: la planta usa luz, agua y CO₂ para fabricar su alimento y suelta oxígeno. 6CO₂ + 6H₂O + luz → C₆H₁₂O₆ + 6O₂.",
    "T": "La composta es tecnología natural: microbios convierten cáscaras y hojas en nutrientes.",
    "E": "La arena hace que el agua drene. Sin ella la tierra se apelmaza y las raíces se ahogan.",
    "A": "Decide dónde va cada planta para que ninguna le tape la luz a otra.",
    "M": "Proporción 2 : 1 : 1. Si usas 8 tazas de tierra, ¿cuántas de composta y de arena? (4 y 4).",
    "reto": "Si cada planta necesita un cuadro de 10 × 10 cm, ¿cuántas caben en 1 257 cm²? (unas 12).",
    "camara": [
     -0.35,
     0.45,
     0,
     3.0
    ]
   },
   {
    "titulo": "El esqueleto y el techo",
    "corto": "Estructura",
    "piezas": [
     "esqueleto",
     "techo"
    ],
    "nino": "Dobla 3 tubos en forma de arco y fíjalos a los lados de la tabla. Une la parte de arriba con un tubo recto y cubre todo con plástico transparente.",
    "materiales": [
     "3 tubos flexibles",
     "1 tubo recto",
     "Plástico transparente",
     "Cinta y grapas"
    ],
    "S": "Efecto invernadero: la luz entra por el plástico, calienta la tierra y el calor queda atrapado. Adentro hace más calor que afuera.",
    "T": "El plástico transparente deja pasar la luz pero frena el viento frío.",
    "E": "El arco es una forma muy fuerte: reparte el peso y el empuje del viento. Pon los arcos a la misma distancia.",
    "A": "La forma de túnel es bonita y funcional. En la fase A elegirás el material y la ventilación.",
    "M": "Cada arco es media circunferencia: largo = π × r. Con r = 30 cm necesitas unos 94 cm de tubo por arco.",
    "reto": "¿Cuánto plástico necesitas? Área = π × r × largo + dos medios círculos de π × r² ÷ 2.",
    "camara": [
     0,
     0.75,
     0,
     6.2
    ]
   },
   {
    "titulo": "El motor: bomba de riego",
    "corto": "Bomba",
    "piezas": [
     "tanque",
     "bomba",
     "manguera"
    ],
    "nino": "Pon un garrafón de 4 L con agua a un lado. Mete la mini bomba en el fondo y lleva la manguera hasta arriba de las plantas, sujeta con cinchos.",
    "materiales": [
     "Garrafón de 4 L",
     "Mini bomba 5 V",
     "Manguera 6 mm",
     "Cinchos"
    ],
    "S": "Ciclo del agua: la bomba sube el agua, la tierra la guarda, las hojas la evaporan, se condensa en el plástico y gotea otra vez.",
    "T": "La bomba tiene un motor eléctrico que gira una hélice: convierte electricidad en movimiento y empuja el agua.",
    "E": "Sujeta bien la manguera para que no se doble ni gotee sobre los cables.",
    "A": "Usa un tanque transparente y dibújale una escala para ver cuánta agua queda.",
    "M": "El caudal de la bomba (L/h) y la lámina (L/m²) que calculaste dicen cuántos segundos debe regar.",
    "reto": "Mide el caudal real: llena un vaso medidor por 10 segundos y divide entre 10.",
    "camara": [
     0.55,
     0.5,
     -0.35,
     4.0
    ]
   },
   {
    "titulo": "El cerebro: Arduino y relé",
    "corto": "Cerebro",
    "piezas": [
     "arduino",
     "rele",
     "energia"
    ],
    "nino": "Coloca el Arduino UNO y el módulo relé en una cajita, lejos del agua. El Arduino piensa; el relé es un interruptor que el Arduino prende y apaga.",
    "materiales": [
     "Arduino UNO",
     "Módulo relé 5 V",
     "Power bank",
     "Caja o recipiente"
    ],
    "S": "La electricidad es un flujo de electrones y solo corre si el camino está cerrado: eso es un circuito.",
    "T": "Arduino UNO es una microcomputadora: lee sensores (entradas) y controla cosas (salidas).",
    "E": "Un pin del Arduino da muy poca corriente (unos 20 mA) y la bomba pide unos 200 mA. Por eso el relé hace de intermediario.",
    "A": "Diseña la caja: etiqueta los cables y deja todo ordenado para que cualquiera lo entienda.",
    "M": "Potencia: P = V × I. Con 5 V y 0.2 A la bomba usa 1 W.",
    "reto": "Un power bank de 10 000 mAh, ¿cuántas horas de bomba encendida aguanta a 200 mA? (unas 50).",
    "camara": [
     0.8,
     0.2,
     0.6,
     3.0
    ]
   },
   {
    "titulo": "Los sentidos: sensores",
    "corto": "Sensores",
    "piezas": [
     "shumedad",
     "dht"
    ],
    "nino": "Entierra las patitas del sensor de humedad junto a las raíces, con la plaquita afuera. Cuelga el sensor DHT11 dentro del invernadero, a la sombra.",
    "materiales": [
     "Sensor de humedad de suelo",
     "Sensor DHT11",
     "Palito de soporte"
    ],
    "S": "La humedad del suelo es el agua que las raíces pueden tomar. Con más temperatura el agua se evapora más rápido.",
    "T": "El sensor mide cuánta electricidad pasa por la tierra: tierra mojada da un número bajo y tierra seca un número alto.",
    "E": "Colócalo a la altura de las raíces y lejos de la orilla para que la medida sea justa.",
    "A": "Piensa cómo mostrar los datos: colores, caritas o una barra que sube y baja.",
    "M": "Regla de tres: seco = 520 y mojado = 260. Humedad % = (520 − lectura) ÷ 260 × 100.",
    "reto": "Calibra tu sensor: anota la lectura en el aire y dentro de un vaso de agua, y usa tus propios números.",
    "camara": [
     -0.5,
     0.5,
     -0.2,
     3.4
    ]
   },
   {
    "titulo": "Los nervios: cableado",
    "corto": "Cables",
    "piezas": [
     "cables"
    ],
    "nino": "Conecta con cables siguiendo los colores: ROJO es energía (5V), NEGRO es regreso (GND), AMARILLO y VERDE llevan información, NARANJA manda la orden al relé.",
    "materiales": [
     "Cables dupont de colores",
     "Cinta para etiquetar"
    ],
    "S": "La corriente sale por 5V, pasa por el sensor y regresa por GND. Sin regreso no hay circuito.",
    "T": "Pines: humedad → A0 (analógico), DHT11 → D2 (digital), relé → D7 (salida).",
    "E": "Revisa dos veces antes de conectar la energía. Nunca unas 5V con GND directamente: eso es un corto.",
    "A": "El código de colores es diseño de información: tu circuito se entiende con solo mirarlo.",
    "M": "Cuenta cables: 3 por sensor × 2 sensores + 3 al relé + 3 de la bomba = 12 cables.",
    "reto": "Dibuja el diagrama esquemático usando los símbolos de batería, interruptor y motor.",
    "camara": [
     0.2,
     0.4,
     0.25,
     4.6
    ]
   },
   {
    "titulo": "La lógica: ¡que piense solo!",
    "corto": "Lógica",
    "piezas": [],
    "nino": "Arma el programa con bloques en la fase T. El invernadero decide solo: si la tierra está seca, riega por caudal; cuando ya está húmeda, para.",
    "materiales": [
     "Cable USB",
     "Computadora con Arduino IDE"
    ],
    "S": "Casi todas las hortalizas viven bien con la tierra entre 40 % y 80 % de humedad.",
    "T": "El programa se repite sin parar: leer → decidir → actuar.",
    "E": "El margen evita que la bomba prenda y apague a cada segundo, lo que la desgastaría.",
    "A": "Los colores del demo comunican: tierra clara = seca, oscura = mojada; planta verde = sana, amarilla = estresada.",
    "M": "Desigualdades: si humedad < X → bomba ON; si humedad ≥ X + margen → bomba OFF.",
    "reto": "Agrega otra regla: si temperatura > 32 °C → abrir la ventana.",
    "camara": [
     0,
     0.6,
     0,
     5.6
    ]
   }
  ],
  "piezas": {
   "tabla": [
    "Tabla base",
    "Sostiene todo el invernadero y reparte el peso."
   ],
   "llanta": [
    "Llanta reciclada",
    "Maceta resistente. La franja de color es el toque de Arte."
   ],
   "tierra": [
    "La masa (tierra)",
    "Mezcla 2 : 1 : 1 de tierra, composta y arena. Su color cambia con la humedad."
   ],
   "esqueleto": [
    "Arcos del esqueleto",
    "Tres medias circunferencias de tubo: la forma de arco reparte el peso."
   ],
   "techo": [
    "Techo de plástico",
    "Deja pasar la luz y guarda el calor: el efecto invernadero. De noche se condensan gotas en él."
   ],
   "tanque": [
    "Garrafón de 4 L",
    "Guarda el agua de riego. El nivel baja según los litros que mueve la bomba."
   ],
   "bomba": [
    "Mini bomba de 5 V",
    "Un motor que gira una hélice y empuja el agua: su caudal se mide en litros por hora."
   ],
   "manguera": [
    "Manguera y gotero",
    "Lleva el agua del tanque a las raíces."
   ],
   "arduino": [
    "Arduino UNO",
    "El cerebro: lee A0 y D2, decide, y manda la orden por D7."
   ],
   "rele": [
    "Módulo relé",
    "Interruptor eléctrico: con la señal del Arduino deja pasar la corriente grande hacia la bomba."
   ],
   "energia": [
    "Power bank 5 V",
    "Energía segura para la bomba y el Arduino."
   ],
   "shumedad": [
    "Sensor de humedad de suelo",
    "Sus patitas miden la electricidad que pasa por la tierra. Va al pin A0."
   ],
   "dht": [
    "Sensor DHT11",
    "Mide la temperatura y la humedad del aire. Va al pin D2."
   ],
   "cables": [
    "Cableado",
    "Rojo = 5V, negro = GND, amarillo / verde = señal, naranja = orden al relé."
   ]
  }
 }
};
