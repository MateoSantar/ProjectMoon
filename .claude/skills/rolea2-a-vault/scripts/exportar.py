"""Exporta al vault las notas y archivos de Rolea2 que todavía no están.

Uso (desde la raíz del vault):
    python .claude/skills/rolea2-a-vault/scripts/exportar.py            # solo muestra qué haría
    python .claude/skills/rolea2-a-vault/scripts/exportar.py --escribir # copia lo nuevo

Nunca pisa una nota que ya existe en el vault: si difiere, la informa como
conflicto y no la toca (salvo --forzar). Abre la base de Rolea2 en solo lectura.
"""
import argparse
import hashlib
import os
import re
import sqlite3
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

DB_DEFAULT = Path(os.environ.get("APPDATA", "")) / "ar.rolea2.app" / "carpeta.db"
VAULT_DEFAULT = Path(__file__).resolve().parents[4]

# Campañas de Rolea2 → cómo se ubican en el vault.
# "raiz": la campaña refleja el vault desde la raíz (las rutas valen tal cual).
# "espejo": carpetas de la campaña que son copia de carpetas del vault (van tal cual).
# "sesiones": nota de Rolea2 → número de sesión real. Los nombres en Rolea2 NO
#             sirven para adivinarlo (p. ej. «Notas Sesion_2» es de la sesión 1).
#             Lo propio que no figura acá va a "sin_sesion" y se le pregunta al
#             usuario de qué sesión es; después se agrega a esta tabla.
CAMPANAS = {
    "project-moon": {"raiz": True},
    "mini-campana": {
        "raiz": False,
        "espejo": ["Mini-Campaña", "Corps", "Anormalidades"],
        "destino": "Mini-Campaña",
        "sin_sesion": "Mini-Campaña/Anotaciones",
        "sesiones": {
            "Anotaciones/Notas Sesion_2.md": (1, "Notas.md"),
            "Anotaciones/Sesion 3.md": (2, "Notas.md"),
            "Mapas/Sesión 1": 1,
        },
    },
}
# Rutas viejas del vault que Rolea2 todavía guarda → ruta actual.
# (Antes las sesiones eran Mini-Campaña/1/, y la 1 tenía una subcarpeta «Sesión 1/».
# Después lo que no era de la sesión 1 salió a Mini-Campaña/: Servidor, Lore, Videos, Imagenes.)
_S1 = r"^Mini-Campaña/(?:1/(?:Sesión 1/)?|Sesión 1/)"
RENOMBRES = [
    (re.compile(_S1 + r"Servidor/"), r"Mini-Campaña/Servidor/"),
    (re.compile(_S1 + r"(Propuestas web por corporación\.html)$"), r"Mini-Campaña/Servidor/\1"),
    (re.compile(_S1 + r"(Lore\.md|Lore nuevo de las webs\.md|Black Judge - Los Sinners\.md)$"), r"Mini-Campaña/Lore/\1"),
    (re.compile(_S1 + r"(Guion - La Nueva Ciudad\.md)$"), r"Mini-Campaña/Videos/\1"),
    (re.compile(_S1 + r"Videos/(La Nueva Ciudad\.mp4)$"), r"Mini-Campaña/Videos/\1"),
    (re.compile(_S1 + r"Imagenes/(Light House - Icono\.png)$"), r"Mini-Campaña/Imagenes/\1"),
    (re.compile(_S1 + r"Notas Sesion_2\.md$"), r"Mini-Campaña/Sesión 1/Notas.md"),
    (re.compile(r"^Mini-Campaña/Sesión 2/Sesion 3\.md$"), r"Mini-Campaña/Sesión 2/Notas.md"),
    (re.compile(r"^Mini-Campaña/(\d+)/Sesión \1/"), r"Mini-Campaña/Sesión \1/"),
    (re.compile(r"^Mini-Campaña/(\d+)/"), r"Mini-Campaña/Sesión \1/"),
]
# Carpetas de archivos que no se exportan salvo que se pida (música de terceros, pesada).
# Archivos del proyecto que Rolea2 copió pero no son notas de la campaña.
IGNORAR = {"CLAUDE.md", "AGENTS.md"}
CARPETAS_OPCIONALES = {"Musica": "--musica"}

RE_TAG = re.compile(r"^\s*(#[\wÀ-ÿ-]+\s*)*$")


def norm(t: str) -> str:
    return t.replace("\r\n", "\n").strip()


def vacia(contenido: str) -> bool:
    """Una nota con solo etiquetas (p. ej. «#Sesion») no aporta nada."""
    return all(RE_TAG.match(l) for l in norm(contenido).splitlines())


# Mismo cambio dentro del texto de las notas (Rolea2 tiene el texto viejo).
RUTAS_EN_TEXTO = [
    ("Mini-Campaña/1/Sesión 1/", "Mini-Campaña/Sesión 1/"),
    ("Mini-Campaña/1/", "Mini-Campaña/Sesión 1/"),
    ("Mini-Campaña\\1\\", "Mini-Campaña\\Sesión 1\\"),
    ("Mini-Campaña/<n>/", "Mini-Campaña/Sesión <n>/"),
    ("Mini-Campaña/Sesión 1/Servidor", "Mini-Campaña/Servidor"),
    ("Mini-Campaña\\Sesión 1\\Servidor", "Mini-Campaña\\Servidor"),
    ("Mini-Campaña/Sesión 1/Lore", "Mini-Campaña/Lore/Lore"),
]


def texto_al_dia(t: str) -> str:
    for a, b in RUTAS_EN_TEXTO:
        t = t.replace(a, b)
    return t


def actualizar(ruta: str) -> str:
    for rx, nuevo in RENOMBRES:
        r = rx.sub(nuevo, ruta)
        if r != ruta:
            return r
    return ruta


def destino(camp: str, ruta: str, cfg: dict) -> str:
    if cfg.get("raiz"):
        return actualizar(ruta)
    top = ruta.split("/", 1)[0]
    if top in cfg["espejo"]:
        return actualizar(ruta)
    nombre = ruta.rsplit("/", 1)[-1]
    for clave, n in cfg.get("sesiones", {}).items():
        if ruta == clave or ruta.startswith(clave + "/"):
            if isinstance(n, tuple):  # (sesión, nombre en el vault)
                n, nombre = n
            return f"{cfg['destino']}/Sesión {n}/{nombre}"
    resto = ruta.split("/", 1)[1] if "/" in ruta else ruta
    return f"{cfg['sin_sesion']}/{resto}"


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


class IndiceVault:
    """Busca en el vault un archivo por tamaño + hash (para no duplicar
    algo que ya está con otro nombre)."""

    def __init__(self, vault: Path):
        self.por_tam = {}
        for p in vault.rglob("*"):
            if ".git" in p.parts or ".obsidian" in p.parts or not p.is_file():
                continue
            self.por_tam.setdefault(p.stat().st_size, []).append(p)
        self.cache = {}

    def buscar(self, size: int, h: str):
        for p in self.por_tam.get(size, []):
            if p not in self.cache:
                self.cache[p] = sha(p)
            if self.cache[p] == h:
                return p
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", type=Path, default=DB_DEFAULT)
    ap.add_argument("--archivos", type=Path, help="carpeta archivos/ de Rolea2 (por defecto, junto a la base)")
    ap.add_argument("--vault", type=Path, default=VAULT_DEFAULT)
    ap.add_argument("--campana", action="append", help="exportar solo estas campañas (id)")
    ap.add_argument("--escribir", action="store_true", help="escribir de verdad (sin esto solo muestra)")
    ap.add_argument("--forzar", action="store_true", help="pisar notas del vault que difieren (¡ojo!)")
    ap.add_argument("--musica", action="store_true", help="incluir la carpeta Musica/")
    ap.add_argument("--vacias", action="store_true", help="incluir notas que solo tienen etiquetas")
    a = ap.parse_args()

    archivos = a.archivos or a.db.parent / "archivos"
    vault = a.vault.resolve()
    con = sqlite3.connect(f"file:{a.db.as_posix()}?mode=ro", uri=True)
    campanas = {r[0]: r[1] for r in con.execute("select id, nombre from campana")}
    ids = a.campana or list(campanas)
    print(f"Base: {a.db}\nVault: {vault}\nModo: {'ESCRIBIR' if a.escribir else 'prueba (no escribe nada)'}\n")

    indice = None
    total = {"nueva": 0, "conflicto": 0}
    for camp in ids:
        cfg = CAMPANAS.get(camp)
        if cfg is None:
            print(f"!! Campaña «{camp}» sin regla en CAMPANAS: la salteo. Agregala al script.\n")
            continue
        print(f"== {campanas.get(camp, camp)} ({camp})")
        iguales = omitidas = 0

        # --- notas ---
        for ruta, cont in con.execute(
            "select ruta, contenido from nota where campana_id=? and papelera_at is null order by ruta", (camp,)
        ):
            if ruta in IGNORAR:
                continue
            # índice que arma Rolea2 para la campaña (Mini-Campaña.md en la raíz): no va al vault
            if not cfg.get("raiz") and "/" not in ruta and ruta[:-3] == campanas.get(camp):
                omitidas += 1
                continue
            if vacia(cont) and not a.vacias:
                omitidas += 1
                continue
            # ¿ya está igual en su ruta original o en la de destino?
            dst = destino(camp, ruta, cfg)
            candidatos = [vault / ruta, vault / dst]
            versiones = {norm(cont), norm(texto_al_dia(cont))}
            if any(p.is_file() and norm(p.read_text(encoding="utf-8")) in versiones for p in candidatos):
                iguales += 1
                continue
            p = vault / dst
            datos = cont.replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8")  # el vault usa CRLF
            if p.exists():
                total["conflicto"] += 1
                print(f"  CONFLICTO  {dst}  (difiere del vault{'; se pisa' if a.forzar else '; no se toca'})")
                if not (a.forzar and a.escribir):
                    continue
            else:
                total["nueva"] += 1
                print(f"  NOTA       {ruta}  →  {dst}")
            if a.escribir:
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(datos)

        # --- archivos (imágenes, PDF, audio…) ---
        for ruta, key, h, size in con.execute(
            "select ruta, storage_key, sha256, size from asset where campana_id=? order by ruta", (camp,)
        ):
            top = ruta.split("/", 1)[0]
            if top in CARPETAS_OPCIONALES and not getattr(a, CARPETAS_OPCIONALES[top][2:]):
                print(f"  (salteo)   {ruta}  — usar {CARPETAS_OPCIONALES[top]} para incluirlo")
                continue
            dst = destino(camp, ruta, cfg)
            if any((vault / r).is_file() and sha(vault / r) == h for r in {ruta, dst}):
                iguales += 1
                continue
            indice = indice or IndiceVault(vault)
            ya = indice.buscar(size, h)
            if ya:
                iguales += 1
                continue
            orig = archivos / key
            if not orig.is_file():
                print(f"  !! falta el archivo de Rolea2: {orig}")
                continue
            p = vault / dst
            if p.exists():
                total["conflicto"] += 1
                print(f"  CONFLICTO  {dst}  (otro archivo con ese nombre; no se toca)")
                continue
            total["nueva"] += 1
            print(f"  ARCHIVO    {ruta}  →  {dst}")
            if a.escribir:
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(orig.read_bytes())

        print(f"  ya en el vault: {iguales} · omitidas (vacías o índice): {omitidas}\n")

    print(f"Nuevas: {total['nueva']} · Conflictos: {total['conflicto']}")
    if not a.escribir and total["nueva"]:
        print("Nada escrito. Repetí con --escribir para copiarlas.")


if __name__ == "__main__":
    main()
