# -*- coding: utf-8 -*-
"""Modelo 3D de la sede de Light House (Sector 12), hecho con CADCraft.

CADCraft guarda geometría 3D (ELEVATION / THICKNESS sobre polilíneas, polilíneas 3D)
pero dibuja y renderiza solo en planta: no tiene EXTRUDE, BOX, sólidos 3D, VPOINT,
3DORBIT ni estilos visuales. Así que:

  1. el modelo 3D va en el DWG/DXF como «2,5D»: cada muro, losa, mueble y el vehículo
     son polilíneas cerradas con elevación y espesor (prismas), el techo curvo y los
     tímpanos son polilíneas 3D; la huella de muros sale de una resta booleana de
     regiones (SUBTRACT) que se controla contra el modelo;
  2. las vistas (isométrica SE, isométrica NO y corte sin techo) se proyectan en este
     script y se dibujan con CADCraft como sólidos 2D sombreados por cara, en orden de
     pintor, con sus aristas; después CADCraft las renderiza a PNG y PDF.

Salidas (junto a fuente\\): sede-light-house-3d.dxf / .dwg / .pdf y previa-3d\\*.png
Unidades: metros. Ejes: x al este, y al norte (frente sobre la Ruta 9 en y = 0), z arriba.
"""
import math
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
from cad import Cad

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
BASE = os.path.join(RAIZ, "sede-light-house-3d")
PREV = os.path.join(RAIZ, "previa-3d")
os.makedirs(PREV, exist_ok=True)

# ───────────────────────── geometría de la planta (la misma del plano 2D) ─────────────────────────
OUT = (-0.15, -0.15, 18.15, 12.15)
LOCALES = {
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
VENTANAS = [
    (0.90, -0.15, 1.20, "h"), (6.30, -0.15, 1.50, "h"), (8.90, -0.15, 1.50, "h"),
    (1.40, 11.85, 1.50, "h"), (5.30, 11.85, 1.50, "h"), (9.10, 11.85, 1.20, "h"),
    (14.10, 11.85, 1.20, "h"),
    (-0.15, 1.50, 1.50, "v"), (-0.15, 7.60, 1.80, "v"), (11.25, 1.50, 1.50, "v"),
]
VANOS = [
    (2.70, -0.15, 3.70, 0.15),      # acceso
    (12.70, -0.15, 16.70, 0.15),    # portón
    (11.25, 4.65, 11.55, 5.55),     # pasillo → patio
    (12.40, 8.25, 14.00, 8.55),     # depósito
    (4.20, 4.35, 5.10, 4.50), (5.80, 4.35, 6.70, 4.50), (5.25, 0.60, 5.40, 1.50),
    (1.50, 5.70, 2.40, 5.85), (4.60, 5.70, 5.50, 5.85), (8.50, 5.70, 9.20, 5.85),
    (10.10, 8.10, 11.00, 8.25),
]
H_INT = 3.20       # altura interior (muros del galpón)
H_PATIO = 2.40     # muro perimetral del patio
FLECHA = 1.60      # flecha del techo curvo de chapa
NSEG = 16          # segmentos del arco

V_RECTS = [(x, y, x + l, y + 0.30) if o == "h" else (x, y, x + 0.30, y + l) for x, y, l, o in VENTANAS]


def dentro(px, py, r):
    return r[0] < px < r[2] and r[1] < py < r[3]


def perfil_vano(k, h):
    if k == 1:
        return []                       # portón: vano completo (las hojas van aparte)
    dintel = {0: 2.20, 3: 2.40}.get(k, 2.10)
    return [(dintel, h)]


def perfil_ventana(k, h):
    if k == 6:                          # ventana alta del depósito
        return [(0.0, 1.50), (2.30, h)]
    return [(0.0, 0.95), (2.10, h)]


# grilla de celdas de muro
XS = sorted({round(v, 4) for r in [OUT] + [q for rs in LOCALES.values() for q in rs] + VANOS + V_RECTS for v in (r[0], r[2])})
YS = sorted({round(v, 4) for r in [OUT] + [q for rs in LOCALES.values() for q in rs] + VANOS + V_RECTS for v in (r[1], r[3])})
# el plano del vidrio parte en dos las celdas de ventana: así alféizar y jambas quedan delante o detrás
# del paño, y el orden de pintor no se confunde
for x0, y0, x1, y1 in V_RECTS:
    if x1 - x0 > y1 - y0:
        YS.append(round((y0 + y1) / 2, 4))
    else:
        XS.append(round((x0 + x1) / 2, 4))
XS, YS = sorted(set(XS)), sorted(set(YS))
NI, NJ = len(XS) - 1, len(YS) - 1
CELDA = {}          # (i, j) -> lista de intervalos z llenos (solo celdas de muro)
UMBRAL = set()      # celdas de vano con piso a la vista
for i in range(NI):
    for j in range(NJ):
        cx, cy = (XS[i] + XS[i + 1]) / 2, (YS[j] + YS[j + 1]) / 2
        if not dentro(cx, cy, OUT) or any(dentro(cx, cy, r) for rs in LOCALES.values() for r in rs):
            continue
        h = H_PATIO if (cx > 11.55 and cy < 8.25) else H_INT
        prof = [(0.0, h)]
        for k, r in enumerate(VANOS):
            if dentro(cx, cy, r):
                prof = perfil_vano(k, h)
                UMBRAL.add((i, j))
        for k, r in enumerate(V_RECTS):
            if dentro(cx, cy, r):
                prof = perfil_ventana(k, h)
        CELDA[(i, j)] = prof


def intervalos(i, j):
    return CELDA.get((i, j), [])


def restar(a, bs):
    """Intervalo a menos la unión de los intervalos bs."""
    res = [a]
    for b in bs:
        nue = []
        for (p, q) in res:
            if b[1] <= p or b[0] >= q:
                nue.append((p, q))
                continue
            if b[0] > p:
                nue.append((p, b[0]))
            if b[1] < q:
                nue.append((b[1], q))
        res = nue
    return [(p, q) for p, q in res if q - p > 1e-6]


# ───────────────────────── caras 3D ─────────────────────────
# cara = dict(p=[(x,y,z)...] (antihoraria vista desde afuera), mat, bordes=[(a,b) en 3D] o None (todos),
#             pas=pasada (0 suelo, 1 pisos, 2 cuerpo, 3 techos), sub=subdividir)
CARAS = []


def cara(pts, mat, pas=2, bordes=None, sub=True):
    CARAS.append(dict(p=[tuple(map(float, q)) for q in pts], mat=mat, pas=pas, bordes=bordes, sub=sub))


def prisma(poly, z0, z1, mat, pas=2, tapa=True, sub=True):
    """Prisma recto de base poligonal convexa (se orienta antihoraria)."""
    n = len(poly)
    if sum(poly[k][0] * poly[(k + 1) % n][1] - poly[(k + 1) % n][0] * poly[k][1] for k in range(n)) < 0:
        poly = poly[::-1]
    for k in range(n):
        (x0, y0), (x1, y1) = poly[k], poly[(k + 1) % n]
        cara([(x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1)], mat, pas, sub=sub)
    if tapa:
        cara([(x, y, z1) for x, y in poly], mat, pas, sub=sub)
    MODELO.append(("prisma", poly, z0, z1, mat))


def caja(x0, y0, x1, y1, z0, z1, mat, **kw):
    prisma([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, mat, **kw)


def ngon(cx, cy, r, n, ang0=0.0):
    return [(cx + r * math.cos(ang0 + 2 * math.pi * k / n), cy + r * math.sin(ang0 + 2 * math.pi * k / n)) for k in range(n)]


MODELO = []   # lo que se dibuja en 3D real dentro del DWG

# --- muros por celdas: caras expuestas y aristas reales ---
VEC = {(1, 0): "E", (-1, 0): "O", (0, 1): "N", (0, -1): "S"}
for (i, j), prof in CELDA.items():
    x0, x1, y0, y1 = XS[i], XS[i + 1], YS[j], YS[j + 1]
    for (di, dj) in VEC:
        vec = intervalos(i + di, j + dj)
        # extremos de la cara (en sentido antihorario visto desde afuera)
        if (di, dj) == (1, 0):
            a, b, lado = (x1, y0), (x1, y1), [(0, -1), (0, 1)]
        elif (di, dj) == (-1, 0):
            a, b, lado = (x0, y1), (x0, y0), [(0, 1), (0, -1)]
        elif (di, dj) == (0, 1):
            a, b, lado = (x1, y1), (x0, y1), [(1, 0), (-1, 0)]
        else:
            a, b, lado = (x0, y0), (x1, y0), [(-1, 0), (1, 0)]
        for iv in prof:
            for (p, q) in restar(iv, vec):
                bordes = [((a[0], a[1], p), (b[0], b[1], p)), ((a[0], a[1], q), (b[0], b[1], q))]
                # aristas verticales: donde la celda vecina a lo largo de la cara no sigue el mismo plano
                for (ex, ey), pt in zip(lado, (a, b)):
                    exp_v = []
                    for iv2 in intervalos(i + ex, j + ey):
                        exp_v += restar(iv2, intervalos(i + ex + di, j + ey + dj))
                    for (s, t) in restar((p, q), exp_v):
                        bordes.append(((pt[0], pt[1], s), (pt[0], pt[1], t)))
                cara([(a[0], a[1], p), (b[0], b[1], p), (b[0], b[1], q), (a[0], a[1], q)], "muro", 2, bordes)
    for (p, q) in prof:                                    # tapas
        bordes = []
        esq = {(1, 0): ((x1, y0), (x1, y1)), (-1, 0): ((x0, y0), (x0, y1)),
               (0, 1): ((x0, y1), (x1, y1)), (0, -1): ((x0, y0), (x1, y0))}
        for d, (u, v) in esq.items():
            if not any(abs(t - q) < 1e-6 and s < q for s, t in intervalos(i + d[0], j + d[1])):
                bordes.append(((u[0], u[1], q), (v[0], v[1], q)))
        cara([(x0, y0, q), (x1, y0, q), (x1, y1, q), (x0, y1, q)], "muro_tapa", 2, bordes)

# --- techo curvo de chapa sobre el galpón (eje norte-sur) y tímpanos ---
TX0, TX1 = -0.15, 11.55
TXC, THW = (TX0 + TX1) / 2, (TX1 - TX0) / 2
TY0, TY1 = -0.45, 12.45     # aleros al frente y al fondo


def z_arco(x):
    return H_INT + FLECHA * (1 - ((x - TXC) / THW) ** 2)


ARCO = [(TX0 + (TX1 - TX0) * k / NSEG) for k in range(NSEG + 1)]
for k in range(NSEG):
    xa, xb = ARCO[k], ARCO[k + 1]
    za, zb = z_arco(xa), z_arco(xb)
    cara([(xa, TY0, za), (xb, TY0, zb), (xb, TY1, zb), (xa, TY1, za)], "chapa", 3)
    for (y0, y1) in ((-0.15, 0.15), (11.85, 12.15)):       # tímpanos (frente y fondo)
        cara([(xa, y0, H_INT), (xb, y0, H_INT), (xb, y0, zb), (xa, y0, za)][::-1][::-1], "timpano", 2,
             bordes=[((xa, y0, za), (xb, y0, zb))] + ([((xa, y0, H_INT), (xa, y0, za))] if k == 0 else [])
             + ([((xb, y0, H_INT), (xb, y0, zb))] if k == NSEG - 1 else []))
        cara([(xb, y1, H_INT), (xa, y1, H_INT), (xa, y1, za), (xb, y1, zb)], "timpano", 2,
             bordes=[((xa, y1, za), (xb, y1, zb))] + ([((xa, y1, H_INT), (xa, y1, za))] if k == 0 else [])
             + ([((xb, y1, H_INT), (xb, y1, zb))] if k == NSEG - 1 else []))
# el frente del tímpano mira al sur: su cara está en y = -0,15 con normal -y (orden a→b ya antihorario desde afuera)
# techo de chapa del depósito (plano, apoyado en sus muros, con alero sobre el patio)
DEP_TECHO = (11.55, 7.95, 18.35, 12.35, H_INT, H_INT + 0.10)
caja(*DEP_TECHO, "chapa_dep", pas=3)

# --- losa, pisos y terreno ---
COLOR_PISO = {"RECEPCIÓN": "baldosa", "SALA DE CONTRATOS": "baldosa", "PASILLO": "baldosa",
              "TALLER / ARMERÍA": "cemento", "DEPÓSITO": "cemento", "DORMITORIO COMÚN": "madera",
              "BAÑO": "ceramico", "COCINA": "ceramico", "PATIO": "ripio"}
JUNTAS = {"baldosa": (0.60, 0.60), "ceramico": (0.30, 0.30), "madera": (None, 0.20)}
PISOS = []
for nombre, rs in LOCALES.items():
    for r in rs:
        PISOS.append((r, COLOR_PISO[nombre]))
for (i, j) in UMBRAL:
    PISOS.append(((XS[i], YS[j], XS[i + 1], YS[j + 1]), "umbral"))
for (x0, y0, x1, y1), m in PISOS:
    cara([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], m, 1, bordes=[], sub=False)
# platea (canto a la vista)
caja(OUT[0], OUT[1], OUT[2], OUT[3], -0.25, 0.0, "platea", pas=1, tapa=False, sub=False)
# terreno y ruta
cara([(-5, -9, -0.25), (23, -9, -0.25), (23, 17, -0.25), (-5, 17, -0.25)], "terreno", 0, bordes=[], sub=False)
cara([(-5, -7.5, -0.25), (23, -7.5, -0.25), (23, -3.0, -0.25), (-5, -3.0, -0.25)], "asfalto", 0, bordes=[], sub=False)
cara([(12.4, -3.0, -0.25), (17.0, -3.0, -0.25), (17.0, -0.15, -0.25), (12.4, -0.15, -0.25)], "ripio", 0, bordes=[], sub=False)
cara([(2.6, -3.0, -0.25), (3.8, -3.0, -0.25), (3.8, -0.15, -0.25), (2.6, -0.15, -0.25)], "umbral", 0, bordes=[], sub=False)
LINEAS_SUELO = [((x, -5.25, -0.25), (x + 1.6, -5.25, -0.25), "raya") for x in [-4.5 + 3.2 * k for k in range(9)]]

# --- aberturas: vidrios y portón ---
for k, (x0, y0, x1, y1) in enumerate(V_RECTS):
    zs = (1.50, 2.30) if k == 6 else (0.95, 2.10)
    # paño de vidrio: dos caras (una por lado), sin cantos, a media pared
    if x1 - x0 > y1 - y0:
        ym = (y0 + y1) / 2
        a, b = (x0, ym), (x1, ym)
    else:
        xm = (x0 + x1) / 2
        a, b = (xm, y1), (xm, y0)
    cara([(a[0], a[1], zs[0]), (b[0], b[1], zs[0]), (b[0], b[1], zs[1]), (a[0], a[1], zs[1])], "vidrio")
    cara([(b[0], b[1], zs[0]), (a[0], a[1], zs[0]), (a[0], a[1], zs[1]), (b[0], b[1], zs[1])], "vidrio")
    MODELO.append(("prisma", [a, b, (b[0] + (0.001 if a[0] == b[0] else 0), b[1] + (0.001 if a[1] == b[1] else 0)),
                              (a[0] + (0.001 if a[0] == b[0] else 0), a[1] + (0.001 if a[1] == b[1] else 0))], zs[0], zs[1], "vidrio"))
caja(12.70, -0.03, 14.70, 0.03, 0.04, 2.30, "porton")                 # hoja cerrada
ang = math.radians(180 - 72)                                          # hoja abierta hacia el patio
hx, hy = 16.70, 0.0
ex, ey = hx + 2.0 * math.cos(ang), hy + 2.0 * math.sin(ang)
nx, ny = -math.sin(ang) * 0.03, math.cos(ang) * 0.03
prisma([(ex - nx, ey - ny), (hx - nx, hy - ny), (hx + nx, hy + ny), (ex + nx, ey + ny)], 0.04, 2.30, "porton")
# puerta de acceso (hoja entreabierta hacia adentro)
ang = math.radians(62)
hx, hy = 2.72, 0.15
ex, ey = hx + 0.95 * math.cos(ang), hy + 0.95 * math.sin(ang)
nx, ny = -math.sin(ang) * 0.025, math.cos(ang) * 0.025
prisma([(hx + nx, hy + ny), (hx - nx, hy - ny), (ex - nx, ey - ny), (ex + nx, ey + ny)], 0.0, 2.15, "madera_osc")

# --- mobiliario en volumen ---
M = "mueble"
caja(0.90, 2.75, 3.50, 3.40, 0, 1.05, M)                    # mostrador
caja(0.85, 2.70, 3.55, 3.45, 1.05, 1.10, "mueble_tapa")
caja(1.10, 2.88, 1.75, 3.18, 1.10, 1.16, "papel")           # libro de registro
caja(7.20, 1.55, 9.80, 2.65, 0.70, 0.76, "mueble_tapa")     # mesa de contratos
for xx, yy in ((7.25, 1.60), (9.69, 1.60), (7.25, 2.54), (9.69, 2.54)):
    caja(xx, yy, xx + 0.06, yy + 0.06, 0, 0.70, "metal")


def silla(x, y, rot):
    caja(x - 0.21, y - 0.21, x + 0.21, y + 0.21, 0, 0.46, "silla")
    dx, dy = {0: (0, 1), 180: (0, -1), 90: (-1, 0), -90: (1, 0)}[rot]
    cx, cy = x + dx * 0.19, y + dy * 0.19
    w = 0.21
    if dx == 0:
        caja(x - w, cy - 0.03, x + w, cy + 0.03, 0.46, 0.92, "silla")
    else:
        caja(cx - 0.03, y - w, cx + 0.03, y + w, 0.46, 0.92, "silla")


for xx in (7.70, 8.50, 9.30):
    silla(xx, 2.92, 0)
    silla(xx, 1.28, 180)
silla(6.93, 2.10, 90)
silla(10.07, 2.10, -90)
silla(2.75, 3.72, 0)
for yy in (2.05, 2.55, 3.05):
    silla(4.98, yy, -90)
caja(0.40, 3.85, 2.20, 4.35, 0, 2.00, "estante")             # estantes
caja(9.95, 3.85, 11.15, 4.35, 0, 2.00, "estante")
# taller / armería
caja(0.15, 7.20, 0.90, 9.80, 0, 0.90, "banco")              # banco de trabajo
caja(0.32, 7.40, 0.72, 7.70, 0.90, 1.12, "metal")           # morsa
prisma(ngon(0.52, 9.35, 0.16, 10), 0.90, 1.20, "metal")     # amoladora
prisma(ngon(1.28, 8.50, 0.18, 10), 0, 0.62, "metal")        # banqueta
for yy in (8.00, 9.30):
    caja(3.55, yy, 4.05, yy + 1.20, 0, 1.90, "armero")       # armeros
    for k in range(5):
        caja(3.50, yy + 0.12 + 0.22 * k, 3.56, yy + 0.18 + 0.22 * k, 0.30, 1.75, "metal")
caja(3.55, 6.05, 4.05, 7.85, 0, 2.00, "estante")
for yy in (5.95, 6.57):
    caja(0.25, yy, 0.85, yy + 0.60, 0, 0.60, "caja")
# dormitorio: cuatro cuchetas
for xx in (4.20, 7.05):
    for yy in (7.20, 9.45):
        for (px, py) in ((xx, yy), (xx + 0.84, yy), (xx, yy + 1.94), (xx + 0.84, yy + 1.94)):
            caja(px, py, px + 0.06, py + 0.06, 0, 1.85, "metal")
        for z in (0.30, 1.40):
            caja(xx + 0.03, yy + 0.03, xx + 0.87, yy + 1.97, z, z + 0.08, "metal")
            caja(xx + 0.06, yy + 0.06, xx + 0.84, yy + 1.94, z + 0.08, z + 0.24, "colchon")
            caja(xx + 0.18, yy + 1.52, xx + 0.72, yy + 1.86, z + 0.24, z + 0.34, "papel")   # almohada
caja(6.10, 5.85, 7.90, 6.35, 0, 1.90, "locker")
for k in range(1, 4):
    caja(6.10 + 0.45 * k - 0.01, 6.35, 6.10 + 0.45 * k + 0.01, 6.37, 0.05, 1.85, "metal")
# baño
caja(8.80, 7.30, 9.60, 8.10, 0, 0.08, "papel")
caja(8.20, 7.88, 8.64, 8.10, 0, 0.80, "papel")
prisma(ngon(8.42, 7.65, 0.22, 10), 0, 0.42, "papel")
caja(8.10, 6.70, 8.55, 7.20, 0.70, 0.86, "papel")
# cocina
caja(8.10, 11.25, 11.25, 11.85, 0, 0.90, "mueble")          # mesada
caja(8.10, 11.20, 11.25, 11.85, 0.90, 0.94, "mesada")
caja(8.10, 10.50, 8.80, 11.20, 0, 1.80, "heladera")
caja(8.80, 9.05, 10.00, 9.85, 0.70, 0.76, "mueble_tapa")
for xx, yy in ((8.85, 9.10), (9.89, 9.10), (8.85, 9.74), (9.89, 9.74)):
    caja(xx, yy, xx + 0.06, yy + 0.06, 0, 0.70, "metal")
silla(9.40, 10.12, 0); silla(9.40, 8.78, 180); silla(8.53, 9.45, 90); silla(10.27, 9.45, -90)
# depósito
for xx in (11.65, 13.50, 15.35):
    caja(xx, 11.35, xx + 1.80, 11.85, 0, 2.20, "estante")
for xx, yy in ((17.15, 8.65), (17.15, 9.28), (16.52, 8.65), (17.15, 9.91)):
    caja(xx, yy, xx + 0.60, yy + 0.60, 0, 0.60, "caja")
caja(17.18, 8.68, 17.72, 9.22, 0.60, 1.15, "caja")
for xx in (14.75, 15.40):
    prisma(ngon(xx, 8.95, 0.29, 12), 0, 0.90, "tambor")
# patio
for xx in (17.45, 16.82):
    prisma(ngon(xx, 7.85, 0.29, 12), 0, 0.90, "tambor")
prisma(ngon(17.15, 0.85, 0.50, 16), 0, 1.60, "tanque")
# vehículo: carrocería con esquinas ochavadas, cabina y ruedas
X0, Y0, X1, Y1, CH = 13.65, 2.60, 15.75, 7.20, 0.30


def ochava(x0, y0, x1, y1, c):
    return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]


prisma(ochava(X0, Y0, X1, Y1, CH), 0.32, 1.05, "vehiculo")
prisma(ochava(X0 + 0.15, 3.40, X1 - 0.15, 5.90, 0.25), 1.05, 1.62, "cabina")
caja(X0 + 0.25, 3.47, X1 - 0.25, 5.83, 1.62, 1.66, "vehiculo")
for xx in (13.53, 15.75):
    for yy in (3.15, 6.05):
        caja(xx, yy, xx + 0.12, yy + 0.70, 0, 0.66, "rueda")

# ───────────────────────── vistas ─────────────────────────
MAT = {  # color base (r, g, b)
    "muro": (196, 186, 166), "muro_tapa": (150, 140, 124), "timpano": (176, 160, 138),
    "chapa": (122, 74, 54), "chapa_dep": (110, 82, 66),
    "baldosa": (200, 196, 186), "ceramico": (176, 190, 192), "madera": (150, 112, 70),
    "cemento": (158, 154, 146), "ripio": (172, 160, 130), "umbral": (130, 126, 118),
    "platea": (110, 106, 98), "terreno": (86, 84, 70), "asfalto": (52, 52, 54), "raya": (214, 203, 182),
    "vidrio": (95, 138, 166), "porton": (142, 27, 27), "madera_osc": (96, 58, 32),
    "mueble": (122, 92, 30), "mueble_tapa": (156, 122, 56), "papel": (226, 220, 206), "metal": (78, 84, 90),
    "silla": (60, 62, 66), "estante": (110, 96, 74), "banco": (128, 98, 52), "armero": (66, 72, 78),
    "caja": (160, 128, 78), "colchon": (214, 203, 182), "locker": (90, 104, 96), "mesada": (88, 88, 92),
    "heladera": (214, 212, 204), "tambor": (156, 122, 53), "tanque": (60, 70, 76),
    "vehiculo": (58, 63, 68), "cabina": (43, 58, 68), "rueda": (26, 26, 28),
}
LUZ = (0.35, -0.55, 0.76)
_n = math.sqrt(sum(v * v for v in LUZ))
LUZ = tuple(v / _n for v in LUZ)


def sub3(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def cruz(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def norm(a):
    n = math.sqrt(dot(a, a))
    return (a[0] / n, a[1] / n, a[2] / n) if n > 1e-12 else (0, 0, 0)


def normal(pts):
    n = (0.0, 0.0, 0.0)
    for k in range(len(pts)):
        a, b = pts[k], pts[(k + 1) % len(pts)]
        n = (n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1]))
    return norm(n)


def tono(mat, nrm):
    r, g, b = MAT[mat]
    f = 0.58 + 0.42 * max(0.0, dot(nrm, LUZ))
    return "#%02x%02x%02x" % tuple(min(255, int(v * f)) for v in (r, g, b))


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def parches(c, paso):
    """Divide una cara (cuadrilátero) en parches de ~paso para el orden de pintor."""
    p = c["p"]
    if len(p) > 4:                       # polígono: abanico de triángulos (SOLID admite 3 o 4 vértices)
        return [[p[0], p[k], p[k + 1]] for k in range(1, len(p) - 1)]
    if not c["sub"] or len(p) != 4:
        return [p]
    la = max(math.dist(p[0], p[1]), math.dist(p[3], p[2]))
    lb = max(math.dist(p[1], p[2]), math.dist(p[0], p[3]))
    na, nb = max(1, math.ceil(la / paso - 1e-6)), max(1, math.ceil(lb / paso - 1e-6))
    out = []
    for i in range(na):
        for j in range(nb):
            u0, u1, v0, v1 = i / na, (i + 1) / na, j / nb, (j + 1) / nb

            def P(u, v):
                return lerp(lerp(p[0], p[1], u), lerp(p[3], p[2], u), v)
            out.append([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)])
    return out


def recortar_seg(seg, poly, nrm):
    """Parte del segmento 3D `seg` que cae sobre el contorno del parche `poly` (para dibujar
    solo las aristas reales de la cara que corresponden a ese parche)."""
    a, b = seg
    d = sub3(b, a)
    L = math.sqrt(dot(d, d))
    if L < 1e-9:
        return None
    t0, t1 = 0.0, 1.0
    # el segmento tiene que estar sobre el contorno del parche: recortamos contra los
    # semiespacios (en el plano de la cara) de las aristas del parche, con tolerancia
    for k in range(len(poly)):
        p, q = poly[k], poly[(k + 1) % len(poly)]
        e = sub3(q, p)
        inn = cruz(nrm, e)                 # hacia adentro del parche
        fa = dot(sub3(a, p), inn)
        fd = dot(d, inn)
        tol = 1e-7 * (1 + math.sqrt(dot(inn, inn)))
        if abs(fd) < 1e-12:
            if fa < -tol:
                return None
            continue
        t = (-tol - fa) / fd
        if fd > 0:
            t0 = max(t0, t)
        else:
            t1 = min(t1, t)
    if t1 - t0 < 1e-6:
        return None
    return (lerp(a, b, t0), lerp(a, b, t1))


def vista(direccion, con_techo=True, corte=None):
    """Devuelve lista ordenada de primitivas 2D: ('S', pts2d, color) y ('L', p, q, color)."""
    d = norm(direccion)
    der = norm(cruz((0, 0, 1), d))
    arr = cruz(d, der)

    def pr(p):
        return (dot(p, der), dot(p, arr))

    prims = []
    for pas in (0, 1, 2, 3):
        if pas == 3 and not con_techo:
            continue
        lote = []
        for c in CARAS:
            if c["pas"] != pas:
                continue
            if not con_techo and c["mat"] == "timpano":
                continue
            pts = c["p"]
            if corte is not None and c["pas"] == 2:
                pts = [(x, y, min(z, corte)) for x, y, z in pts]
                if max(z for _, _, z in c["p"]) > corte + 1e-6 and min(z for _, _, z in c["p"]) >= corte - 1e-6:
                    # cara entera por encima del corte: si es una tapa, va al plano de corte
                    if abs(normal(c["p"])[2]) < 0.5:
                        continue
            nrm = normal(pts)
            if dot(nrm, d) <= 1e-6:
                continue
            col = tono(c["mat"], nrm)
            if corte is not None and c["pas"] == 2 and nrm[2] > 0.5 and abs(pts[0][2] - corte) < 1e-6 and c["mat"].startswith("muro"):
                col = "#2a2622"                          # muro cortado: poché oscuro
            bordes = c["bordes"]
            if bordes is None:
                bordes = [(pts[k], pts[(k + 1) % len(pts)]) for k in range(len(pts))]
            elif corte is not None and c["pas"] == 2:
                bordes = [((a[0], a[1], min(a[2], corte)), (b[0], b[1], min(b[2], corte))) for a, b in bordes]
            for pa in parches(dict(c, p=pts), 0.5 if pas != 1 else 99):
                prof = dot(tuple(sum(q[k] for q in pa) / len(pa) for k in range(3)), d)
                segs = []
                for s in bordes:
                    r = recortar_seg(s, pa, nrm)
                    if r:
                        segs.append(r)
                lote.append((prof, pa, col, segs))
        if pas >= 2:
            lote.sort(key=lambda t: t[0])
        for prof, pa, col, segs in lote:
            prims.append(("S", [pr(q) for q in pa], col))
            for a, b in segs:
                prims.append(("L", pr(a), pr(b), "#2a2622"))
        if pas == 0:
            for a, b, m in LINEAS_SUELO:
                prims.append(("L", pr(a), pr(b), "#%02x%02x%02x" % MAT[m]))
        if pas == 1:        # juntas de piso
            for (x0, y0, x1, y1), m in PISOS:
                if m not in JUNTAS:
                    continue
                jx, jy = JUNTAS[m]
                colj = "#%02x%02x%02x" % tuple(int(v * 0.80) for v in MAT[m])
                if jx:
                    x = x0 + jx
                    while x < x1 - 1e-6:
                        prims.append(("L", pr((x, y0, 0)), pr((x, y1, 0)), colj)); x += jx
                if jy:
                    y = y0 + jy
                    while y < y1 - 1e-6:
                        prims.append(("L", pr((x0, y, 0)), pr((x1, y, 0)), colj)); y += jy
    return prims


# ───────────────────────── CADCraft ─────────────────────────
t_ini = time.time()
c = Cad()
c.tool("new_drawing", {"metric": True})
c.x("style", name="NC", font="Arial", current=True)
c.x("units", lunits=2, luprec=2, insunits=6)


def hs(r):
    if isinstance(r, dict):
        if r.get("handle"):
            return [r["handle"]]
        if "handles" in r:
            return list(r["handles"])
    return []


CAPAS = [
    ("3D-MUROS", "#c4baa6"), ("3D-TÍMPANOS", "#b0a08a"), ("3D-TECHO", "#7a4a36"), ("3D-LOSA-PISOS", "#8a857c"),
    ("3D-ABERTURAS", "#5f8aa6"), ("3D-PORTÓN", "#8e1b1b"), ("3D-MOBILIARIO", "#9c7a35"), ("3D-VEHÍCULO", "#3a3f44"),
    ("3D-HUELLA-MUROS", "#d0262c"),
    ("ISO-SE", 7), ("ISO-NO", 7), ("CORTE-SIN-TECHO", 7), ("VISTAS-TEXTOS", 7), ("VENTANA-GRÁFICA", 9),
]
for n, col in CAPAS:
    c.x("layer.new", name=n, color=col)
c.x("layer.set", name="VENTANA-GRÁFICA", plot=False)

CAPA_MAT = {"muro": "3D-MUROS", "vidrio": "3D-ABERTURAS", "porton": "3D-PORTÓN", "madera_osc": "3D-ABERTURAS",
            "platea": "3D-LOSA-PISOS", "chapa_dep": "3D-TECHO", "vehiculo": "3D-VEHÍCULO", "cabina": "3D-VEHÍCULO",
            "rueda": "3D-VEHÍCULO"}


def setz(z0, th):
    c.x("setvar", name="ELEVATION", value=round(z0, 4))
    c.x("setvar", name="THICKNESS", value=round(th, 4))


# 1) muros como prismas reales (elevación + espesor), celdas fundidas por filas
c.x("layer.current", name="3D-MUROS")
n_muros = 0
for j in range(NJ):
    i = 0
    while i < NI:
        prof = CELDA.get((i, j))
        if not prof:
            i += 1
            continue
        k = i
        while k + 1 < NI and CELDA.get((k + 1, j)) == prof:
            k += 1
        for (p, q) in prof:
            c.x("rectang", p1=[XS[i], YS[j]], p2=[XS[k + 1], YS[j + 1]], elevation=p, thickness=q - p)
            n_muros += 1
        i = k + 1
print("prismas de muro:", n_muros)

# 2) huella de muros por resta booleana de regiones (SUBTRACT) y control contra el modelo
c.x("layer.current", name="3D-HUELLA-MUROS")
setz(0, 0)
base = hs(c.x("rectang", p1=[OUT[0], OUT[1]], p2=[OUT[2], OUT[3]], elevation=0, thickness=0))
huecos = []
for nombre, rs in LOCALES.items():
    if len(rs) == 1:
        r = rs[0]
        huecos += hs(c.x("rectang", p1=[r[0], r[1]], p2=[r[2], r[3]], elevation=0, thickness=0))
    else:   # pasillo en L, un solo contorno
        huecos += hs(c.x("pline", vertices=[[0.15, 4.50], [11.25, 4.50], [11.25, 8.10], [9.75, 8.10], [9.75, 5.70], [0.15, 5.70]], closed=True))
# los vanos no se restan acá: tocan los bordes de los locales y CADCraft todavía no combina
# regiones con bordes superpuestos; en el modelo 3D los vanos salen de los perfiles de muro
def regiones():
    r = c.tool("query_entities", {"layer": "3D-HUELLA-MUROS", "type": "Region"})
    return [e["handle"] for e in r.get("entities", [])]


print(c.x("region", handles=base))
reg_b = regiones()
print(c.x("region", handles=huecos))
reg_h = [h for h in regiones() if h not in reg_b]
print("regiones:", len(reg_b), "+", len(reg_h))
c.x("subtract", **{"from": reg_b, "remove": reg_h})
reg = c.tool("query_entities", {"layer": "3D-HUELLA-MUROS"})
hreg = [e["handle"] for e in reg.get("entities", [])]
mp = c.x("massprop", handles=hreg)
area_reg = sum(o.get("area", 0) for o in (mp.get("regions") or mp.get("objects") or [])) if isinstance(mp, dict) else None
area_celdas = sum((XS[i + 1] - XS[i]) * (YS[j + 1] - YS[j]) for (i, j), prof in CELDA.items() if (i, j) not in UMBRAL or any(p == 0 for p, _ in prof))
area_celdas = sum((XS[i + 1] - XS[i]) * (YS[j + 1] - YS[j]) for (i, j) in CELDA)
print("huella de muros: región", area_reg, "| celdas", round(area_celdas, 4), "| massprop:", str(mp)[:300])

# 3) tímpanos y techo curvo (polilíneas 3D), techo del depósito
c.x("layer.current", name="3D-TÍMPANOS")
for y in (-0.15, 0.15, 11.85, 12.15):
    c.x("3dpoly", points=[[TX0, y, H_INT]] + [[x, y, z_arco(x)] for x in ARCO] + [[TX1, y, H_INT]], closed=True)
c.x("layer.current", name="3D-TECHO")
for y in [TY0] + [1.5 * k for k in range(1, 9)] + [TY1]:
    c.x("3dpoly", points=[[x, y, z_arco(x)] for x in ARCO])
for x in ARCO:
    c.x("3dpoly", points=[[x, TY0, z_arco(x)], [x, TY1, z_arco(x)]])

# 4) losa, pisos y prismas (mobiliario, aberturas, portón, vehículo)
c.x("layer.current", name="3D-LOSA-PISOS")
for (x0, y0, x1, y1), m in PISOS:
    c.x("rectang", p1=[x0, y0], p2=[x1, y1], elevation=0, thickness=0)
for tipo, poly, z0, z1, mat in MODELO:
    if mat == "vehiculo" and len(poly) == 8:
        continue                         # la carrocería va como caja redondeada (abajo)
    c.x("layer.current", name=CAPA_MAT.get(mat, "3D-MOBILIARIO" if mat not in ("chapa", "timpano") else "3D-TECHO"))
    setz(z0, z1 - z0)
    c.x("pline", vertices=[list(p) for p in poly], closed=True)
# el vehículo además como caja redondeada (RECTANG con empalme, elevación y espesor)
c.x("layer.current", name="3D-VEHÍCULO")
c.x("rectang", p1=[X0, Y0], p2=[X1, Y1], fillet=0.35, elevation=0.32, thickness=0.73)
setz(0, 0)
print("modelo 3D listo", round(time.time() - t_ini, 1), "s")

# 5) vistas proyectadas
VISTAS = [
    ("ISO-SE", (1, -1, 0.82), True, None, "ISOMÉTRICA SURESTE"),
    ("ISO-NO", (-1, 1, 0.82), True, None, "ISOMÉTRICA NOROESTE"),
    ("CORTE-SIN-TECHO", (1, -1.15, 1.25), False, None, "SIN TECHO · VISTA DESDE EL SURESTE"),
]
OX = 40.0
BOUNDS = {}
for nombre, dirv, techo, corte, titulo in VISTAS:
    t0 = time.time()
    prims = vista(dirv, techo, corte)
    xs = [p[0] for pr_ in prims if pr_[0] == "S" for p in pr_[1]]
    ys = [p[1] for pr_ in prims if pr_[0] == "S" for p in pr_[1]]
    mx, my = min(xs), min(ys)
    dx, dy = OX - mx, -my
    w, h = max(xs) - mx, max(ys) - my
    BOUNDS[nombre] = (OX, 0.0, OX + w, h, titulo)
    c.x("layer.current", name=nombre)
    por_color = {}
    for p_ in prims:
        if p_[0] == "S":
            # cada parche se agranda 1 cm desde su centro para tapar la junta antialias entre sólidos
            gx = sum(x for x, _ in p_[1]) / len(p_[1])
            gy = sum(y for _, y in p_[1]) / len(p_[1])
            q = []
            for x, y in p_[1]:
                ux, uy = x - gx, y - gy
                L = math.hypot(ux, uy) or 1.0
                q.append([round(x + ux / L * 0.010 + dx, 4), round(y + uy / L * 0.010 + dy, 4)])
            q = [q[0], q[1], q[3], q[2]] if len(q) == 4 else q          # orden de SOLID: 1, 2, 4, 3
            hh = hs(c.x("solid", points=q))
            por_color.setdefault(p_[2], []).extend(hh)
        else:
            (ax, ay), (bx, by) = p_[1], p_[2]
            if math.hypot(bx - ax, by - ay) < 1e-3:
                continue
            hh = hs(c.x("line", points=[[round(ax + dx, 4), round(ay + dy, 4)], [round(bx + dx, 4), round(by + dy, 4)]]))
            por_color.setdefault(p_[3], []).extend(hh)
    for col, hh in por_color.items():
        for k in range(0, len(hh), 2000):
            c.x("properties.set", handles=hh[k:k + 2000], color=col)
    c.x("layer.current", name="VISTAS-TEXTOS")
    c.x("text", at=[OX + w / 2, -1.6], text=titulo, height=0.70, justify="MC")
    c.x("text", at=[OX + w / 2, -2.6], text="LIGHT HOUSE · Sede Sector 12 · Ruta 9", height=0.42, justify="MC")
    print(nombre, len(prims), "primitivas", round(time.time() - t0, 1), "s")
    OX += w + 12.0

c.x("zoom", mode="extents")

# ───────────────────────── lámina PDF (A3 apaisada) con las tres vistas ─────────────────────────
LAM = "Vistas 3D"
c.x("layout.new", name=LAM, viewport=False)
c.x("layout.set", name=LAM)
c.x("pagesetup", device="CADCraft PDF", paper="A3", landscape=True, paperUnits="mm",
    margins=[0, 0, 0, 0], plotStyleTable="None", lineweights=False)
CAJAS = {"ISO-SE": (12, 150, 209, 285), "CORTE-SIN-TECHO": (211, 150, 408, 285), "ISO-NO": (12, 12, 209, 148)}
MARG = (0.6, 3.0, 0.6, 0.6)       # márgenes del modelo alrededor de cada vista (izq, abajo con títulos, der, arriba)
ESC = min(min((px1 - px0) / (BOUNDS[n][2] - BOUNDS[n][0] + MARG[0] + MARG[2]),
              (py1 - py0) / (BOUNDS[n][3] - BOUNDS[n][1] + MARG[1] + MARG[3])) for n, (px0, py0, px1, py1) in CAJAS.items())
print("escala de la lámina: 1:%.0f" % (1000 / ESC))
c.x("layer.current", name="VENTANA-GRÁFICA")
for nombre, (px0, py0, px1, py1) in CAJAS.items():
    bx0, by0, bx1, by1, _ = BOUNDS[nombre]
    mx0, my0, mx1, my1 = bx0 - MARG[0], by0 - MARG[1], bx1 + MARG[2], by1 + MARG[3]
    w, h = (mx1 - mx0) * ESC, (my1 - my0) * ESC
    qx, qy = (px0 + px1 - w) / 2, (py0 + py1 - h) / 2
    vp = c.x("mview", p1=[qx, qy], p2=[qx + w, qy + h])["viewports"][0]
    c.x("viewport.set", handle=vp, scale=ESC, center=[(mx0 + mx1) / 2, (my0 + my1) / 2], locked=True)
c.x("pspace")
c.x("layer.current", name="VISTAS-TEXTOS")
c.x("rectang", p1=[8, 8], p2=[412, 289])
TX = 310
c.x("text", at=[TX, 100], text="LIGHT HOUSE", height=11, justify="MC")
c.x("text", at=[TX, 86], text="Sede Sector 12 · Ruta 9", height=4.5, justify="MC")
c.x("text", at=[TX, 68], text="Modelo 3D · vistas axonométricas", height=3.6, justify="MC")
c.x("text", at=[TX, 60], text="Muros interiores 3,20 · muro del patio 2,40", height=2.8, justify="MC")
c.x("text", at=[TX, 54], text="Techo curvo de chapa, flecha 1,60 · depósito con chapa plana", height=2.8, justify="MC")
c.x("text", at=[TX, 36], text="Escala aprox. 1:%.0f · medidas en metros" % (1000 / ESC), height=2.8, justify="MC")
c.x("text", at=[TX, 26], text="Año 7 d.F. · Lámina 3D-01", height=2.8, justify="MC")

# ───────────────────────── salida ─────────────────────────
c.x("layout.set", name="Model")
c.tool("save", {"path": BASE + ".dxf"})
c.tool("save", {"path": BASE + ".dwg"})
print("pdf:", str(c.x("exportpdf", path=BASE + ".pdf", layout=LAM))[:200])
for nombre, archivo in (("ISO-SE", "iso-se.png"), ("ISO-NO", "iso-no.png"), ("CORTE-SIN-TECHO", "corte-sin-techo.png")):
    bx0, by0, bx1, by1, _ = BOUNDS[nombre]
    win = [[bx0 - 1.0, by0 - 3.4], [bx1 + 1.0, by1 + 1.0]]
    c._rpc("tools/call", {"name": "render", "arguments": {"path": os.path.join(PREV, archivo), "background": "#efebe3",
                                                          "window": win, "width": 2400}})
info = c.tool("inspect_drawing", {})
print("entidades:", info.get("counts"))
print("total", round(time.time() - t_ini, 1), "s")
c.close()
for ext in (".bak", ".dwg.bak", ".dxf.bak"):
    for f in os.listdir(RAIZ):
        if f.endswith(".bak") and f.startswith("sede-light-house-3d"):
            os.remove(os.path.join(RAIZ, f))
