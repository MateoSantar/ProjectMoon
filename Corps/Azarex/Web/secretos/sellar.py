"""Sella el secreto de las Mesas de Trato para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde «Corps/Azarex/Web»; también anda desde cualquier lado)

Lee   secretos/puerta.json   claves de turno válidas y lo que contesta cada una
      secretos/tapada.js     el registro de la tapada
Escribe sitio/puerta/<huella>.json   uno por clave: {"t": llave, "eco": texto}
        sitio/t/<llave>.js           el registro, con un nombre que no se puede adivinar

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

SAL = "azarex|tapada|"                 # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z ]", "", t)
    return re.sub(r"\s+", " ", t).strip()


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    claves = json.loads((AQUI / "puerta.json").read_text(encoding="utf-8"))["respuestas"]
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("puerta", "t"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()
        # por si el servidor lista carpetas: una portada vacía tapa el listado
        (SITIO / carpeta / "index.html").write_text("<!doctype html><title>Azarex</title>", encoding="utf-8")

    for clave, eco in claves.items():
        (SITIO / "puerta" / f"{huella(clave)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    shutil.copyfile(AQUI / "tapada.js", SITIO / "t" / f"{llave}.js")

    print(f"Puerta: {len(claves)} claves selladas en sitio/puerta/")
    print(f"Registro: sitio/t/{llave}.js")


if __name__ == "__main__":
    main()
