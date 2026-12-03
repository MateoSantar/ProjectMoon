# -*- coding: utf-8 -*-
"""Exporta un grafo a una carpeta temporal y arma una hoja de revisión (mapas + tileo 2x2 + esfera).

uso: python revisar.py paquete.sbs indice salida.png [--set k=v ...]
"""
import os
import subprocess
import sys

from PIL import Image, ImageDraw

from mc import CLI

paq, idx, png = sys.argv[1], sys.argv[2], sys.argv[3]
sets = []
for s in sys.argv[4:]:
    sets += ["--set", s]
tmp = os.path.join(os.path.dirname(png) or ".", "_rev_" + os.path.splitext(os.path.basename(png))[0])
os.makedirs(tmp, exist_ok=True)
subprocess.run([CLI, "export", paq, tmp, "--graph", idx, "--pattern", "$(identifier)", "--format", "png"] + sets,
               check=True, capture_output=True)
esf = os.path.join(tmp, "esfera.png")
subprocess.run([CLI, "render", paq, esf, "--graph", idx, "--scene", "sphere", "--size", "512x512", "--hq"] + sets,
               check=True, capture_output=True)
nombres = ["basecolor", "normal", "roughness", "metallic", "height", "ambientocclusion"]
T = 300
W = Image.new("RGB", (T * 4, T * 2 + 20), (30, 30, 30))
d = ImageDraw.Draw(W)
for k, n in enumerate(nombres):
    p = os.path.join(tmp, n + ".png")
    if not os.path.exists(p):
        continue
    im = Image.open(p)
    if im.mode.startswith("I"):
        import numpy as np
        a = np.array(im).astype("float64")
        a = a / (65535.0 if a.max() > 255 else 255.0) * 255.0
        im = Image.fromarray(a.clip(0, 255).astype("uint8"), "L")
    im = im.convert("RGB").resize((T, T))
    x, y = (k % 3) * T, (k // 3) * (T + 10)
    W.paste(im, (x, y + 10))
    d.text((x + 4, y + 10), n, fill=(255, 255, 0))
bc = Image.open(os.path.join(tmp, "basecolor.png")).convert("RGB").resize((T // 2, T // 2))
tile = Image.new("RGB", (T, T))
for i in range(2):
    for j in range(2):
        tile.paste(bc, (i * T // 2, j * T // 2))
W.paste(tile, (3 * T, 10))
W.paste(Image.open(esf).convert("RGB").resize((T, T)), (3 * T, T + 20))
W.save(png)
print(png)
