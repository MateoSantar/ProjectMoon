"""Sella el acta archivada del Tablero de Cumplimiento para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (anda desde cualquier carpeta)

Lee   secretos/archivo.json   números de acta válidos y lo que contesta el tablero a cada uno
      secretos/acta.json      el contenido del acta archivada
Escribe sitio/a/<huella>.json  uno por número: {"t": llave, "eco": texto}
        sitio/x/<llave>.json   el acta, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + número normalizado; app.js calcula lo mismo con lo que
escribe el jugador y pide ese archivo. Si no existe (404), el número está mal.
La llave se guarda en secretos/llave.txt y se reusa, así los teléfonos que ya abrieron el acta
la siguen viendo. Para que todos tengan que volver a escribir el número: borrá llave.txt y volvé a sellar.
"""
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from pathlib import Path

SAL = "the-hand|archivo|"          # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", t)


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    numeros = json.loads((AQUI / "archivo.json").read_text(encoding="utf-8"))["respuestas"]
    acta = json.loads((AQUI / "acta.json").read_text(encoding="utf-8"))
    acta.pop("_nota", None)

    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("a", "x"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()

    for numero, eco in numeros.items():
        (SITIO / "a" / f"{huella(numero)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    (SITIO / "x" / f"{llave}.json").write_text(json.dumps(acta, ensure_ascii=False), encoding="utf-8")

    print(f"Archivo: {len(numeros)} números sellados en sitio/a/")
    print(f"Acta: sitio/x/{llave}.json")


if __name__ == "__main__":
    main()
