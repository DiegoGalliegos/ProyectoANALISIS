# Bitácora de Avance – Día 38 (Semana 6, Día 3)

Fecha: miércoles 2 de diciembre de 2026 (2026-12-02)
Estado: RECONSTRUIDA
Versión del producto: Artifact Tycoon v27 → v30 (2.3.0 → 2.5.0)

> Nota de transparencia: esta bitácora se reconstruyó a partir del registro de la sesión de IA y del historial de versiones publicadas. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas. Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

Ventana con mensajes en la sesión (UTC-6): 12:35 – 22:29. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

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

## 2. Tareas del día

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

## 3. Decisiones tomadas

- Tomar las dos ideas de los reels: el reto PLC y el tablero tipo homelab (los cuatro).
- Una partida que falla al abrirse se conserva con respaldo y aviso; nunca se borra (RODRIGUEZ MATA).
- Un archivo de otro alumno se abre con la identidad de ese alumno (RODRIGUEZ MATA).
- La telemetría valida tipos y rangos, y el reto PLC tiene su propio evento (RODRIGUEZ MATA y QUIÑONES GUTIERREZ).
- La maqueta y el juego comparten la física (FIS_COMUN) y la bomba (INV.riego); el programa corre cada 10 s (QUIÑONES GUTIERREZ y RODRIGUEZ MATA).
- Política de protección: 2 esperas de 30 min y bloqueo a la 3.ª falla, con rearme manual (RODRIGUEZ MATA).
- El azar de la simulación tiene semilla y se guarda (PEREZ GALLEGOS).

## 4. Problemas y soluciones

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

**Problemasde la noche:**
- **El agua de la condensación desaparecía.** Se recortaba al 100 % de humedad. Ahora entra como charco y se cuenta, y el balance cierra con un error menor a 10⁻¹² L.
- **La misma semilla daba otro mercado.** El mercado inicial se creaba antes de fijar la semilla. Ahora la semilla se fija antes de crear el suelo y el mercado.
- **La prueba de protección marcaba «sin bloqueo».** La prueba leía el estado después de rearmar; el bloqueo sí funcionaba. Se corrigió la prueba.
- **La prueba de balance de la maqueta no regaba.** Empezaba húmeda. Ahora empieza seca.
- **Un programa sin ventilación no aprueba la fase T:** la maqueta llega a 42 °C. Es a propósito: el reto pide abrir la ventana. Con ventilación aprueba con salud de 100 %.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git.
- Publicaciones del día en el anexo A de la bitácora general.

## 6. Pendientes para el siguiente día

- Que cada integrante pruebe su parte en su propia computadora.
- Compartir el juego con el grupo (el artifact es privado).
