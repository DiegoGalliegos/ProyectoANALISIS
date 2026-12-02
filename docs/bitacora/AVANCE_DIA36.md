# Bitácora de Avance – Día 36 (Semana 6, Día 1)

Fecha: lunes 30 de noviembre de 2026 (2026-11-30)
Estado: RECONSTRUIDA
Versión del producto: Artifact Tycoon v26; versión 2.2.0

> Nota de transparencia: esta bitácora se reconstruyó el 2026-12-01 a partir del registro de la sesión de IA (fecha y hora de cada mensaje) y del historial de versiones publicadas. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas. Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

Ventana con mensajes en la sesión (UTC-6): 12:22 – 12:40. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

El equipo volvió a pegar sus dos listas de pendientes y pidió hacer lo que faltara. Lo nuevo fue:
- el reporte del alumno con las cinco dimensiones S, T, E, A y M;
- el modo profesor de solo lectura;
- un guardado por alumno, con exportar e importar la partida;
- la simulación 3D interactiva: equipo tocable y repetición de las pruebas sobre la maceta.

## 2. Tareas del día

| Código | Tarea | Responsable | Estado | Entregable o nota |
|---|---|---|---|---|
| S6-01 | Revisar las dos listas de pendientes contra lo ya hecho | RODRIGUEZ MATA | Completado | — |
| S6-02 | Reporte del alumno: 8 pasos con su razón S·T·E·A·M y evidencia; imprimir y descargar | HERNANDEZ SARDINA y QUIÑONES GUTIERREZ; generado con IA | Completado | — |
| S6-03 | Modo profesor de solo lectura (?profesor=1&alumno=ID) | RODRIGUEZ MATA; generado con IA | Completado | — |
| S6-04 | Guardado por alumno, exportar e importar la partida (.json) | RODRIGUEZ MATA; generado con IA | Completado | — |
| S6-05 | Equipo tocable en 3D: sensor YL-69, pantallas, bomba y calefactor | RODRIGUEZ MATA y QUIÑONES GUTIERREZ; generado con IA | Completado | — |
| S6-06 | Repetición 3D de la prueba de la fase T y del día de prueba de la fase A | PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado | — |
| S6-07 | Probar el modo profesor: no cambia dinero, hora ni guardado | PEREZ GALLEGOS | Completado | — |

## 3. Decisiones tomadas

- Cada alumno tiene su propio guardado según `?alumno=ID` (RODRIGUEZ MATA).
- El modo profesor no guarda nada y bloquea toda acción que cambie la partida (RODRIGUEZ MATA).
- La repetición 3D se hace sobre la maceta 1 del invernadero, con una planta de prueba (PEREZ GALLEGOS y HERNANDEZ SARDINA).
- No se hizo un servidor para reunir las partidas: hoy viven en el navegador o en el archivo .json.

## 4. Problemas y soluciones

- El botón «Ver la prueba en 3D» no respondía. Un atributo `data-st-3d` no se puede leer con dataset.st3d (el «3» no pasa a camelCase). Se leyó con getAttribute.
- El plástico de policarbonato no dejaba ver la maceta en la repetición. Se esconde la cubierta mientras dura.
- Las nubes de polvo de cada construcción salían al recuperar la partida. Se apagan durante la reconstrucción.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git.
- Publicaciones del día en el anexo A de la bitácora general.

## 6. Pendientes para el siguiente día

- Compartir el juego con el grupo.
- Revisar el dinero inicial (estaba en un valor de prueba).
