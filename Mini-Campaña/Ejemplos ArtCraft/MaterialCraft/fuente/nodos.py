# -*- coding: utf-8 -*-
"""Tira de previas 2D de nodos por etiqueta. uso: python nodos.py paq.sbs grafo clave "Etiqueta1" "Etiqueta2" ..."""
import json
import subprocess
import sys

from PIL import Image

from mc import CLI

paq, gi, clave = sys.argv[1:4]
ids = json.load(open("_ids_%s.json" % clave, encoding="utf-8"))
ns = [ids[e][0] for e in sys.argv[4:]]
W = Image.new("RGB", (256 * len(ns), 256))
for k, n in enumerate(ns):
    subprocess.run([CLI, "render", paq, "_n.png", "--graph", gi, "--view", "2d", "--node", str(n),
                    "--size", "256x256"], check=True, capture_output=True)
    W.paste(Image.open("_n.png").convert("RGB"), (k * 256, 0))
W.save("_e_all.png")
