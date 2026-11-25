"""Sella el secreto del Portal de La Sede para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde «Corps/Green/Web»; también anda desde cualquier lado)

Lee   secretos/puerta.json   cargos que abren el archivo y lo que contesta la consulta
      secretos/memos.js      el archivo de memos
Escribe sitio/puerta/<huella>.json   uno por cargo: {"t": llave, "eco": texto}
        sitio/m/<llave>.js           los memos, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + cargo normalizado; app.js calcula lo mismo con lo que
escribe el jugador en «Consultá un cargo» y pide ese archivo. Si no existe (404), es una
consulta común. La llave se guarda en secretos/llave.txt y se reusa, así los teléfonos que
ya entraron siguen entrando. Para echar a todos: borrá llave.txt y volvé a sellar.
"""
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from pathlib import Path

SAL = "green|sede|"                  # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    puerta = json.loads((AQUI / "puerta.json").read_text(encoding="utf-8"))["respuestas"]
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("puerta", "m"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()

    for respuesta, eco in puerta.items():
        (SITIO / "puerta" / f"{huella(respuesta)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    shutil.copyfile(AQUI / "memos.js", SITIO / "m" / f"{llave}.js")

    print(f"Consulta: {len(puerta)} cargos sellados en sitio/puerta/")
    print(f"Memos: sitio/m/{llave}.js")


if __name__ == "__main__":
    main()
