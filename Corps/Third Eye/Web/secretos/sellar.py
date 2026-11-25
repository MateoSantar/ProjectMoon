"""Sella el capítulo IV bis de la Biblia Azul para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde «Corps/Third Eye/Web»; también anda desde cualquier lado)

Lee   secretos/respuestas.json   búsquedas que abren el capítulo y lo que contesta el buscador
      secretos/cap4bis.json      el capítulo escondido
Escribe sitio/sello/<huella>.json   uno por respuesta: {"t": llave, "eco": texto}
        sitio/t/<llave>.json        el capítulo, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + búsqueda normalizada; app.js calcula lo mismo con lo que
escribe el jugador en el buscador y pide ese archivo. Si no existe (404), no hay secreto.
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

SAL = "biblia-azul|ejemplar-0412|"     # tiene que coincidir con app.js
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
    respuestas = json.loads((AQUI / "respuestas.json").read_text(encoding="utf-8"))["respuestas"]
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("sello", "t"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()

    for respuesta, eco in respuestas.items():
        (SITIO / "sello" / f"{huella(respuesta)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    capitulo = json.loads((AQUI / "cap4bis.json").read_text(encoding="utf-8"))
    (SITIO / "t" / f"{llave}.json").write_text(json.dumps(capitulo, ensure_ascii=False), encoding="utf-8")

    print(f"Buscador: {len(respuestas)} respuestas selladas en sitio/sello/")
    print(f"Capítulo IV bis: sitio/t/{llave}.json")


if __name__ == "__main__":
    main()
