"""Sella el secreto del Catálogo de The Soul para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde «Corps/The Soul/Web»; también anda desde cualquier lado)

Lee   secretos/lote.json      números que abren la hoja desde el Libro y el texto que muestra cada uno
      secretos/control.json   la hoja de control del lote (el contenido secreto)
Escribe sitio/libro/<huella>.json   uno por número: {"t": llave, "eco": texto}
        sitio/c/<llave>.json        la hoja de control, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + número normalizado; app.js calcula lo mismo con lo que se
escribe en el Libro y pide ese archivo. Si no existe (404), el número no abre nada.
La llave se guarda en secretos/llave.txt y se reusa, así los teléfonos que ya entraron
siguen entrando. Para echar a todos: borrá llave.txt y volvé a sellar.
"""
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from pathlib import Path

SAL = "the-soul|libro|"                # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", t)


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    respuestas = json.loads((AQUI / "lote.json").read_text(encoding="utf-8"))["respuestas"]
    json.loads((AQUI / "control.json").read_text(encoding="utf-8"))  # falla acá si el JSON está roto
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("libro", "c"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()
        (SITIO / carpeta / "index.html").write_text("", encoding="utf-8")  # que no se liste aunque el servidor lo permita

    for numero, eco in respuestas.items():
        (SITIO / "libro" / f"{huella(numero)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    shutil.copyfile(AQUI / "control.json", SITIO / "c" / f"{llave}.json")

    print(f"Libro: {len(respuestas)} números sellados en sitio/libro/")
    print(f"Hoja de control: sitio/c/{llave}.json")


if __name__ == "__main__":
    main()
