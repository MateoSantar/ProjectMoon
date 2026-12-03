# -*- coding: utf-8 -*-
"""Plano de planta de la sede de Light House (Sector 12), hecho con CADCraft.

Maneja una sesión headless de CADCraft por su MCP (cadcraft-cli mcp) y deja:
  sede-light-house.dxf / .dwg / .pdf / .png  y  sede-light-house-mapa-de-combate.png
Unidades del modelo: metros. Lámina A3 apaisada, ventana gráfica a 1:100.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
from cad import Cad

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(os.path.dirname(AQUI), "sede-light-house")   # salidas junto a fuente\

c = Cad()
c.tool("new_drawing", {"metric": True})


def hs(r):
    """Lista de handles de lo que devolvió un comando."""
    if isinstance(r, dict):
        if "handle" in r and r["handle"]:
            return [r["handle"]]
        if "handles" in r:
            return list(r["handles"])
    return []


def capa(n):
    c.x("layer.current", name=n)


def pl(pts, closed=True):
    return hs(c.x("pline", vertices=[list(p) for p in pts], closed=closed))


def rect(x0, y0, x1, y1):
    return pl([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def line(*pts):
    return hs(c.x("line", points=[list(p) for p in pts]))


def circ(x, y, r):
    return hs(c.x("circle", center=[x, y], radius=r))


def txt(x, y, s, h, j="MC", rot=0):
    return hs(c.x("text", at=[x, y], text=s, height=h, justify=j, rotation=rot))


def coma(v, d=2):
    return f"{v:.{d}f}".replace(".", ",")


# ───────────────────────── estilos, tipos de línea y capas ─────────────────────────
c.x("style", name="NC", font="Arial", current=True)
c.x("linetype", load="*")
c.x("ltscale", scale=0.02)
c.x("units", lunits=2, luprec=2, insunits=6)

CAPAS = [  # nombre, color, tipo de línea, grosor (mm)
    ("MUROS", 7, "Continuous", 0.50),
    ("PUERTAS", "#8e1b1b", "Continuous", 0.25),
    ("VENTANAS", "#1f5f8b", "Continuous", 0.18),
    ("MOBILIARIO", "#7a5c1e", "Continuous", 0.18),
    ("VEHÍCULO", 8, "HIDDEN2", 0.18),
    ("COTAS", "#3d4f5f", "Continuous", 0.13),
    ("TEXTOS", 7, "Continuous", 0.18),
    ("EJES", "#d0262c", "CENTER", 0.13),
    ("RAYADO", 8, "Continuous", 0.09),
    ("RAYADO-PISOS", 253, "Continuous", 0.05),
    ("GRILLA", "#2a86b5", "Continuous", 0.13),
    ("ÁREAS", 3, "DASHED2", 0.09),
    ("RÓTULO", 7, "Continuous", 0.35),
    ("VENTANA-GRÁFICA", 9, "Continuous", 0.09),
]
for n, col, lt, lw in CAPAS:
    try:
        c.x("layer.new", name=n, color=col, linetype=lt, lineweight=lw)
    except Exception as e:
        print("capa", n, "->", e)
        c.x("layer.new", name=n, color=7, linetype=lt, lineweight=lw)
c.x("layer.set", name="ÁREAS", plot=False)
c.x("layer.set", name="VENTANA-GRÁFICA", plot=False)

c.x("dimstyle", name="NC-100", current=True, DIMTXT=0.18, DIMASZ=0.10, DIMTSZ=0.07,
    DIMEXO=0.10, DIMEXE=0.10, DIMDLE=0.07, DIMTAD=1, DIMDEC=2, DIMGAP=0.05,
    DIMDSEP=",", DIMZIN=0, DIMTXSTY="NC")

# ───────────────────────── geometría de la planta (metros) ─────────────────────────
OUT = (-0.15, -0.15, 18.15, 12.15)
LOCALES = {  # nombre: lista de rectángulos libres (x0, y0, x1, y1)
    "RECEPCIÓN": [(0.15, 0.15, 5.25, 4.35)],
    "SALA DE CONTRATOS": [(5.40, 0.15, 11.25, 4.35)],
    "PASILLO": [(0.15, 4.50, 11.25, 5.70), (9.75, 5.70, 11.25, 8.10)],
    "TALLER / ARMERÍA": [(0.15, 5.85, 4.05, 11.85)],
    "DORMITORIO COMÚN": [(4.20, 5.85, 7.95, 11.85)],
    "BAÑO": [(8.10, 5.85, 9.60, 8.10)],
    "COCINA": [(8.10, 8.25, 11.25, 11.85)],
    "PATIO": [(11.55, 0.15, 17.85, 8.25)],
    "DEPÓSITO": [(11.55, 8.55, 17.85, 11.85)],
}
VENTANAS = [  # (x0, y0, largo, 'h' | 'v') sobre muros de 0,30
    (0.90, -0.15, 1.20, "h"), (6.30, -0.15, 1.50, "h"), (8.90, -0.15, 1.50, "h"),
    (1.40, 11.85, 1.50, "h"), (5.30, 11.85, 1.50, "h"), (9.10, 11.85, 1.20, "h"),
    (14.10, 11.85, 1.20, "h"),
    (-0.15, 1.50, 1.50, "v"), (-0.15, 7.60, 1.80, "v"), (11.25, 1.50, 1.50, "v"),
]
# vanos de puerta: (x0, y0, x1, y1) a través del muro
VANOS = [
    (2.70, -0.15, 3.70, 0.15),      # acceso
    (12.70, -0.15, 16.70, 0.15),    # portón
    (11.25, 4.65, 11.55, 5.55),     # pasillo → patio
    (12.40, 8.25, 14.00, 8.55),     # depósito
    (4.20, 4.35, 5.10, 4.50),       # recepción ↔ pasillo
    (5.80, 4.35, 6.70, 4.50),       # sala ↔ pasillo
    (5.25, 0.60, 5.40, 1.50),       # recepción ↔ sala
    (1.50, 5.70, 2.40, 5.85),       # taller
    (4.60, 5.70, 5.50, 5.85),       # dormitorio
    (8.50, 5.70, 9.20, 5.85),       # baño
    (10.10, 8.10, 11.00, 8.25),     # cocina
]
# puertas: (bisagra x, y, ancho, dirección cerrada en grados, +1/-1 lado de apertura)
PUERTAS = [
    (2.70, 0.15, 1.00, 0, 1), (5.10, 4.35, 0.90, 180, 1), (5.40, 0.60, 0.90, 90, -1),
    (5.80, 4.35, 0.90, 0, -1), (11.55, 4.65, 0.90, 90, -1), (1.50, 5.85, 0.90, 0, 1),
    (4.60, 5.85, 0.90, 0, 1), (9.20, 5.85, 0.70, 180, -1), (11.00, 8.25, 0.90, 180, -1),
    (12.40, 8.55, 0.80, 0, 1), (14.00, 8.55, 0.80, 180, -1),
    (12.70, 0.15, 2.00, 0, 1), (16.70, 0.15, 2.00, 180, -1),
]


def dentro(px, py, r):
    return r[0] < px < r[2] and r[1] < py < r[3]


def contornos(llenos, huecos):
    """Contornos (exteriores antihorarios y agujeros) de unión(llenos) − unión(huecos),
    todo con rectángulos ortogonales. Devuelve [(exterior, [agujeros])]."""
    xs = sorted({round(v, 4) for r in llenos + huecos for v in (r[0], r[2])})
    ys = sorted({round(v, 4) for r in llenos + huecos for v in (r[1], r[3])})

    def lleno(i, j):
        if i < 0 or j < 0 or i >= len(xs) - 1 or j >= len(ys) - 1:
            return False
        px, py = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
        return any(dentro(px, py, r) for r in llenos) and not any(dentro(px, py, r) for r in huecos)

    aristas = {}
    for i in range(len(xs) - 1):
        for j in range(len(ys) - 1):
            if not lleno(i, j):
                continue
            x0, x1, y0, y1 = xs[i], xs[i + 1], ys[j], ys[j + 1]
            for vec, a, b in (((i, j - 1), (x0, y0), (x1, y0)), ((i + 1, j), (x1, y0), (x1, y1)),
                              ((i, j + 1), (x1, y1), (x0, y1)), ((i - 1, j), (x0, y1), (x0, y0))):
                if not lleno(*vec):
                    aristas.setdefault(a, []).append(b)
    lazos = []
    while aristas:
        ini = next(iter(aristas))
        lazo, p = [ini], ini
        while True:
            q = aristas[p].pop()
            if not aristas[p]:
                del aristas[p]
            if q == ini:
                break
            lazo.append(q)
            p = q
        simp = []
        n = len(lazo)
        for k in range(n):
            a, b, d = lazo[k - 1], lazo[k], lazo[(k + 1) % n]
            if abs((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0])) > 1e-9:
                simp.append(b)
        lazos.append(simp)

    def area(l):
        return sum(l[k][0] * l[(k + 1) % len(l)][1] - l[(k + 1) % len(l)][0] * l[k][1] for k in range(len(l))) / 2

    def contiene(l, p):
        d = False
        for k in range(len(l)):
            a, b = l[k], l[(k + 1) % len(l)]
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]:
                d = not d
        return d

    ext = [(l, []) for l in lazos if area(l) > 0]
    for l in lazos:
        if area(l) < 0:
            m = ((l[0][0] + l[1][0]) / 2 + 1e-4, (l[0][1] + l[1][1]) / 2 + 1e-4)
            cand = [e for e in ext if contiene(e[0], m)] or ext
            min(cand, key=lambda e: area(e[0]))[1].append(l)
    return ext


# ───────────────────────── bloques ─────────────────────────
def bloque(nombre, dibujar, desc=""):
    capa("0")
    h = dibujar(100.0, 100.0)
    c.x("block", name=nombre, base=[100.0, 100.0], handles=h, keep="delete", description=desc)


def ins(nombre, x, y, rot=0, esc=1.0):
    return hs(c.x("insert", name=nombre, at=[x, y], rotation=rot, scale=esc))


def b_puerta(x, y):
    return rect(x, y, x + 0.045, y + 1) + hs(c.x("arc", center=[x, y], radius=1, start=0, end=90))


def b_ventana(x, y):
    return rect(x, y, x + 1, y + 1) + line((x, y + 0.4), (x + 1, y + 0.4)) + line((x, y + 0.6), (x + 1, y + 0.6))


def b_silla(x, y):
    return rect(x - 0.22, y - 0.22, x + 0.22, y + 0.16) + rect(x - 0.22, y + 0.16, x + 0.22, y + 0.24)


def b_cucheta(x, y):
    return (rect(x, y, x + 0.9, y + 2.0) + rect(x + 0.15, y + 1.55, x + 0.75, y + 1.90)
            + line((x, y + 1.40), (x + 0.9, y + 1.40)) + line((x, y + 1.40), (x + 0.30, y + 1.10), (x + 0.30, y + 1.40))
            + rect(x + 0.9, y + 0.15, x + 0.98, y + 0.65) + line((x + 0.9, y + 0.32), (x + 0.98, y + 0.32))
            + line((x + 0.9, y + 0.48), (x + 0.98, y + 0.48)))


def b_locker(x, y):
    return rect(x, y, x + 0.45, y + 0.5) + line((x, y), (x + 0.45, y + 0.5)) + line((x + 0.08, y), (x + 0.37, y))


def b_armero(x, y):
    return (rect(x, y, x + 1.2, y + 0.5) + line((x, y), (x + 1.2, y + 0.5)) + line((x, y + 0.5), (x + 1.2, y))
            + line((x + 0.6, y), (x + 0.6, y + 0.5)))


def b_estante(x, y):
    return (rect(x, y, x + 1.8, y + 0.5) + line((x + 0.6, y), (x + 0.6, y + 0.5)) + line((x + 1.2, y), (x + 1.2, y + 0.5))
            + line((x, y), (x + 0.6, y + 0.5)) + line((x + 0.6, y), (x + 1.2, y + 0.5)) + line((x + 1.2, y), (x + 1.8, y + 0.5)))


def b_caja(x, y):
    return rect(x, y, x + 0.6, y + 0.6) + line((x, y), (x + 0.6, y + 0.6)) + line((x, y + 0.6), (x + 0.6, y))


def b_inodoro(x, y):
    return rect(x - 0.22, y - 0.20, x + 0.22, y) + hs(c.x("ellipse", center=[x, y - 0.45], major=[0, 0.25], ratio=0.72))


def b_lavatorio(x, y):
    return (rect(x, y - 0.25, x + 0.45, y + 0.25) + hs(c.x("ellipse", center=[x + 0.25, y], major=[0, 0.18], ratio=0.75))
            + circ(x + 0.06, y, 0.025))


def b_ducha(x, y):
    return (rect(x, y, x + 0.8, y + 0.8) + line((x, y), (x + 0.8, y + 0.8)) + line((x, y + 0.8), (x + 0.8, y))
            + circ(x + 0.4, y + 0.4, 0.05))


def b_tambor(x, y):
    return circ(x, y, 0.29) + circ(x, y, 0.23) + circ(x + 0.12, y + 0.10, 0.03)


def b_norte(x, y):
    h = circ(x, y, 0.6)
    h += hs(c.x("solid", points=[[x, y + 0.6], [x - 0.22, y - 0.42], [x, y - 0.22]]))
    h += pl([(x, y + 0.6), (x + 0.22, y - 0.42), (x, y - 0.22)])
    h += txt(x, y + 0.85, "N", 0.32)
    return h


for nombre, f, d in [
    ("PUERTA", b_puerta, "Hoja de 1,00 con arco de apertura; se escala al ancho"),
    ("VENTANA", b_ventana, "Ventana unitaria; escala X = largo, Y = espesor de muro"),
    ("SILLA", b_silla, "Silla 0,44 × 0,46"), ("CUCHETA", b_cucheta, "Cucheta 0,90 × 2,00 con escalera"),
    ("LOCKER", b_locker, "Locker 0,45 × 0,50"), ("ARMERO", b_armero, "Armero 1,20 × 0,50"),
    ("ESTANTE", b_estante, "Estantería 1,80 × 0,50"), ("CAJA", b_caja, "Cajón 0,60 × 0,60"),
    ("INODORO", b_inodoro, "Inodoro con mochila"), ("LAVATORIO", b_lavatorio, "Lavatorio 0,45 × 0,50"),
    ("DUCHA", b_ducha, "Receptáculo de ducha 0,80 × 0,80"), ("TAMBOR", b_tambor, "Tambor de 200 l"),
    ("NORTE", b_norte, "Símbolo de norte"),
]:
    bloque(nombre, f, d)

# ───────────────────────── muros (doble línea + rayado) ─────────────────────────
rects_locales = [r for rs in LOCALES.values() for r in rs]
vanos_vent = [(x, y, x + l, y + 0.30) if o == "h" else (x, y, x + 0.30, y + l) for x, y, l, o in VENTANAS]
capa("MUROS")
piezas = contornos([OUT], rects_locales + VANOS + vanos_vent)
muros = []
for ext, ags in piezas:
    he = pl(ext)
    ha = [pl(a)[0] for a in ags]
    muros.append(he + ha)
capa("RAYADO")
for grupo in muros:
    c.x("hatch", handles=grupo, pattern="ANSI31", scale=0.02, associative=False)
print("muros:", len(muros), "piezas")

# ───────────────────────── puertas y ventanas (bloques) ─────────────────────────
capa("VENTANAS")
for x, y, l, o in VENTANAS:
    if o == "h":
        ins("VENTANA", x, y, 0, [l, 0.30])
    else:
        ins("VENTANA", x + 0.30, y, 90, [l, 0.30])
capa("PUERTAS")
for x, y, w, ang, lado in PUERTAS:
    ins("PUERTA", x, y, ang, [w, w * lado])
for x0, y0, x1, y1 in VANOS[4:] + [VANOS[2], VANOS[3]]:      # umbrales interiores
    pass

# ───────────────────────── mobiliario ─────────────────────────
capa("MOBILIARIO")
HUECOS = {k: [] for k in LOCALES}     # lo que el rayado de piso tiene que esquivar


def mueble(local, x0, y0, x1, y1):
    HUECOS[local].append((min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)))


def silla(local, x, y, rot):
    ins("SILLA", x, y, rot)
    mueble(local, x - 0.25, y - 0.25, x + 0.25, y + 0.25)


def mesa(local, x0, y0, x1, y1):
    rect(x0, y0, x1, y1)
    mueble(local, x0, y0, x1, y1)


# Recepción
L = "RECEPCIÓN"
mesa(L, 0.90, 2.75, 3.50, 3.40)                       # mostrador
line((0.90, 3.28), (3.50, 3.28))
rect(1.10, 2.88, 1.75, 3.18)                          # libro de registro
silla(L, 2.75, 3.72, 0)
ins("ESTANTE", 0.40, 3.85); mueble(L, 0.40, 3.85, 2.20, 4.35)
for yy in (0.48, 0.98):
    silla(L, 0.42, yy, 90)
for yy in (2.05, 2.55, 3.05):
    silla(L, 4.98, yy, -90)
# Sala de contratos
L = "SALA DE CONTRATOS"
mesa(L, 7.20, 1.55, 9.80, 2.65)
for xx in (7.70, 8.50, 9.30):
    silla(L, xx, 2.92, 0)
    silla(L, xx, 1.28, 180)
silla(L, 6.93, 2.10, 90)
silla(L, 10.07, 2.10, -90)
ins("ESTANTE", 9.95, 3.85, 0, [2 / 3, 1]); mueble(L, 9.95, 3.85, 11.15, 4.35)   # 1,20: deja lugar al rótulo
# Taller / armería
L = "TALLER / ARMERÍA"
mesa(L, 0.15, 7.20, 0.90, 9.80)                       # banco de trabajo
rect(0.32, 7.40, 0.72, 7.70)                          # morsa
line((0.52, 7.40), (0.52, 7.70))
circ(0.52, 9.35, 0.16)                                # amoladora de banco
line((0.15, 8.50), (0.90, 8.50))
circ(1.28, 8.50, 0.18); mueble(L, 1.08, 8.30, 1.48, 8.70)   # banqueta
for yy in (8.00, 9.30):
    ins("ARMERO", 4.05, yy, 90); mueble(L, 3.55, yy, 4.05, yy + 1.20)
ins("ESTANTE", 4.05, 6.05, 90); mueble(L, 3.55, 6.05, 4.05, 7.85)
for yy in (5.95, 6.57):
    ins("CAJA", 0.25, yy); mueble(L, 0.25, yy, 0.85, yy + 0.60)
# Dormitorio común
L = "DORMITORIO COMÚN"
for xx in (4.20, 7.05):
    for yy in (7.20, 9.45):
        if xx < 5:
            ins("CUCHETA", xx, yy); mueble(L, xx, yy, xx + 0.98, yy + 2.0)
        else:
            ins("CUCHETA", xx + 0.90, yy, 0, [-1, 1]); mueble(L, xx - 0.08, yy, xx + 0.90, yy + 2.0)
for k in range(4):
    ins("LOCKER", 6.10 + 0.45 * k, 5.85)
mueble(L, 6.10, 5.85, 7.90, 6.35)
# Baño
L = "BAÑO"
ins("DUCHA", 8.80, 7.30); mueble(L, 8.80, 7.30, 9.60, 8.10)
ins("INODORO", 8.42, 8.10); mueble(L, 8.18, 7.38, 8.66, 8.10)
ins("LAVATORIO", 8.10, 6.95); mueble(L, 8.10, 6.70, 8.55, 7.20)
# Cocina
L = "COCINA"
mesa(L, 8.10, 11.25, 11.25, 11.85)                    # mesada
rect(9.35, 11.37, 10.05, 11.73); circ(9.70, 11.55, 0.04)     # bacha
rect(10.45, 11.31, 11.07, 11.79)                      # anafe
for dx in (0.16, 0.46):
    for dy in (0.13, 0.35):
        circ(10.45 + dx, 11.31 + dy, 0.085)
mesa(L, 8.10, 10.50, 8.80, 11.20)                     # heladera
line((8.74, 10.50), (8.74, 11.20)); line((8.10, 10.50), (8.74, 11.20))
mesa(L, 8.80, 9.05, 10.00, 9.85)
silla(L, 9.40, 10.12, 0); silla(L, 9.40, 8.78, 180)
silla(L, 8.53, 9.45, 90); silla(L, 10.27, 9.45, -90)
# Depósito
L = "DEPÓSITO"
for xx in (11.65, 13.50, 15.35):
    ins("ESTANTE", xx, 11.35); mueble(L, xx, 11.35, xx + 1.80, 11.85)
for xx, yy in ((17.15, 8.65), (17.15, 9.28), (16.52, 8.65), (17.15, 9.91)):
    ins("CAJA", xx, yy); mueble(L, xx, yy, xx + 0.60, yy + 0.60)
for xx in (14.75, 15.40):
    ins("TAMBOR", xx, 8.95); mueble(L, xx - 0.30, 8.65, xx + 0.30, 9.25)
# Patio
L = "PATIO"
ins("TAMBOR", 17.45, 7.85); ins("TAMBOR", 16.82, 7.85); mueble(L, 16.50, 7.53, 17.78, 8.17)
circ(17.15, 0.85, 0.50); circ(17.15, 0.85, 0.42); mueble(L, 16.62, 0.32, 17.68, 1.38)   # tanque de agua
txt(17.15, 0.85, "TANQUE", 0.11)
capa("VEHÍCULO")
c.x("rectang", p1=[13.65, 2.60], p2=[15.75, 7.20], fillet=0.35)
line((13.85, 5.90), (15.55, 5.90)); line((13.95, 5.25), (15.45, 5.25))
line((13.85, 5.90), (13.95, 5.25)); line((15.55, 5.90), (15.45, 5.25))
line((13.85, 3.40), (15.55, 3.40))
for xx in (13.53, 15.75):
    for yy in (3.15, 6.05):
        rect(xx, yy, xx + 0.12, yy + 0.70)
txt(14.70, 4.35, "VEHÍCULO", 0.16)
mueble("PATIO", 13.50, 2.55, 15.90, 7.25)

# ───────────────────────── contornos de local, superficies y rótulos ─────────────────────────
ETIQ = {  # local: (x, y del centro, renglones del nombre, altura)
    "RECEPCIÓN": (2.30, 2.08, ["RECEPCIÓN"], 0.26),
    "SALA DE CONTRATOS": (8.05, 3.72, ["SALA DE CONTRATOS"], 0.24),
    "PASILLO": (7.60, 5.10, None, 0.20),
    "TALLER / ARMERÍA": (2.42, 9.70, ["TALLER", "ARMERÍA"], 0.26),
    "DORMITORIO COMÚN": (6.28, 10.35, ["DORMITORIO", "COMÚN"], 0.22),
    "BAÑO": (9.07, 6.96, ["BAÑO"], 0.18),
    "COCINA": (10.30, 10.48, ["COCINA"], 0.22),
    "PATIO": (16.80, 4.90, ["PATIO"], 0.26),
    "DEPÓSITO": (14.70, 10.02, ["DEPÓSITO"], 0.26),
}
SUP = {}
CONT = {}
for nombre, rs in LOCALES.items():
    capa("ÁREAS")
    ext, _ = contornos(rs, [])[0]
    h = pl(ext)[0]
    CONT[nombre] = h
    SUP[nombre] = round(c.x("area", handle=h)["area"], 2)      # la superficie la mide CADCraft
    capa("TEXTOS")
    x, y, ren, alt = ETIQ[nombre]
    sup = coma(SUP[nombre]) + " m²"
    if ren is None:                                    # una sola línea
        s = f"{nombre} · {sup}"
        txt(x, y, s, alt)
        an, al = len(s) * alt * 0.62 + 0.25, alt + 0.25
        HUECOS[nombre].append((x - an / 2, y - al / 2, x + an / 2, y + al / 2))
        continue
    lineas = [(r, alt) for r in ren] + [(sup, alt * 0.78)]
    if nombre == "BAÑO":
        lineas.append(("1,50 × 2,25", alt * 0.72))
    if nombre == "PATIO":
        lineas.append(("(descubierto)", alt * 0.62))
    paso = alt * 1.45
    y0 = y + paso * (len(lineas) - 1) / 2
    an = max(len(s) * a * 0.64 for s, a in lineas) + 0.22
    for k, (s, a) in enumerate(lineas):
        txt(x, y0 - k * paso, s, a)
    al = paso * (len(lineas) - 1) + alt + 0.24
    HUECOS[nombre].append((x - an / 2, y - al / 2, x + an / 2, y + al / 2))
print("superficies:", SUP)
capa("TEXTOS")
txt(14.70, 0.62, "PORTÓN 4,00", 0.15)
txt(3.20, -0.48, "ACCESO", 0.15)
c.x("solid", points=[[3.20, -0.18], [3.05, -0.36], [3.35, -0.36]])

# ───────────────────────── rayado de pisos ─────────────────────────
PISOS = {
    "RECEPCIÓN": ("NET", 0.189, 0), "SALA DE CONTRATOS": ("NET", 0.189, 0), "PASILLO": ("NET", 0.189, 0),
    "TALLER / ARMERÍA": ("AR-CONC", 0.003, 0), "DEPÓSITO": ("AR-CONC", 0.003, 0),
    "DORMITORIO COMÚN": ("LINE", 0.045, 90), "BAÑO": ("NET", 0.0945, 0), "COCINA": ("NET", 0.0945, 0),
    "PATIO": ("AR-SAND", 0.005, 0),
}
for nombre, rs in LOCALES.items():
    pat, esc, ang = PISOS[nombre]
    capa("0")
    aux = []
    for ext, ags in contornos(rs, HUECOS[nombre]):
        grupo = pl(ext) + [pl(a)[0] for a in ags]
        aux += grupo
        capa("RAYADO-PISOS")
        c.x("hatch", handles=grupo, pattern=pat, scale=esc, angle=ang, associative=False,
            origin=[rs[0][0], rs[0][1]])
        capa("0")
    c.x("erase", handles=aux)

# ───────────────────────── ejes ─────────────────────────
EJX = [(0.0, "1"), (11.40, "2"), (18.0, "3")]
EJY = [(0.0, "A"), (8.40, "B"), (12.0, "C")]
capa("EJES")
for x, n in EJX:
    line((x, -3.05), (x, 15.05))
    h = circ(x, 15.40, 0.35)
    c.x("chprop", handles=h, linetype="Continuous")
    txt(x, 15.40, n, 0.34)
for y, n in EJY:
    line((-3.25, y), (20.55, y))
    h = circ(-3.60, y, 0.35)
    c.x("chprop", handles=h, linetype="Continuous")
    txt(-3.60, y, n, 0.34)

# ───────────────────────── acotado ─────────────────────────
capa("COTAS")


def cadena(vals, fijo, pos, horiz=True):
    """Cadena de cotas: `vals` a lo largo, `fijo` = coordenada del objeto, `pos` = línea de cota."""
    P = (lambda v: [v, fijo]) if horiz else (lambda v: [fijo, v])
    A = (lambda v: [v, pos]) if horiz else (lambda v: [pos, v])
    c.x("dimlinear", p1=P(vals[0]), p2=P(vals[1]), at=A((vals[0] + vals[1]) / 2), rotation=0 if horiz else 90)
    if len(vals) > 2:
        c.x("dimcontinue", points=[P(v) for v in vals[2:]])


def cota(p1, p2, at, horiz=True):
    c.x("dimlinear", p1=list(p1), p2=list(p2), at=list(at), rotation=0 if horiz else 90)


# abajo (frente sobre la Ruta 9): vanos, ejes, total
cadena([0, 0.90, 2.10, 2.70, 3.70, 6.30, 7.80, 8.90, 10.40, 11.40, 12.70, 16.70, 18.0], -0.15, -1.10)
cadena([0, 11.40, 18.0], -0.15, -1.80)
cadena([-0.15, 18.15], -0.15, -2.50)
# arriba
cadena([0, 1.40, 2.90, 5.30, 6.80, 9.10, 10.30, 11.40, 14.10, 15.30, 18.0], 12.15, 13.10)
cadena([0, 11.40, 18.0], 12.15, 13.80)
cadena([-0.15, 18.15], 12.15, 14.50)
# izquierda
cadena([0, 1.50, 3.00, 7.60, 9.40, 12.0], -0.15, -1.10, False)
cadena([0, 8.40, 12.0], -0.15, -1.80, False)
cadena([-0.15, 12.15], -0.15, -2.50, False)
# derecha
cadena([0, 8.40, 12.0], 18.15, 19.10, False)
cadena([-0.15, 12.15], 18.15, 19.80, False)
# parciales interiores (luz libre)
cota((0.15, 1.30), (5.25, 1.30), (1.45, 1.30))
cota((3.95, 0.15), (3.95, 4.35), (3.95, 2.25), False)
cota((5.40, 0.62), (11.25, 0.62), (8.30, 0.62))
cota((10.62, 0.15), (10.62, 4.35), (10.62, 2.25), False)
cota((0.80, 4.50), (0.80, 5.70), (0.80, 5.10), False)
cota((9.75, 7.45), (11.25, 7.45), (10.50, 7.45))
cota((0.15, 10.90), (4.05, 10.90), (2.10, 10.90))
cota((3.32, 5.85), (3.32, 11.85), (3.32, 7.20), False)
cota((4.20, 6.78), (7.95, 6.78), (6.10, 6.78))
cota((5.42, 5.85), (5.42, 11.85), (5.42, 8.85), False)
cota((8.10, 10.92), (11.25, 10.92), (9.70, 10.92))
cota((11.08, 8.25), (11.08, 11.85), (11.08, 10.05), False)
cota((11.55, 10.90), (17.85, 10.90), (14.70, 10.90))
cota((16.22, 8.55), (16.22, 11.85), (16.22, 10.20), False)
cota((11.55, 7.38), (17.85, 7.38), (14.70, 7.38))
cota((13.10, 0.15), (13.10, 8.25), (13.10, 4.20), False)

# ───────────────────────── norte, escala gráfica y frente ─────────────────────────
capa("TEXTOS")
ins("NORTE", 20.45, 14.35)
line((-3.6, -3.25), (21.0, -3.25))
c.x("chprop", handles=line((-3.6, -3.40), (21.0, -3.40)), linetype="DASHDOT")
txt(14.70, -3.78, "RUTA 9  ·  línea de frente", 0.20)
# escala gráfica 0–5 m
ex, ey, eh = 0.0, -4.30, 0.14
for a, b, lleno in ((0, 0.5, True), (0.5, 1, False), (1, 2, True), (2, 3, False), (3, 5, True)):
    h = rect(ex + a, ey, ex + b, ey + eh)
    if lleno:
        c.x("hatch", handles=h, pattern="SOLID", associative=False)
for v in (0, 1, 2, 3, 5):
    txt(ex + v, ey + eh + 0.17, str(v), 0.16)
txt(ex + 5.28, ey + 0.07, "m", 0.16)
txt(ex + 2.5, ey - 0.26, "ESCALA GRÁFICA  ·  1:100", 0.16)

# ───────────────────────── grilla táctica 1,50 m (5 pies) ─────────────────────────
capa("GRILLA")
for k in range(13):
    line((1.5 * k, 0), (1.5 * k, 12))
for k in range(9):
    line((0, 1.5 * k), (18, 1.5 * k))
# coordenadas afuera de la planta (letras arriba y abajo, números a los costados),
# para que no se encimen con los rótulos de los locales
for i in range(12):
    for yy in (12.75, -1.05):
        txt(1.5 * i + 0.75, yy, "ABCDEFGHIJKL"[i], 0.30)
for j in range(8):
    for xx in (-0.75, 18.75):
        txt(xx, 12 - 1.5 * j - 0.75, str(j + 1), 0.30)
c.x("layer.set", name="GRILLA", on=False)
c.x("layer.set", name="ÁREAS", on=False)
c.x("hatchtoback")
c.x("texttofront.all")
c.x("zoom", mode="extents")

# ───────────────────────── lámina (espacio papel, A3 apaisada, mm) ─────────────────────────
LAM = "Lámina 01"
c.x("layout.new", name=LAM, viewport=False)
c.x("layout.set", name=LAM)
print(c.x("pagesetup", device="CADCraft PDF", paper="A3", landscape=True, paperUnits="mm",
          margins=[0, 0, 0, 0], plotStyleTable="None", lineweights=True))
capa("VENTANA-GRÁFICA")
vp = c.x("mview", p1=[12, 12], p2=[338, 285])["viewports"][0]
c.x("viewport.set", handle=vp, scale=10, center=[8.55, 5.55], locked=True)
c.x("pspace")

capa("RÓTULO")
X0, X1, XS = 10, 410, 340
rect(X0, 10, X1, 287)
c.x("chprop", handles=rect(X0 - 0.01, 9.99, X1 + 0.01, 287.01), lineweight=0.7)
line((XS, 10), (XS, 287))
for yy in (232, 160, 104, 62, 50, 40, 30, 20):
    line((XS, yy), (X1, yy))
line((375, 30), (375, 10))
XM = (XS + X1) / 2
# emblema: un faro
capa("RÓTULO")
pl([(369, 252), (381, 252), (378.6, 272), (371.4, 272)])
c.x("hatch", handles=pl([(370.2, 258), (379.8, 258), (379.2, 263), (370.8, 263)]), pattern="SOLID", associative=False)
rect(370.4, 272, 379.6, 273.2)
rect(372, 273.2, 378, 277.6)
line((375, 273.2), (375, 277.6))
pl([(371, 277.6), (379, 277.6), (375, 281.6)])
line((375, 281.6), (375, 283.6))
for a in (-16, 0, 16):
    for s in (-1, 1):
        r0, r1 = 5.5, 17
        line((375 + s * r0 * math.cos(math.radians(a)), 275.4 + r0 * math.sin(math.radians(a))),
             (375 + s * r1 * math.cos(math.radians(a)), 275.4 + r1 * math.sin(math.radians(a))))
line((362, 252), (388, 252))
capa("TEXTOS")
txt(XM, 244.5, "LIGHT HOUSE", 5.6)
txt(XM, 236.6, "OFICINA DE FIXERS  ·  SECTOR 12", 2.1)

# planilla de superficies (tabla)
ORDEN = ["RECEPCIÓN", "SALA DE CONTRATOS", "PASILLO", "TALLER / ARMERÍA", "DORMITORIO COMÚN",
         "BAÑO", "COCINA", "DEPÓSITO", "PATIO"]
NOMB = {"RECEPCIÓN": "Recepción", "SALA DE CONTRATOS": "Sala de contratos", "PASILLO": "Pasillo",
        "TALLER / ARMERÍA": "Taller / armería", "DORMITORIO COMÚN": "Dormitorio común", "BAÑO": "Baño",
        "COCINA": "Cocina", "DEPÓSITO": "Depósito", "PATIO": "Patio (descubierto)"}
cub = sum(SUP[n] for n in ORDEN if n != "PATIO")
filas = [[NOMB[n], coma(SUP[n])] for n in ORDEN] + [["Total cubierto", coma(cub)], ["Total con patio", coma(cub + SUP["PATIO"])]]
try:
    c.x("tablestyle", name="NC", textHeight=2.1, margin=0.9, current=True)
    for cs, th in (("Title", 2.5), ("Header", 2.0), ("Data", 2.1)):
        c.x("tablestyle.cellstyle", style="NC", name=cs, textStyle="NC", textHeight=th)
except Exception as e:
    print("tablestyle:", e)
t = c.x("table", at=[XS + 2, 230], rows=len(filas), cols=2, rowHeight=5.1, colWidth=33,
        cells=filas, title="SUPERFICIES", header=["Local", "m²"])
print("tabla:", t)

# referencias de pisos
txt(XS + 3, 155.5, "REFERENCIAS DE PISOS", 2.5, "ML")
REFS = [("NET", 1.89, 0, "Baldosa 60 × 60 · recepción, sala, pasillo"), ("NET", 0.945, 0, "Cerámico 30 × 30 · baño y cocina"),
        ("LINE", 0.45, 90, "Tablas de madera · dormitorio"), ("AR-CONC", 0.03, 0, "Cemento alisado · taller y depósito"),
        ("AR-SAND", 0.05, 0, "Ripio compactado · patio")]
for k, (pat, esc, ang, s) in enumerate(REFS):
    yy = 144.5 - k * 9.2
    capa("RÓTULO")
    h = rect(XS + 3, yy, XS + 15, yy + 6.4)
    c.x("chprop", handles=h, lineweight=0.18)
    capa("RAYADO")
    c.x("hatch", handles=h, pattern=pat, scale=esc, angle=ang, associative=False, origin=[XS + 3, yy])
    capa("TEXTOS")
    a, b = s.split(" · ")
    txt(XS + 17.5, yy + 4.6, a, 2.1, "ML")
    txt(XS + 17.5, yy + 1.5, b, 1.7, "ML")

# notas
txt(XS + 3, 99.5, "NOTAS", 2.5, "ML")
NOTAS = ["Medidas en metros.",
         "Cotas exteriores: a ejes y a filo de vanos.",
         "Cotas interiores: luz libre entre paramentos.",
         "Muros exteriores 0,30 · interiores 0,15.",
         "Puertas 0,90 · baño 0,70 · acceso 1,00.",
         "Grilla táctica de 1,50 m (5 pies): capa GRILLA,",
         "apagada en esta lámina."]
for k, s in enumerate(NOTAS):
    txt(XS + 3, 94.2 - k * 4.4, s, 1.9, "ML")

# carátula
def campo(x, ytop, rot, valor, h):
    txt(x + 2, ytop - 2.4, rot, 1.5, "ML")
    txt(x + 2, ytop - 6.6, valor, h, "ML")


txt(XS + 2, 59.4, "OBRA", 1.5, "ML")
txt(XS + 2, 54.2, "LIGHT HOUSE — Sede Sector 12", 2.9, "ML")
campo(XS, 50, "UBICACIÓN", "Ruta 9 · Sector 12 · La Nueva Ciudad", 2.4)
campo(XS, 40, "PLANO", "Planta", 3.4)
campo(XS, 30, "ESCALA", "Esc. 1:100", 3.2)
campo(375, 30, "FECHA", "Año 7 d.F.", 3.2)
campo(XS, 20, "LÁMINA", "Lámina 01", 3.2)
campo(375, 20, "FORMATO", "A3 · 420 × 297", 2.6)

# ───────────────────────── salida ─────────────────────────
c.tool("save", {"path": BASE + ".dxf"})
c.tool("save", {"path": BASE + ".dwg"})
print("pdf:", str(c.x("exportpdf", path=BASE + ".pdf", layout=LAM))[:300])
c._rpc("tools/call", {"name": "render", "arguments": {"path": BASE + ".png", "background": "white", "width": 4200, "height": 2970}})

S = os.environ.get("CTRL")
if S:
    for k, w in enumerate(([[60, 150], [200, 260]], [[190, 150], [338, 260]], [[60, 40], [200, 155]], [[190, 40], [338, 155]], [[338, 10], [412, 289]])):
        c._rpc("tools/call", {"name": "render", "arguments": {"path": os.path.join(S, f"z{k}.png"), "background": "white", "window": w, "width": 2000}})

# mapa de combate: modelo, con la grilla prendida y sin cotas ni ejes
c.x("layout.set", name="Model")
for n, on in (("GRILLA", True), ("COTAS", False), ("EJES", False)):
    c.x("layer.set", name=n, on=on)
c._rpc("tools/call", {"name": "render", "arguments": {"path": BASE + "-mapa-de-combate.png", "background": "white",
                                                      "window": [[-1.3, -1.5], [19.3, 13.3]], "width": 3600}})
info = c.tool("inspect_drawing", {})
print("entidades:", info.get("counts"), "| bloques:", info.get("blocks"))
c.close()
