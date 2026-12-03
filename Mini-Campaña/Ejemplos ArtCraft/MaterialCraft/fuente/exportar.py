# -*- coding: utf-8 -*-
"""Exporta los mapas de cada material a mapas\\<material>\\ (PNG 2048).

8 bits para todo; height se reescribe en 16 bits (mejor para desplazamiento).
ambientocclusion.png se renombra a ao.png.
"""
import os
import shutil
import subprocess
import tempfile

from mc import CLI
from construir import LISTA, RAIZ, PAQ

paq = os.path.join(RAIZ, PAQ)
for idx, (_, _, etiqueta, _, carpeta) in enumerate(LISTA):
    dest = os.path.join(RAIZ, "mapas", carpeta)
    os.makedirs(dest, exist_ok=True)
    subprocess.run([CLI, "export", paq, dest, "--graph", str(idx), "--pattern", "$(identifier)",
                    "--format", "png", "--depth", "8"], check=True, capture_output=True)
    with tempfile.TemporaryDirectory(dir=os.path.join(RAIZ, "fuente")) as t:
        subprocess.run([CLI, "export", paq, t, "--graph", str(idx), "--pattern", "$(identifier)",
                        "--format", "png", "--depth", "16"], check=True, capture_output=True)
        shutil.copyfile(os.path.join(t, "height.png"), os.path.join(dest, "height.png"))
    ao = os.path.join(dest, "ambientocclusion.png")
    if os.path.exists(ao):
        os.replace(ao, os.path.join(dest, "ao.png"))
    print(etiqueta, "->", dest, sorted(os.listdir(dest)))
