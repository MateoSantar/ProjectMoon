"""Sella el secreto del Programa de Mejora para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde la carpeta «Web»; también anda desde cualquier lado)

Lee   secretos/consulta.json   números que abren el legajo y lo que contesta cada uno
      secretos/serie-p.json    el legajo de la Serie P
Escribe sitio/u/<huella>.json   uno por número: {"t": llave, "unidad": ..., "eco": ...}
        sitio/p/<llave>.json    el legajo, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + número normalizado; app.js calcula lo mismo con lo que
escribe el jugador y pide ese archivo. Si no existe (404), la consulta sigue como una
consulta común de familias.
La llave se guarda en secretos/llave.txt y se reusa, así los teléfonos que ya abrieron
el legajo lo siguen viendo. Para cerrarlo en todos: borrá llave.txt y volvé a sellar.
"""
import hashlib
import json
import re
import secrets
import shutil
import unicodedata
from pathlib import Path

SAL = "tyu|consulta|"          # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFD", t.strip().lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", t)


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    consulta = json.loads((AQUI / "consulta.json").read_text(encoding="utf-8"))["respuestas"]
    legajo = json.loads((AQUI / "serie-p.json").read_text(encoding="utf-8"))
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("u", "p"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()
        # un índice vacío: aunque el servidor liste carpetas, no se ve qué hay adentro
        (SITIO / carpeta / "index.html").write_text("", encoding="utf-8")

    for numero, datos in consulta.items():
        (SITIO / "u" / f"{huella(numero)}.json").write_text(
            json.dumps({"t": llave, **datos}, ensure_ascii=False), encoding="utf-8")
    (SITIO / "p" / f"{llave}.json").write_text(
        json.dumps(legajo, ensure_ascii=False), encoding="utf-8")

    print(f"Consulta: {len(consulta)} números sellados en sitio/u/")
    print(f"Legajo: sitio/p/{llave}.json")


if __name__ == "__main__":
    main()
