"""Sella el secreto de la Red de Suministro para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde «Corps/Lobotomy Corp/Web»; también anda desde cualquier lado)

Lee   secretos/acceso.json    claves válidas de la Torre 9 y lo que contesta cada una
      secretos/emision.json   el registro de la emisión de las 03:07
Escribe sitio/acceso/<huella>.json   uno por clave: {"t": llave, "eco": texto}
        sitio/e/<llave>.json         el registro, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + clave normalizada; app.js calcula lo mismo con lo que
escribe el jugador y pide ese archivo. Si no existe (404), la clave está mal.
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

SAL = "lobotomy|torre9|"          # tiene que coincidir con app.js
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
    acceso = json.loads((AQUI / "acceso.json").read_text(encoding="utf-8"))["respuestas"]
    emision = json.loads((AQUI / "emision.json").read_text(encoding="utf-8"))
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("acceso", "e"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()

    for clave, eco in acceso.items():
        (SITIO / "acceso" / f"{huella(clave)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    (SITIO / "e" / f"{llave}.json").write_text(json.dumps(emision, ensure_ascii=False), encoding="utf-8")

    print(f"Torre 9: {len(acceso)} claves selladas en sitio/acceso/")
    print(f"Registro: sitio/e/{llave}.json")


if __name__ == "__main__":
    main()
