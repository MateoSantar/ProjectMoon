"""Sella el secreto de El Yunque para que no se lea desde el código fuente.

Uso:  python secretos/sellar.py      (desde la carpeta «Web»; también anda desde cualquier lado)

Lee   secretos/golpe.json    ritmos que abren el dorso y lo que dice la hoja al abrirse
      secretos/dorso.json    el dorso escrito en lápiz (la red de la Liebre)
Escribe sitio/g/<huella>.json   uno por ritmo: {"t": llave, "eco": texto}
        sitio/d/<llave>.json    el dorso, con un nombre que no se puede adivinar

La huella es SHA-256 de SAL + ritmo normalizado («3 2 6»); app.js calcula lo mismo con
las tandas que golpea el jugador y pide ese archivo. Si no existe (404), no pasa nada.
La llave se guarda en secretos/llave.txt y se reusa, así los teléfonos que ya abrieron
el dorso lo siguen viendo. Para cerrarlo en todos: borrá llave.txt y volvé a sellar.
"""
import hashlib
import json
import re
import secrets
import shutil
from pathlib import Path

SAL = "el-yunque|golpe|"          # tiene que coincidir con app.js
AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parent / "sitio"


def normalizar(t: str) -> str:
    return " ".join(re.findall(r"\d+", t))


def huella(t: str) -> str:
    return hashlib.sha256((SAL + normalizar(t)).encode("utf-8")).hexdigest()


def main() -> None:
    ritmos = json.loads((AQUI / "golpe.json").read_text(encoding="utf-8"))["ritmos"]
    json.loads((AQUI / "dorso.json").read_text(encoding="utf-8"))  # valida que sea JSON
    archivo_llave = AQUI / "llave.txt"
    if not archivo_llave.exists():
        archivo_llave.write_text(secrets.token_hex(12), encoding="utf-8")
    llave = archivo_llave.read_text(encoding="utf-8").strip()

    for carpeta in ("g", "d"):
        shutil.rmtree(SITIO / carpeta, ignore_errors=True)
        (SITIO / carpeta).mkdir()
        # página vacía: aunque el servidor liste carpetas, acá no se ve nada
        (SITIO / carpeta / "index.html").write_text("<!doctype html><title>404</title>", encoding="utf-8")

    for ritmo, eco in ritmos.items():
        (SITIO / "g" / f"{huella(ritmo)}.json").write_text(
            json.dumps({"t": llave, "eco": eco}, ensure_ascii=False), encoding="utf-8")
    shutil.copyfile(AQUI / "dorso.json", SITIO / "d" / f"{llave}.json")

    print(f"Golpe: {len(ritmos)} ritmo(s) sellado(s) en sitio/g/")
    print(f"Dorso: sitio/d/{llave}.json")


if __name__ == "__main__":
    main()
