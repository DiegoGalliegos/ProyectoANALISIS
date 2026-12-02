# Bitácora de Avance – Día 15 (Semana 3, Día 1)

Fecha: lunes 9 de noviembre de 2026 (2026-11-09)  
Estado: RECONSTRUIDA  
Versión del producto: Artifact Tycoon v13 → v18

> Nota de transparencia: Esta bitácora se reconstruyó el 2026-11-10 a partir de estas fuentes: el registro de la sesión de IA (archivo .jsonl con fecha y hora de cada mensaje), las fechas de los archivos del proyecto y el historial de versiones de los artifacts publicados. No se escribió en su día. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas.

Ventana con mensajes en la sesión (UTC-6): 12:17 – 13:36 (carpeta 12:17; mensajes desde 12:32). Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

Antes del primer mensaje, alguien creó fuera de la sesión de IA la carpeta «Proyecto beta» con copias de los entregables y de los 7 documentos. Después el equipo pidió una mejora en 5 fases y el «paso 1» de una versión ampliada. La IA publicó seis versiones (v13 a v18): minijuegos, estaciones, cultivos especiales y mutantes, pedidos y mejoras, dron físico y decoración, y niveles con 50 plantas.

## 2. Tareas del día

> Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

| Código | Tarea | Responsable | Estado | Entregable |
|---|---|---|---|---|
| S3-01 | Crear la carpeta «Proyecto beta» con copias de entregables y documentos | PEREZ GALLEGOS | Completado | Carpeta creada 12:17; subcarpeta tesis 12:21 |
| S3-02 | Fase 1: minijuegos de riego y de caza de bichos | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v13 12:42 |
| S3-03 | Fase 2: estaciones y clima | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | Artifact v14 12:54 |
| S3-04 | Fase 3: cultivos especiales y semillas mutantes; corrección del error de sed | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | Artifact v15 13:03 |
| S3-05 | Fase 4: pedidos con reputación y árbol de mejoras | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v16 13:09 |
| S3-06 | Fase 5: dron físico con batería, decoración y colores de maceta | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado | Artifact v17 13:18 |
| S3-07 | Paso 1 del «juegazo»: niveles, XP, 50 plantas y tienda por pestañas | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v18 13:34; invernadero-tycoon.html (2 756 líneas) |
| S3-08 | Autorizar cada fase («Continue to Phase N») | RODRIGUEZ MATA | Completado | Mensajes de las 12:45, 12:55, 13:04 y 13:10 |
| S3-09 | Elegir el paso 2 | Los cuatro integrantes | Pendiente | Pregunta de las 13:36; sin respuesta antes del corte |

## 3. Decisiones tomadas

- Avanzar fase por fase con aprobación explícita. Lo pidió el equipo en el prompt de las 12:32.
- Clima de invierno: se bajó el descuento de temperatura de -7 a -5 °C porque las heladas eran demasiado fuertes en el juego. Lo decidió la IA en sus pruebas.

## 4. Problemas y soluciones

- Un comentario insertado por la IA borró dos claves del suelo. Por eso las hojas no se veían, no salía la burbuja de sed y las plantas no morían de sed. Se detectó al probar la Fase 3, se restauró la línea y se buscaron casos similares (no hubo).
- La nieve no se veía porque la textura de partículas no cargaba. Se resolvió con una textura propia.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git; Sin evidencia registrada.
- Artifact Tycoon versiones 13 a 18.
- Fechas de creación de la carpeta Proyecto beta (12:17–12:21).
- Scripts de cambio fase3.py, fase4.py, fase5.py, paso1.py y plantas_calc.py en la carpeta temporal de la sesión.

## 6. Pendientes para el siguiente día

- Decidir el paso 2 (la IA propuso construcción ampliada y árbol tecnológico).
