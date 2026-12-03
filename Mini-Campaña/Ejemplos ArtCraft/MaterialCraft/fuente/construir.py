# -*- coding: utf-8 -*-
"""Arma materiales-nueva-ciudad.sbs desde cero.

uso: python construir.py [--tam 2048] [--solo hierro,oro,...]
"""
import argparse
import os
import subprocess
import time

from mc import MC, CLI
from grafo import Grafo
import materiales as MAT

RAIZ = r"C:\Users\Pc\craft\out\ejemplos-artcraft\MaterialCraft"
PAQ = "materiales-nueva-ciudad.sbs"

LISTA = [
    ("hierro", "Hierro_ennegrecido", "Hierro ennegrecido",
     "Acero pavonado con rayones y bordes gastados.", "hierro_ennegrecido"),
    ("oro", "Oro_oxidado", "Oro oxidado",
     "Latón y oro viejo con pátina y mugre en las cavidades.", "oro_oxidado"),
    ("cuero", "Cuero_carmesi", "Cuero carmesí",
     "Cuero de empuñadura gastado, con vendaje cruzado y costuras.", "cuero_carmesi"),
    ("hormigon", "Hormigon_de_Callejon", "Hormigón de Callejón",
     "Pared o piso de Callejón con manchas, grietas y un hexágono estampado.", "hormigon_callejon"),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tam", type=int, default=2048)
    ap.add_argument("--solo", default="")
    ap.add_argument("--salida", default=PAQ)
    a = ap.parse_args()
    solo = [s for s in a.solo.split(",") if s]
    lista = [x for x in LISTA if not solo or x[0] in solo]

    dest = os.path.join(RAIZ, a.salida)
    subprocess.run([CLI, "new", "empty", dest, "--size", str(a.tam), "--name", lista[0][1]],
                   check=True, capture_output=True)
    m = MC(RAIZ)
    m("package.open", {"path": a.salida.replace("\\", "/")})
    for k, (clave, nombre, etiqueta, desc, _) in enumerate(lista):
        if k > 0:
            m("command.run", {"id": "file.new", "params": {"name": nombre, "template": "empty",
                                                           "size": a.tam}})
        idx = m("command.run", {"id": "session.inspect", "params": {}})["graph"]["index"]
        g = Grafo(m, idx)
        g.run("graph.attributes", {"label": etiqueta, "description": desc, "category": "La Nueva Ciudad",
                                   "tags": "nueva ciudad;pbr;procedural", "author": "La Nueva Ciudad"})
        g.run("graph.size", {"width": a.tam, "height": a.tam})
        getattr(MAT, MAT.FUNCS[clave])(g)
        import json
        with open(os.path.join(RAIZ, "fuente", "_ids_%s.json" % clave), "w", encoding="utf-8") as fh:
            json.dump(g.etiquetas, fh, ensure_ascii=False, indent=0)
        t = time.time()
        r = g.run("graph.cook", {"full": True})
        errs = [(n["id"], n["def"], n["error"]) for n in r["nodes"] if n["error"]]
        lentos = sorted(r["nodes"], key=lambda n: -n["ms"])[:4]
        print(f"[{etiqueta}] grafo {idx}: {len(r['nodes'])} nodos, cocción {time.time() - t:.1f}s, errores {errs}")
        print("   más lentos:", [(n["id"], n["def"], round(n["ms"])) for n in lentos])
    print(m("package.save", {"path": a.salida.replace("\\", "/")}))
    m.close()


if __name__ == "__main__":
    main()
