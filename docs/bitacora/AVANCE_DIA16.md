# Bitácora de Avance – Día 16 (Semana 3, Día 2)

Fecha: martes 10 de noviembre de 2026 (2026-11-10)
Estado: RECONSTRUIDA
Versión del producto: Artifact Tycoon v18 → v20

> Nota de transparencia: esta bitácora se reconstruyó el 2026-12-01 a partir del registro de la sesión de IA (fecha y hora de cada mensaje) y del historial de versiones publicadas. Las horas son de la zona UTC-6 y marcan cuándo hubo mensajes en la sesión; no son horas trabajadas. Responsables asignados por el equipo el 2026-12-01: cada integrante responde por un área STEAM (ver la sección 3 de la bitácora general). Lo generado con IA se indica en la columna «Responsable».

Ventana con mensajes en la sesión (UTC-6): 08:38 – 13:19. Horas trabajadas: Sin evidencia registrada.

## 1. Resumen ejecutivo

En la mañana el equipo pegó el «PROMPT MAESTRO · BITÁCORA MASIVA» y la IA generó la primera versión de esta bitácora. En la tarde se hicieron los pasos 2 y 3 del «juegazo»:
- paso 2: 66 construcciones en 5 pestañas, zonas 3D y un árbol de 51 tecnologías;
- paso 3: mercado con precios que cambian cada día y gráfica, bodega para guardar cosechas, eventos de mercado y entrega del dron a la bodega.

## 2. Tareas del día

| Código | Tarea | Responsable | Estado | Entregable o nota |
|---|---|---|---|---|
| S3-10 | Redactar el prompt maestro de bitácora (con los campos §1 y §2 sin llenar) | RODRIGUEZ MATA | Completado | — |
| S3-11 | Bitácora general, 16 bitácoras diarias, LaTeX y PDF | RODRIGUEZ MATA (prompt, revisión y prueba); generado con IA | Completado | — |
| S3-12 | Prompt del paso 2: más de 60 construcciones y más de 50 tecnologías | HERNANDEZ SARDINA y PEREZ GALLEGOS | Completado | — |
| S3-13 | 66 construcciones en 5 pestañas con zonas 3D y 51 tecnologías con efectos | HERNANDEZ SARDINA (construcciones) y PEREZ GALLEGOS (tecnologías); generado con IA | Completado | v19, 11:43 |
| S3-14 | Prompt del paso 3: mercado dinámico, bodega y eventos | PEREZ GALLEGOS | Completado | el primer intento se interrumpió a las 12:29 |
| S3-15 | Mercado con gráfica de precios, bodega de 20 lugares ampliable, eventos y entrega del dron | PEREZ GALLEGOS (prompt, revisión y prueba); generado con IA | Completado | v20, 13:19 |

## 3. Decisiones tomadas

- Como los §1 y §2 del prompt de bitácora estaban vacíos, se tomó como evidencia solo la sesión, los archivos y la captura de Trello.
- Paso 2: las construcciones se reparten en 5 pestañas con nivel requerido, y las tecnologías en un árbol con ramas (HERNANDEZ SARDINA y PEREZ GALLEGOS).
- Paso 3: la cosecha ya no se vende al momento; se guarda en la bodega y se vende en el mercado al precio del día (PEREZ GALLEGOS).

## 4. Problemas y soluciones

- El prompt de la bitácora llegó cortado en el §7 y sin el §8 (reglas de LaTeX). La IA aplicó una conversión estándar con XeLaTeX.
- El generador de bitácoras diarias entró en un bucle y escribió archivos repetidos. Se borró la carpeta y se regeneró.
- En el mercado, una función usaba `clamp` antes de definirla. Se cambió por Math.min y Math.max.

## 5. Evidencia (commits, archivos, capturas)

- Commits: no hay repositorio Git.
- Publicaciones del día en el anexo A de la bitácora general.

## 6. Pendientes para el siguiente día

- Lista de pendientes del 2026-11-11: contratos, sin internet, módulos, fases STEAM y telemetría.
