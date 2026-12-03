# -*- coding: utf-8 -*-
"""Lámina de previa: los 4 materiales en esfera (render de MaterialCraft) con sus mapas,
y dos variantes por parámetro (óxido del hierro, desgaste del hormigón)."""
import os
import subprocess

from PIL import Image, ImageDraw, ImageFont

from mc import CLI
from construir import LISTA, RAIZ, PAQ

PAQP = os.path.join(RAIZ, PAQ)
TMP = os.path.join(RAIZ, "fuente", "_lamina")
os.makedirs(TMP, exist_ok=True)
NEGRO, HUESO, CARM, CARM2, ORO = (13, 11, 12), (214, 203, 182), (208, 38, 44), (142, 27, 27), (156, 122, 53)
F = r"C:\Windows\Fonts"


def fuente(nombre, t):
    for n in nombre:
        p = os.path.join(F, n)
        if os.path.exists(p):
            return ImageFont.truetype(p, t)
    return ImageFont.load_default()


TIT = fuente(["bahnschrift.ttf", "arialbd.ttf"], 46)
SUB = fuente(["bahnschrift.ttf", "arial.ttf"], 26)
MONO = fuente(["consola.ttf", "cour.ttf"], 18)


def render(idx, nombre, sets=(), tam=560, escena="sphere"):
    out = os.path.join(TMP, nombre + ".png")
    cmd = [CLI, "render", PAQP, out, "--graph", str(idx), "--scene", escena, "--size", f"{tam}x{tam}",
           "--hq", "--yaw", "25", "--pitch", "12"]
    for s in sets:
        cmd += ["--set", s]
    subprocess.run(cmd, check=True, capture_output=True)
    return Image.open(out).convert("RGB")


def mapa(carpeta, n, t):
    im = Image.open(os.path.join(RAIZ, "mapas", carpeta, n + ".png"))
    if im.mode.startswith("I"):
        im = im.point(lambda v: v / 256).convert("L")
    return im.convert("RGB").resize((t, t), Image.LANCZOS)


W, M = 2400, 40
COLW = (W - 2 * M) // 4
H = 1980
L = Image.new("RGB", (W, H), NEGRO)
d = ImageDraw.Draw(L)
d.rectangle([0, 0, W, 8], fill=CARM2)
d.text((M, 30), "MATERIALES DE LA NUEVA CIUDAD", font=TIT, fill=HUESO)
d.text((M, 86), "Paquete materiales-nueva-ciudad.sbs  ·  4 grafos procedurales PBR  ·  mapas 2048 px tileables",
       font=SUB, fill=ORO)
d.line([M, 130, W - M, 130], fill=CARM2, width=2)

y0 = 150
S = COLW - 30
for i, (_, _, etiqueta, desc, carpeta) in enumerate(LISTA):
    x = M + i * COLW
    esf = render(i, "esfera_%d" % i, tam=S)
    L.paste(esf, (x, y0))
    d.text((x + 6, y0 + S + 8), etiqueta.upper(), font=SUB, fill=HUESO)
    d.text((x + 6, y0 + S + 42), desc, font=MONO, fill=(150, 142, 128))
    t = (S - 4 * 6) // 5
    for k, n in enumerate(["basecolor", "normal", "roughness", "metallic", "height"]):
        mx = x + k * (t + 6)
        my = y0 + S + 78
        L.paste(mapa(carpeta, n, t), (mx, my))
        d.text((mx, my + t + 4), n, font=MONO, fill=(150, 142, 128))

# variantes
y1 = y0 + S + 78 + 130
d.line([M, y1, W - M, y1], fill=CARM2, width=2)
d.text((M, y1 + 14), "LO PROCEDURAL: MISMO GRAFO, OTRO PARÁMETRO", font=SUB, fill=CARM)
y2 = y1 + 60
V = (W - 2 * M - 5 * 24) // 6
var = [(0, "Hierro · óxido 0.0", ["oxido=0.0"]), (0, "Hierro · óxido 0.35", ["oxido=0.35"]),
       (0, "Hierro · óxido 0.9", ["oxido=0.9", "desgaste=0.75"]),
       (3, "Hormigón · desgaste 0.1", ["desgaste=0.1", "oxido=0.2"]),
       (3, "Hormigón · desgaste 0.5", ["desgaste=0.5"]),
       (3, "Hormigón · desgaste 0.95", ["desgaste=0.95", "oxido=0.9"])]
for k, (gi, txt, sets) in enumerate(var):
    x = M + k * (V + 24)
    esc = "sphere" if gi == 0 else "plane"
    im = render(gi, "var_%d" % k, sets, tam=V, escena=esc)
    L.paste(im, (x, y2))
    d.text((x + 4, y2 + V + 8), txt, font=MONO, fill=HUESO)
L = L.crop((0, 0, W, y2 + V + 50))
os.makedirs(os.path.join(RAIZ, "previa"), exist_ok=True)
L.save(os.path.join(RAIZ, "previa", "lamina.png"))
print("ok", L.size)
