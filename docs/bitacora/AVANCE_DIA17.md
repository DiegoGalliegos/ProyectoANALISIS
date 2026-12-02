# Bitácora de Avance – Día 17 (Semana 3, Día 3)

Fecha: miércoles 11 de noviembre de 2026 (2026-11-11)
Estado: RECONSTRUIDA
Versión del producto: Artifact Tycoon v20 → v25; versión interna 2.0 → 2.1

> Nota de transparencia: esta bitácora se reconstruyó el 2026-12-01 a partir del registro de la sesión de IA (fecha y hora de cada mensaje) y del historial de versiones publicadas. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas. Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

Ventana con mensajes en la sesión (UTC-6): 07:14 – 12:35. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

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

## 2. Tareas del día

| Código | Tarea | Responsable | Estado | Entregable o nota |
|---|---|---|---|---|
| S3-16 | Lista de pendientes con casillas (contratos, sin internet, módulos, STEAM, telemetría, física) | RODRIGUEZ MATA | Completado | — |
| S3-17 | Archivos de contrato: manifest, lecciones (6 módulos × 4 preguntas), objetivos (11), rúbricas y esquema de telemetría (16 tipos) | RODRIGUEZ MATA; lecciones con QUIÑONES GUTIERREZ, PEREZ GALLEGOS y HERNANDEZ SARDINA; generado con IA | Completado | — |
| S3-18 | Babylon.js 9.31.3, cielo y fuentes dentro del proyecto (sin internet) | RODRIGUEZ MATA; generado con IA | Completado | — |
| S3-19 | Separar el juego en 17 módulos de js/ y dejar el Tycoon como única versión | RODRIGUEZ MATA; generado con IA | Completado | — |
| S3-20 | Borrar los archivos que ya no se usan (a la Papelera; se conservaron las tesis) | RODRIGUEZ MATA | Completado | — |
| S3-21 | Fase M: área de la maceta, lámina y segundos de bomba | PEREZ GALLEGOS; generado con IA | Completado | — |
| S3-22 | Fase S: cultivo, pH, N-P-K y enmiendas; lección L3 | QUIÑONES GUTIERREZ; generado con IA | Completado | — |
| S3-23 | Fase E: 6 piezas en orden con su justificación S·T·E·A·M | PEREZ GALLEGOS; generado con IA | Completado | — |
| S3-24 | Fase T: programación por bloques probada 3 días en la maqueta | RODRIGUEZ MATA; generado con IA | Completado | — |
| S3-25 | Fase A: día de prueba de 6 a 28 °C, justificación y ficha | HERNANDEZ SARDINA; generado con IA | Completado | — |
| S3-26 | Telemetría con eventos estandarizados y validados | RODRIGUEZ MATA; generado con IA | Completado | 50 eventos de prueba, 0 inválidos |
| S3-27 | Física 2.0: calor, ciclo del agua con condensación, riego en litros y N-P-K por separado | QUIÑONES GUTIERREZ; generado con IA | Completado | — |
| S3-28 | Decidir que las fases STEAM no bloqueen el juego | RODRIGUEZ MATA | Completado | v22 |
| S3-29 | Reportar con captura que el diario tapaba el botón STEAM; revisar el arreglo | HERNANDEZ SARDINA | Completado | v23 |
| S3-30 | Paso 5.1: suelo (Horton, charco, capacidad de campo, drenaje), bomba de 1.2 L/min, CO₂, fotosíntesis, infrarrojo y nueva salud | QUIÑONES GUTIERREZ; generado con IA | Completado | v24 |
| S3-31 | Probar que el crecimiento siga al mismo ritmo (9 cultivos: 1.02×) | QUIÑONES GUTIERREZ y PEREZ GALLEGOS | Completado | — |
| S3-32 | Agua del tanque con refracción y ondas, gotas en el techo, vaivén de hojas, LOD y modo celular | HERNANDEZ SARDINA; generado con IA | Completado | v24 |
| S3-33 | Autoguardado en el navegador | RODRIGUEZ MATA; generado con IA | Completado | v24 |
| S3-34 | Reportar con captura la esfera junto al cimiento; revisar el arreglo | PEREZ GALLEGOS | Completado | v25 |

## 3. Decisiones tomadas

- El Tycoon es la versión final y única; las demás páginas se mandaron a la Papelera (RODRIGUEZ MATA).
- Babylon.js 9.31.3 local en lugar de CDN, para usarlo sin internet (RODRIGUEZ MATA).
- Las fases STEAM quedan como apartado aparte y no bloquean el juego (RODRIGUEZ MATA).
- El crecimiento sale de la fotosíntesis, calibrada con el clima de las cuatro estaciones para no cambiar la economía (QUIÑONES GUTIERREZ).
- El guardado se deja para el paso 5.1, como pidió el equipo en la mañana.

## 4. Problemas y soluciones

- **Fases que bloqueaban el juego (v21).** Primero había que responder las preguntas. Se dejaron como apartado aparte (v22).
- **El diario tapaba el botón STEAM.** Se ajustó el ancho de la barra inferior (v23).
- **Invernadero demasiado caliente con las ventanas abiertas.** Se subieron las renovaciones de aire y se bajó la absorción del sol a 0.5.
- **Crecimiento 40 % más rápido con la fotosíntesis.** La primera calibración usaba solo días soleados. Se calibró con el clima de las cuatro estaciones y quedó en 1.02 veces.
- **Esfera de 1 m junto al cimiento (v25).** Con 0 gotas en el techo, el motor dibujaba la malla original. Ahora se apaga cuando no hay gotas.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git.
- Publicaciones del día en el anexo A de la bitácora general.

## 6. Pendientes para el siguiente día

- Reporte del alumno, modo profesor y simulación 3D interactiva.
