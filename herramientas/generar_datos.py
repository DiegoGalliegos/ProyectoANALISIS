"""Empaqueta los archivos JSON del proyecto en js/datos.js.

Los navegadores no dejan leer archivos .json con fetch() cuando la página se abre
con doble clic (file://). Por eso la app lee una copia en JavaScript.
Los .json son la fuente: si cambias uno, vuelve a correr este script:

    py herramientas/generar_datos.py
"""
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FUENTES = {
    "manifiesto": "manifest.json",
    "lecciones": "lecciones.json",
    "objetivos": "objectives.json",
    "rubricas": "rubrics.json",
    "telemetria": "telemetry.schema.json",
    "armado": "datos/pasos.json",
}

datos = {clave: json.loads((RAIZ / ruta).read_text(encoding="utf-8")) for clave, ruta in FUENTES.items()}
cuerpo = json.dumps(datos, ensure_ascii=False, indent=1)
salida = RAIZ / "js" / "datos.js"
salida.write_text(
    "/* ARCHIVO GENERADO por herramientas/generar_datos.py — no lo edites a mano.\n"
    "   Fuente: manifest.json, lecciones.json, objectives.json, rubrics.json,\n"
    "   telemetry.schema.json y datos/pasos.json. */\n"
    "window.INV_DATOS = " + cuerpo + ";\n",
    encoding="utf-8",
)
print(f"js/datos.js generado ({salida.stat().st_size // 1024} KB) con: {', '.join(FUENTES)}")
