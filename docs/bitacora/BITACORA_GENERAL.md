# Bitácora general del proyecto: Invernadero automatizado STEAM

> Nota de transparencia: esta bitácora se reconstruyó el 2026-11-10 a partir del registro de la sesión de IA (archivo .jsonl con fecha y hora de cada mensaje), de las fechas de los archivos del proyecto, del historial de versiones de los artifacts publicados y de una captura del tablero de Trello enviada por el equipo el 2026-11-03. No se escribió en su día. Todas las horas están en UTC-6 y marcan cuándo hubo mensajes, no horas trabajadas.

> Actualización del 2026-12-01: se agregaron la tarde del día 16 y los días 17 a 37 (hasta el 2026-12-01), con la misma fuente: el registro de la sesión y el historial de publicaciones. En esta actualización **el equipo asignó un responsable a cada tarea y un rol a cada integrante** (sección 3). Los responsables dirigieron, revisaron, probaron y presentan su parte. El código y los documentos se siguen registrando como generados con IA (Claude) a partir de los prompts del equipo.

> Días estimados (agregado el 2026-12-01): en 21 días que no tienen registro en la sesión, el equipo reconstruyó de memoria, con ayuda de la IA, el trabajo que hizo fuera de la sesión (prototipo, investigación, rúbrica, fichas, bitácora del estudiante y presentación). Esos días dicen «ESTIMADA» y sus tareas, «Estimado». No tienen evidencia. Otros 6 días quedaron como descanso.

> Lectura tomada: los apartados §1 (contexto) y §2 (equipo) del prompt maestro llegaron sin llenar. Se usaron solo los datos que aparecen en la evidencia. Lo demás se marca como «Sin evidencia registrada».

## 1. Portada y ficha técnica

| Campo | Valor | Evidencia |
|---|---|---|
| Nombre | Invernadero automatizado STEAM; producto digital principal: «Invernadero Tycoon 3D» | Prompts del equipo y título del juego |
| Versión final al corte | Invernadero Tycoon 3D · STEAM 2.6.0 (manifest.json); artifact Tycoon v31, «Evidencias, evaluación y plataforma» (2026-12-03 18:46) | manifest.json e historial de publicaciones |
| Periodo cubierto | 2026-10-26 a 2026-12-03 (39 días de calendario: 12 con actividad registrada, 21 con trabajo estimado y 6 de descanso) | Registro de la sesión; días estimados según el equipo |
| Equipo | QUIÑONES GUTIERREZ, HERNANDEZ SARDINA, PEREZ GALLEGOS, RODRIGUEZ MATA (solo apellidos); roles en la sección 3 | Prompt de créditos del 2026-11-03; roles asignados por el equipo el 2026-12-01 |
| Docente o asesor | Sin evidencia registrada | — |
| Institución | Sin evidencia registrada | — |
| Repositorio | No existe; la carpeta del proyecto no es un repositorio Git | Verificado el 2026-11-10 |
| Sitio publicado | Artifact privado en claude.ai (6 artifacts; el Tycoon tiene 31 versiones). Si se compartió con alguien: Sin evidencia registrada | Resultados de publicación |
| Commits | 0 (sin control de versiones) | — |
| Archivos del proyecto | 51 archivos del juego fuera de docs/ (index.html, 19 módulos en js/, css, vendor/, contratos .json, Arduino y portada); 82 con la documentación | Listado del 2026-12-01 |
| Líneas del juego principal | 7 345 líneas entre index.html, css/juego.css y los 19 módulos de js/ (datos.js es generado: 1 924) | Conteo del 2026-12-01 |
| Pruebas automáticas | 0 | — |
| Mensajes del equipo en la sesión | 66 al 2026-12-01 (incluye avisos de interrupción) | Registro de la sesión |

## 2. Definición del proyecto

**Problema y objetivo (según el primer prompt, 2026-10-26).** El equipo pidió un proyecto STEAM para primaria y secundaria. La idea es que el estudiante «construya desde su propio conocimiento un producto funcional, entendiendo y justificando cada parte del armado». El prompt dice que el proyecto «originalmente era un avión» y que cambió a un invernadero automatizado.

**Alcance pedido.** El primer prompt pedía los siguientes entregables:
- requerimientos del cliente;
- justificación de cada parte con las 5 áreas STEAM;
- demo web del armado paso a paso;
- lógica de riego del tipo «si humedad < X → activar bomba»;
- guía de armado para el niño;
- próximos pasos.

Las respuestas del equipo a las preguntas de aclaración fijaron tres cosas: demo web 3D con guía física, los dos niveles escolares y Arduino UNO.

**Lo que no incluye (según la evidencia).**
- No hay evidencia de que el programa de Arduino se haya probado en una placa.
- No hay control de versiones.
- No hay pruebas automáticas.
- No hay pruebas con estudiantes.

**Usuarios finales.** Estudiantes de primaria y secundaria (respuesta del 2026-10-26).

**Criterios de éxito.** Sin evidencia registrada. No se recibieron rúbrica ni criterios. La tarjeta de Trello «Crear la rúbrica de justificación STEAM» seguía en proceso el 2026-11-03.

**Restricciones del curso.** Sin evidencia registrada. Las restricciones que sí constan vienen de los prompts:

| Requisito (fuente) | Evidencia de cumplimiento |
|---|---|
| Demo web 3D del armado paso a paso (prompt 2026-10-26) | index.html e invernadero-armado.html |
| Lógica «si humedad < X → bomba» (prompt 2026-10-26) | invernadero.ino: umbral 40 %, margen 10 %, límite de 15 s; simulador en index.html |
| Justificación S, T, E, A, M (prompt 2026-10-26) | Textos dentro de index.html e invernadero-armado.html |
| Código para Arduino UNO (respuesta 2026-10-26) | invernadero.ino; no se probó en placa |
| Un día de juego de 2 a 3 minutos (prompt 2026-11-03) | Configuración de 150 s por día; artifact v4 |
| Créditos con los 4 apellidos (prompt 2026-11-03) | Panel de créditos; artifact v10 |
| PDF fuera del juego (mensaje 2026-11-03 13:47) | Artifact v12 sin jsPDF |
| Exactamente 50 plantas en 5 categorías (prompt 2026-11-09) | Arreglo PLANTAS con 50 elementos, 10 por categoría (contado en invernadero-tycoon.html el 2026-11-10) |

## 3. Equipo, roles y rotación de PM

> Roles y responsables asignados por el equipo el 2026-12-01. Cada integrante quedó a cargo de un área STEAM. «Responsable» quiere decir que esa persona dirigió la tarea, escribió o revisó sus prompts, probó el resultado y lo presenta. Lo que generó la IA se sigue indicando en cada tabla.

| Integrante | Iniciales en Trello | Rol | Área STEAM | Rotación de PM |
|---|---|---|---|---|
| QUIÑONES GUTIERREZ | AQ | Responsable de ciencia y simulación | S (Ciencia) y apoyo en M | Semana 4 (11-16 a 11-22) |
| HERNANDEZ SARDINA | C | Responsable de diseño, arte e interfaz | A (Arte y diseño) y apoyo en E | Semana 2 (11-02 a 11-08) y semana 6 (11-30 a 12-06) |
| PEREZ GALLEGOS | DG | Responsable de economía, jugabilidad y matemáticas | M (Matemáticas) y E (Ingeniería) | Semana 3 (11-09 a 11-15) |
| RODRIGUEZ MATA | BR | Responsable de tecnología, Arduino y coordinación | T (Tecnología) | Semana 1 (10-26 a 11-01) y semana 5 (11-23 a 11-29) |

### Reparto de responsabilidades por integrante

**QUIÑONES GUTIERREZ (AQ) · Ciencia y simulación.**
- Investigó los tipos de fertilizantes usados en invernaderos (tarjeta de Trello, completada) y definió el modelo de suelo con N, P y K por separado.
- Reunió y revisó los 7 documentos técnicos de la carpeta de fuentes (INIA, SENASICA, guías de invernaderos) y los entregó a la sesión el 2026-11-03.
- Probó los simuladores (tarjeta de Trello, completada) y, con PEREZ GALLEGOS, reportó el desbalance de dinero y desastres del 2026-11-03.
- Revisó los rangos de temperatura y humedad de las 50 plantas (2026-11-09).
- Dirigió la física del paso 5.1 (2026-11-11):
  - balance de calor con radiación infrarroja;
  - suelo con infiltración tipo Horton, charco, capacidad de campo y drenaje;
  - CO₂ del aire y crecimiento por fotosíntesis;
  - salud que solo se recupera con fotosíntesis.
- Validó que el ritmo de crecimiento no cambiara la economía: en la prueba de 9 cultivos quedó en 1.02 veces el anterior.
- Responsable de la fase S (sustrato, pH y N-P-K) y de las lecciones L2 y L3 (sustrato y ciclo del agua).

**HERNANDEZ SARDINA (C) · Diseño, arte e interfaz.**
- Armó con RODRIGUEZ MATA el prototipo piloto y definió con él los módulos y sus funcionalidades (tarjetas de Trello, completadas).
- Responsable de la rúbrica de justificación STEAM (Trello) y de rubrics.json.
- Escribió los 17 puntos del documento UX/UI (2026-11-04) y revisó sus dos versiones.
- Revisó la interfaz del juego:
  - menú de la maceta en dos columnas (v5);
  - burbujas de estado, precio en rojo y créditos (v10);
  - reportó que el diario tapaba el botón STEAM (2026-11-11) y revisó el arreglo (v23).
- Dirigió la parte visual del paso 2: 66 construcciones en 5 pestañas y zonas 3D (huerto, flores, hidroponía, exóticas y domo).
- Dirigió los gráficos del paso 5.1: materiales PBR, agua del tanque con refracción y ondas, gotas de condensación en el techo, vaivén de las hojas y ajustes para celular.
- Responsable de la fase A (diseño bioclimático y ficha de entrega), de la lección L6, de la decoración y los colores de maceta, y de la portada.

**PEREZ GALLEGOS (DG) · Economía, jugabilidad y matemáticas.**
- Responsable de la bitácora del estudiante (Trello).
- Probó la economía el 2026-11-03 y reportó el dinero negativo y el cobro repetido del plaguicida (v6). Después revisó el rebalanceo (v7 a v9).
- Creó la carpeta «Proyecto beta» con copias de los entregables (2026-11-09).
- Revisó las fases de minijuegos, estaciones, mutantes, pedidos y dron (v13 a v17) y el sistema de niveles con 50 plantas (v18).
- Dirigió el paso 2 (árbol tecnológico de 51 tecnologías) y el paso 3 (mercado dinámico con gráfica de precios, bodega, eventos de mercado y entrega del dron a la bodega).
- Responsable de la fase M (área de la maceta, lámina en L/m² y caudal de la bomba) y de la fase E (armado en orden), con las lecciones L1 y L4.
- Reportó con captura la esfera que aparecía junto al cimiento (v25) y pidió regresar el dinero inicial a $200 (v27).

**RODRIGUEZ MATA (BR) · Tecnología, Arduino y coordinación.**
- Escribió el prompt inicial del proyecto (2026-10-26) y coordinó la sesión de IA y el tablero de Trello (las 12 tarjetas del 2026-10-28).
- Armó con HERNANDEZ SARDINA el prototipo piloto y definió con él los módulos y sus funcionalidades (tarjetas de Trello, completadas).
- Responsable del programa de Arduino UNO (invernadero.ino) y de la fase T (programación por bloques con histéresis, probada 3 días en la maqueta), con la lección L5.
- Dirigió la versión final del 2026-11-11:
  - archivos de contrato (manifest, lecciones, objetivos, rúbricas y esquema de telemetría);
  - Babylon.js 9 y fuentes dentro del proyecto para usarlo sin internet;
  - el código separado en módulos y los archivos repetidos borrados.
- Pidió que las fases STEAM no bloquearan el juego (v22).
- Dirigió la versión 2.2 (2026-11-30):
  - telemetría y autoguardado por alumno;
  - modo profesor de solo lectura;
  - exportar e importar la partida;
  - reporte del alumno y simulación 3D interactiva.
- Escribió el prompt maestro de esta bitácora (2026-11-10) y coordinó esta actualización.

**Los cuatro.** Responden las preguntas de aclaración del proyecto (2026-10-26) y eligieron las iniciales de Trello (2026-11-03). También tienen a cargo la presentación, la versión 2 del invernadero y las fichas imprimibles (Trello).

### Tarjetas de Trello (captura del 2026-11-03)

Las tarjetas no tienen fecha visible. La lista «Completados» tenía 15 tarjetas, pero solo 4 eran visibles en la captura.

| Tarjeta de Trello | Lista | Iniciales | Integrantes |
|---|---|---|---|
| Armar un prototipo piloto | Completados | BR, C | RODRIGUEZ MATA, HERNANDEZ SARDINA |
| Probar los simuladores | Completados | AQ | QUIÑONES GUTIERREZ |
| Definir los módulos y sus funcionalidades | Completados | C, BR | HERNANDEZ SARDINA, RODRIGUEZ MATA |
| Investigar distintos tipos de fertilizantes utilizados en invernaderos | Completados | AQ | QUIÑONES GUTIERREZ |
| Crear la rúbrica de justificación STEAM | En proceso | C | HERNANDEZ SARDINA |
| Presentar el invernadero terminado | En proceso | BR, C, AQ, DG | Los cuatro |
| Crear la bitácora del estudiante | En proceso | DG | PEREZ GALLEGOS |
| Planear la versión 2 del invernadero | En proceso | C, AQ, BR, DG | Los cuatro |
| Hacer fichas imprimibles de cada paso | Pendientes | AQ, C, BR, DG | Los cuatro |

**Origen de las iniciales.** El 2026-11-03 a las 13:55 la IA propuso una opción que asignaba AQ, BR, DG y C a cada apellido, y el equipo la eligió.

**Prompts en la sesión.** Todos los mensajes salieron de una sola cuenta. El autor de cada prompt se indica según el reparto de responsabilidades de esta sección.

**Prototipo físico.** No hay fotos, medidas ni registro del prototipo de la tarjeta «Armar un prototipo piloto».

## 4. Metodología de trabajo

- **Tablero Kanban.** Trello con tres listas: Pendientes, En proceso y Completados (captura del 2026-11-03).
- **Trabajo con IA por iteraciones cortas.** El equipo pegaba un prompt con una petición concreta y la IA entregaba una versión publicada.
  - El 2026-11-03 hubo 11 publicaciones en 5 h 25 min (08:30–13:55).
  - El 2026-11-09 el equipo pidió aprobar cada fase antes de pasar a la siguiente (resumido) y aprobó cada una con «Continue to Phase N».
- **Retroalimentación por pruebas de juego.** Los prompts de las 09:49 y 11:49 del 2026-11-03 describen errores encontrados al jugar.
- **No hay evidencia de:**
  - sprints formales, reuniones, Gantt o revisión entre pares;
  - cómo se resolvían desacuerdos o cómo se repartían las tareas;
  - cómo se manejaron los fines de semana.
- **Trabajo fuera de la sesión.** Prototipo, investigación, rúbrica, fichas, bitácora del estudiante y ensayos de la presentación. Las fechas son estimadas por el equipo (sección 8, días «ESTIMADA»).
- **Reparto por áreas STEAM (desde el 2026-12-01).** Cada integrante responde por un área (sección 3). El PM rota por semana.
- **Huecos sin actividad registrada.** Del 2026-10-29 al 2026-11-02, del 2026-11-05 al 2026-11-08 y del 2026-11-12 al 2026-11-29.
- **Qué funcionó, con hechos.**
  - Los reportes concretos de errores llevaron a corregirlos en menos de 20 minutos:
    - prompt de las 09:49 → v6 a las 09:56;
    - prompt de las 12:01 → v8 a las 12:04.
  - Las peticiones por fases permitieron publicar 6 versiones en 52 minutos el 2026-11-09.
  - Los reportes con captura de pantalla se resolvieron en una sola versión: el diario que tapaba el botón STEAM (v23, 2 min) y la esfera junto al cimiento (v25, menos de 1 min).
  - Las listas de pendientes con casillas (2026-11-11 y 2026-11-30) se completaron en una versión cada una.
- **Qué no funcionó, con hechos.**
  - La creación automática de tarjetas en Trello falló el 2026-10-28.
  - Tres funciones se hicieron y luego se revirtieron por cambio de criterio: el inicio con piezas construidas, el PDF dentro del juego y las fases STEAM que bloqueaban el juego (v21 → v22).

## 4b. Herramientas y tecnologías

| Herramienta | Versión | Uso | Quién la usó | Desde | Instalación |
|---|---|---|---|---|---|
| Claude (Anthropic), app de escritorio, pestaña Code | Modelo de la sesión; plan de suscripción: Sin evidencia registrada | Generar código, documentos y pruebas en vista previa | IA, con prompts del equipo | 2026-10-26 | App de escritorio de Claude |
| Babylon.js | 7.0.0 por CDN hasta la v20; **9.31.3 local** (vendor/babylon) desde la v21 | Motor 3D | IA, con revisión de RODRIGUEZ MATA | 2026-10-26; 9.31.3 desde 2026-11-11 | Archivo dentro del proyecto (funciona sin internet) |
| babylonjs-materials (cielo) | 7.0.0; 9.31.3 local desde la v21 | Cielo físico (SkyMaterial) | IA | 2026-10-26 | vendor/babylon |
| earcut | 2.2.4 | Triangulación (solo simulador.html) | IA | 2026-10-26 | CDN |
| Baloo 2, Atkinson Hyperlegible, JetBrains Mono | Google Fonts hasta la v20; Fontsource 5.3.0 local desde la v21 | Tipografías | IA, con revisión de HERNANDEZ SARDINA | 2026-10-26 | vendor/fuentes (woff2) |
| HTML, CSS y JavaScript | — | Lenguajes del juego | IA | 2026-10-26 | Navegador |
| Arduino (C++) y biblioteca «DHT sensor library» de Adafruit | Versión: Sin evidencia registrada | Programa de riego | IA (código); carga a placa: Sin evidencia registrada | 2026-10-26 | Gestor de bibliotecas del IDE de Arduino |
| jsPDF | Retirado en la v12 | Exportar PDF desde el juego | IA | 2026-11-03 (solo v11) | — |
| Python 3.9 con reportlab 4.2.5 y pypdfium2 | — | Generar y revisar PDF | IA | 2026-11-03 | pip install --user |
| python-docx y Microsoft Word (COM) | — | Documento UX/UI y su revisión | IA | 2026-11-04 | pip / Office |
| MiKTeX (XeLaTeX) | MiKTeX 25.12 | Compilar esta bitácora | IA | 2026-11-10 | Ya estaba instalado en el equipo |
| Navegador integrado de la app (vista previa en localhost:8765) | — | Pruebas de la IA | IA | 2026-10-26 | Incluido en la app |
| localStorage del navegador | — | Autoguardado por alumno y modo profesor | IA, con revisión de RODRIGUEZ MATA | 2026-11-11 (v24) | Incluido en el navegador |
| Python 3.9 (generar_datos.py) | — | Empaquetar los .json en js/datos.js | IA | 2026-11-11 | Incluido en herramientas/ |
| Trello | — | Tablero Kanban | Los cuatro; coordinación de RODRIGUEZ MATA | Fecha: Sin evidencia registrada | Web |
| Mensajería de coordinación | Sin evidencia registrada | — | — | — | — |
| Control de versiones | No se usó | — | — | — | — |

## 5. Prompts

Todos los prompts salieron de una sola cuenta; el responsable de cada uno sigue el reparto de la sección 3. Los prompts cortos se citan literalmente. Los prompts pegados largos se resumen y se indica así.

### Fase A · Arranque y prototipos (2026-10-26 a 2026-10-28)

| Fecha y hora | Prompt | Objetivo | Respuesta de la IA | Aceptado o corregido |
|---|---|---|---|---|
| 10-26 12:14 | Resumido: «Actúa como diseñador instruccional y desarrollador de proyectos STEAM…» con requerimientos, demo y justificación STEAM | Definir el proyecto | 3 preguntas de aclaración y luego index.html e invernadero.ino | Aceptado |
| 10-26 12:29 | Literal: «dale a lo que etabas haciendo» | Continuar | Publicó el demo | Aceptado |
| 10-26 12:42 | Literal: «crea un simmulador tycoon osea bien chido» | Juego | tycoon.html | Corregido a las 12:54 |
| 10-26 12:54 | Literal: «osea un simulador lo mas realista posible osea no quiero nada abajo solo el simulador» | Simulador a pantalla completa | simulador.html | Aceptado |
| 10-27 13:17 | Resumido: diseño instruccional STEAM con Babylon.js | Animación del armado | invernadero-armado.html | Aceptado |
| 10-27 13:37 | Resumido: desarrollador WebGL y UX/UI para simulador educativo | Interactividad | invernadero-interactivo.html | Aceptado |
| 10-27 14:02 | Resumido: Game Developer estilo Tycoon | Juego con economía | invernadero-tycoon.html | Base del producto final |
| 10-28 12:29 | Literal: pedir 12 tareas en Trello | Organización | Texto de 12 tarjetas; no se pudieron crear | Parcial |
| 10-28 13:21 | Resumido: versión avanzada del Tycoon | Mecánicas | Interrumpido por el usuario | Repetido el 11-03 |

### Fase B · Mecánicas, corrección y balance (2026-11-03)

| Hora | Prompt (resumido salvo indicación) | Resultado |
|---|---|---|
| 08:20 | Mecánicas avanzadas: tiempo, plantas, plagas, expansión, dron | v2 |
| 08:54 | Adjuntó 7 PDF técnicos (literal: rutas de archivos) | Insumo de la v3 y del manual |
| 09:34 | Senior Game Director: tiempo y balance («1 game day = 2 to 3 real minutes», literal) | v3 y v4 |
| 09:38 | El menú radial tapa los datos | v5 |
| 09:49 | «NEGATIVE MONEY BUG … PESTICIDE MONEY DRAIN BUG» (literal) | v6 |
| 11:49 | Balance: poco dinero y desastres tempranos | v7 |
| 12:01 | Bug 1: inicio parcialmente construido; bug 2: riego sin tanque | v8; revierte parte de la v7 |
| 12:23 | Economía: cosechas, recursos baratos, red contra la bancarrota | v9 |
| 13:26 | UX: hover, íconos de estado, precio en rojo, diario en español, créditos | v10 |
| 13:31 | Exportar la bitácora a PDF con jsPDF | v11; revertido en la v12 |
| 13:36 | Literal: «QUE FALTA AGREGAR DE AQUI QUE NO ESTA PARA AGREGARLO A TRELLO» | Lista de faltantes |
| 13:47 | Literal: «pero no debe de estar en el juego solo dame el pdf y ya}» | PDF aparte |
| 13:54 | Literal: «Sí, quítalo» | v12 |
| 13:55 | Resumido: PDF de lo realizado por cada integrante, con muchas páginas, más un manual con las tesis | Reporte y manual |

### Fase C · Documentación UX/UI (2026-11-04)

| Hora | Prompt | Resultado |
|---|---|---|
| 12:32 | Resumido: documento «humanizado pero formal» con 17 puntos UX/UI, portada solo con título, en Word | Documento v1 |
| 22:48 | Literal: «cambialo como si lo escribiera ahora otra persona» | Documento v2 |

### Fase D · Ampliación del juego (2026-11-09) y bitácora (2026-11-10)

| Hora | Prompt | Resultado |
|---|---|---|
| 11-09 12:32 | Resumido: mejora en 5 fases con aprobación por fase | v13 |
| 12:45 / 12:55 / 13:04 / 13:10 | Literal: «Continue to Phase 2» … «Continue to Phase 5» | v14 a v17 |
| 13:24 | Resumido: «JUEGAZO» paso 1: nivel y XP, exactamente 50 plantas, tienda por pestañas | v18 |
| 13:36 | Literal: «cual es el paso 2??» | Propuesta de hoja de ruta; sin decisión |
| 11-10 08:38 | Resumido: prompt maestro de esta bitácora (RODRIGUEZ MATA) | Este documento |

### Fase E · Versión final, física avanzada y herramientas del profesor (2026-11-10 a 2026-12-01)

| Fecha y hora | Responsable | Prompt | Resultado |
|---|---|---|---|
| 11-10 11:16 | HERNANDEZ SARDINA y PEREZ GALLEGOS | Resumido: «JUEGAZO» paso 2: más de 60 construcciones y más de 50 tecnologías | v19 (11:43): 66 construcciones en 5 pestañas, zonas 3D y 51 tecnologías |
| 11-10 12:29 / 13:08 | PEREZ GALLEGOS | Resumido: paso 3: mercado dinámico, bodega y eventos (el primero se interrumpió) | v20 (13:19) |
| 11-11 07:14 | RODRIGUEZ MATA | Resumido: lista de pendientes con casillas (contratos, sin internet, módulos, 5 fases STEAM, telemetría, física). Literal: «el guardado todavia no lo hagas lo demas si» | Versión modular 2.0 |
| 11-11 07:45 | RODRIGUEZ MATA | Literal: «es que el tycoon debe ser la version final debe de ser eso» | El Tycoon pasa a ser la única versión |
| 11-11 (mañana) | RODRIGUEZ MATA | Literal: «no me lo dejes afuera y porfavor si borra los archivos que ya no ocupas para dejar solo los importantes pls» | Archivos viejos a la Papelera |
| 11-11 08:09 | RODRIGUEZ MATA | Literal: «Sí, publícalo» | v21 (08:11) |
| 11-11 08:17 | RODRIGUEZ MATA | Resumido: las preguntas limitan el juego; dejar STEAM como apartado aparte | v22 (08:18) |
| 11-11 08:20 | HERNANDEZ SARDINA | Captura + literal: «diario tapa ese apartado» | v23 (08:22) |
| 11-11 12:07 | QUIÑONES GUTIERREZ y HERNANDEZ SARDINA | Resumido: paso 5.1: física del suelo y del agua, balance térmico, fotosíntesis, gráficos avanzados, LOD y guardado | v24 (12:34) |
| 11-11 12:35 | PEREZ GALLEGOS | Captura + literal: «esta esta bola» | v25 (12:35) |
| 11-30 12:22 | RODRIGUEZ MATA | Resumido: las dos listas de pendientes otra vez. Literal: «algunas cosas ya las hiciste lo que no haz hecho hazlo» | v26 (12:40): reporte, modo profesor, exportar e importar, 3D interactivo |
| 12-01 13:23 | PEREZ GALLEGOS | Literal: «solo regresa el dinero al dinero inicial y ya» | v27 (13:24): $200 |
| 12-01 13:25 | RODRIGUEZ MATA | Resumido: actualizar la bitácora con todo y asignar lo que hizo cada integrante | Esta actualización |
| 12-01 13:39 / 13:40 | Los cuatro | Resumido: agregar lo que cada integrante hizo en los días sin registro | 21 días «ESTIMADA», reconstruidos de memoria |
| 12-02 12:35 | RODRIGUEZ MATA y HERNANDEZ SARDINA | Resumido: «Usar la esencia de estos proyectos» con dos reels de Instagram (tutorial de PLC y homelab) | Pregunta de alcance; el equipo eligió «Ambos» → v28 (12:44) |
| 12-02 12:46 | PEREZ GALLEGOS | Literal: «en que se basa basa en lo de los videos el programa» | Explicación: la IA solo pudo leer el texto de los reels, no ver los videos |
| 12-02 12:49 | PEREZ GALLEGOS | Literal: «es que me meto a la app y no me aparece lo que tu me dijiste que agregaste» | Se verificó la v28 publicada; causa probable: caché del navegador o buscarlo fuera de STEAM |
| 12-02 12:51 | RODRIGUEZ MATA | Resumido: revisión de código con 15 hallazgos (guardado, app, banco y telemetría) | v29 (12:58) |
| 12-02 12:59 | RODRIGUEZ MATA | Literal: «Sí, actualízala» | Actualización de la bitácora (día 38) |
| 12-02 22:18 | QUIÑONES GUTIERREZ | Resumido: revisión de coherencia de la simulación con 10 hallazgos (maqueta vs. juego) | v30 (22:29) |
| 12-03 18:18 | RODRIGUEZ MATA | Literal: «Sí, agrégalo» | Actualización de la bitácora (día 39, coherencia) |
| 12-03 18:26 | RODRIGUEZ MATA (con las áreas de los cuatro) | Resumido: integración con la plataforma STEAM y evaluación y gestión del conocimiento, 20 puntos («conviene ampliarla, no reemplazarla») | v31 (18:46) |
| 12-03 18:47 | RODRIGUEZ MATA | Literal: «Sí, agrégalo» | Esta actualización (día 39) |

### Cómo escribir buenos prompts para este proyecto (basado en lo que funcionó aquí)

1. Describir el error con el síntoma observado. Los prompts de las 09:49 y 12:01 nombraban el error y la conducta esperada, y se resolvieron en una sola versión.
2. Pedir por fases con aprobación. El 2026-11-09 eso dio 6 versiones verificables.
3. Dar números concretos, como «2 a 3 minutos por día» o «exactamente 50 plantas». Son fáciles de comprobar.
4. Aclarar desde el inicio dónde debe vivir cada entregable. Dos funciones se revirtieron por no hacerlo: el PDF dentro del juego y el inicio con piezas construidas.
5. Adjuntar las fuentes técnicas. Los 7 PDF del 2026-11-03 permitieron citar fuentes en el manual.

## 6. Diseños y decisiones de diseño

Todos los diseños visuales los generó la IA. No se recibieron mockups, paletas ni bocetos del equipo: Sin evidencia registrada.

| Diseño | Propuso | Alternativas descartadas | Cambios posteriores |
|---|---|---|---|
| Demo 3D con 8 pasos de armado | IA, tras la elección del equipo «Web 3D + guía física» | Solo web 3D, web 2D o solo físico (las ofreció la IA y el equipo no las eligió) | Animación propia en invernadero-armado.html (10-27) |
| Tipografías Baloo 2 y Atkinson Hyperlegible en el Tycoon | IA | IBM Plex se usó en simulador y armado | Sin cambios |
| Menú radial de maceta | IA (v3) | — | Rediseñado en dos columnas, datos y acciones (v5), porque tapaba los datos |
| Barra inferior: Construir, Semillas, Mejoras, Pedidos, Guía, Bitácora | IA | — | Las etiquetas se ocultan por debajo de 1 240 px |
| Burbujas de estado, precio en rojo y cursor de mano | Pedido del equipo (13:26); implementó la IA | — | v10 |
| Modelos 3D de 50 plantas por tipo (roseta, tomatera, rastrera, helecho, cactus, flor, hierba, árbol, piña, hongo, raíz) | IA | — | v18; hojas con versión simple para celular (v24) |
| 66 construcciones en 5 pestañas y zonas 3D | IA; revisión de HERNANDEZ SARDINA | — | v19 |
| Mercado con gráfica de precios y bodega | IA; revisión de PEREZ GALLEGOS | — | v20 |
| Botón «STEAM» en la barra inferior, con fases, lecciones, reporte y registro | IA; revisión de RODRIGUEZ MATA y HERNANDEZ SARDINA | Fases que bloqueaban el juego (v21) | v22 sin bloqueo; v23 sin que lo tape el diario; v26 con pestaña de reporte |
| Tanque translúcido con agua que refracta y ondas; gotas bajo el techo | IA; revisión de HERNANDEZ SARDINA | Tanque opaco con visor (hasta la v23) | v24 |
| Repetición 3D de las pruebas sobre la maceta 1 | IA; revisión de RODRIGUEZ MATA | Solo texto y gráfica | v26 |
| Reto PLC: maceta en 2-D, botones tipo industrial (marcha, paro, hongo de emergencia), focos y editor de escalera | IA a partir del tutorial de PLC; revisión de RODRIGUEZ MATA y HERNANDEZ SARDINA | Banda transportadora del video | v28 |
| Tablero tipo homelab: riel DIN con módulos de colores, gabinete 3D con luz piloto y galería del grupo | IA a partir del reel de homelab; revisión de HERNANDEZ SARDINA | Rack de servidores del video | v28 |
| Aviso persistente amarillo cuando no se puede guardar o recuperar | IA; revisión de RODRIGUEZ MATA | Mensaje solo en la consola | v29 |
| Panel de pruebas automáticas (?pruebas=1) con ✓ / ✗ y el detalle de cada prueba | IA; revisión de PEREZ GALLEGOS y HERNANDEZ SARDINA | Pruebas solo a mano | v30 |
| Aviso de riego bloqueado y botón «🔧 Rearmar riego» en la fase T | IA; revisión de RODRIGUEZ MATA | Sin bloqueo | v30 |
| Píldora de sincronización y diálogo de conflicto («seguir con esta» / «usar la de la nube») | IA; revisión de RODRIGUEZ MATA y HERNANDEZ SARDINA | Sobrescribir sin avisar | v31 |
| Cuaderno de experimentos con hipótesis antes de probar y tabla para comparar dos experimentos | IA; revisión de HERNANDEZ SARDINA y QUIÑONES GUTIERREZ | Solo el último resultado | v31 |
| Pestañas «Aprendizajes» (lecciones aprendidas) y «Evaluar» (solo docente, por criterio de la rúbrica) | IA; revisión de HERNANDEZ SARDINA y PEREZ GALLEGOS | Calificación solo por intentos | v31 |
| Tabla «Mis entregas» en el reporte, con versión, hash y estado del recibo | IA; revisión de RODRIGUEZ MATA | Sin historial de entregas | v31 |

## 7. Decisiones técnicas y de gestión (ADR)

| # | Contexto | Opciones | Decisión | Razón | Consecuencias | Quién | Fecha |
|---|---|---|---|---|---|---|---|
| 1 | Tipo de demo | Web 3D + físico, solo web 3D, 2D, solo físico | Web 3D + guía física | Elegida por el equipo (sin razón escrita) | Babylon.js más invernadero.ino | Equipo | 10-26 |
| 2 | Placa | UNO, ESP32, no sé | Arduino UNO | Sin evidencia registrada de la razón | Código con DHT11 y relé | Equipo | 10-26 |
| 3 | Formato del producto | Simulador o juego | Juego Tycoon de un solo archivo HTML | Prompts del 10-26 y del 10-27 | Producto principal invernadero-tycoon.html | Equipo | 10-27 |
| 4 | Duración del día | — | 150 s por día a 1× | Pedido «2 to 3 real minutes» | v4 | Equipo pidió; IA eligió el valor | 11-03 |
| 5 | Inicio de partida | Con cimiento y maceta (v7) o terreno vacío | Terreno vacío | Reporte del equipo como bug | **Revierte la v7** | Equipo | 11-03 |
| 6 | Riego | Libre o solo con tanque | Solo con tanque construido y con agua | Reporte del equipo | v8 | Equipo | 11-03 |
| 7 | PDF de bitácora | Botón en el juego o PDF aparte | PDF aparte | «no debe de estar en el juego» | **Revierte la v11** | Equipo | 11-03 |
| 8 | Ejecución de las mejoras | Todo junto o por fases | Por fases con aprobación | Pedido del equipo | v13 a v17 | Equipo | 11-09 |
| 9 | Helada de invierno | -7 °C o -5 °C | -5 °C | En las pruebas de la IA, la helada era demasiado dura | Alerta sugiere calefactor | IA | 11-09 |
| 10 | Herramientas de PDF | reportlab 4.3 o 4.2.5 | 4.2.5 | reportlab 4.3 exige Python 3.10 y el equipo tiene 3.9 | — | IA | 11-03 |
| 11 | Versión final | Varias páginas o solo el Tycoon | Solo el Tycoon, separado en módulos | «el tycoon debe ser la version final» | Se borraron (a la Papelera) las demás páginas y copias | RODRIGUEZ MATA | 11-11 |
| 12 | Motor 3D | Babylon por CDN o local | Babylon 9.31.3 local | Debe funcionar sin internet en el aula; 9.31.3 era la versión estable más nueva con dos semanas de publicada | El paso 5.1 pedía CDN; se mantuvo local y se explicó | RODRIGUEZ MATA | 11-11 |
| 13 | Fases STEAM | Bloquear el juego o apartado aparte | Apartado aparte | «las preguntas … estan limitando el jugar» | Las fases se desbloquean en orden solo dentro de STEAM | RODRIGUEZ MATA | 11-11 |
| 14 | Crecimiento | Acumulador simple o fotosíntesis | Fotosíntesis calibrada con el clima del año | El paso 5.1 pedía fotosíntesis sin romper la economía | Prueba de 9 cultivos: 1.02 veces el ritmo anterior | QUIÑONES GUTIERREZ | 11-11 |
| 15 | Guardado | Una sola partida o una por alumno | Una por alumno (?alumno=ID) y archivo .json | Varios alumnos por computadora y revisión del profesor | Modo profesor de solo lectura | RODRIGUEZ MATA | 11-30 |
| 16 | Dinero inicial | $20 000 000 000 000 (valor de prueba) o $200 | $200 | «regresa el dinero al dinero inicial» | Vuelve el reto económico | PEREZ GALLEGOS | 12-01 |
| 17 | Qué tomar de los reels | Reto PLC, tablero homelab o ambos | Ambos | Elección del equipo | Pestañas «🔌 PLC» y «🗄 Tablero» en STEAM | Los cuatro | 12-02 |
| 18 | Partida que falla al abrirse | Borrarla o conservarla | Conservarla con copia de respaldo y aviso | Hallazgo 1 de la revisión de código | Nunca se pierde la evidencia del alumno | RODRIGUEZ MATA | 12-02 |
| 19 | Archivo de otro alumno | Cargarlo en mi espacio o en el suyo | En el espacio y con la identidad de ese alumno | Hallazgo 13 de la revisión | La evidencia no se mezcla | RODRIGUEZ MATA | 12-02 |
| 21 | Física de la maqueta y del juego | Cada una con sus fórmulas o funciones compartidas | Compartidas en FIS_COMUN; las diferencias de tamaño, maceta, caudal, suelo y clima se documentan | Hallazgos 1 a 3 de la revisión de coherencia | Un cambio en una ecuación cambia en los dos lados | QUIÑONES GUTIERREZ | 12-02 |
| 22 | Ciclo del programa en el juego | Cada 15 min con cantidad fija o cada 10 s a caudal real | Cada 10 s con la misma bomba (INV.riego) | Hallazgo 5: misma equivalencia temporal que la maqueta | 360 ciclos con 0 diferencias de decisión | RODRIGUEZ MATA | 12-02 |
| 23 | Falla persistente de la bomba | Volver a intentar en el siguiente ciclo, esperar o bloquear | 2 esperas de 30 min y bloqueo a la 3.ª falla, con rearme manual | Hallazgo 10: un sensor descompuesto no debe regar sin fin | Igual en maqueta, juego, bloques y invernadero.ino | RODRIGUEZ MATA | 12-02 |
| 24 | Azar de la simulación | Math.random o generador con semilla | Generador con semilla guardada (?semilla=N) | Hallazgo 9: comparar experimentos | La misma semilla repite el experimento | PEREZ GALLEGOS | 12-02 |
| 25 | Identidad del alumno y permisos del docente | ?alumno=ID y ?profesor=1 en la dirección, o sesión de la plataforma | La identidad sale de la sesión; el servidor decide qué docente ve a qué alumno | La dirección no prueba quién es nadie | Sin plataforma, modo local como antes; con plataforma, 403 si no está autorizado | RODRIGUEZ MATA | 12-03 |
| 26 | Dónde vive la partida | Solo en el navegador o copia central | Copia local como respaldo y sincronización con revisión (If-Match) | Seguir en otro equipo sin pisar trabajo | Un 409 abre la pregunta al alumno | RODRIGUEZ MATA | 12-03 |
| 27 | Conflicto entre dos copias | Gana la más nueva o se pregunta | Pregunta al alumno; la otra copia queda de respaldo y las evidencias se juntan por id | No perder experimentos ni entregas | Las dos copias aportan evidencias | RODRIGUEZ MATA | 12-03 |
| 28 | Envíos sin conexión | Reintentar a mano o cola | Cola persistente con clave de idempotencia y reintentos de 2 a 300 s | Un reintento no duplica | Sobrevive al cierre del navegador y al reinicio del servidor | RODRIGUEZ MATA | 12-03 |
| 29 | Entregas | Guardar el último estado o versiones | Versiones inmutables con hash SHA-256 y recibo del servidor | El docente abre exactamente lo entregado | «Confirmada» solo si el hash coincide | RODRIGUEZ MATA | 12-03 |
| 30 | Evaluación | Por intentos y largo del texto, o por evidencia | Por criterios con evidencia; 80 caracteres ya no aprueban; sin descriptores por número de intentos | Evaluar el razonamiento, no la insistencia | Rúbricas 2.6 con A-C3, A-C4 y RUB-X | PEREZ GALLEGOS y HERNANDEZ SARDINA | 12-03 |
| 31 | Errores en la fase M | Todo error cuenta igual o por clase | Clases: interfaz (no cuenta), unidades, interpretación y cálculo | Retroalimentar según el tipo de error | Evento con tipo_error en la telemetría | PEREZ GALLEGOS | 12-03 |
| 20 | Validación de telemetría | Solo campos o tipos y rangos | Tipos, rangos, largos y objetos anidados | Hallazgo 15 de la revisión | Salieron 2 fallas viejas: «fertilizante» y el evento del reto PLC (nuevo tipo plc_prueba) | RODRIGUEZ MATA y QUIÑONES GUTIERREZ | 12-02 |

## 8. Avance día por día

Semana 1 = 2026-10-26 a 2026-11-01; semana 2 = 2026-11-02 a 2026-11-08; semana 3 = 2026-11-09 a 2026-11-15; semana 4 = 2026-11-16 a 2026-11-22; semana 5 = 2026-11-23 a 2026-11-29; semana 6 = 2026-11-30 a 2026-12-03 (corte). No se agruparon fechas: cada fecha es un día de bitácora.

### Día 1 · lunes 26 de octubre de 2026 (2026-10-26) · Semana 1, día 1

**Estado:** RECONSTRUIDA. **Versión:** Artifacts v1: demo de armado, Tycoon inicial y simulador (sin número x.y.z). **Ventana registrada:** 12:14 – 13:11.

Arranque del proyecto en la sesión de IA. El equipo pegó el primer prompt (requerimientos y demo del invernadero automatizado) y respondió tres preguntas de aclaración: demo web 3D con guía física, nivel primaria y secundaria, placa Arduino UNO. La IA generó y publicó tres páginas web y el programa de riego para Arduino UNO. El programa no se probó en una placa real (lo dice el cierre de la IA de las 12:38).

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S1-01 | Prompt inicial: requerimientos del cliente y demo del invernadero | RODRIGUEZ MATA | Completado |
| S1-02 | Responder 3 preguntas de aclaración (tipo de demo, nivel, placa) | Los cuatro integrantes | Completado |
| S1-03 | Demo 3D de armado en 8 pasos con justificación STEAM y simulador de riego | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |
| S1-04 | Programa de riego para Arduino UNO | RODRIGUEZ MATA (prompt y revisión); generado con IA | Completado sin probar en placa |
| S1-05 | Juego «Invernadero Tycoon», primera versión (terrenos, mercado, 10 misiones) | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S1-06 | Simulador realista a pantalla completa | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |

**Problemas:** Ninguno registrado en la sesión.

**Pendiente:** Probar invernadero.ino en una placa real (la IA lo dejó sin probar). Jugar una partida larga del Tycoon.

Detalle: `AVANCE_DIA1.md`.

### Día 2 · martes 27 de octubre de 2026 (2026-10-27) · Semana 1, día 2

**Estado:** RECONSTRUIDA. **Versión:** Artifacts v1: armado.html, interactivo.html y tycoon.html (publicar/). **Ventana registrada:** 13:17 – 14:13.

El equipo pegó tres prompts largos (diseño instruccional STEAM, simulador interactivo y juego tipo Tycoon). La IA generó tres páginas nuevas en Babylon.js. Ese día nace el archivo invernadero-tycoon.html, que después se convierte en el producto principal.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S1-07 | Animación 3D del armado en 8 pasos con justificación STEAM | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado; los pasos 4 a 7 no se revisaron uno por uno |
| S1-08 | Simulador interactivo: tanque, siembra, riego y bloques de programación | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado; no se probó en celular |
| S1-09 | Invernadero Tycoon 3D: inicio con $100, compra de piezas, siembra y cosecha | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado; no se probó una partida completa |
| S1-10 | Redactar los tres prompts del día | RODRIGUEZ MATA y HERNANDEZ SARDINA | Completado |

**Problemas:** Ninguno registrado en la sesión.

**Pendiente:** Probar en celular. Revisar los pasos 4 a 7 de la animación. Partida completa del Tycoon.

Detalle: `AVANCE_DIA2.md`.

### Día 3 · miércoles 28 de octubre de 2026 (2026-10-28) · Semana 1, día 3

**Estado:** PARCIAL. **Versión:** Sin cambios (artifact Tycoon v1). **Ventana registrada:** 12:18 – 13:30.

El equipo pidió el Tycoon y la ubicación de los archivos. También pidió agregar 12 tareas a su tablero de Trello. La IA no pudo crear las tarjetas: el navegador de la app no tenía la sesión de Trello y la extensión Claude in Chrome aparecía apagada. Por eso entregó el texto de las 12 tarjetas para copiarlas a mano. Más tarde se pidió una versión avanzada del juego, pero el usuario interrumpió la solicitud a las 13:30 y no se escribió ningún archivo.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S1-11 | Indicar la carpeta de los archivos en el equipo de cómputo | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado |
| S1-12 | Redactar 12 tarjetas para Trello | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado (solo el texto) |
| S1-13 | Crear las 12 tarjetas en Trello | RODRIGUEZ MATA | Sin evidencia registrada |
| S1-14 | Versión avanzada del Tycoon (día/noche, plagas, dron) | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Interrumpido por el usuario (13:30) |

**Problemas:** Trello pedía iniciar sesión en el navegador de la app y Claude in Chrome aparecía apagado. Solución: se entregó el texto para copiarlo a mano. Límite de uso de la IA alcanzado. Mensaje literal del usuario a las 12:21: «I hit my usage limit while you were working, but it has reset now».

**Pendiente:** Versión avanzada del juego (retomada el 2026-11-03).

Detalle: `AVANCE_DIA3.md`.

### Día 4 · jueves 29 de octubre de 2026 (2026-10-29) · Semana 1, día 4

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Arranque del prototipo físico y de la investigación.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F1-04a | Conseguir los materiales del prototipo piloto: llanta reciclada, tabla, plástico, Arduino UNO, sensor de humedad, relé y bomba | RODRIGUEZ MATA y HERNANDEZ SARDINA | Estimado | Lista de materiales |
| F1-04b | Empezar la investigación de fertilizantes usados en invernaderos (orgánicos y químicos) | QUIÑONES GUTIERREZ | Estimado | Notas de fuentes |
| F1-04c | Jugar el Tycoon v1 y anotar dudas de la economía (precios de semillas y venta) | PEREZ GALLEGOS | Estimado | Lista de observaciones |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 5 · viernes 30 de octubre de 2026 (2026-10-30) · Semana 1, día 5

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Armado de la base del prototipo y pruebas de los simuladores.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F1-05a | Armar la base del prototipo: tabla, llanta con agujeros de drenaje y plástico del fondo (paso 1 de la guía) | RODRIGUEZ MATA y HERNANDEZ SARDINA | Estimado | Base armada |
| F1-05b | Probar los simuladores del 10-26 y 10-27 y anotar qué funciona y qué no (tarjeta «Probar los simuladores») | QUIÑONES GUTIERREZ | Estimado | Lista de fallas |
| F1-05c | Proponer el formato de la bitácora del estudiante (tarjeta «Crear la bitácora del estudiante») | PEREZ GALLEGOS | Estimado | Borrador de formato |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 6 · sábado 31 de octubre de 2026 (2026-10-31) · Semana 1, día 6

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Trabajo de fin de semana en investigación y diseño.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F1-06a | Tabla comparativa de fertilizantes: N-P-K, composta, abonos de N, P o K y riesgos de exceso | QUIÑONES GUTIERREZ | Estimado | Tabla de fertilizantes |
| F1-06b | Bocetos del aspecto del invernadero y colores para la maqueta | HERNANDEZ SARDINA | Estimado | Bocetos |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 7 · domingo 1 de noviembre de 2026 (2026-11-01) · Semana 1, día 7

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 8 · lunes 2 de noviembre de 2026 (2026-11-02) · Semana 2, día 1

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Organización de la semana 2 y preparación de la sesión del 11-03.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F2-08a | Definir los módulos del invernadero y sus funciones: base, tierra, estructura, cubierta, riego, cerebro, sensores y cables (tarjeta «Definir los módulos») | HERNANDEZ SARDINA y RODRIGUEZ MATA | Estimado | Lista de módulos |
| F2-08b | Reunión de equipo: revisar el tablero de Trello y repartir tareas (PM de la semana: HERNANDEZ SARDINA) | Los cuatro integrantes | Estimado | Tablero actualizado |
| F2-08c | Buscar documentos técnicos de invernaderos y plaguicidas (INIA, SENASICA, guías) para traerlos a la sesión | QUIÑONES GUTIERREZ | Estimado | Los 7 PDF entregados el 11-03 |
| F2-08d | Preparar la lista de errores de economía para la sesión del 11-03 | PEREZ GALLEGOS | Estimado | Lista de errores |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 9 · martes 3 de noviembre de 2026 (2026-11-03) · Semana 2, día 2

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v2 → v12. **Ventana registrada:** 08:20 – 14:13.

Día con más actividad registrada: 21 mensajes del equipo, 298 llamadas de herramientas de la IA y 11 publicaciones del juego. El juego pasó de la v2 a la v12: mecánicas avanzadas, uso de 7 documentos técnicos, corrección de errores reportados por el equipo en sus pruebas, rebalanceo de la economía, diario y créditos. También se generaron tres PDF: una partida simulada, el reporte del proyecto y el manual.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S2-01 | Versión avanzada: día/noche, fertilizante, ahogo, plagas, expansión a 8 macetas, dron | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S2-02 | Conseguir 7 documentos técnicos (PDF) y adjuntarlos a la sesión | QUIÑONES GUTIERREZ | Completado |
| S2-03 | v3: menú radial, clima, manejo integrado de plagas, suelo y Arduino | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |
| S2-04 | Día de juego de 2.5 minutos a velocidad 1× | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S2-05 | El menú de la maceta ya no tapa los datos | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |
| S2-06 | Probar la economía y los plaguicidas y reportar 2 errores | PEREZ GALLEGOS | Completado |
| S2-07 | Corregir el dinero negativo y el cobro repetido del plaguicida | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S2-08 | Prueba de juego: reportar el desbalance de dinero y de desastres | PEREZ GALLEGOS y QUIÑONES GUTIERREZ | Completado |
| S2-09 | Balance: $200 iniciales, tutorial, 3 días de gracia, cuenta regresiva | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S2-10 | Terreno vacío al inicio y riego solo con tanque | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado |
| S2-11 | Rebalanceo de la economía y apoyo de emergencia | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S2-12 | Diario en español, créditos del equipo y pulido de interfaz | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |
| S2-13 | Exportar la bitácora del juego a PDF con jsPDF | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Revertido (ver S2-16) |
| S2-14 | Comparar Trello contra lo entregado (con captura del tablero) | RODRIGUEZ MATA | Completado |
| S2-15 | PDF «Bitácora de Juego» de una partida simulada de 17 días | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |
| S2-16 | Quitar el PDF del juego | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado |
| S2-17 | Asignar las iniciales de Trello a los integrantes | Los cuatro integrantes | Completado |
| S2-18 | Reporte del proyecto y manual del invernadero en PDF | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |

**Problemas:** Dinero negativo y cobro repetido del plaguicida (los reportó el equipo). Se corrigió con un solo punto de pago que valida el saldo (v6). Economía en quiebra continua (la reportó el equipo). Se resolvió con ventas mejor pagadas y apoyo de emergencia. En una simulación de 12 días de la IA, el dinero pasó de $75 a $306 (v9). El juego empezaba con piezas ya construidas y dejaba regar sin tanque (lo reportó el equipo). Se corrigió en la v8. Tres solicitudes interrumpidas entre las 11:15 y las 11:23 al preguntar por la ubicación de los archivos.

**Pendiente:** Documento UX/UI (se pidió el 2026-11-04).

Detalle: `AVANCE_DIA9.md`.

### Día 10 · miércoles 4 de noviembre de 2026 (2026-11-04) · Semana 2, día 3

**Estado:** RECONSTRUIDA. **Versión:** Sin cambios en el juego (v12). **Ventana registrada:** 12:32 – 22:53.

El equipo pidió un documento UX/UI en Word que cubriera 17 puntos dados por ellos. La IA lo generó con 24 páginas. A las 22:48 el equipo pidió reescribirlo «como si lo escribiera ahora otra persona» y la IA generó la versión 2.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S2-19 | Escribir la lista de los 17 puntos UX/UI y las condiciones de formato | HERNANDEZ SARDINA | Completado |
| S2-20 | Documento UX/UI en Word, versión 1 | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |
| S2-21 | Documento UX/UI, versión 2 con otra voz | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |

**Problemas:** Ninguno registrado en la sesión.

**Pendiente:** Elegir cuál de las dos versiones se entrega: Sin evidencia registrada.

Detalle: `AVANCE_DIA10.md`.

### Día 11 · jueves 5 de noviembre de 2026 (2026-11-05) · Semana 2, día 4

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Revisión del documento UX/UI y avance del prototipo.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F2-11a | Leer las dos versiones del documento UX/UI y marcar qué cambiar | HERNANDEZ SARDINA | Estimado | Notas de revisión |
| F2-11b | Leer el manual de buen uso de plaguicidas para entender el manejo integrado de plagas del juego | QUIÑONES GUTIERREZ | Estimado | Resumen de MIP |
| F2-11c | Hacer cuentas de la economía del juego: cuánto cuesta arrancar y cuánto deja cada cosecha | PEREZ GALLEGOS | Estimado | Hoja de cálculo |
| F2-11d | Montar la estructura y la cubierta del prototipo (paso 3 de la guía) | RODRIGUEZ MATA | Estimado | Estructura con plástico |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 12 · viernes 6 de noviembre de 2026 (2026-11-06) · Semana 2, día 5

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Rúbrica, bitácora del estudiante y cableado.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F2-12a | Conectar el sensor de humedad y el relé al Arduino siguiendo invernadero.ino (sin registro de prueba) | RODRIGUEZ MATA | Estimado | Cableado del prototipo |
| F2-12b | Primer borrador de la rúbrica de justificación STEAM (tarjeta en proceso) | HERNANDEZ SARDINA | Estimado | Rúbrica v0 |
| F2-12c | Primer borrador de la bitácora del estudiante | PEREZ GALLEGOS | Estimado | Bitácora del estudiante v0 |
| F2-12d | Rangos de temperatura y humedad de los cultivos principales (rábano, lechuga, jitomate, fresa) | QUIÑONES GUTIERREZ | Estimado | Tabla de rangos |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 13 · sábado 7 de noviembre de 2026 (2026-11-07) · Semana 2, día 6

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Revisión de la rúbrica.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F2-13a | Revisar juntos la rúbrica: criterios para S, T, E, A y M | HERNANDEZ SARDINA y QUIÑONES GUTIERREZ | Estimado | Rúbrica v1 |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 14 · domingo 8 de noviembre de 2026 (2026-11-08) · Semana 2, día 7

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 15 · lunes 9 de noviembre de 2026 (2026-11-09) · Semana 3, día 1

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v13 → v18. **Ventana registrada:** 12:17 – 13:36 (carpeta 12:17; mensajes desde 12:32).

Antes del primer mensaje, alguien creó fuera de la sesión de IA la carpeta «Proyecto beta» con copias de los entregables y de los 7 documentos. Después el equipo pidió una mejora en 5 fases y el «paso 1» de una versión ampliada. La IA publicó seis versiones (v13 a v18): minijuegos, estaciones, cultivos especiales y mutantes, pedidos y mejoras, dron físico y decoración, y niveles con 50 plantas.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S3-01 | Crear la carpeta «Proyecto beta» con copias de entregables y documentos | PEREZ GALLEGOS | Completado |
| S3-02 | Fase 1: minijuegos de riego y de caza de bichos | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S3-03 | Fase 2: estaciones y clima | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |
| S3-04 | Fase 3: cultivos especiales y semillas mutantes; corrección del error de sed | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado |
| S3-05 | Fase 4: pedidos con reputación y árbol de mejoras | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S3-06 | Fase 5: dron físico con batería, decoración y colores de maceta | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado |
| S3-07 | Paso 1 del «juegazo»: niveles, XP, 50 plantas y tienda por pestañas | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado |
| S3-08 | Autorizar cada fase («Continue to Phase N») | RODRIGUEZ MATA | Completado |
| S3-09 | Elegir el paso 2 | Los cuatro integrantes | Pendiente |

**Problemas:** Un comentario insertado por la IA borró dos claves del suelo. Por eso las hojas no se veían, no salía la burbuja de sed y las plantas no morían de sed. Se detectó al probar la Fase 3, se restauró la línea y se buscaron casos similares (no hubo). La nieve no se veía porque la textura de partículas no cargaba. Se resolvió con una textura propia.

**Pendiente:** Decidir el paso 2 (la IA propuso construcción ampliada y árbol tecnológico).

Detalle: `AVANCE_DIA15.md`.

### Día 16 · martes 10 de noviembre de 2026 (2026-11-10) · Semana 3, día 2

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v18 → v20. **Ventana registrada:** 08:38 – 13:19.

En la mañana el equipo pegó el «PROMPT MAESTRO · BITÁCORA MASIVA» y la IA generó la primera versión de esta bitácora. En la tarde se hicieron los pasos 2 y 3 del «juegazo»:
- paso 2: 66 construcciones en 5 pestañas, zonas 3D y un árbol de 51 tecnologías;
- paso 3: mercado con precios que cambian cada día y gráfica, bodega para guardar cosechas, eventos de mercado y entrega del dron a la bodega.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S3-10 | Redactar el prompt maestro de bitácora (con los campos §1 y §2 sin llenar) | RODRIGUEZ MATA | Completado |
| S3-11 | Bitácora general, 16 bitácoras diarias, LaTeX y PDF | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado |
| S3-12 | Prompt del paso 2: más de 60 construcciones y más de 50 tecnologías | HERNANDEZ SARDINA y PEREZ GALLEGOS | Completado |
| S3-13 | 66 construcciones en 5 pestañas con zonas 3D y 51 tecnologías con efectos | HERNANDEZ SARDINA (construcciones) y PEREZ GALLEGOS (tecnologías); generado con IA | Completado (v19, 11:43) |
| S3-14 | Prompt del paso 3: mercado dinámico, bodega y eventos | PEREZ GALLEGOS | Completado (el primer intento se interrumpió a las 12:29) |
| S3-15 | Mercado con gráfica de precios, bodega de 20 lugares ampliable, eventos y entrega del dron | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado (v20, 13:19) |

**Problemas:**
- El prompt de la bitácora llegó cortado en el §7 y sin el §8 (reglas de LaTeX). La IA aplicó una conversión estándar con XeLaTeX.
- El generador de bitácoras diarias entró en un bucle y escribió archivos repetidos. Se borró la carpeta y se regeneró.
- En el mercado, una función usaba `clamp` antes de definirla. Se cambió por Math.min y Math.max.

**Pendiente:** La lista de pendientes del 2026-11-11 (contratos, sin internet, módulos, fases STEAM y telemetría).

Detalle: `AVANCE_DIA16.md`.

### Día 17 · miércoles 11 de noviembre de 2026 (2026-11-11) · Semana 3, día 3

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v20 → v25; versión interna 2.0 y luego 2.1. **Ventana registrada:** 07:14 – 12:35.

El día con más cambios de estructura. El juego dejó de ser un solo archivo HTML y quedó como la versión final, en módulos y sin depender de internet. Se agregaron las 5 fases STEAM, la telemetría y la física avanzada.
- **Mañana (07:14 – 08:22).**
  - Archivos de contrato: manifest.json, lecciones.json, objectives.json, rubrics.json y telemetry.schema.json.
  - Babylon.js 9.31.3 y las fuentes dentro del proyecto, para usarlo sin internet.
  - index.html separado en 17 módulos.
  - El Tycoon como única versión; los archivos viejos se mandaron a la Papelera.
  - Fases M, S, E, T y A, y telemetría.
  - Después: las fases ya no bloquean el juego y el diario ya no tapa el botón STEAM.
- **Mediodía (12:07 – 12:35).**
  - Paso 5.1: suelo con infiltración, charco, capacidad de campo y drenaje; bomba en L/min; CO₂ y fotosíntesis.
  - Radiación infrarroja en el balance de calor.
  - Agua del tanque realista y gotas de condensación.
  - LOD para celular y autoguardado.
  - Al final se corrigió una esfera que aparecía junto al cimiento.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S3-16 | Lista de pendientes con casillas (contratos, sin internet, módulos, STEAM, telemetría, física) | RODRIGUEZ MATA | Completado |
| S3-17 | Archivos de contrato: manifest, lecciones (6 módulos × 4 preguntas), objetivos (11), rúbricas y esquema de telemetría (16 tipos) | RODRIGUEZ MATA; lecciones con QUIÑONES GUTIERREZ, PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado |
| S3-18 | Babylon.js 9.31.3, cielo y fuentes dentro del proyecto (sin internet) | RODRIGUEZ MATA; generado con IA | Completado |
| S3-19 | Separar el juego en 17 módulos de js/ y dejar el Tycoon como única versión | RODRIGUEZ MATA; generado con IA | Completado |
| S3-20 | Borrar los archivos que ya no se usan (a la Papelera; se conservaron las tesis) | RODRIGUEZ MATA | Completado |
| S3-21 | Fase M: área de la maceta, lámina y segundos de bomba | PEREZ GALLEGOS; generado con IA | Completado |
| S3-22 | Fase S: cultivo, pH, N-P-K y enmiendas; lección L3 | QUIÑONES GUTIERREZ; generado con IA | Completado |
| S3-23 | Fase E: 6 piezas en orden con su justificación S·T·E·A·M | PEREZ GALLEGOS; generado con IA | Completado |
| S3-24 | Fase T: programación por bloques probada 3 días en la maqueta | RODRIGUEZ MATA; generado con IA | Completado |
| S3-25 | Fase A: día de prueba de 6 a 28 °C, justificación y ficha | HERNANDEZ SARDINA; generado con IA | Completado |
| S3-26 | Telemetría con eventos estandarizados y validados | RODRIGUEZ MATA; generado con IA | Completado (50 eventos de prueba, 0 inválidos) |
| S3-27 | Física 2.0: calor, ciclo del agua con condensación, riego en litros y N-P-K por separado | QUIÑONES GUTIERREZ; generado con IA | Completado |
| S3-28 | Decidir que las fases STEAM no bloqueen el juego | RODRIGUEZ MATA | Completado (v22) |
| S3-29 | Reportar con captura que el diario tapaba el botón STEAM; revisar el arreglo | HERNANDEZ SARDINA | Completado (v23) |
| S3-30 | Paso 5.1: suelo (Horton, charco, capacidad de campo, drenaje), bomba de 1.2 L/min, CO₂, fotosíntesis, infrarrojo y nueva salud | QUIÑONES GUTIERREZ; generado con IA | Completado (v24) |
| S3-31 | Probar que el crecimiento siga al mismo ritmo (9 cultivos: 1.02×) | QUIÑONES GUTIERREZ y PEREZ GALLEGOS | Completado |
| S3-32 | Agua del tanque con refracción y ondas, gotas en el techo, vaivén de hojas, LOD y modo celular | HERNANDEZ SARDINA; generado con IA | Completado (v24) |
| S3-33 | Autoguardado en el navegador | RODRIGUEZ MATA; generado con IA | Completado (v24) |
| S3-34 | Reportar con captura la esfera junto al cimiento; revisar el arreglo | PEREZ GALLEGOS | Completado (v25) |

**Problemas:**
- **Fases que bloqueaban el juego (v21).** Primero había que responder las preguntas. Se dejaron como apartado aparte (v22).
- **El diario tapaba el botón STEAM.** Se ajustó el ancho de la barra inferior (v23).
- **Invernadero demasiado caliente con las ventanas abiertas.** Se subieron las renovaciones de aire y se bajó la absorción del sol a 0.5.
- **Crecimiento 40 % más rápido con la fotosíntesis.** La primera calibración usaba solo días soleados. Se calibró con el clima de las cuatro estaciones y quedó en 1.02 veces.
- **Esfera de 1 m junto al cimiento (v25).** Con 0 gotas en el techo, el motor dibujaba la malla original. Ahora se apaga cuando no hay gotas.

**Pendiente:** Reporte del alumno, modo profesor y simulación 3D interactiva.

Detalle: `AVANCE_DIA17.md`.

### Día 18 · jueves 12 de noviembre de 2026 (2026-11-12) · Semana 3, día 4

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Prueba de la versión final del juego.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F3-18a | Jugar la versión 2.1 y anotar observaciones de cada área | Los cuatro integrantes | Estimado | Lista de observaciones |
| F3-18b | Estudiar la física del juego (FAO-56, infiltración, fotosíntesis) para poder explicarla | QUIÑONES GUTIERREZ | Estimado | Notas de estudio |
| F3-18c | Tomar capturas del juego para la presentación | HERNANDEZ SARDINA | Estimado | Carpeta de capturas |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 19 · viernes 13 de noviembre de 2026 (2026-11-13) · Semana 3, día 5

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Pruebas por área.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F3-19a | Probar el mercado, la bodega y los precios durante varios días de juego | PEREZ GALLEGOS | Estimado | Notas de balance |
| F3-19b | Probar el juego sin internet y con ?alumno=ID en otra computadora | RODRIGUEZ MATA | Estimado | Notas de prueba |
| F3-19c | Revisar las preguntas de las lecciones L2 y L3 | QUIÑONES GUTIERREZ | Estimado | Comentarios a lecciones |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 20 · sábado 14 de noviembre de 2026 (2026-11-14) · Semana 3, día 6

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Diseño de la presentación.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F3-20a | Plantilla y estilo de las diapositivas de la presentación final | HERNANDEZ SARDINA | Estimado | Plantilla |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 21 · domingo 15 de noviembre de 2026 (2026-11-15) · Semana 3, día 7

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 22 · lunes 16 de noviembre de 2026 (2026-11-16) · Semana 4, día 1

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Planeación de la semana 4 (PM: QUIÑONES GUTIERREZ).

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F4-22a | Reunión de planeación de la semana 4 y reparto de tareas | QUIÑONES GUTIERREZ | Estimado | Plan de la semana |
| F4-22b | Revisar qué falta de la bitácora del estudiante | PEREZ GALLEGOS | Estimado | Lista de pendientes |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 23 · martes 17 de noviembre de 2026 (2026-11-17) · Semana 4, día 2

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Fichas imprimibles, primera parte.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F4-23a | Fichas imprimibles de los pasos 1 a 4 de la guía de armado (tarjeta «Hacer fichas imprimibles») | QUIÑONES GUTIERREZ y PEREZ GALLEGOS | Estimado | Fichas 1–4 |
| F4-23b | Diseño visual de las fichas | HERNANDEZ SARDINA | Estimado | Formato de fichas |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 24 · miércoles 18 de noviembre de 2026 (2026-11-18) · Semana 4, día 3

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Prueba del prototipo con agua.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F4-24a | Prueba de riego en el prototipo con agua (sin registro de medidas) | RODRIGUEZ MATA | Estimado | Notas de prueba |
| F4-24b | Pintar la llanta de la maqueta (dimensión A) | HERNANDEZ SARDINA | Estimado | Maceta pintada |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 25 · jueves 19 de noviembre de 2026 (2026-11-19) · Semana 4, día 4

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Fichas imprimibles, segunda parte, y bitácora del estudiante.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F4-25a | Fichas imprimibles de los pasos 5 a 8 | QUIÑONES GUTIERREZ y HERNANDEZ SARDINA | Estimado | Fichas 5–8 |
| F4-25b | Versión 1 de la bitácora del estudiante | PEREZ GALLEGOS | Estimado | Bitácora del estudiante v1 |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 26 · viernes 20 de noviembre de 2026 (2026-11-20) · Semana 4, día 5

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Revisión de la semana 4.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F4-26a | Reunión de revisión: rúbrica, fichas y bitácora del estudiante | Los cuatro integrantes | Estimado | Acuerdos de la semana |
| F4-26b | Rúbrica STEAM versión 2 con los comentarios del equipo | HERNANDEZ SARDINA | Estimado | Rúbrica v2 |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 27 · sábado 21 de noviembre de 2026 (2026-11-21) · Semana 4, día 6

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 28 · domingo 22 de noviembre de 2026 (2026-11-22) · Semana 4, día 7

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 29 · lunes 23 de noviembre de 2026 (2026-11-23) · Semana 5, día 1

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Planeación de la semana 5 (PM: RODRIGUEZ MATA).

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-29a | Plan de la semana 5 y lista de pendientes del juego por revisar | RODRIGUEZ MATA | Estimado | Plan de la semana |
| F5-29b | Preparar la explicación de la física para la presentación | QUIÑONES GUTIERREZ | Estimado | Guion de física |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 30 · martes 24 de noviembre de 2026 (2026-11-24) · Semana 5, día 2

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Ensayo de la presentación, primera parte.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-30a | Primer ensayo de la presentación: cada integrante presenta su área | Los cuatro integrantes | Estimado | Tiempos por persona |
| F5-30b | Guion de la demostración del juego (economía, mercado y fases M y E) | PEREZ GALLEGOS | Estimado | Guion de demo |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 31 · miércoles 25 de noviembre de 2026 (2026-11-25) · Semana 5, día 3

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Material de la presentación.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-31a | Portada y diapositivas de diseño y arte (fase A) | HERNANDEZ SARDINA | Estimado | Diapositivas |
| F5-31b | Diapositivas de tecnología: Arduino, programación por bloques y telemetría | RODRIGUEZ MATA | Estimado | Diapositivas |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 32 · jueves 26 de noviembre de 2026 (2026-11-26) · Semana 5, día 4

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Revisión del prototipo y de la bitácora del estudiante.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-32a | Revisar el prototipo y ajustar el cableado y la cubierta | RODRIGUEZ MATA y HERNANDEZ SARDINA | Estimado | Prototipo ajustado |
| F5-32b | Revisar la bitácora del estudiante con el equipo | PEREZ GALLEGOS | Estimado | Comentarios |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 33 · viernes 27 de noviembre de 2026 (2026-11-27) · Semana 5, día 5

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Ensayo general.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-33a | Ensayo general de la presentación con el juego y el prototipo | Los cuatro integrantes | Estimado | Lista de ajustes |
| F5-33b | Corregir la parte de ciencia del guion según el ensayo | QUIÑONES GUTIERREZ | Estimado | Guion corregido |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 34 · sábado 28 de noviembre de 2026 (2026-11-28) · Semana 5, día 6

**Estado:** SIN TRABAJO (descanso, según el equipo). Sin mensajes, archivos ni versiones con esta fecha.

### Día 35 · domingo 29 de noviembre de 2026 (2026-11-29) · Semana 5, día 7

**Estado:** ESTIMADA (trabajo fuera de la sesión, reconstruido de memoria por el equipo). **Versión:** sin cambios en el juego.

Lista de pendientes para la sesión del 11-30.

| Código | Tarea | Responsable | Estado | Resultado |
|---|---|---|---|---|
| F5-35a | Revisar las dos listas de pendientes del juego y marcar lo que faltaba (se pegaron en la sesión del 11-30) | RODRIGUEZ MATA | Estimado | Lista con casillas |
| F5-35b | Probar el juego otra vez y detectar el dinero inicial de prueba | PEREZ GALLEGOS | Estimado | Observación (se corrigió el 12-01) |

> Nota: en la sesión de IA no hay registro de este día. El trabajo fuera de la sesión lo **reconstruyó de memoria el equipo** el 2026-12-01 con ayuda de la IA. Se basó en las tarjetas de Trello y en lo que después se llevó a la sesión. Las fechas, los responsables y los detalles son **estimados** y no tienen evidencia (fotos, archivos ni mensajes).

### Día 36 · lunes 30 de noviembre de 2026 (2026-11-30) · Semana 6, día 1

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v26; versión 2.2.0. **Ventana registrada:** 12:22 – 12:40.

El equipo volvió a pegar sus dos listas de pendientes y pidió hacer lo que faltara. Lo nuevo fue:
- el reporte del alumno con las cinco dimensiones S, T, E, A y M;
- el modo profesor de solo lectura;
- un guardado por alumno, con exportar e importar la partida;
- la simulación 3D interactiva: equipo tocable y repetición de las pruebas sobre la maceta.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S6-01 | Revisar las dos listas de pendientes contra lo ya hecho | RODRIGUEZ MATA | Completado |
| S6-02 | Reporte del alumno: 8 pasos con su razón S·T·E·A·M y evidencia; imprimir y descargar | HERNANDEZ SARDINA y QUIÑONES GUTIERREZ; generado con IA | Completado |
| S6-03 | Modo profesor de solo lectura (?profesor=1&alumno=ID) | RODRIGUEZ MATA; generado con IA | Completado |
| S6-04 | Guardado por alumno, exportar e importar la partida (.json) | RODRIGUEZ MATA; generado con IA | Completado |
| S6-05 | Equipo tocable en 3D: sensor YL-69, pantallas, bomba y calefactor | RODRIGUEZ MATA y QUIÑONES GUTIERREZ; generado con IA | Completado |
| S6-06 | Repetición 3D de la prueba de la fase T y del día de prueba de la fase A | PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado |
| S6-07 | Probar el modo profesor: no cambia dinero, hora ni guardado | PEREZ GALLEGOS | Completado |

**Problemas:**
- El botón «Ver la prueba en 3D» no respondía. Un atributo `data-st-3d` no se puede leer con dataset.st3d (el «3» no pasa a camelCase). Se leyó con getAttribute.
- El plástico de policarbonato no dejaba ver la maceta en la repetición. Se esconde la cubierta mientras dura.
- Las nubes de polvo de cada construcción salían al recuperar la partida. Se apagan durante la reconstrucción.

**Pendiente:** Un servidor para juntar las partidas del grupo (no se hizo).

Detalle: `AVANCE_DIA36.md`.

### Día 37 · martes 1 de diciembre de 2026 (2026-12-01) · Semana 6, día 2

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v27. **Ventana registrada:** 13:23 – 13:40.

El dinero inicial estaba en $20 000 000 000 000, un valor de prueba. Se regresó a $200, el último valor que tenía antes del cambio según el registro. Después se actualizó esta bitácora: se agregaron los días 16 (tarde) a 37 y el reparto de responsabilidades por integrante.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S6-08 | Regresar el dinero inicial a $200 | PEREZ GALLEGOS; cambio hecho con IA | Completado (v27) |
| S6-09 | Asignar roles, áreas STEAM, rotación de PM y responsables de cada tarea | Los cuatro integrantes; coordinó RODRIGUEZ MATA | Completado |
| S6-10 | Actualizar la bitácora general, las bitácoras diarias, el LaTeX y el PDF | RODRIGUEZ MATA; generado con IA | Completado |
| S6-11 | Reconstruir de memoria el trabajo fuera de la sesión (21 días «ESTIMADA», 6 de descanso) | Los cuatro integrantes; redacción con IA | Completado (estimado) |

**Problemas:** No se encontró en el registro quién cambió el dinero inicial a $20 000 000 000 000 ni cuándo.

**Pendiente:** Compartir el enlace del juego con el grupo (el artifact es privado). Llenar los datos institucionales (sección 12).

Detalle: `AVANCE_DIA37.md`.


### Día 38 · miércoles 2 de diciembre de 2026 (2026-12-02) · Semana 6, día 3

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v27 → v30; versión interna 2.3.0, 2.4.0 y luego 2.5.0. **Ventana registrada:** 12:35 – 22:29.

El equipo compartió dos reels de Instagram como referencia y eligió tomar las dos ideas:
- **Tutorial de PLC** (cuenta codeplc1): «tu primer programa en 5 pasos» sobre una banda transportadora simulada. De ahí salió el reto PLC sobre el riego de una maceta en 2-D, con lógica de escalera, enclavamiento, paro, luz piloto, emergencia y pruebas automáticas.
- **Homelab** (cuenta kshitiz.kamal): armar tu propio rack y compartirlo. De ahí salieron el tablero de control en riel DIN con cálculo de potencia y respaldo, su vista 3D y la galería del grupo.

La IA solo pudo leer el texto de los reels (descripción y comentarios), no ver los videos. Así se le explicó al equipo.

Después, el equipo trajo una revisión de código con 15 hallazgos y se corrigieron todos (v29):
- la partida que falla ya no se borra;
- copias de respaldo y validación completa de lo que se carga;
- límite de 3 MB en importaciones y recuperación controlada;
- la barra espaciadora no pausa al escribir;
- «Nuevo juego» reinicia STEAM, la telemetría y el riego;
- el 0 se acepta en los bloques;
- aviso persistente si no se puede guardar;
- no se mezclan identidades al importar;
- se conserva la evidencia para evaluar;
- la telemetría valida tipos y rangos.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S6-12 | Compartir dos reels de referencia y elegir «Ambos» | RODRIGUEZ MATA y HERNANDEZ SARDINA (reels); los cuatro (elección) | Completado |
| S6-13 | Reto PLC «Tu primer programa en 5 pasos»: escalera, simulador, 8 pruebas automáticas y traducción a Arduino | RODRIGUEZ MATA; generado con IA | Completado (v28) |
| S6-14 | Maceta animada en 2-D (tanque, bomba, gotero, sensor, luz piloto) | HERNANDEZ SARDINA; generado con IA | Completado (v28) |
| S6-15 | Tablero tipo homelab: 12 módulos, potencia (P = V × I), uso de la fuente, autonomía de la batería y 8 pruebas eléctricas | PEREZ GALLEGOS y QUIÑONES GUTIERREZ; generado con IA | Completado (v28) |
| S6-16 | Gabinete 3D con luz piloto y galería del grupo (código INV1-…) | HERNANDEZ SARDINA; generado con IA | Completado (v28) |
| S6-17 | Preguntar en qué se basa cada parte y revisar por qué no aparecía en la app | PEREZ GALLEGOS | Completado |
| S6-18 | Revisión de código con 15 hallazgos | RODRIGUEZ MATA | Completado |
| S6-19 | Guardado seguro: no borrar, respaldos, validación, límite de 3 MB, recuperación controlada, aviso persistente, identidades separadas | RODRIGUEZ MATA; generado con IA | Completado (v29) |
| S6-20 | Telemetría con tipos, rangos y evento plc_prueba; conservar todos los eventos de evaluación | RODRIGUEZ MATA y QUIÑONES GUTIERREZ (rangos); generado con IA | Completado (v29) |
| S6-21 | Espacio al escribir, «Nuevo juego» completo y el 0 en los bloques | PEREZ GALLEGOS; generado con IA | Completado (v29) |
| S6-22 | Probar los 15 puntos en la vista previa | PEREZ GALLEGOS y HERNANDEZ SARDINA | Completado |
| S6-23 | Actualizar la bitácora con el día 38 | RODRIGUEZ MATA; generado con IA | Completado |

**Problemas:**
- **Los reels pedían iniciar sesión** con la dirección /reels/. Se leyeron con la dirección /reel/. Solo se pudo leer el texto, no ver los videos.
- **El riel de 10 lugares se llenaba** antes de poner lo necesario. Se cambió a 18, como un gabinete chico real.
- **La prueba extra de 24 h de respaldo no se podía pasar** con una batería de 7 Ah. Se cambió a 9 Ah, y el controlador solar duplica la autonomía.
- **Los diseños importados a la galería** podían traer texto con HTML. Todo se escapa antes de mostrarlo.
- **«No me aparece» en la app.** La v28 sí estaba publicada. Las causas probables eran la caché del navegador o buscarlo fuera de STEAM. Se explicó cómo recargar y dónde está.
- **La validación estricta encontró dos fallas viejas.** La acción «fertilizante» no estaba permitida y el reto PLC usaba un evento que no le correspondía. Se agregó «fertilizante» y el tipo nuevo plc_prueba.
- **En las pruebas, el navegador usaba archivos viejos de caché.** Se recargaron sin caché antes de probar.

**Noche (22:18 – 22:29): coherencia entre la maqueta y el juego (v30).** El equipo trajo una segunda revisión, ahora de la simulación, con 10 hallazgos:
- **Nutrientes:** la maqueta dejaba crecer sin nutrientes (mínimo 0.1) y el juego no. Ahora los dos usan la misma respuesta.
- **Fórmulas:** las físicas estaban copiadas en dos lugares. Ahora son una sola, `FIS_COMUN`.
- **Riego:** en el juego, el programa revisaba cada 15 min con una cantidad fija. Ahora lee cada 10 s a caudal real, con la misma bomba que la maqueta.
- **Estado de las bombas:** no se guardaba.
- **Balance de agua:** no se comprobaba. Al comprobarlo se encontró que la condensación del techo se perdía.
- **Azar:** no tenía semilla.
- **Protección del Arduino:** volvía a encender en el siguiente ciclo tras apagarse por tiempo.

Se corrigió todo. Las diferencias que quedan a propósito se documentaron, y se agregaron 10 pruebas automáticas que pasan las 10.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S6-24 | Revisión de coherencia de la simulación con 10 hallazgos | QUIÑONES GUTIERREZ | Completado |
| S6-25 | Física compartida (FIS_COMUN) y nutriente agotado = sin crecimiento en los dos modelos | QUIÑONES GUTIERREZ; generado con IA | Completado (v30) |
| S6-26 | Programa en el juego cada 10 s con la misma bomba (INV.riego) y estado de las bombas guardado | RODRIGUEZ MATA; generado con IA | Completado (v30) |
| S6-27 | Protección: 2 esperas de 30 min y bloqueo a la 3.ª falla; rearme en el juego, en los bloques y en invernadero.ino (botón en el pin 4 y LED de alarma) | RODRIGUEZ MATA; generado con IA | Completado (v30) |
| S6-28 | Balance de agua: contadores de entradas, evapotranspiración y drenaje; la condensación ya no se pierde | QUIÑONES GUTIERREZ y PEREZ GALLEGOS; generado con IA | Completado (v30) |
| S6-29 | Azar con semilla para clima, plagas, mercado, pedidos, mutaciones y fases | PEREZ GALLEGOS; generado con IA | Completado (v30) |
| S6-30 | 10 pruebas automáticas y su panel (?pruebas=1) | PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado: 10 de 10 |
| S6-31 | Tabla de diferencias intencionales entre la maqueta y el juego (README) | HERNANDEZ SARDINA; generado con IA | Completado |

**Problemas de la noche:**
- **El agua de la condensación desaparecía.** Se recortaba al 100 % de humedad. Ahora entra como charco y se cuenta, y el balance cierra con un error menor a 10⁻¹² L.
- **La misma semilla daba otro mercado.** El mercado inicial se creaba antes de fijar la semilla. Ahora la semilla se fija antes de crear el suelo y el mercado.
- **La prueba de protección marcaba «sin bloqueo».** La prueba leía el estado después de rearmar; el bloqueo sí funcionaba. Se corrigió la prueba.
- **La prueba de balance de la maqueta no regaba.** Empezaba húmeda. Ahora empieza seca.
- **Un programa sin ventilación no aprueba la fase T:** la maqueta llega a 42 °C. Es a propósito: el reto pide abrir la ventana. Con ventilación aprueba con salud de 100 %.

**Pendiente:** Que cada integrante pruebe su parte en su propia computadora. Compartir el juego con el grupo (el artifact es privado).

Detalle: `AVANCE_DIA38.md`.

### Día 39 · jueves 3 de diciembre de 2026 (2026-12-03) · Semana 6, día 4

**Estado:** RECONSTRUIDA. **Versión:** Artifact Tycoon v30 → v31; versión interna 2.6.0. **Ventana registrada:** 18:18 – 18:47.

El equipo pidió agregar a la bitácora la revisión de coherencia de la simulación de la noche anterior. Después trajo 20 puntos para conectar el juego con la plataforma STEAM de la escuela y para evaluar con evidencias, ampliando las rúbricas y el módulo STEAM en lugar de reemplazarlos:
- **Plataforma:** identidad desde la sesión, guardado central con revisión, cola sin duplicados, entregas con recibo y un servidor de referencia para probar todo.
- **Evaluación:** hipótesis antes de probar, cuaderno de experimentos, comparación de dos experimentos, explicaciones por criterio, clases de error en la fase M, lecciones aprendidas y evaluación del docente por criterio.

| Código | Tarea | Responsable | Estado |
|---|---|---|---|
| S6-32 | Agregar a la bitácora la coherencia de la simulación (v30) y el día 39 | RODRIGUEZ MATA; generado con IA | Completado |
| S6-33 | Cliente de la plataforma (js/plataforma.js): sesión, sincronización con If-Match, diálogo de conflicto y cola persistente | RODRIGUEZ MATA; generado con IA | Completado (v31) |
| S6-34 | Servidor de referencia (herramientas/servidor_plataforma.py), página de acceso, contrato de guardado y docs/integracion-plataforma.md | RODRIGUEZ MATA; generado con IA | Completado (v31) |
| S6-35 | Entregas versionadas con hash SHA-256 y recibo; tabla «Mis entregas» | RODRIGUEZ MATA; generado con IA | Completado (v31) |
| S6-36 | Explicaciones de la fase S y criterio de relación entre áreas (RUB-X, X-REL) | QUIÑONES GUTIERREZ; generado con IA | Completado (v31) |
| S6-37 | Clases de error en la fase M y revisión de las rúbricas (2.6, sin descriptores por intentos) | PEREZ GALLEGOS; generado con IA | Completado (v31) |
| S6-38 | Evidencias de Arte y Diseño (A-C3 y A-C4: decisiones y prueba del diseño); pestañas «Aprendizajes» y «Evaluar»; comparación de experimentos | HERNANDEZ SARDINA; generado con IA | Completado (v31) |
| S6-39 | Pruebas automáticas 11 a 13 y prueba de punta a punta con el servidor de referencia | PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado: 13 de 13 |
| S6-40 | Agregar la v31 a la bitácora | RODRIGUEZ MATA; generado con IA | Completado |

**Problemas:**
- **Un evento de la telemetría llevaba el texto equivocado.** El temporizador leía una variable que se reescribía después. Ahora el valor se guarda antes.
- **El cuaderno no se actualizaba tras una prueba fallida.** Solo se redibujaba el resultado. Ahora se redibuja el panel completo.
- **La hoja de entrega fallaba si faltaba una fase.** Leía datos de M o S que no existían. Ahora lo revisa, y la entrega se hace antes de completar la fase.
- **Elegir «seguir con esta» perdía evidencias de la nube.** Ahora la copia de la nube queda de respaldo y sus evidencias se juntan.
- **Un docente no autorizado veía la copia local de un alumno.** Con plataforma, el docente ya no abre nada del navegador; solo lo que el servidor autoriza.
- **Al reiniciar el servidor de referencia se pierden las sesiones** (viven en memoria). La cola del juego reintenta y no pierde envíos; el servidor es solo para desarrollo.

**Pendiente:**
- Que la escuela implemente el lado del servidor en su plataforma con el contrato (docs/integracion-plataforma.md).
- Que cada integrante pruebe su parte y corra las pruebas automáticas (?pruebas=1).
- Compartir el juego con el grupo.

Detalle: `AVANCE_DIA39.md`.

## 9. Problemas, errores y lecciones aprendidas

| Problema | Síntoma | Causa raíz | Diagnóstico | Corrección | Prevención |
|---|---|---|---|---|---|
| Dinero negativo (11-03) | El saldo llegaba a valores como -$52 (reporte del 11-03) | Había compras que no revisaban el saldo | Reporte del equipo | Todas las compras pasan por una sola función que revisa el saldo (v6) | Todo gasto pasa por esa función |
| El plaguicida drenaba dinero (11-03) | Sin equipo de protección cobraba $60 extra (reporte del 11-03) | Cargo extra por aplicar químico sin protección | Reporte del equipo | Ya no se aplica químico sin equipo; cobro único de $15–20 por clic (v6) | — |
| Quiebra continua (11-03) | El jugador no podía recuperarse | Gastos mayores que las ventas | Reporte del equipo; simulación de la IA | Rebalanceo y apoyo de emergencia (v9) | Simulación de 12 días: $75 → $306 |
| Inicio construido y riego sin tanque (11-03) | Contradecían el tutorial | Valores de inicio de la v7 | Reporte del equipo | v8 | Riego condicionado al tanque |
| Menú sobre los datos (11-03) | El menú tapaba la información | Posición radial | Reporte del equipo | Dos columnas (v5) | Revisión en escritorio y en móvil |
| Minijuego de riego congelado (11-09) | La barra no avanzaba en la vista previa oculta | requestAnimationFrame se frena con la vista oculta | Pruebas de la IA | setInterval con tiempo real | — |
| Hojas invisibles y plantas que no morían de sed (11-09) | Rotación NaN, sin burbuja de sed | Un comentario insertado por la IA borró dos claves de configuración | Pruebas de la IA en la Fase 3 | Se restauró la línea y se revisaron casos similares | Revisar el diff después de cada inserción automática |
| Nieve invisible (11-09) | No se veían partículas | La textura no estaba lista | Pruebas de la IA | Textura propia | — |
| Fases STEAM que bloqueaban el juego (11-11) | Había que responder antes de jugar | Diseño con candados (v21) | Reporte de RODRIGUEZ MATA | Apartado aparte sin candados (v22) | Preguntar antes si algo bloquea al jugador |
| El diario tapaba el botón STEAM (11-11) | Botón oculto a la derecha | La barra inferior crecía sin límite | Captura de HERNANDEZ SARDINA | Ancho máximo y etiquetas ocultas en pantallas angostas (v23) | Probar de 800 a 1 920 px |
| Invernadero muy caliente (11-11) | Más de 40 °C con ventanas abiertas | Pocas renovaciones de aire y mucha absorción solar | Pruebas de la IA | Más ventilación; absorción 0.5 | — |
| Crecimiento 40 % más rápido (11-11) | Las plantas terminaban antes | Calibración solo con días soleados | Prueba de 9 cultivos de QUIÑONES GUTIERREZ y PEREZ GALLEGOS | Calibrar con el clima de las 4 estaciones: 1.02× | Comparar siempre contra el modelo anterior |
| Esfera junto al cimiento (11-11) | Bola de 1 m translúcida | Con 0 gotas, el motor dibuja la malla original | Captura de PEREZ GALLEGOS | Apagar la malla cuando no hay gotas (v25) | — |
| Botón 3D sin respuesta (11-30) | No abría la repetición | `data-st-3d` no se lee con dataset.st3d | Pruebas de la IA | getAttribute (v26) | — |
| Evidencias perdidas en un conflicto (12-03) | Al elegir la copia local desaparecían experimentos de la nube | La copia elegida reemplazaba completa a la otra | Prueba de punta a punta con dos equipos | Respaldo de la otra copia y unión por id (v31) | Prueba 12: la unión conserva evidencias |
| Docente veía datos sin permiso (12-03) | Un docente de otro grupo veía la copia local | El juego abría lo que quedaba en el navegador | Prueba con el docente de 3C | Con plataforma solo se abre lo que autoriza el servidor (v31) | Autorizar siempre en el servidor |
| Condensación perdida (12-02) | El balance de agua no cerraba | El agua del techo se recortaba al 100 % | Prueba de conservación | Entra como charco y se cuenta (v30) | Medir el balance con pruebas automáticas |
| Misma semilla, otro mercado (12-02) | El experimento no se repetía | El mercado inicial se creaba antes de fijar la semilla | Prueba de semillas | Semilla antes del suelo y del mercado (v30) | Sembrar el azar primero |
| Bomba que se reencendía (12-02) | Tras apagarse por tiempo volvía a regar | Sin bloqueo ni política de recuperación | Revisión de coherencia | Esperas de 30 min y bloqueo a la 3.ª falla (v30) | Probar con el sensor descompuesto |
| Riel DIN insuficiente (12-02) | No cabían los módulos básicos | 10 lugares | Pruebas de la IA | 18 lugares (v28) | Probar el caso completo antes de publicar |
| Prueba de respaldo imposible (12-02) | La prueba extra nunca pasaba | Batería de 7 Ah | Pruebas de la IA | 9 Ah y solar ×2 (v28) | Comprobar que cada reto tenga solución |
| «No me aparece» (12-02) | El alumno no veía lo nuevo | Caché del navegador o buscar fuera de STEAM | Revisión de la versión publicada | Recarga sin caché y explicación | Decir dónde está cada cosa nueva |
| Partida borrada al fallar (12-02) | Una excepción terminaba en borrarPartida() | Manejo de errores | Revisión de código del equipo | Respaldo y aviso; nunca se borra (v29) | Validar antes de reconstruir |
| Eventos con datos fuera de tipo (12-02) | «fertilizante» y el evento del PLC no cumplían el esquema | Validación que solo revisaba campos | Validación estricta nueva | Esquema actualizado y tipo plc_prueba (v29) | Validar tipos y rangos siempre |
| Dinero inicial de prueba (12-01) | Empezaba con $20 000 000 000 000 | Valor de prueba que se quedó en la configuración | Reporte de la IA el 11-11 | $200 (v27) | Revisar la configuración antes de publicar |
| Tarjetas de Trello no creadas (10-28) | Pedía iniciar sesión | Sin sesión en el navegador de la app; extensión apagada | Mensajes de la IA | Texto para copiar a mano | Iniciar sesión antes de pedirlo |

## 10. Pruebas y calidad

- **Pruebas automáticas:** no existieron hasta la v30 (2026-12-02); desde entonces están en `index.html?pruebas=1` (ver abajo).
- **Pruebas de la IA en la vista previa.** La IA probó cada versión en la vista previa del navegador integrado: 145 ejecuciones de scripts, 67 acciones de ratón o captura y 58 lotes de acciones. Sus cierres declaran lo que no probó:
  - la placa real;
  - partidas largas completas a mano;
  - el uso en celular para el simulador interactivo.
- **Pruebas del equipo.** Los prompts de las 09:49 («I am testing…») y 11:49 («During playtesting…») del 2026-11-03 muestran pruebas de juego. Quién las hizo y en qué dispositivo: Sin evidencia registrada. La tarjeta «Probar los simuladores» (AQ) está en Completados, sin fecha.
- **Pruebas automáticas (2026-12-03, `index.html?pruebas=1`): 13 de 13.** Las 10 de la simulación (abajo) y:
  11. Clases de error en la fase M (un error de interfaz no cuenta como intento).
  12. La unión de dos copias conserva las evidencias de las dos.
  13. Validación de entregas y evidencias al cargar.
- **Prueba de punta a punta con el servidor de referencia (2026-12-03, localhost:8770, cuentas de prueba):**
  - Acceso correcto da 200 y contraseña incorrecta 401; la dirección no cambia la identidad.
  - Sincronización, seguir en otro equipo y diálogo de conflicto con unión y respaldo.
  - Reintentos sin duplicar; eventos a nombre de otro alumno rechazados.
  - Entrega confirmada con recibo; los envíos sin conexión llegan tras reiniciar el servidor.
  - El docente de 3B ve, evalúa y abre la entrega exacta (hash ✓); el de 3C recibe 403.
  - El alumno ve la evaluación del docente en su reporte.
- **Pruebas automáticas de la simulación (2026-12-02): 10 de 10.**
  1. Un nutriente agotado detiene el crecimiento en los dos modelos.
  2. Las funciones físicas son las mismas.
  3. Misma lectura, misma decisión: 360 ciclos de 10 s y 0 diferencias.
  4. Un programa aprobado mantiene la humedad entre 40 y 80 % el 100 % del tiempo en la maqueta y en el juego. Riega 1.20 L y 7.20 L, y la bomba nunca pasa de 5 min seguidos.
  5. y 6. Conservación del agua en el juego (48 h) y en la maqueta (3 días), con error menor a 10⁻¹² L.
  7. Pasos de 0.0064, 0.0256 y 0.25 h dan 16.94, 16.97 y 17.31 °C y un crecimiento de 0.175, 0.175 y 0.169.
  8. La misma semilla da el mismo experimento y otra semilla da otro.
  9. El riego queda bloqueado tras 3 fallas, con el sensor descompuesto y con el tanque vacío. El rearme funciona.
  10. Se recuperan el estado de las bombas y del azar.
- **Pruebas del 2026-12-02 (vista previa).**
  - Reto PLC:
    - las pruebas automáticas aprueban un programa correcto y fallan uno incompleto;
    - se completaron los 5 pasos desde la interfaz;
    - el código Arduino generado coincide con la escalera.
  - Tablero:
    - 9 módulos colocados y 8 de 8 pruebas, con el calefactor detectado como error;
    - 8 módulos en el gabinete 3D, con la luz piloto encendida al regar;
    - galería con HTML escapado.
  - Guardado seguro:
    - un guardado dañado, una excepción a la mitad y un guardado de otro alumno no se borran, dejan respaldo y avisan;
    - después de una excepción, `window.nube` queda restaurada y el juego queda en estado limpio.
  - Validación: dinero de $20 billones corregido, construcción y cultivo inventados descartados, pH 99 corregido a 10.
  - El Espacio en un `textarea` no pausa y en el juego sí.
  - «Nuevo juego» deja STEAM en la fase M, abre otra sesión de telemetría y hace un respaldo con la evidencia anterior.
  - Bloques: 0 se acepta, vacío usa el valor predeterminado y un negativo se ajusta a 0.
  - Al guardar: el aviso aparece si falla y se quita al guardar bien. Se conservan los eventos de evaluación aunque haya 700 riegos automáticos.
- **Pruebas del 2026-11-11 al 2026-11-30 (vista previa).**
  - Flujo completo de las 5 fases STEAM: 50 eventos de telemetría, 0 inválidos, sin pedidos a internet.
  - La barra inferior no se encima de 800 a 1 920 px.
  - Ritmo de crecimiento con fotosíntesis contra el modelo anterior: 9 cultivos, razón 1.02 (QUIÑONES GUTIERREZ y PEREZ GALLEGOS).
  - Guardar y recuperar: dinero, construcciones, plantas, suelo, fases STEAM y telemetría vuelven igual.
  - Modo profesor: no cambian el dinero, la hora ni el guardado al intentar construir, sembrar, acelerar o empezar un juego nuevo (PEREZ GALLEGOS).
  - Repetición 3D de la prueba de la fase T (216 muestras) con barra y etiqueta.
  - Minijuego de riego con bomba de 1.2 L/min: se forma charco con la tierra húmeda.
- **Prototipo físico.** Pruebas: Sin evidencia registrada.

## 11. Estado actual y plan siguiente

| Elemento | Estado al 2026-12-03 | Responsable |
|---|---|---|
| Invernadero Tycoon 3D · STEAM | Versión 2.6.0, artifact v31 publicado (privado) | RODRIGUEZ MATA |
| Reto PLC y tablero tipo homelab | Terminados (v28) | RODRIGUEZ MATA, HERNANDEZ SARDINA, PEREZ GALLEGOS y QUIÑONES GUTIERREZ |
| Guardado seguro y telemetría validada | Terminados (v29) | RODRIGUEZ MATA |
| Integración con la plataforma STEAM | Cliente y contrato terminados (v31); falta el lado del servidor en la plataforma de la escuela | RODRIGUEZ MATA |
| Evidencias y evaluación por criterios | Terminadas (v31, rúbricas 2.6) | QUIÑONES GUTIERREZ, PEREZ GALLEGOS y HERNANDEZ SARDINA |
| Coherencia maqueta–juego y pruebas automáticas | Terminadas (v30; 13 de 13 pruebas en la v31) | QUIÑONES GUTIERREZ, RODRIGUEZ MATA, PEREZ GALLEGOS y HERNANDEZ SARDINA |
| Física y simulación (suelo, CO₂, fotosíntesis, calor) | Terminada y calibrada | QUIÑONES GUTIERREZ |
| Gráficos (PBR, agua, condensación, LOD) | Terminados | HERNANDEZ SARDINA |
| Economía, mercado, tecnologías y dinero inicial de $200 | Terminados | PEREZ GALLEGOS |
| Fases STEAM, lecciones, reporte y modo profesor | Terminados | Los cuatro, por área |
| Programa Arduino | Escrito; sin evidencia de prueba en placa | RODRIGUEZ MATA |
| Prototipo físico | Trello: «Armar un prototipo piloto» completado; sin fotos ni registro | RODRIGUEZ MATA y HERNANDEZ SARDINA |
| Rúbrica STEAM, bitácora del estudiante, presentación y versión 2 | En proceso según Trello del 2026-11-03 | HERNANDEZ SARDINA, PEREZ GALLEGOS y los cuatro |
| Fichas imprimibles | Pendiente según Trello | Los cuatro |
| Servidor para reunir las partidas del grupo | Servidor de referencia solo para desarrollo (v31); el real depende de la plataforma | RODRIGUEZ MATA |

**Riesgos.**
- Todo el trabajo digital vive en una carpeta de la sesión, sin repositorio. Si se borra la sesión, se pierde.
- El artifact es privado: el grupo no puede abrirlo hasta que se comparta.
- Sin la plataforma conectada, lo guardado por cada alumno vive solo en su navegador, salvo que exporte el archivo .json.

**Plan de la siguiente semana.**

| Tarea | Responsable |
|---|---|
| Compartir el juego y probarlo con un grupo | RODRIGUEZ MATA |
| Fotos y medidas del prototipo físico; probar invernadero.ino en la placa | RODRIGUEZ MATA y HERNANDEZ SARDINA |
| Terminar la rúbrica STEAM | HERNANDEZ SARDINA |
| Terminar la bitácora del estudiante | PEREZ GALLEGOS |
| Fichas imprimibles de cada paso | QUIÑONES GUTIERREZ |
| Presentación final | Los cuatro |

## 12. Huecos de documentación

**Días sin actividad registrada en la sesión (27 días).** De ellos, 21 tienen trabajo fuera de la sesión **estimado** por el equipo (marcados «ESTIMADA») y 6 fueron de descanso según el equipo:
- 2026-10-29, 2026-10-30, 2026-10-31, 2026-11-01 y 2026-11-02;
- 2026-11-05, 2026-11-06, 2026-11-07 y 2026-11-08;
- del 2026-11-12 al 2026-11-29 (18 días).

**Días sin commits.** Los 39 días, porque no hay repositorio.

**Días documentados después.** Los 7 primeros días con actividad se reconstruyeron el 2026-11-10; la tarde del día 16 y los días 17, 36 y 37, el 2026-12-01; el día 38, el 2026-12-02 y el 2026-12-03; el día 39, el 2026-12-03.

**Datos faltantes.**
- Datos institucionales: docente, institución, materia y fechas oficiales.
- Evidencia (fotos, archivos o mensajes) del trabajo estimado de los 21 días marcados «ESTIMADA».
- Del equipo: horas de cada integrante (los roles y la rotación de PM se asignaron el 2026-12-01).
- Material de coordinación: chats y actas.
- Del prototipo físico: fotos, medidas y pruebas.
- De Trello: fechas de las tarjetas y las 11 tarjetas completadas que no se ven en la captura.
- Autoría de cada prompt en el registro (se asignó por áreas el 2026-12-01).
- Si se crearon las 12 tarjetas redactadas el 2026-10-28.
- Quién cambió el dinero inicial a $20 000 000 000 000 y cuándo.

**Contradicciones entre fuentes.**
1. El reporte del 2026-11-03 (sección 10.2, generado por la IA) lista como «Trabajo realizado por el equipo» cosas que la IA generó a partir de prompts del equipo: el programa de Arduino, las versiones digitales, el diario, la bitácora en PDF y el manual. Esta bitácora registra a cada integrante como responsable de su área (sección 3) y deja dicho qué se generó con IA.
2. El mismo reporte habla de «Nueve versiones del producto digital» y las numera del 1 al 9 en su propia tabla de etapas. El registro de publicaciones muestra otra forma de contar: 6 artifacts y 12 versiones del Tycoon a esa fecha. Las dos cifras usan criterios distintos; esta bitácora usa la del registro.
3. El mismo reporte dice «7 documentos técnicos y obtención de las 6 tesis». La carpeta tesis contiene 7 PDF. No hay evidencia de que el equipo leyera los documentos; la IA sí los leyó.
4. El reporte dice que QUIÑONES GUTIERREZ «reportó lo que había que mejorar» y que su investigación «alimenta» el juego. La tarjeta de Trello solo dice «Probar los simuladores» y no hay rastro de esa investigación en la sesión.
5. El reporte dice que la bitácora del estudiante (DG) «ya existe dentro del juego». El diario del juego es otro producto y lo generó la IA. La tarjeta sigue en proceso.
6. El archivo «Bitacora-Invernadero-STEAM.pdf» es el registro de una partida simulada de 17 días, no una bitácora del proyecto.

## 13. Guía para replicar desde cero

**Requisitos.**
- Una computadora con navegador moderno. Desde la v21 no hace falta internet: Babylon.js y las fuentes están en vendor/.
- Para la parte física, lo que menciona el código:
  - Arduino UNO;
  - sensor de humedad de suelo en A0;
  - DHT11 en el pin 2;
  - módulo relé en el pin 7;
  - bomba;
  - IDE de Arduino con la biblioteca «DHT sensor library» de Adafruit.
- Los valores eléctricos de la bomba y la fuente: Sin evidencia registrada.

**Pasos verificables.**
1. Copiar la carpeta invernadero.
2. Abrir index.html con doble clic, o en el aula ejecutar `py -m http.server 8765` en la carpeta y abrir http://localhost:8765. Verificación: aparece el terreno vacío con $200 y el tutorial.
3. Para identificar al alumno, agregar `?alumno=ID` a la dirección. Verificación: «STEAM → Registro» muestra ese ID.
4. Modo profesor: abrir `index.html?profesor=1&alumno=ID` en la misma computadora. Verificación: aparece el aviso morado de solo lectura y el reporte del alumno.
5. Arduino:
   1. Instalar la biblioteca DHT.
   2. Abrir invernadero.ino.
   3. Medir los valores SECO y MOJADO del sensor propio y cambiarlos en el código (520 y 260 son de ejemplo).
   4. Cargar el programa.
   5. Abrir el monitor serie a 9600. Verificación: imprime la lectura, la humedad, la temperatura y el estado de la bomba cada 2 s.
6. Publicar en línea: no hay hosting propio. El artifact de claude.ai es privado hasta que se comparte.

**Errores frecuentes.**
- Si el navegador bloquea la textura de ambiente al abrir con doble clic, el juego usa el cielo como respaldo; con el servidor local no pasa.
- Si la bomba funciona al revés, hay que cambiar LOW por HIGH en RELE_ENCENDIDO, como indica el comentario del código.

**Estimación de tiempo:** no hay base real; no se estima.

## 14. Recursos de terceros y créditos

| Recurso | Fuente | Licencia |
|---|---|---|
| Babylon.js 9.31.3 y babylonjs-materials 9.31.3 (antes 7.0.0 por CDN) | babylonjs.com; copia local en vendor/babylon | Apache 2.0 |
| environmentSpecular.env | Recursos oficiales de Babylon.js | Apache 2.0 |
| earcut 2.2.4 | Mapbox, vía jsDelivr | ISC |
| Fuentes Baloo 2, Atkinson Hyperlegible, JetBrains Mono (Fontsource 5.3.0; antes Google Fonts) | vendor/fuentes | SIL Open Font License |
| DHT sensor library | Adafruit | MIT |
| reportlab, pypdfium2, python-docx | PyPI | Licencias de cada proyecto (no verificadas una por una) |
| Reels de referencia: «Write your first PLC Program (5 Steps)» (codeplc1) y homelab (kshitiz.kamal), Instagram, noviembre de 2026 | Solo se usó la idea del texto de cada publicación; no se copió contenido | Derechos de sus autores |
| Claude (Anthropic) | Generó el código, los documentos y esta bitácora a partir de prompts del equipo, con revisión de cada responsable | Términos de servicio de Anthropic |
| FAO-56 (Allen et al., 1998), Priestley y Taylor (1972), ASABE EP406.4, Horton (1940) | Modelos de la física del juego (js/fisica.js) | Citas en el código y el README |
| 7 documentos técnicos de la carpeta tesis | Aportados por el equipo el 2026-11-03; ver el anexo H | Derechos de sus autores |
| Fondo de la captura de Trello | Imagen de fondo del tablero | No se usa en los entregables |

## 15. Anexos

### Anexo A · Línea de tiempo de commits

No hay commits. En su lugar, esta es la línea de tiempo de publicaciones registrada:

| Fecha y hora | Artifact | Versión | Etiqueta |
|---|---|---|---|
| 10-26 12:38 | Demo de armado (index.html) | 1 | — |
| 10-26 12:53 | Tycoon inicial (tycoon.html) | 1 | — |
| 10-26 13:11 | Simulador | 1 | — |
| 10-27 13:31 | Armado 3D | 1 | — |
| 10-27 13:56 | Interactivo | 1 | — |
| 10-27 14:13 | Invernadero Tycoon 3D | 1 | — |
| 11-03 08:30 | Invernadero Tycoon 3D | 2 | — |
| 11-03 09:24 | Invernadero Tycoon 3D | 3 | — |
| 11-03 09:35 | Invernadero Tycoon 3D | 4 | Tiempo más lento |
| 11-03 09:40 | Invernadero Tycoon 3D | 5 | Menú sin encimarse |
| 11-03 09:56 | Invernadero Tycoon 3D | 6 | Arreglo de dinero y plaguicida |
| 11-03 11:57 | Invernadero Tycoon 3D | 7 | Balance, tutorial y alertas |
| 11-03 12:04 | Invernadero Tycoon 3D | 8 | Terreno vacío y riego con tanque |
| 11-03 12:34 | Invernadero Tycoon 3D | 9 | Economía rebalanceada |
| 11-03 13:30 | Invernadero Tycoon 3D | 10 | Diario, créditos y pulido UX |
| 11-03 13:34 | Invernadero Tycoon 3D | 11 | Bitácora en PDF |
| 11-03 13:55 | Invernadero Tycoon 3D | 12 | Sin botón de PDF |
| 11-09 12:42 | Invernadero Tycoon 3D | 13 | Fase 1: minijuegos |
| 11-09 12:54 | Invernadero Tycoon 3D | 14 | Fase 2: clima y estaciones |
| 11-09 13:03 | Invernadero Tycoon 3D | 15 | Fase 3: cultivos y mutantes |
| 11-09 13:09 | Invernadero Tycoon 3D | 16 | Fase 4: pedidos y mejoras |
| 11-09 13:18 | Invernadero Tycoon 3D | 17 | Fase 5: dron físico y decoración |
| 11-09 13:34 | Invernadero Tycoon 3D | 18 | Juegazo paso 1: niveles y 50 plantas |
| 11-10 11:43 | Invernadero Tycoon 3D | 19 | Paso 2: 66 construcciones y 51 tecnologías |
| 11-10 13:19 | Invernadero Tycoon 3D | 20 | Paso 3: mercado dinámico y bodega |
| 11-11 08:11 | Invernadero Tycoon 3D | 21 | Versión final modular con STEAM |
| 11-11 08:18 | Invernadero Tycoon 3D | 22 | STEAM sin bloquear el juego |
| 11-11 08:22 | Invernadero Tycoon 3D | 23 | El diario ya no tapa STEAM |
| 11-11 12:34 | Invernadero Tycoon 3D | 24 | Paso 5.1: física, gráficos y guardado |
| 11-11 12:35 | Invernadero Tycoon 3D | 25 | Quita la esfera fantasma |
| 11-30 12:40 | Invernadero Tycoon 3D | 26 | Reporte, modo profesor y 3D interactivo |
| 12-01 13:24 | Invernadero Tycoon 3D | 27 | Dinero inicial $200 |
| 12-02 12:44 | Invernadero Tycoon 3D | 28 | Reto PLC y tablero tipo homelab |
| 12-02 12:58 | Invernadero Tycoon 3D | 29 | Guardado seguro y telemetría validada |
| 12-02 22:29 | Invernadero Tycoon 3D | 30 | Maqueta y juego coherentes |
| 12-03 18:46 | Invernadero Tycoon 3D | 31 | Evidencias, evaluación y plataforma |

### Anexo B · Versiones del producto

Las versiones v1 a v27 del Invernadero Tycoon 3D están en el anexo A. Versiones internas del manifest: 2.0.0 (v21), 2.1.0 (v24) y 2.2.0 (v26). Los respaldos locales de versiones viejas (v2, v3, «Proyecto beta» y publicar/) se mandaron a la Papelera el 2026-11-11 al dejar el Tycoon como única versión.

### Anexo C · Matriz tarea × persona

R = responsable; A = apoyo. Asignado por el equipo el 2026-12-01. La columna IA marca lo que se generó con IA.

| Tarea | QUIÑONES G. (AQ) | HERNANDEZ S. (C) | PEREZ G. (DG) | RODRIGUEZ M. (BR) | IA |
|---|---|---|---|---|---|
| Prompt inicial y coordinación de la sesión | | | | R | |
| Tablero de Trello (12 tarjetas) | A | A | A | R | |
| Armar un prototipo piloto (Trello) | | R | | R | |
| Definir módulos y funcionalidades (Trello) | | R | | R | |
| Probar los simuladores (Trello) | R | | | | |
| Investigar fertilizantes (Trello) | R | | | | |
| Reunir los 7 documentos técnicos | R | | | | |
| Programa de Arduino UNO | | | | R | X |
| Pruebas de juego y reportes de errores (11-03) | A | | R | | |
| Rebalanceo de la economía | | | R | | X |
| Documento UX/UI (17 puntos, 2 versiones) | | R | | | X |
| Interfaz: menú, burbujas, barra, créditos | | R | | | X |
| Minijuegos, estaciones, mutantes, pedidos, dron (11-09) | A | A | R | | X |
| 50 plantas y sus rangos | R | | A | | X |
| 66 construcciones y zonas 3D (paso 2) | | R | A | | X |
| 51 tecnologías (paso 2) | | | R | | X |
| Mercado, bodega y eventos (paso 3) | | | R | | X |
| Contratos .json y esquema de telemetría | A | A | A | R | X |
| Babylon 9 local y módulos | | | | R | X |
| Lecciones L1–L6 | R (L2, L3) | R (L6) | R (L1, L4) | R (L5) | X |
| Fase M · Matemáticas | | | R | | X |
| Fase S · Ciencia | R | | | | X |
| Fase E · Ingeniería | | A | R | | X |
| Fase T · Tecnología (bloques) | | | | R | X |
| Fase A · Arte y diseño | | R | | | X |
| Física 5.1: suelo, CO₂, fotosíntesis, infrarrojo | R | | A | | X |
| Gráficos 5.1: PBR, agua, condensación, LOD | | R | | | X |
| Telemetría, autoguardado, modo profesor, exportar e importar | | | A | R | X |
| Reporte del alumno | R | R | | A | X |
| Simulación 3D interactiva | A | R | R | A | X |
| Rúbrica STEAM (Trello, en proceso) | | R | | | |
| Bitácora del estudiante (Trello, en proceso) | | | R | | |
| Reto PLC en 5 pasos (12-02) | | A | | R | X |
| Tablero homelab: cálculos eléctricos (12-02) | R | | R | | X |
| Tablero 3D y galería (12-02) | | R | | | X |
| Revisión de código y guardado seguro (12-02) | A | | A | R | X |
| Pruebas de los 15 puntos (12-02) | | R | R | | |
| Coherencia de la simulación: física compartida y balance de agua (12-02) | R | | A | | X |
| Riego cada 10 s, protección con bloqueo e invernadero.ino (12-02) | | | | R | X |
| Azar con semilla y pruebas automáticas (12-02) | | A | R | | X |
| Plataforma: sesión, sincronización, cola, entregas y servidor de referencia (12-03) | | | | R | X |
| Evidencias, explicaciones y rúbricas 2.6 (12-03) | R | R | R | | X |
| Pruebas 11 a 13 y de punta a punta (12-03) | | R | R | A | X |
| Bitácora del proyecto (este documento) | A | A | A | R | X |
| Presentación, versión 2 y fichas (Trello) | R | R | R | R | |

### Anexo D · Glosario

- **Artifact:** página publicada en claude.ai con historial de versiones.
- **CDN:** servidor público desde el que se cargan bibliotecas.
- **DHT11:** sensor de temperatura y humedad del aire.
- **MIP:** manejo integrado de plagas.
- **PM:** Project Manager.
- **Relé:** interruptor eléctrico que controla la bomba desde el Arduino.
- **Tycoon:** género de juego de gestión económica.
- **XP:** puntos de experiencia del jugador.

### Anexo E · Índice de archivos

Estado al 2026-12-01, carpeta invernadero. Los archivos de antes del 2026-11-11 (páginas sueltas, respaldos, «Proyecto beta» y publicar/) se mandaron a la Papelera ese día.

| Archivo | Tamaño (bytes) | Modificado | Responsable |
|---|---|---|---|
| index.html | — | 2026-11-30 | RODRIGUEZ MATA (IA) |
| css/juego.css | — | 2026-11-30 | HERNANDEZ SARDINA (IA) |
| js/configuracion.js (50 plantas, construcciones, tecnologías, mercado) | 72 570 | 2026-12-01 13:24 | PEREZ GALLEGOS (IA) |
| js/fisica.js (calor, infrarrojo, suelo, CO₂, fotosíntesis) | 20 114 | 2026-11-11 12:31 | QUIÑONES GUTIERREZ (IA) |
| js/simulacion.js (clima, riego, plantas, plagas, dron) | 50 777 | 2026-11-11 12:21 | QUIÑONES GUTIERREZ (IA) |
| js/escena.js y js/piezas.js (escena 3D, plantas) | 44 390 y 36 782 | 2026-11-11 | HERNANDEZ SARDINA (IA) |
| js/graficos.js (agua, condensación, rendimiento) | 10 032 | 2026-11-30 12:37 | HERNANDEZ SARDINA (IA) |
| js/mercado.js, js/progreso.js, js/construccion.js | 15 019, 13 278 y 29 782 | 2026-11-11 | PEREZ GALLEGOS (IA) |
| js/steam.js (5 fases, lecciones, reporte) | 50 873 | 2026-11-30 12:31 | RODRIGUEZ MATA (IA) |
| js/banco.js (maqueta y bloques) | 19 433 | 2026-11-11 11:57 | RODRIGUEZ MATA (IA) |
| js/telemetria.js y js/guardado.js | 2 603 y 14 782 | 2026-11-11 y 2026-11-30 | RODRIGUEZ MATA (IA) |
| js/laboratorio.js (3D interactivo) | 13 562 | 2026-11-30 12:38 | PEREZ GALLEGOS y HERNANDEZ SARDINA (IA) |
| js/interfaz.js, js/decoracion.js, js/reglas.js, js/nucleo.js, js/app.js | — | 2026-11-11 a 2026-11-30 | HERNANDEZ SARDINA y RODRIGUEZ MATA (IA) |
| js/datos.js (generado de los .json) | 56 277 | 2026-11-30 12:39 | RODRIGUEZ MATA (IA) |
| manifest.json, lecciones.json, objectives.json, rubrics.json, telemetry.schema.json, datos/pasos.json | — | 2026-11-11 a 2026-11-30 | Los cuatro (IA) |
| arduino/invernadero.ino | 2 809 | 2026-10-26 | RODRIGUEZ MATA (IA) |
| vendor/ (Babylon 9.31.3 y fuentes) | — | 2026-11-11 | RODRIGUEZ MATA |
| docs/ (reporte, manual, UX/UI, fuentes técnicas) | — | 2026-11-03 a 2026-11-04 | QUIÑONES GUTIERREZ y HERNANDEZ SARDINA (IA) |
| js/plc.js (reto PLC) | — | 2026-12-02 | RODRIGUEZ MATA (IA) |
| js/tablero.js (tablero homelab, 3D y galería) | — | 2026-12-02 | HERNANDEZ SARDINA y PEREZ GALLEGOS (IA) |
| js/guardado.js y js/telemetria.js (guardado seguro y validación) | — | 2026-12-02 | RODRIGUEZ MATA (IA) |
| js/pruebas.js (13 pruebas automáticas) | — | 2026-12-03 | PEREZ GALLEGOS (IA) |
| js/evidencias.js (hipótesis, experimentos, explicaciones, aprendizajes y evaluación) | — | 2026-12-03 | HERNANDEZ SARDINA y QUIÑONES GUTIERREZ (IA) |
| js/plataforma.js y config/plataforma.js (cliente de la plataforma) | — | 2026-12-03 | RODRIGUEZ MATA (IA) |
| herramientas/servidor_plataforma.py y login.html (servidor de referencia) | — | 2026-12-03 | RODRIGUEZ MATA (IA) |
| docs/integracion-plataforma.md y contratos/guardado-proyecto.schema.json | — | 2026-12-03 | RODRIGUEZ MATA (IA) |
| arduino/invernadero.ino (protección con bloqueo y rearme) | — | 2026-12-02 | RODRIGUEZ MATA (IA) |
| docs/bitacora/ (esta bitácora) | — | 2026-12-03 | RODRIGUEZ MATA (IA) |

### Anexo F · Tablas de horas

No hay registros de horas. Sin evidencia registrada. No se estiman.

### Anexo G · Entregables y ubicación

Todos están en la carpeta invernadero:
- **Juego:** index.html con css/, js/ y vendor/ (versión 2.2.0) y el artifact Tycoon v27.
- **Contratos:** manifest.json, lecciones.json, objectives.json, rubrics.json y telemetry.schema.json.
- **Código físico:** arduino/invernadero.ino.
- **PDF:** Reporte, Manual y Bitácora de juego.
- **Word:** Documento UX/UI, versiones 1 y 2.
- **Esta bitácora:** carpeta docs/bitacora (BITACORA_GENERAL.md, AVANCE_DIA1–39.md, .tex y .pdf).

### Anexo H · Fuentes técnicas

Esta bitácora no usa cifras técnicas externas. Los únicos datos técnicos son los valores del propio código (pines, umbrales, tiempos), y su fuente es invernadero.ino.

Los documentos técnicos aportados por el equipo se identifican aquí solo por nombre de archivo. Título, autor y año completos: no verificados en esta bitácora.
- 4577.pdf
- 978-987-688-311-5.pdf
- guiadeinvernaderos.pdf
- INIA_2020_construcción_invernaderos_polietileno_cubierta_policarbonato.pdf
- libro-construccic3b3n-de-un-invernadero-de-octavio-barrios-capdeville.pdf
- MANUAL_PARA_EL_BUEN_USO_Y_MANEJO_DE_PLAGUICIDAS_EN_CAMPO.pdf
- N° 321 (p. 121-158).pdf

### Anexo I · Registro de auditoría (2026-11-10; actualizado el 2026-12-01)

Cada cifra se volvió a medir contra su fuente. Esto es lo que se corrigió:

| Afirmación del borrador | Fuente revisada | Corrección |
|---|---|---|
| 30 archivos en la carpeta | Listado de archivos | Son 31 (14 en la raíz, 6 en Proyecto beta, 7 en tesis y 4 en publicar) |
| Cita literal en inglés sobre aprobar fases | Registro de la sesión | No se encontró el texto exacto; se cambió por un resumen |
| Causa del drenaje del plaguicida: «cobro dentro del ciclo» | Reporte del 11-03 | Sin respaldo. La causa registrada es un cargo de $60 sin equipo de protección |
| «No se encontró ningún conteo que dé 9 versiones» | Reporte del 11-03 | Falso: el reporte tiene su propia tabla de 9 etapas. Se reescribió como diferencia de criterio |
| 50 plantas verificadas en plantas_calc.py | Juego final | Ese script valida su propia lista. Se contó en el juego: 50 plantas, 10 por categoría |
| Iniciales DG y C confirmadas por el equipo | Pregunta del 11-03 | El equipo eligió una opción cuyo nombre solo menciona AQ y BR; DG y C venían en la descripción. Se aclaró en la sección 3 |
| Bucle del generador de bitácoras diarias | Carpeta bitacora | Escribió archivos repetidos por un error de la IA; se borró la carpeta y se regeneró (16 archivos) |
| Fechas de publicación v19 a v27 (2026-12-01) | Historial de publicaciones del registro | Se tomaron del registro y se pasaron a UTC-6 |
| Valor del dinero inicial antes de $20 000 000 000 000 (2026-12-01) | Registro de la sesión | El último valor anterior era $200 |
| Contenido de los reels de Instagram (2026-12-02) | Páginas /reel/ leídas por la IA | Solo texto de la publicación y comentarios; los videos no se vieron |
| Hora de la revisión de coherencia y de la v30 (2026-12-03) | Registro de la sesión | 2026-12-02 22:18 y 22:29 (UTC-6): van en el día 38 |
| Responsables de las tareas S6-33 a S6-39 (2026-12-03) | Áreas asignadas el 2026-12-01 | El prompt no nombra responsables; se asignaron por área STEAM. Todo el código lo generó la IA |
