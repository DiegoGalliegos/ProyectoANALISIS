# Bitácora de Avance – Día 39 (Semana 6, Día 4)

Fecha: jueves 3 de diciembre de 2026 (2026-12-03)
Estado: RECONSTRUIDA
Versión del producto: Artifact Tycoon v30 → v31 (2.5.0 → 2.6.0)

> Nota de transparencia: esta bitácora se reconstruyó a partir del registro de la sesión de IA y del historial de versiones publicadas. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas. Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

Ventana con mensajes en la sesión (UTC-6): 18:18 – 18:47. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

El equipo pidió agregar a la bitácora la revisión de coherencia de la simulación de la noche anterior. Después trajo 20 puntos para conectar el juego con la plataforma STEAM de la escuela y para evaluar con evidencias, ampliando las rúbricas y el módulo STEAM en lugar de reemplazarlos:
- **Plataforma:** identidad desde la sesión, guardado central con revisión, cola sin duplicados, entregas con recibo y un servidor de referencia para probar todo.
- **Evaluación:** hipótesis antes de probar, cuaderno de experimentos, comparación de dos experimentos, explicaciones por criterio, clases de error en la fase M, lecciones aprendidas y evaluación del docente por criterio.

## 2. Tareas del día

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

## 3. Decisiones tomadas

- Registrar en el día 38 el trabajo de la noche, según la hora del registro.
- La identidad sale de la sesión de la plataforma y el servidor autoriza al docente (RODRIGUEZ MATA).
- Guardado local como respaldo y copia central con revisión; en un conflicto decide el alumno y las evidencias se juntan (RODRIGUEZ MATA).
- Entregas inmutables con hash y recibo (RODRIGUEZ MATA).
- Evaluar por criterios con evidencia: 80 caracteres ya no aprueban y no hay descriptores por número de intentos (PEREZ GALLEGOS y HERNANDEZ SARDINA).
- Clases de error en la fase M; los errores de interfaz no cuentan como intento (PEREZ GALLEGOS).

## 4. Problemas y soluciones

**Problemas:**
- **Un evento de la telemetría llevaba el texto equivocado.** El temporizador leía una variable que se reescribía después. Ahora el valor se guarda antes.
- **El cuaderno no se actualizaba tras una prueba fallida.** Solo se redibujaba el resultado. Ahora se redibuja el panel completo.
- **La hoja de entrega fallaba si faltaba una fase.** Leía datos de M o S que no existían. Ahora lo revisa, y la entrega se hace antes de completar la fase.
- **Elegir «seguir con esta» perdía evidencias de la nube.** Ahora la copia de la nube queda de respaldo y sus evidencias se juntan.
- **Un docente no autorizado veía la copia local de un alumno.** Con plataforma, el docente ya no abre nada del navegador; solo lo que el servidor autoriza.
- **Al reiniciar el servidor de referencia se pierden las sesiones** (viven en memoria). La cola del juego reintenta y no pierde envíos; el servidor es solo para desarrollo.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git.
- Publicaciones del día en el anexo A de la bitácora general.

## 6. Pendientes para el siguiente día

- Que la escuela implemente el lado del servidor con el contrato (docs/integracion-plataforma.md).
- Que cada integrante pruebe su parte y corra las pruebas automáticas (?pruebas=1).
- Compartir el juego con el grupo.
