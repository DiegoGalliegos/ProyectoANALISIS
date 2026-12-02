# Bitácora de Avance – Día 1 (Semana 1, Día 1)

Fecha: lunes 26 de octubre de 2026 (2026-10-26)  
Estado: RECONSTRUIDA  
Versión del producto: Artifacts v1: demo de armado, Tycoon inicial y simulador (sin número x.y.z)

> Nota de transparencia: Esta bitácora se reconstruyó el 2026-11-10 a partir de estas fuentes: el registro de la sesión de IA (archivo .jsonl con fecha y hora de cada mensaje), las fechas de los archivos del proyecto y el historial de versiones de los artifacts publicados. No se escribió en su día. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas.

Ventana con mensajes en la sesión (UTC-6): 12:14 – 13:11. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

Arranque del proyecto en la sesión de IA. El equipo pegó el primer prompt (requerimientos y demo del invernadero automatizado) y respondió tres preguntas de aclaración: demo web 3D con guía física, nivel primaria y secundaria, placa Arduino UNO. La IA generó y publicó tres páginas web y el programa de riego para Arduino UNO. El programa no se probó en una placa real (lo dice el cierre de la IA de las 12:38).

## 2. Tareas del día

> Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

| Código | Tarea | Responsable | Estado | Entregable |
|---|---|---|---|---|
| S1-01 | Prompt inicial: requerimientos del cliente y demo del invernadero | RODRIGUEZ MATA | Completado | Prompt de las 12:14 (pegado) |
| S1-02 | Responder 3 preguntas de aclaración (tipo de demo, nivel, placa) | Los cuatro integrantes | Completado | Respuestas de las 12:15 |
| S1-03 | Demo 3D de armado en 8 pasos con justificación STEAM y simulador de riego | HERNANDEZ SARDINA (prompt, revisión y prueba); generado con IA | Completado | index.html (956 líneas); artifact v1 12:38 |
| S1-04 | Programa de riego para Arduino UNO | RODRIGUEZ MATA (prompt y revisión); generado con IA | Completado sin probar en placa | invernadero.ino (65 líneas) |
| S1-05 | Juego «Invernadero Tycoon», primera versión (terrenos, mercado, 10 misiones) | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | tycoon.html (835 líneas); artifact v1 12:53 |
| S1-06 | Simulador realista a pantalla completa | QUIÑONES GUTIERREZ (prompt, revisión y prueba); generado con IA | Completado | simulador.html (1 340 líneas); artifact v1 13:11 |

## 3. Decisiones tomadas

- Demo «Web 3D + guía física», nivel «Ambos (primaria y secundaria)» y placa «Arduino UNO». Decidió el equipo eligiendo entre opciones que propuso la IA (12:15).
- El prompt indica que el proyecto «originalmente era un avión» y cambió a invernadero automatizado. Quién tomó esa decisión y cuándo: Sin evidencia registrada.

## 4. Problemas y soluciones

- Ninguno registrado en la sesión.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git; Sin evidencia registrada.
- Archivos: index.html, invernadero.ino (12:32), tycoon.html (12:52), simulador.html (13:10).
- Artifacts publicados: demo (12:38), Tycoon inicial (12:53), simulador (13:11).
- Mensajes literales del equipo: «crea un simmulador tycoon osea bien chido» (12:42); «osea un simulador lo mas realista posible osea no quiero nada abajo solo el simulador» (12:54).

## 6. Pendientes para el siguiente día

- Probar invernadero.ino en una placa real (la IA lo dejó sin probar).
- Jugar una partida larga del Tycoon.
