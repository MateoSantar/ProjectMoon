# -*- coding: utf-8 -*-
"""Generadores procedurales tileables escritos como funciones de Pixel Processor.

Todo trabaja sobre $pos en [0,1) y una cantidad entera de celdas N, con el índice
de celda envuelto (mod N) para que la textura repita sin costuras.
"""


def hash2(F, c, seed):
    """Ruido blanco determinístico de una celda (float2) -> [0,1)."""
    k = F.c2(127.1 + seed * 7.31, 311.7 + seed * 3.17)
    return F.fract(F.mul(F.sin(F.dot(c, k)), F.c(43758.5453)))


def hash2b(F, c, seed):
    k = F.c2(269.5 + seed * 5.13, 183.3 + seed * 2.71)
    return F.fract(F.mul(F.sin(F.dot(c, k)), F.c(43758.5453)))


def wrap(F, c, n):
    """Envuelve un índice de celda float2 en [0, n)."""
    nn = F.c2(n, n)
    return F.sub(c, F.mul(F.floor(F.div(c, nn)), nn))


def value_noise(F, p, n, seed=0):
    """Ruido de valor suavizado con n celdas por lado (tileable)."""
    q = F.muls(p, F.c(n))
    i = F.floor(q)
    f = F.sub(q, i)
    u = F.smooth(f)
    def h(dx, dy):
        return hash2(F, wrap(F, F.add(i, F.c2(dx, dy)), n), seed)
    a, b, c, d = h(0, 0), h(1, 0), h(0, 1), h(1, 1)
    ux, uy = F.x(u), F.y(u)
    return F.lerp(F.lerp(a, b, ux), F.lerp(c, d, ux), uy)


def fbm(F, p, n, octavas=5, seed=0, ganancia=0.5, p_offset=None):
    """Suma fractal de ruido de valor; devuelve aprox. [0,1]."""
    total = None
    amp, norm = 1.0, 0.0
    for o in range(octavas):
        v = value_noise(F, p, n * (2 ** o), seed + o * 13)
        t = F.mul(v, F.c(amp))
        total = t if total is None else F.add(total, t)
        norm += amp
        amp *= ganancia
    return F.mul(total, F.c(1.0 / norm))


def voronoi(F, p, n, seed=0, jitter=0.85):
    """Devuelve (f1, f2, id) del Voronoi tileable con n celdas por lado.

    f1/f2 en unidades de celda; id = hash de la celda ganadora en [0,1).
    """
    q = F.muls(p, F.c(n))
    i = F.floor(q)
    f = F.sub(q, i)
    f1 = F.c(8.0)
    f2 = F.c(8.0)
    cid = F.c(0.0)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            g = F.c2(dx, dy)
            cell = wrap(F, F.add(i, g), n)
            ox = F.add(F.c(0.5 * (1 - jitter)), F.mul(hash2(F, cell, seed), F.c(jitter)))
            oy = F.add(F.c(0.5 * (1 - jitter)), F.mul(hash2b(F, cell, seed), F.c(jitter)))
            r = F.sub(F.add(g, F.vec2(ox, oy)), f)
            d = F.length2(r)
            # f2 = min(f2, max(f1, d)); f1 = min(f1, d)
            f2 = F.min(f2, F.max(f1, d))
            es_menor = F._add("lr", [d, f1])
            cid = F._add("ifelse", [es_menor, hash2(F, cell, seed + 41), cid])
            f1 = F.min(f1, d)
    return f1, f2, cid
