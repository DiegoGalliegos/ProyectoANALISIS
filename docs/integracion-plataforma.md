# Integración del Invernadero Tycoon con la plataforma STEAM

Versión del contrato: `plataforma.guardado-proyecto/1` · juego 2.6.0

El juego ya trae el **lado del cliente** (`js/plataforma.js`). La plataforma debe implementar el **lado del servidor** con estas rutas. `herramientas/servidor_plataforma.py` es una implementación de **referencia**, solo para desarrollo, que muestra cada regla funcionando.

## 1. Cómo se conecta

La plataforma sirve el juego y reemplaza `config/plataforma.js`:

```js
window.INV_PLATAFORMA = { api: "https://plataforma.escuela.mx/api", proyecto: "invernadero-tycoon-steam", login: "https://plataforma.escuela.mx/login" };
```

- La API debe estar en el **mismo dominio** que el juego. Si no, debe permitir CORS con credenciales.
- La sesión viaja en una cookie `HttpOnly`. El juego llama con `credentials: "include"`.
- Sin este archivo, el juego trabaja en **modo local**, como al abrirlo con doble clic.

## 2. Lo que el servidor debe garantizar

| Regla | Por qué | Cómo lo comprueba la referencia |
|---|---|---|
| La identidad sale de la **sesión autenticada** | `?alumno=ID` en la dirección no prueba quién es nadie | `GET /api/sesion`; los eventos y guardados de otro id se rechazan |
| El **servidor** decide qué docente ve a qué alumno | `?profesor=1` no es una autorización | `puede_ver()`: el docente solo ve a los alumnos de sus grupos; si no, 403 |
| Revisión del guardado con `If-Match` | Dos equipos no se pisan sin avisar | `PUT …/guardado` devuelve 409 con la copia vigente |
| Idempotencia con `Idempotency-Key` | Un reintento no duplica entregas ni evaluaciones | Misma clave, misma respuesta (`Idempotent-Replayed: true`) |
| Eventos sin duplicar | La cola reenvía lotes | Cada evento se guarda por su `id` |
| Entregas inmutables con recibo | El docente abre exactamente lo entregado | El servidor recalcula el SHA-256 del contenido; si no coincide, 422 |

## 3. Rutas

| Método y ruta | Quién | Cuerpo / respuesta |
|---|---|---|
| `GET /api/sesion` | Cualquiera con sesión | `{ usuario: { id, nombre, rol: "alumno" \| "docente" } }` o 401 |
| `GET /api/proyectos/{p}/guardado` | Alumno (el suyo) | `{ revision, contenido, actualizado, dispositivo }` o 404 |
| `PUT /api/proyectos/{p}/guardado` | Alumno | Cuerpo: contrato de guardado (sección 4). Cabecera `If-Match: revisión base`. Respuesta `{ revision }`, o 409 con la copia vigente |
| `POST /api/eventos` | Alumno | `Idempotency-Key`. Cuerpo `{ eventos: [...] }`. Respuesta `{ aceptados, duplicados, rechazados }` |
| `POST /api/entregas` | Alumno | `Idempotency-Key` = id de la entrega. Cuerpo `{ id, fase, version, hash, contenido_texto }`. Respuesta 201 `{ id, version, fase, hash, recibida_en }` |
| `GET /api/proyectos/{p}/evaluacion` | Alumno | La evaluación de su docente (`{ criterios, lecciones, fecha }`) |
| `GET /api/docente/alumnos` | Docente | `{ alumnos: [{ id, nombre, grupo, resumen, actualizado }] }`. Solo sus grupos |
| `GET /api/alumnos/{id}/guardado` · `/entregas` · `/eventos` · `/evaluacion` | Docente autorizado o el propio alumno | 403 si no está autorizado |
| `PUT /api/alumnos/{id}/evaluacion` | Docente autorizado | `Idempotency-Key`. Cuerpo `{ criterios: { "M-C1": { nivel, comentario } … }, lecciones: { id: { revisada, comentario } }, entrega }` |
| `GET /api/entregas/{id}` | Docente autorizado o el dueño | `{ id, version, fase, hash, recibida_en, contenido_texto }` (la versión exacta) |

## 4. Contrato general de guardado de proyectos

Esquema: `contratos/guardado-proyecto.schema.json`. Sirve para cualquier proyecto de la plataforma; lo propio del invernadero va dentro de `estado`.

```json
{
  "esquema": "plataforma.guardado-proyecto/1",
  "proyecto": { "id": "invernadero-tycoon-steam", "version": "2.6.0" },
  "alumno": "3B-07",
  "dispositivo": "uuid del navegador",
  "revision_base": 4,
  "actualizado": "2026-12-03T18:40:00Z",
  "resumen": { "dia": 9, "nivel": 3, "dinero": 820, "cosechas": 12,
               "fases": { "M": true, "S": true, "E": true, "T": false, "A": false },
               "evidencias": { "experimentos": 4, "comparaciones": 1, "explicaciones": 6, "lecciones": 2, "lecciones_revisadas": 1 },
               "entregas": 2 },
  "estado": { "v": 1, "juego": { }, "steam": { }, "telemetria": [ ] }
}
```

`resumen` es lo que los **paneles** del alumno y del docente pueden mostrar sin abrir el juego: fases, evidencias y entregas.

## 5. Comportamiento del cliente

- **Al entrar** compara la copia local con la de la nube:
  - si no hay copia local, continúa la de la nube (otro equipo);
  - si la de la nube es más nueva y la local no cambió, carga la de la nube y deja la local como respaldo;
  - si las dos cambiaron, **pregunta al alumno**. La otra copia queda como respaldo y los eventos, experimentos, comparaciones, explicaciones, lecciones y entregas de las dos se juntan por `id`.
- **Durante el juego**, cada minuto y al salir sube la partida con `If-Match`. Un 409 abre la misma pregunta.
- **Cola persistente** (localStorage) para eventos, entregas y evaluaciones:
  - clave de idempotencia por envío;
  - reintentos a los 2, 4, 8 … hasta 300 s;
  - los 4xx (salvo 408 y 429) quedan marcados como rechazados y visibles.
- **Entregas:** la versión del alumno, el hash SHA-256 del contenido y el estado (por confirmar → confirmada con el recibo). Solo se marca «confirmada» si el hash del recibo coincide.
- **Docente:** con rol `docente`, la lista de alumnos y las entregas vienen del servidor. Nunca se abre una copia que haya quedado en el navegador. La evaluación por criterios se guarda en el servidor, y el alumno la ve en su reporte.

## 6. Probar con el servidor de referencia

```
py herramientas/servidor_plataforma.py --puerto 8770
```

Abre `http://localhost:8770`. Las cuentas de ejemplo (2 docentes y 3 alumnos en grupos 3B y 3C) están en `herramientas/datos_demo/usuarios.ejemplo.json`. Los datos se guardan en `herramientas/datos_servidor/`, que no se publica. **No usar en producción**: las sesiones viven en memoria y las cuentas son de prueba.
