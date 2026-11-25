"""Sella el secreto del Gran Coliseo para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde la carpeta «Web»; también anda desde cualquier lado)

Lee   secretos/puerta.json     frases válidas y lo que contesta cada una
      secretos/archivo.json    el Archivo de incomparecencias
Escribe sitio/puerta/<huella>.json   uno por frase: {"t": llave, "eco": texto}
        sitio/a/<llave>.json         el archivo, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + frase normalizada; app.js calcula lo mismo con lo que
escribe el jugador y pide ese archivo. Si no existe (404), la frase está mal.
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

SAL = "coliseo|archivo|"          # tiene que coincidir con app.js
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
    puerta = json.loads((AQUI / "puerta.json").read_text(encoding="utf-8"))["respuestas"]
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("puerta", "a"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()
        # una página vacía, para que ningún servidor liste la carpeta
        (SITIO / carpeta / "index.html").write_text("", encoding="utf-8")

    for frase, eco in puerta.items():
        (SITIO / "puerta" / f"{huella(frase)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    archivo = json.loads((AQUI / "archivo.json").read_text(encoding="utf-8"))
    (SITIO / "a" / f"{llave}.json").write_text(json.dumps(archivo, ensure_ascii=False), encoding="utf-8")

    print(f"Puerta: {len(puerta)} frases selladas en sitio/puerta/")
    print(f"Archivo: sitio/a/{llave}.json")


if __name__ == "__main__":
    main()
