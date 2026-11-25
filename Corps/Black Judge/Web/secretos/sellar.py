"""Sella el secreto del sitio de Black Judge (la Ventanilla 13 del Mediador).

Uso:  python secretos/sellar.py      (anda desde cualquier carpeta)

Lee   secretos/ventanilla.json   respuestas válidas y el contenido de la ventanilla
Escribe sitio/puerta/<huella>.json   uno por respuesta: {"t": llave, "eco": texto}
        sitio/v/<llave>.json         el contenido, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + respuesta normalizada; comun.js calcula lo mismo con lo que
escribe el jugador y pide ese archivo. Si no existe (404), la respuesta está mal.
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

SAL = "black-judge|v13|"          # tiene que coincidir con comun.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9 ]", "", t)
    return re.sub(r"\s+", " ", t).strip()


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    datos = json.loads((AQUI / "ventanilla.json").read_text(encoding="utf-8"))
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("puerta", "v"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()

    for respuesta, eco in datos["respuestas"].items():
        (SITIO / "puerta" / f"{huella(respuesta)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    (SITIO / "v" / f"{llave}.json").write_text(
        json.dumps(datos["contenido"], ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"Ventanilla: {len(datos['respuestas'])} respuestas selladas en sitio/puerta/")
    print(f"Contenido: sitio/v/{llave}.json")


if __name__ == "__main__":
    main()
