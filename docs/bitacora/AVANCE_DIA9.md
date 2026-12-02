# Bitácora de Avance – Día 9 (Semana 2, Día 2)

Fecha: martes 3 de noviembre de 2026 (2026-11-03)  
Estado: RECONSTRUIDA  
Versión del producto: Artifact Tycoon v2 → v12

> Nota de transparencia: Esta bitácora se reconstruyó el 2026-11-10 a partir de estas fuentes: el registro de la sesión de IA (archivo .jsonl con fecha y hora de cada mensaje), las fechas de los archivos del proyecto y el historial de versiones de los artifacts publicados. No se escribió en su día. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas.

Ventana con mensajes en la sesión (UTC-6): 08:20 – 14:13. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

Día con más actividad registrada: 21 mensajes del equipo, 298 llamadas de herramientas de la IA y 11 publicaciones del juego. El juego pasó de la v2 a la v12: mecánicas avanzadas, uso de 7 documentos técnicos, corrección de errores reportados por el equipo en sus pruebas, rebalanceo de la economía, diario y créditos. También se generaron tres PDF: una partida simulada, el reporte del proyecto y el manual.

## 2. Tareas del día

> Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

| Código | Tarea | Responsable | Estado | Entregable |
|---|---|---|---|---|
| S2-01 | Versión avanzada: día/noche, fertilizante, ahogo, plagas, expansión a 8 macetas, dron | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v2 08:30; respaldo invernadero-tycoon-v2.html |
| S2-02 | Conseguir 7 documentos técnicos (PDF) y adjuntarlos a la sesión | QUIÑONES GUTIERREZ | Completado | Fechas de modificación 08:44–08:52; adjuntos a las 08:54 |
| S2-03 | v3: menú radial, clima, manejo integrado de plagas, suelo y Arduino | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | Artifact v3 09:24 |
| S2-04 | Día de juego de 2.5 minutos a velocidad 1× | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v4 09:35 |
| S2-05 | El menú de la maceta ya no tapa los datos | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado | Artifact v5 09:40 |
| S2-06 | Probar la economía y los plaguicidas y reportar 2 errores | PEREZ GALLEGOS | Completado | Prompt de las 09:49: «I am testing the economy and pesticide mechanics» |
| S2-07 | Corregir el dinero negativo y el cobro repetido del plaguicida | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v6 09:56 |
| S2-08 | Prueba de juego: reportar el desbalance de dinero y de desastres | PEREZ GALLEGOS y QUIÑONES GUTIERREZ | Completado | Prompt de las 11:49: «During playtesting, I noticed…» |
| S2-09 | Balance: $200 iniciales, tutorial, 3 días de gracia, cuenta regresiva | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v7 11:57; respaldo invernadero-tycoon-v3.html |
| S2-10 | Terreno vacío al inicio y riego solo con tanque | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado | Artifact v8 12:04 |
| S2-11 | Rebalanceo de la economía y apoyo de emergencia | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | Artifact v9 12:34 |
| S2-12 | Diario en español, créditos del equipo y pulido de interfaz | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado | Artifact v10 13:30 |
| S2-13 | Exportar la bitácora del juego a PDF con jsPDF | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Revertido (ver S2-16) | Artifact v11 13:34 |
| S2-14 | Comparar Trello contra lo entregado (con captura del tablero) | RODRIGUEZ MATA | Completado | Captura de las 13:36 |
| S2-15 | PDF «Bitácora de Juego» de una partida simulada de 17 días | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | Bitacora-Invernadero-STEAM.pdf (6 páginas) |
| S2-16 | Quitar el PDF del juego | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado | Artifact v12 13:55 |
| S2-17 | Asignar las iniciales de Trello a los integrantes | Los cuatro integrantes | Completado | Respuesta de las 13:56 |
| S2-18 | Reporte del proyecto y manual del invernadero en PDF | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | Reporte (15 páginas) 14:07; Manual (18 páginas) 14:12 |

## 3. Decisiones tomadas

- Revertida: el juego arrancaba con un cimiento y una maceta (v7). A las 12:01 el equipo pidió terreno vacío (v8).
- Revertida: el PDF se exportaba desde el juego (v11). El equipo escribió «pero no debe de estar en el juego solo dame el pdf y ya» y «Sí, quítalo» (v12).
- Asignación de iniciales: la IA propuso AQ = QUIÑONES GUTIERREZ, BR = RODRIGUEZ MATA, DG = PEREZ GALLEGOS y C = HERNANDEZ SARDINA, y el equipo eligió esa opción.

## 4. Problemas y soluciones

- Dinero negativo y cobro repetido del plaguicida (los reportó el equipo). Se corrigió con un solo punto de pago que valida el saldo (v6).
- Economía en quiebra continua (la reportó el equipo). Se resolvió con ventas mejor pagadas y apoyo de emergencia. En una simulación de 12 días de la IA, el dinero pasó de $75 a $306 (v9).
- El juego empezaba con piezas ya construidas y dejaba regar sin tanque (lo reportó el equipo). Se corrigió en la v8.
- Tres solicitudes interrumpidas entre las 11:15 y las 11:23 al preguntar por la ubicación de los archivos.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git; Sin evidencia registrada.
- Artifact Tycoon versiones 2 a 12 (08:30–13:55).
- Archivos: invernadero-tycoon-v2.html (08:58), invernadero-tycoon-v3.html (11:54), Bitacora-Invernadero-STEAM.pdf (13:53), Reporte-Proyecto-Invernadero-STEAM.pdf y Manual-Invernadero-STEAM.pdf (14:13).
- 7 PDF de la carpeta Proyecto beta/tesis con fecha de modificación de este día.
- Captura del tablero de Trello: Pendientes 1, En proceso 4, Completados 15.

## 6. Pendientes para el siguiente día

- Documento UX/UI (se pidió el 2026-11-04).
