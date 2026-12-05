# Invernadero Tycoon 3D · STEAM · versión 2.6

Juego educativo 3D para primaria y secundaria. El estudiante construye y administra un invernadero con riego automático (Arduino UNO). Aparte, en el botón «STEAM», tiene cinco fases de aprendizaje que **no bloquean el juego**: puede construir y sembrar desde el principio. Las fases se recorren en orden dentro del apartado y, al completarlas, dan ventajas en la partida. **Esta es la versión final y única del proyecto.**

## Las 5 fases STEAM (apartado aparte, botón «STEAM»)

| Fase | Qué hace el estudiante | Qué gana en el juego / cuándo se completa |
|---|---|---|
| 1 · **M** Matemáticas | Calcula el área de cultivo de su llanta (m²), los litros por lámina (L/m²) y los segundos de bomba según el caudal (L/h). | La bomba de la fase T usa ese caudal. |
| 2 · **S** Ciencia | Elige su primer cultivo, mide el pH y el N-P-K del sustrato y los corrige; aprueba la lección L3 (ciclo del agua). | Todas las macetas reciben ese sustrato corregido. |
| 3 · **E** Ingeniería | Construye en orden: cimiento → estructura → cubierta → maceta → riego → Arduino. Cada pieza muestra su justificación S, T, E, A y M. | Se completa al tener las 6 piezas. |
| 4 · **T** Tecnología | Programa el Arduino con bloques y lo prueba 3 días en la maqueta de laboratorio. | Al aprobar, **el Arduino del invernadero usa su programa** en cada maceta y en las ventanas. |
| 5 · **A** Arte y diseño | Mejora su invernadero (lucarna, malla sombra, masa térmica, manta) hasta que un día de 6 a 28 °C quede entre 10 y 32 °C. Escribe su justificación. | Genera la ficha de entrega. |

El juego conserva todo lo anterior:
- 50 plantas, niveles y XP;
- 69 construcciones (incluida la masa térmica nueva) y 51 tecnologías;
- zonas 3D, mercado dinámico, bodega, pedidos, dron, plagas (MIP) y estaciones.

## Cómo usarlo

- **Sin internet:** abre `index.html`.
  - Babylon.js 9, el material del cielo, la textura de ambiente y las tres tipografías están en `vendor/`.
  - Si el navegador bloquea la textura de ambiente al abrir con doble clic, el juego usa el cielo como respaldo.
- **Con servidor local** (recomendado en el aula): ejecuta `py -m http.server 8765` en esta carpeta y abre `http://localhost:8765`.
- **Identificar al estudiante:** agrega `?alumno=ID` a la dirección, por ejemplo `index.html?alumno=3B-07`. Cada alumno tiene su propio guardado, así que varios pueden usar la misma computadora.
- **Modo profesor (solo lectura):** abre `index.html?profesor=1&alumno=3B-07`.
  - Se carga la partida guardada de ese alumno en ese navegador, con el reloj detenido y sin poder cambiar nada.
  - Se abre su reporte. Desde el aviso de arriba puedes abrir el archivo `.json` que te entregue el alumno o saltar a otro alumno guardado en el equipo.

## Estructura

```
index.html                    página del juego (solo la interfaz; el código está en js/)
css/juego.css                 estilos y @font-face de las fuentes locales
js/configuracion.js           50 plantas, CONFIG, construcciones, tecnologías y mercado
js/fisica.js                  física: calor, infrarrojo, vapor, CO₂, fotosíntesis, infiltración, drenaje y N-P-K
js/nucleo.js                  estado del juego, utilidades y motor de animación
js/escena.js                  escena 3D, materiales y modelos del invernadero
js/reglas.js                  bitácora, dinero y construcción
js/simulacion.js              clima, Arduino, suelo, riego, plagas y dron
js/piezas.js                  plantas 3D (hojas con LOD), bichos y cielo
js/graficos.js                agua del tanque (refracción y ondas), gotas de condensación, ajuste de rendimiento
js/plc.js                     reto PLC «tu primer programa en 5 pasos» (lógica de escalera y pruebas automáticas)
js/tablero.js                 tablero de control tipo homelab (riel DIN, energía, respaldo), tablero 3D y galería del grupo
js/laboratorio.js             equipo 3D tocable (sensores, pantallas, bomba, calefactor) y repetición 3D de las pruebas
js/interfaz.js                menú contextual, HUD, cajones, burbujas y tutorial
js/decoracion.js              caja, puesto y decoración
js/progreso.js                niveles, tienda, pedidos y mejoras
js/construccion.js            menú Construir, árbol tecnológico, zonas 3D y automatizaciones
js/mercado.js                 mercado dinámico, eventos y bodega
js/telemetria.js              eventos estandarizados y su validación
js/banco.js                   maqueta de pruebas (fases T y A) y programación por bloques
js/steam.js                   las 5 fases, lecciones y registro (no bloquean el juego)
js/evidencias.js              hipótesis, cuaderno de experimentos, comparaciones, explicaciones, aprendizajes y evaluación docente
js/plataforma.js              integración con la plataforma: sesión, sincronización, conflictos, cola de reintentos y entregas
config/plataforma.js          conexión con la plataforma (null = modo local)
contratos/                    contrato general de guardado de proyectos
herramientas/servidor_plataforma.py  servidor de REFERENCIA (desarrollo) con sesión y autorización docente
js/pruebas.js                 pruebas automáticas de la simulación (index.html?pruebas=1)
js/guardado.js                autoguardado por alumno, exportar/importar y modo profesor de solo lectura
js/app.js                     ciclo principal
js/datos.js                   GENERADO a partir de los .json (no editar a mano)
manifest.json                 nombre, slug, portada, objetivos, mapeo STEAM, fases y motor
lecciones.json                6 módulos teóricos con 4 preguntas de opción múltiple cada uno
objectives.json · rubrics.json · telemetry.schema.json
datos/pasos.json              justificación STEAM de cada pieza del armado
vendor/                       Babylon.js 9.31.3 (Apache-2.0) y fuentes Fontsource (OFL-1.1)
arduino/invernadero.ino       código Arduino de referencia
assets/portada.svg            portada
herramientas/generar_datos.py empaqueta los .json en js/datos.js
docs/                         reporte, manual, documentos UX/UI, bitácora y fuentes técnicas (tesis)
```

Los scripts son clásicos, no módulos ES. Se cargan en el orden de `index.html` y comparten el ámbito global; así el juego funciona también al abrirlo con doble clic. Si cambias un `.json`, regenera los datos con:

```
py herramientas/generar_datos.py
```

## Telemetría

Cada evento lleva estos campos comunes: `v`, `id`, `tipo`, `ts`, `t_ms`, `sesion`, `alumno` y `fase`. Además trae un objeto `datos` según el tipo, definido en `telemetry.schema.json`. Los tipos son:

- **Sesión y fases:** `sesion_iniciada`, `fase_desbloqueada`, `fase_completada`.
- **Lecciones:** `leccion_abierta`, `leccion_respondida`.
- **Intentos de las fases:** `matematicas_intento`, `ciencia_intento` (en la fase S y al abonar o corregir el pH en el juego), `programa_ejecutado`, `diseno_entregado`.
- **Juego:** `objeto_colocado` (cada construcción, maceta o adorno), `planta_sembrada`, `cosecha_realizada` (con su destino: bodega, pedido o venta), `planta_perdida` (con la causa), `riego_aplicado` (litros, lámina en mm y método).
- **Reto PLC:** `plc_prueba` (paso, pruebas aprobadas y totales).
- **Errores:** `error`. Los errores de JavaScript también se registran.

**Validación (v2.4).** Cada evento se revisa contra `telemetry.schema.json`: campos obligatorios, tipo (texto, número, entero, sí/no, lista, objeto), valores permitidos, rangos (por ejemplo, maceta de 1 a 8 y salud de 0 a 100), largo de los textos y objetos anidados. Si no cumple, se registra un `error` que explica qué falló.

**Conservación (v2.4).** Con la partida se guardan **todos** los eventos de evaluación (fases, lecciones, intentos, programas, piezas, siembras, cosechas, pérdidas y riegos a mano), hasta 4 000, y los últimos 300 de diagnóstico (errores y riego automático).

Los eventos se ven en «STEAM → Registro». Otros scripts pueden escucharlos con `window.addEventListener("inv:telemetria", (e) => e.detail)`.

## Física del invernadero (`js/fisica.js`)

- **Efecto invernadero:** balance de calor del invernadero del juego, que crece con los módulos. Se toman en cuenta:
  - la luz que deja pasar la cubierta (τ del polietileno o del policarbonato) y la malla sombra;
  - las pérdidas por el plástico (U × área × ΔT; los hoyos del viento las aumentan);
  - la ventilación: ventanas, lucarna, ventilador y fugas;
  - el calor latente de la evaporación, el calefactor y la masa térmica.

  Se resuelve con una actualización exponencial, estable a cualquier velocidad del juego.
- **Ciclo del agua:**
  - Cada maceta evapotranspira según Priestley-Taylor (FAO-56, ecuaciones 11 y 13), el coeficiente del cultivo y el estrés hídrico Ks (ecuación 84).
  - El vapor sale por la ventilación o se condensa en el techo frío, y la condensación gotea de vuelta a las macetas.
- **Riego en litros:** 1 % del sensor equivale a 0.2 mm, es decir 0.076 L en una llanta de 0.38 m², porque 1 L/m² = 1 mm. Lo que pasa de «encharcada» se drena y arrastra nitrógeno.
- **Suelo:**
  - N, P y K se guardan por separado en cada maceta.
  - La planta crece al ritmo del nutriente más escaso para su categoría (ley del mínimo). **Si un nutriente llega a 0, la planta deja de crecer.**
  - Las plantas se llevan N, P y K al crecer (más las mutantes), además de lo que se va con la cosecha.
  - El menú de la maceta ofrece composta, NPK y abonos de N, P o K sueltos, y marca cuál falta.
- **Agua en el suelo (v2.1):**
  - **Infiltración (Horton):** la tierra absorbe a lo mucho f = fc + (f0 − fc)·(1 − humedad), de 400 mm/h seca a 40 mm/h saturada. Lo que no alcanza a entrar se queda como **charco** y se infiltra después.
  - **Capacidad de campo (85 % del sensor):** arriba de ese punto el agua drena por gravedad y se lleva nitrato y potasio (lixiviación).
  - **Bomba en L/min:** la bomba da 1.2 L/min. En el minijuego, 1 segundo real equivale a 1 minuto de bomba; la barra muestra el charco como una franja rayada. El riego automático tarda litros ÷ caudal.
- **Efecto invernadero con infrarrojo (v2.1):** además de la U de la cubierta, se calcula la radiación de onda larga hacia el cielo frío (Swinbank). El polietileno deja escapar 55 % del infrarrojo (noches más frías); el policarbonato solo 3 %.
- **CO₂ y fotosíntesis (v2.1):**
  - El aire tiene CO₂ (ppm) con su propio balance: entra con la ventilación, las hojas lo absorben de día y la respiración lo suelta de noche (Q10 = 2). Un invernadero cerrado lleno de plantas baja de 400 ppm a mediodía: hay que ventilar.
  - Crecimiento = fotosíntesis = f(luz) × f(CO₂) × f(agua) × f(temperatura) × f(N-P-K) × f(pH). Si un factor es 0 (de noche, sin agua, sin un nutriente), la planta no crece.
  - f(luz) es una curva de saturación y f(CO₂) es Michaelis-Menten con punto de compensación de 50 ppm.
  - El modelo se calibró con el clima de todo el año para que, en promedio, las plantas tarden lo mismo que antes. La economía no cambia: en una prueba con 9 cultivos el ritmo quedó en 1.02 veces el anterior.
  - El menú de la maceta muestra el % de fotosíntesis y qué factor la frena.
- **Salud (v2.1):** ya no sube sola. Baja por estrés (calor, helada, sequía, plaga, sol directo, pudrición, raíces sin aire, falta de un nutriente) y se recupera solo cuando la planta fotosintetiza.

Es un modelo simplificado para aprender: las tendencias son reales, pero los valores exactos de un invernadero real cambian. Fuentes:
- Allen et al. (1998), *FAO-56*.
- Priestley y Taylor (1972).
- ASABE EP406.4.
- Brady y Weil (2017).

## Gráficos (v2.1)

- **Babylon.js 9.31.3 local** (`vendor/`), no por CDN, para que el juego funcione sin internet en el aula. Es la versión estable más nueva con al menos dos semanas de publicada.
- **Materiales PBR** en todo. Las hojas son mallas reales (cintas con nervio, copa, ondas y rizo) con translucidez, y hay cielo físico.
- **Escena:** suelo con texturas, 20 000 hojas de pasto y sombras suaves (PCF).
- **Agua del tanque:** el tanque ahora es de plástico translúcido y el agua se ve por dentro. Tiene refracción (n = 1.33), reflejo de Fresnel y ondas animadas con un mapa de normales, más rápidas con lluvia, viento o la bomba encendida.
- **Condensación:** cuando el balance de vapor dice que el techo condensa, aparecen gotas bajo el plástico, el plástico se empaña y gotea sobre las macetas.
- **Animación:** las hojas se mecen con brisa, ventilador o viento (cada hoja con su fase y con ráfagas). Gotean los goteros y el techo.
- **LOD y celulares:**
  - Cada hoja tiene una versión simple para verse de lejos. Los frutos y las flores no se dibujan a mucha distancia.
  - En celulares (o con `?calidad=baja`) se usan menos pasto y sombras más chicas, sin MSAA ni bloom.
  - Si el juego va a menos de 28 cuadros por segundo, baja la calidad solo.

## Reporte del alumno (v2.2)

Está en «STEAM → 📄 Reporte».
- **¿Por qué cada pieza?** Los 8 pasos de la guía de armado, cada uno con su razón en S, T, E, A y M, y con la **evidencia** de lo que el alumno hizo: el área y el caudal que calculó, el pH y N-P-K que corrigió, los materiales con su τ, U e infrarrojo, los litros regados, los sensores y su programa de bloques.
- También trae sus aciertos en las lecciones, su justificación de diseño y su invernadero en números.
- Botones para imprimir o guardar como PDF, descargar el reporte (.html), exportar la partida (.json) e importar una partida.

## Reto PLC y tablero de control (v2.3)

Inspirados en los tutoriales de PLC industriales y en los «homelabs» (servidores armados en casa). Están en el apartado STEAM.

- **🔌 PLC: «Tu primer programa en 5 pasos».** Se programa el riego como una máquina de fábrica, con lógica de escalera: contactos normalmente abiertos `| |` y cerrados `|/|`, ramas en paralelo (O), contactos en serie (Y) y bobinas.
  1. Abrir la maceta en 2-D: tanque, bomba, gotero, sensor y luz piloto animados.
  2. Abrir el simulador PLC: botones de Marcha y Paro (pulsadores), hongo de Emergencia, sensor de tierra seca.
  3. Primer peldaño: presionar Marcha enciende la bomba y soltarla la apaga.
  4. Enclavamiento, Paro y luz piloto.
  5. Pruebas automáticas que presionan los botones solas y revisan las salidas (✓ / ✗ con el motivo). El reto extra es el sensor de humedad.

  También se ve el mismo programa en C para Arduino. Al terminar el reto, la botonera con luz piloto se desbloquea en el tablero.
- **🗄 Tablero: tablero de control tipo homelab.**
  - El estudiante coloca módulos en un riel DIN de 18 lugares: termomagnético, fuente de 12 V, batería de respaldo, controlador solar, Arduino, relés, bornes de sensores, botonera, paro de emergencia y salidas a la bomba y al ventilador.
  - Ve el consumo en W, la corriente con I = P ÷ V, el uso de la fuente y las horas de respaldo.
  - Hay 8 pruebas eléctricas, más una extra de respaldo de 24 h. Una trampa enseña que el calefactor de 650 W no va en la fuente de 12 V.
  - El tablero aparece en 3D junto a la caja del Arduino, con la luz piloto encendida cuando la bomba riega. Se puede tocar para abrirlo.
- **Galería del grupo.** El diseño se comparte como un código `INV1-…` (o un archivo `.json`). Los códigos de los compañeros se pegan para ver sus tableros y sus programas de escalera.
- El reporte del alumno incluye el avance del reto PLC y del tablero. El modo profesor no deja cambiarlos.

## Simulación 3D interactiva (v2.2)

- **Equipo tocable:** al tocar el sensor YL-69, las pantallas OLED y LCD, la bomba o el calefactor se ve su lectura en vivo (humedad de cada maceta, temperatura, CO₂, caudal, potencia y umbrales).
- **Pruebas en 3D:** la prueba de 3 días de la fase T y el día de prueba de la fase A se pueden repetir sobre la maceta 1 («🧊 Ver la prueba en 3D»).
  - La tierra cambia de color con la humedad, el gotero gotea cuando la bomba enciende y la planta se pone amarilla o se encoge con el estrés.
  - Una etiqueta flotante muestra los datos.
  - Se puede pausar, adelantar con la barra y tocar la planta o el sensor para leer el valor de ese momento.

## Integración con la plataforma STEAM (v2.6)

Ver `docs/integracion-plataforma.md`. Resumen:
- **Identidad:** sale de la **sesión autenticada** de la plataforma (`GET /api/sesion`). Con la plataforma, `?alumno` y `?profesor` dejan de ser autorización: el rol lo da la sesión y el **servidor** decide qué alumnos ve cada docente.
- **Guardado:**
  - El guardado local sigue como respaldo. Además se **sincroniza** con la plataforma usando el contrato general `plataforma.guardado-proyecto/1`, con revisión e `If-Match`.
  - Se puede **continuar en otro equipo**.
  - Si las dos copias cambiaron, el alumno elige cuál seguir. La otra queda como respaldo y la evidencia de ambas se junta.
- **Envíos:**
  - Cola persistente de **reintentos** con clave de idempotencia: eventos, entregas y evaluaciones no se duplican.
  - **Entregas versionadas** con hash SHA-256: quedan «confirmadas» solo con el recibo del servidor.
- **Docente:**
  - Abre la versión exacta entregada.
  - Evalúa por criterio. El alumno ve su evaluación en el reporte.
  - Los paneles leen el `resumen` del contrato: fases, evidencias y entregas.
- **Sin plataforma** (doble clic, artifact): modo local, como antes.

## Evaluación y gestión del conocimiento (v2.6)

Amplía las rúbricas y el módulo STEAM; no los reemplaza.
- **Fase A:**
  - Ya no aprueba por 80 caracteres. Se completa con el diseño en rango, al menos un experimento con hipótesis y las 4 decisiones explicadas (ventilación, protección, materiales e intención estética).
  - La **calidad** la valora el docente con la rúbrica.
- **Experimentos:**
  - **Hipótesis antes de cada experimento** (fases T y A): sin hipótesis, el botón de probar no se activa.
  - **Cuaderno de experimentos:** cada resultado queda unido a su hipótesis, programa o diseño, cultivo, condiciones iniciales (humedad, área, caudal, suelo, clima) y semilla, más la conclusión del alumno.
  - **Comparar dos experimentos:** tabla con lo que cambió (resaltado), las dos curvas y la explicación de por qué uno funcionó mejor.
- **Explicaciones que piden las rúbricas:**
  - conversión de cm² a m² (M-C1);
  - unidades de litros y tiempo (M-C2);
  - ley del mínimo (S-C2);
  - efecto de cada decisión de diseño (A-C1, A-C2, A-C4).
- **Errores de la fase M separados:**
  - **Cálculo, unidades, interpretación e interfaz.** Por ejemplo, ×10 000 es un error de unidades y usar el diámetro como radio es de interpretación.
  - La interfaz (escribir letras o dos números) **no cuenta como intento**.
  - Cada intento manda su `tipo_error` en la telemetría.
- **Rúbricas (`rubrics.json` 2.6):**
  - Los descriptores ya no premian «al primer intento»: miran el tipo de error y la explicación.
  - Nuevos criterios: **A-C3** «Comparación de diseños», **A-C4** «Intención estética y funcional», y la rúbrica transversal **RUB-X** («Relación decisión → explicación → resultado» y «Lecciones aprendidas»).
  - Se definen las **evidencias de Arte y Diseño**.
- **💡 Aprendizajes:**
  - Experimentos y problemas de la bitácora se convierten en lecciones aprendidas: situación → qué pasó → qué aprendí → cómo lo aplicaría.
  - El docente las revisa y comenta.
  - Se exportan en el formato general `plataforma.lecciones-aprendidas/1` y se importan lecciones de otros proyectos.
- **✅ Evaluar (modo profesor):** niveles 1–4 y comentario por criterio, con la evidencia del alumno a la vista. Se guarda aparte de la partida del alumno y, con la plataforma, en el servidor.

## Coherencia entre la maqueta y el juego (v2.5)

La **maqueta de laboratorio** (`js/banco.js`, fases T y A) y el **invernadero del juego** (`js/fisica.js` y `js/simulacion.js`) ahora comparten:

| Qué | Dónde | Antes |
|---|---|---|
| Presión de vapor, pendiente, vapor de saturación, Priestley-Taylor, estrés hídrico Ks, evapotranspiración de noche | `FIS_COMUN` en `js/fisica.js` | Cada lado tenía su copia |
| Respuesta a un nutriente escaso: **sin nutriente, el crecimiento es 0** | `FIS_COMUN.respuestaNutriente` | La maqueta dejaba un mínimo de 0.1 |
| La bomba y su protección | `INV.riego` en `js/banco.js` | El juego tenía otra lógica |
| Ciclo de control: el programa lee el sensor y decide **cada 10 s** de juego, y la bomba echa agua a su caudal real (L/h) | `STEAM.ejecutarPrograma(horas)` | El juego revisaba cada 15 min y echaba una cantidad fija |

**Diferencias que se dejaron a propósito**:

| | Maqueta | Juego | Por qué |
|---|---|---|---|
| Tamaño | Túnel de 0.27 m² y 0.064 m³, garrafón de 4 L | Invernadero de 1 a 4 módulos, tanque de 120 L o más | La maqueta es el prototipo de mesa; el juego es el invernadero de verdad |
| Maceta | El área que calcula el alumno en la fase M | Llanta de 0.38 m² | Los mismos **litros** suben distinto la humedad según el área (es parte de lo que se aprende) |
| Bomba | El caudal de la fase M (60, 80 o 120 L/h) | 1.2 L/min = 72 L/h | «Regar N litros» echa los mismos litros; solo cambia cuánto tarda la bomba |
| Suelo | Agua útil en mm, con capacidad de campo y drenaje en un paso | Infiltración con charco (Horton), capacidad de campo de 85 % y drenaje gradual | La maqueta debe correr 3 días en milisegundos |
| Clima | Un día fijo (fase T) o un día de 6 a 28 °C (fase A) | Clima y estaciones al azar | El laboratorio necesita condiciones repetibles |
| Crecimiento y salud | Fórmula simple de la maqueta | Fotosíntesis con CO₂ y salud por estrés | La maqueta mide si el programa cuida la planta, no la cosecha |
| Exceso de nutrientes | Más de 1.4 × el rango baja a 0.8 | Abonado de más da un bono de hasta 1.3 | Son retos distintos: en el laboratorio se aprende a no pasarse |

**Protección del riego (maqueta, juego y Arduino):**
- La bomba se apaga si pasa del tiempo máximo («SI la bomba lleva más de N min → APAGAR»).
- A la 1.ª y 2.ª falla seguidas espera **30 min** antes de volver a intentar.
- A la 3.ª queda **bloqueada** hasta que alguien revise el sensor, el tanque y la manguera y la rearme. En el juego se rearma desde «STEAM → Fases → T → Rearmar riego»; en el Arduino, con el botón del pin 4.
- Un riego que termina bien reinicia la cuenta. Antes, tras apagarse por tiempo, podía volver a encender en el siguiente ciclo si el sensor seguía marcando seco.

El estado de cada bomba (encendida, minutos seguidos, pulso pendiente, espera, fallas y bloqueo) se **guarda** con la partida.

**Azar reproducible:**
- Todo lo aleatorio de la simulación (clima, plagas, mercado, pedidos, mutaciones, suelo inicial y datos de las fases M y S) sale de un generador con semilla.
- Con `index.html?semilla=1234`, dos grupos hacen exactamente el mismo experimento.
- La semilla y el estado del generador se guardan con la partida.

**Pruebas automáticas** (`index.html?pruebas=1`). No guardan nada. Comprueban:
1. Un nutriente agotado detiene el crecimiento en los dos modelos.
2. Las funciones físicas son las mismas.
3. Con la misma lectura del sensor, la bomba decide lo mismo en la maqueta y en el juego (360 ciclos, 0 diferencias).
4. Un programa aprobado en la maqueta mantiene la humedad en rango en el juego durante 3 días.
5. y 6. El agua se conserva en el juego y en la maqueta (tanque, tierra, charco, drenaje y evapotranspiración, con error menor a 10⁻⁶ L).
7. Los resultados casi no cambian con pasos de 0.0064 h (1×), 0.0256 h (4×) y 0.25 h.
8. La misma semilla da el mismo experimento y otra semilla da otro.
9. La protección bloquea tras 3 fallas, con el sensor descompuesto o con el tanque vacío.
10. El estado de las bombas y del azar se recupera al cargar.

## Guardado seguro (v2.4)

- **Nunca se borra una partida que falla al abrirse.** Se conserva y se guarda una copia de respaldo. Aparece un aviso con dos botones: «Descargar la copia» y «Empezar partida nueva». El juego no escribe encima hasta que el alumno decide.
- **Copia de respaldo** (`…partida.v1.ALUMNO.respaldo`) antes de importar un archivo, de reemplazar la partida o de empezar un juego nuevo. Incluye la telemetría, así que la evidencia para evaluar no se pierde.
- **Todo se valida antes de reconstruir la escena:**
  - versión, bloque de juego y 8 macetas;
  - cantidades y medidas: dinero, módulos (1–4), hora, agua, nivel, temperaturas, CO₂, y pH y N-P-K de cada maceta;
  - cultivos, construcciones, materiales, adornos y colores que existan en el juego;
  - plantas solo en macetas compradas, y listas con tope.

  Lo dudoso se corrige o se descarta y se avisa. Lo grave detiene la carga.
- **Recuperación controlada:** si la reconstrucción falla a medias, el juego vuelve a un estado limpio. La función de las nubes de polvo siempre se restaura (con `finally`).
- **Archivos importados:**
  - Pesan como máximo 3 MB y se revisa antes de leerlos.
  - Un archivo de **otro alumno** se abre en el espacio de ese alumno, con su identidad, para no mezclar su evidencia con la tuya.
  - Los eventos importados conservan siempre su alumno original.
- **Aviso persistente** si el navegador no deja guardar (lleno o en modo privado), con botones para exportar la partida y reintentar.
- **«Nuevo juego»** reinicia también las fases STEAM, la telemetría (empieza otra sesión) y los estados internos del riego.

## Guardado (v2.1)

- Se guarda solo cada 10 segundos y al cerrar la pestaña, en el `localStorage` del navegador. Se guardan:
  - la partida: dinero, construcciones, macetas, plantas, suelo, mercado, bodega y bitácora;
  - el avance STEAM;
  - los últimos 400 eventos de telemetría.
- Al abrir el juego, la escena 3D se reconstruye. «Nuevo juego» borra lo guardado.
- Lo guardado vive solo en ese navegador y ese equipo. No se manda a ningún servidor.

## Pendiente

- Un servidor para juntar las partidas de todo el grupo. Hoy cada partida vive en su navegador o en el archivo `.json` que se exporta.

## Créditos y licencias

- **Equipo:** QUIÑONES GUTIERREZ · HERNANDEZ SARDINA · PEREZ GALLEGOS · RODRIGUEZ MATA.
- **Babylon.js 9.31.3** y `babylonjs-materials` (cielo) 9.31.3, licencia Apache-2.0; ver `vendor/babylon/LICENSE.md`.
- **Textura `environmentSpecular.env`:** de los recursos oficiales de Babylon.js.
- **Fuentes** Baloo 2, Atkinson Hyperlegible y JetBrains Mono (Fontsource 5.3.0), licencia OFL-1.1; ver `vendor/fuentes/`.
