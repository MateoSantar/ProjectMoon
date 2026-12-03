# -*- coding: utf-8 -*-
"""Los cuatro materiales de La Nueva Ciudad, como grafos de nodos atómicos."""
import ruidos as R


def dos_hash(f, seed):
    """min de dos hashes independientes: el hash de seno en float32 tiene pocos niveles
    cerca de 1, así que para umbrales muy finos se combinan dos (p = q²)."""
    c = f.floor(f.mul(f.pos(), f.get2("$size")))
    return f.min(R.hash2(f, c, seed), R.hash2b(f, c, seed + 5))


def puntos(g, seed, densidad, label="Puntos", log2=10, escala=False):
    """Puntitos dispersos en una grilla fija de 2^log2 (no dependen de la resolución
    de salida). Con escala=True se repiten 'escala' veces (Transformation 1/escala)."""
    q = densidad ** 0.5
    n = g.pp(lambda f: f.sstep(1 - q, 1 - q * 0.6, dos_hash(f, seed)), label=label, tam=log2)
    tr = g.nodo("transformation", label=label + " (a tamaño)", tam="padre")
    g.con(n, tr)
    if escala:
        g.funcion(tr, "matrix", lambda f: (lambda s: f.vec4(s, f.c(0), f.c(0), s))(
            f.div(f.c(1), f.get1("escala"))))
    return tr


def celdas(g, mask, radio, label="Celdas"):
    """Distancia a los puntos: 1 en el punto, baja hacia los bordes de la celda."""
    n = g.nodo("distance", {"distance": float(radio)}, label=label)
    g.con(mask, n, "mask")
    return n


def rayas(g, src, largo, angulo, label="Rayones"):
    n = g.nodo("directional_blur", {"intensity": float(largo), "angle": float(angulo)}, label=label)
    g.con(src, n)
    return n


def ao_desde_alto(g, alto, radio=6.0, fuerza=6.0):
    """Oclusión: cuánto más bajo está cada punto que su entorno."""
    b = g.blur(alto, radio)
    return g.pp(lambda f: f.clamp01(f.sub(f.c(1), f.mul(f.max(f.sub(f.sample(f.pos(), 1), f.sample(f.pos(), 0)), f.c(0)), f.c(fuerza)))),
                [alto, b], label="Oclusión")


def curvatura(g, alto, radio=3.0):
    """>0.5 convexo (bordes, relieves), <0.5 cóncavo (cavidades)."""
    b = g.blur(alto, radio)
    return g.pp(lambda f: f.clamp01(f.add(f.c(0.5), f.mul(f.sub(f.sample(f.pos(), 0), f.sample(f.pos(), 1)), f.c(8)))),
                [alto, b], label="Curvatura")


# ---------------------------------------------------------------------------
def hierro_ennegrecido(g):
    g.exponer("escala", "Escala", 2.0, 1, 8, "Forma", "Repeticiones del ruido base (entero: mantiene el tileo).", 1)
    g.exponer("desgaste", "Desgaste", 0.45, 0, 1, "Desgaste", "Cuánto pavonado se gastó y deja ver el acero.")
    g.exponer("rayones", "Rayones", 0.6, 0, 1, "Desgaste", "Intensidad de los rayones finos.")
    g.exponer("oxido", "Óxido", 0.35, 0, 1, "Óxido", "Cobertura de óxido en las zonas bajas.")
    g.exponer_color("color_pavonado", "Color del pavonado", "#141217")
    g.exponer_color("color_acero", "Color del acero vivo", "#8f8b85")
    g.exponer_color("color_oxido", "Color del óxido", "#4e2014")

    G = g.fbm(2, 5, 11, label="fBm grande")
    g.columna()
    Fi = g.fbm(5, 8, 71, contraste=2.6, label="fBm fino")
    g.columna()
    p1 = puntos(g, 5, 0.00035, "Semillas de rayón A")
    p2 = puntos(g, 6, 0.00025, "Semillas de rayón B")
    r1 = rayas(g, p1, 56, 0.13, "Rayones A")
    r2 = rayas(g, p2, 24, -0.31, "Rayones B")
    r3 = rayas(g, p2, 12, 0.42, "Rayones C")
    wn = puntos(g, 9, 0.5, "Ruido fino")
    cep = rayas(g, wn, 14, 0.0, "Cepillado")
    g.columna()
    RAY = g.pp(lambda f: f.clamp01(f.mul(f.max(f.max(f.sample(f.pos(), 0), f.sample(f.pos(), 1)),
                                                f.mul(f.sample(f.pos(), 2), f.c(0.6))), f.c(60))),
               [r1, r2, r3], label="Rayones")
    g.columna()

    # máscaras: R desgaste, G óxido, B rayón
    def mascaras(f):
        Gv, fi, ry = f.sample(f.pos(), 0), f.sample(f.pos(), 1), f.sample(f.pos(), 2)
        d = f.get1("desgaste"); o = f.get1("oxido"); rr = f.get1("rayones")
        base = f.add(f.mul(Gv, f.c(0.75)), f.mul(fi, f.c(0.25)))
        t = f.sub(f.c(1.0), f.mul(d, f.c(0.5)))
        w = f.ss(f.sub(t, f.c(0.04)), f.add(t, f.c(0.04)), f.add(base, f.mul(f.sub(fi, f.c(0.5)), f.c(0.25))))
        # bordes gastados: lo convexo pierde el pavonado primero
        cv = f.sub(f.sample(f.pos(), 3), f.c(0.5))
        borde = f.clamp01(f.mul(f.sub(cv, f.sub(f.c(0.4), f.mul(d, f.c(0.33)))), f.c(6)))
        w = f.max(w, f.mul(borde, f.sstep(0.42, 0.62, fi)))
        # los rayones se agrupan donde hay más uso (zonas altas del ruido grande)
        scr = f.mul(f.mul(ry, rr), f.add(f.c(0.25), f.mul(f.sstep(0.3, 0.7, Gv), f.c(0.75))))
        mr = f.add(f.mul(f.sub(f.c(1), Gv), f.c(0.65)), f.mul(fi, f.c(0.35)))
        to = f.sub(f.c(0.95), f.mul(o, f.c(0.7)))
        ru = f.ss(f.sub(to, f.c(0.06)), f.add(to, f.c(0.06)), mr)
        w = f.mul(f.max(w, scr), f.sub(f.c(1), ru))
        return f.vec4(w, ru, scr, f.c(1))
    CV = curvatura(g, G, 5.0)
    M = g.pp(mascaras, [G, Fi, RAY, CV], color=True, label="Máscaras (desgaste, óxido, rayón)")
    g.columna()

    def alto(f):
        Gv, fi = f.sample(f.pos(), 0), f.sample(f.pos(), 1)
        m = f.samplec(f.pos(), 2)
        ru, scr = f.ch(m, 1), f.ch(m, 2)
        h = f.add(f.c(0.5), f.mul(f.sub(Gv, f.c(0.5)), f.c(0.10)))
        h = f.add(h, f.mul(f.sub(fi, f.c(0.5)), f.c(0.025)))
        h = f.sub(h, f.mul(scr, f.c(0.06)))
        h = f.add(h, f.mul(ru, f.mul(f.add(f.c(0.3), fi), f.c(0.05))))
        return f.clamp01(h)
    H = g.pp(alto, [G, Fi, M], label="Altura")
    g.columna()
    N = g.normal(H, 6.0)
    AO = ao_desde_alto(g, H, 5.0, 14.0)
    g.columna()

    def color(f):
        m = f.samplec(f.pos(), 0)
        fi = f.sample(f.pos(), 1)
        w, ru, scr = f.ch(m, 0), f.ch(m, 1), f.ch(m, 2)
        pav = f.muls(f.col("color_pavonado"), f.add(f.c(0.7), f.mul(fi, f.c(0.6))))
        ace = f.muls(f.col("color_acero"), f.add(f.c(0.75), f.mul(fi, f.c(0.4))))
        rux = f.muls(f.col("color_oxido"), f.add(f.c(0.45), f.mul(fi, f.c(0.6))))
        c = f.lerp(pav, ace, w)
        c = f.lerp(c, rux, ru)
        return f.rgb1(c)
    BC = g.pp(color, [M, Fi], color=True, label="Color base")

    def rugosidad(f):
        m = f.samplec(f.pos(), 0)
        fi, cp = f.sample(f.pos(), 1), f.sample(f.pos(), 2)
        w, ru = f.ch(m, 0), f.ch(m, 1)
        r0 = f.add(f.c(0.40), f.add(f.mul(fi, f.c(0.12)), f.mul(cp, f.c(0.10))))
        r1 = f.add(f.c(0.22), f.mul(cp, f.c(0.12)))
        r = f.lerp(r0, r1, w)
        return f.clamp01(f.lerp(r, f.add(f.c(0.78), f.mul(fi, f.c(0.2))), ru))
    RO = g.pp(rugosidad, [M, Fi, cep], label="Rugosidad")
    ME = g.pp(lambda f: f.sub(f.c(0.92), f.mul(f.ch(f.samplec(f.pos(), 0), 1), f.c(0.92))), [M], label="Metálico")
    g.columna()
    for nid, ident in ((BC, "basecolor"), (N, "normal"), (RO, "roughness"), (ME, "metallic"),
                       (H, "height"), (AO, "ambientocclusion")):
        g.salida(nid, ident)


def salidas(g, BC, N, RO, ME, H, AO):
    g.columna()
    for nid, ident in ((BC, "basecolor"), (N, "normal"), (RO, "roughness"), (ME, "metallic"),
                       (H, "height"), (AO, "ambientocclusion")):
        g.salida(nid, ident)


# ---------------------------------------------------------------------------
def oro_oxidado(g):
    g.exponer("escala", "Escala", 2.0, 1, 8, "Forma", "Repeticiones del martillado y del ruido (entero).", 1)
    g.exponer("desgaste", "Desgaste", 0.5, 0, 1, "Desgaste", "Pulido de los relieves por el uso.")
    g.exponer("oxido", "Óxido (pátina)", 0.6, 0, 1, "Óxido", "Pátina oscura que avanza desde las cavidades.")
    g.exponer("suciedad", "Mugre", 0.5, 0, 1, "Óxido", "Mugre negra acumulada en el fondo de los golpes.")
    g.exponer_color("color_oro", "Color del oro", "#9c7a35")
    g.exponer_color("color_patina", "Color de la pátina", "#4a3e22")
    g.exponer_color("color_mugre", "Color de la mugre", "#140f0c")

    G = g.fbm(2, 5, 23, label="fBm grande")
    g.columna()
    Fi = g.fbm(5, 8, 91, contraste=2.4, label="fBm fino")
    g.columna()
    dots = puntos(g, 31, 0.0016, "Golpes de martillo", log2=9, escala=True)
    D = celdas(g, dots, 64.0, "Martillado")
    g.columna()

    def alto(f):
        d, gv, fi = f.sample(f.pos(), 0), f.sample(f.pos(), 1), f.sample(f.pos(), 2)
        # cuenco por golpe: bajo en el centro, sube hasta la arista donde se tocan dos golpes
        hd = f.clamp01(f.mul(f.sub(f.c(1), d), f.c(5.5)))
        hoyo = f.mul(hd, hd)
        h = f.add(f.mul(hoyo, f.c(0.22)), f.mul(gv, f.c(0.3)))
        return f.clamp01(f.add(f.add(h, f.mul(fi, f.c(0.06))), f.c(0.05)))
    H = g.pp(alto, [D, G, Fi], label="Altura")
    g.columna()
    N = g.normal(H, 2.5)
    AO = ao_desde_alto(g, H, 6.0, 5.0)
    CV = curvatura(g, H, 4.0)
    g.columna()

    def mascaras(f):
        ao, cv, fi, gv = (f.sample(f.pos(), i) for i in range(4))
        cav = f.sub(f.c(1), ao)
        d, o, s = f.get1("desgaste"), f.get1("oxido"), f.get1("suciedad")
        pul = f.clamp01(f.mul(f.sub(cv, f.sub(f.c(0.62), f.mul(d, f.c(0.14)))), f.c(8)))
        # la pátina se agrupa en manchas grandes y entra primero por las cavidades
        pat_m = f.add(f.mul(f.sub(f.c(1), gv), f.c(0.6)), f.add(f.mul(fi, f.c(0.25)), f.mul(cav, f.c(0.8))))
        tp = f.sub(f.c(0.86), f.mul(o, f.c(0.55)))
        pat = f.ss(f.sub(tp, f.c(0.1)), f.add(tp, f.c(0.1)), pat_m)
        mug = f.clamp01(f.mul(f.sub(f.add(f.mul(cav, f.c(2.5)), f.mul(fi, f.c(0.3))), f.sub(f.c(0.8), f.mul(s, f.c(0.45)))), f.c(3)))
        mug = f.mul(mug, f.sstep(0.35, 0.7, f.sub(f.c(1), gv)))
        pul = f.mul(pul, f.sub(f.c(1), pat))
        return f.vec4(pul, pat, mug, f.c(1))
    M = g.pp(mascaras, [AO, CV, Fi, G], color=True, label="Máscaras (pulido, pátina, mugre)")
    g.columna()

    def color(f):
        m = f.samplec(f.pos(), 0)
        fi = f.sample(f.pos(), 1)
        pul, pat, mug = f.ch(m, 0), f.ch(m, 1), f.ch(m, 2)
        oro = f.muls(f.col("color_oro"), f.add(f.c(0.8), f.mul(fi, f.c(0.35))))
        brillo = f.muls(f.col("color_oro"), f.c(1.9))
        c = f.lerp(oro, brillo, pul)
        c = f.lerp(c, f.muls(f.col("color_patina"), f.add(f.c(0.7), f.mul(fi, f.c(0.6)))), pat)
        c = f.lerp(c, f.col("color_mugre"), mug)
        return f.rgb1(c)
    BC = g.pp(color, [M, Fi], color=True, label="Color base")

    def rug(f):
        m = f.samplec(f.pos(), 0)
        fi = f.sample(f.pos(), 1)
        pul, pat, mug = f.ch(m, 0), f.ch(m, 1), f.ch(m, 2)
        r = f.lerp(f.add(f.c(0.36), f.mul(fi, f.c(0.14))), f.c(0.2), pul)
        r = f.lerp(r, f.add(f.c(0.62), f.mul(fi, f.c(0.15))), pat)
        return f.clamp01(f.lerp(r, f.c(0.9), mug))
    RO = g.pp(rug, [M, Fi], label="Rugosidad")
    ME = g.pp(lambda f: (lambda m: f.clamp01(f.sub(f.c(1), f.max(f.mul(f.ch(m, 1), f.c(0.7)), f.ch(m, 2)))))(
        f.samplec(f.pos(), 0)), [M], label="Metálico")
    salidas(g, BC, N, RO, ME, H, AO)


# ---------------------------------------------------------------------------
def cuero_carmesi(g):
    PI = 3.14159265
    g.exponer("escala", "Escala", 2.0, 1, 8, "Forma", "Tamaño del grano del cuero (entero).", 1)
    g.exponer("vueltas", "Vueltas del vendaje", 3.0, 1, 8, "Forma", "Cantidad de tiras diagonales (entero: mantiene el tileo).", 1)
    g.exponer("desgaste", "Desgaste", 0.5, 0, 1, "Desgaste", "Brillo y decoloración de las crestas por la mano.")
    g.exponer("suciedad", "Mugre", 0.45, 0, 1, "Óxido", "Mugre y grasa en los surcos (el «óxido» del cuero).")
    g.exponer_color("color_cuero", "Color del cuero", "#8e1b1b")
    g.exponer_color("color_costura", "Color de la costura", "#d6cbb6")
    g.exponer_color("color_mugre", "Color de la mugre", "#1c0a0b")

    Fi = g.fbm(5, 8, 47, contraste=2.4, label="fBm fino")
    g.columna()
    G = g.fbm(2, 4, 13, label="fBm grande")
    g.columna()
    dots = puntos(g, 57, 0.012, "Poros del grano", log2=9, escala=True)
    D = celdas(g, dots, 6.0, "Grano")
    g.columna()

    def tiras(f):
        p = f.pos()
        k = f.floor(f.get1("vueltas"))
        u = f.fract(f.mul(f.add(f.x(p), f.y(p)), k))        # a través de la tira
        v = f.fract(f.mul(f.sub(f.x(p), f.y(p)), f.mul(k, f.c(14))))  # a lo largo: puntadas
        perfil = f.pow(f.clamp01(f.sin(f.mul(u, f.c(PI)))), f.c(0.35))
        # la tira monta sobre la anterior: escalón con sombra en u≈0
        solape = f.sstep(0.0, 0.08, u)
        cen = f.abs(f.sub(u, f.c(0.5)))
        linea = f.sub(f.c(1), f.sstep(0.004, 0.02, cen))
        # puntada redondeada: perfil de seno a lo largo del hilo
        dash = f.pow(f.clamp01(f.sin(f.mul(f.clamp01(f.div(v, f.c(0.55))), f.c(PI)))), f.c(0.6))
        punt = f.mul(linea, dash)
        agujero = f.mul(linea, f.sstep(0.62, 0.72, v))
        return f.vec4(f.mul(perfil, solape), punt, agujero, u)
    T = g.pp(tiras, color=True, label="Vendaje y costura")
    g.columna()

    def alto(f):
        t = f.samplec(f.pos(), 0)
        d, fi, gv = f.sample(f.pos(), 1), f.sample(f.pos(), 2), f.sample(f.pos(), 3)
        perfil, punt, aguj = f.ch(t, 0), f.ch(t, 1), f.ch(t, 2)
        grano = f.pow(f.clamp01(d), f.c(0.7))
        h = f.add(f.mul(perfil, f.c(0.6)), f.mul(f.mul(grano, perfil), f.c(0.12)))
        h = f.add(h, f.mul(f.sub(gv, f.c(0.5)), f.c(0.08)))
        h = f.add(h, f.mul(fi, f.c(0.03)))
        h = f.sub(h, f.mul(aguj, f.c(0.08)))
        h = f.add(h, f.mul(punt, f.c(0.1)))
        return f.clamp01(f.add(h, f.c(0.1)))
    H = g.pp(alto, [T, D, Fi, G], label="Altura")
    g.columna()
    N = g.normal(H, 5.0)
    AO = ao_desde_alto(g, H, 5.0, 4.0)
    CV = curvatura(g, H, 3.0)
    g.columna()

    def mascaras(f):
        ao, cv, fi = f.sample(f.pos(), 0), f.sample(f.pos(), 1), f.sample(f.pos(), 2)
        t = f.samplec(f.pos(), 3)
        d, s = f.get1("desgaste"), f.get1("suciedad")
        cresta = f.add(f.mul(f.ch(t, 0), f.c(0.6)), f.mul(cv, f.c(0.6)))
        td = f.sub(f.c(1.05), f.mul(d, f.c(0.45)))
        gas = f.ss(f.sub(td, f.c(0.1)), f.add(td, f.c(0.1)), f.add(cresta, f.mul(fi, f.c(0.2))))
        cav = f.sub(f.c(1), ao)
        mug = f.clamp01(f.mul(f.sub(f.add(f.mul(cav, f.c(4)), f.mul(f.sub(f.c(1), f.ch(t, 0)), f.c(0.5))),
                                    f.sub(f.c(0.9), f.mul(s, f.c(0.6)))), f.c(2.5)))
        mug = f.mul(mug, f.add(f.c(0.5), f.mul(fi, f.c(0.6))))
        hilo = f.ch(t, 1)
        return f.vec4(gas, f.clamp01(mug), hilo, f.c(1))
    M = g.pp(mascaras, [AO, CV, Fi, T], color=True, label="Máscaras (desgaste, mugre, hilo)")
    g.columna()

    def color(f):
        m = f.samplec(f.pos(), 0)
        fi, d = f.sample(f.pos(), 1), f.sample(f.pos(), 2)
        gas, mug, hilo = f.ch(m, 0), f.ch(m, 1), f.ch(m, 2)
        cu = f.muls(f.col("color_cuero"), f.add(f.c(0.55), f.add(f.mul(fi, f.c(0.35)), f.mul(d, f.c(0.15)))))
        # gastado: más claro y apagado (se va la tintura)
        gris = f.c4(0.18, 0.11, 0.10, 1)
        gast = f.lerp(f.muls(f.col("color_cuero"), f.c(1.35)), gris, f.c(0.35))
        c = f.lerp(cu, gast, f.mul(gas, f.c(0.85)))
        hil = f.muls(f.col("color_costura"), f.add(f.c(0.55), f.mul(fi, f.c(0.35))))
        c = f.lerp(c, hil, hilo)
        c = f.lerp(c, f.col("color_mugre"), f.mul(mug, f.c(0.85)))
        return f.rgb1(c)
    BC = g.pp(color, [M, Fi, D], color=True, label="Color base")

    def rug(f):
        m = f.samplec(f.pos(), 0)
        fi = f.sample(f.pos(), 1)
        gas, mug, hilo = f.ch(m, 0), f.ch(m, 1), f.ch(m, 2)
        r = f.add(f.c(0.6), f.mul(fi, f.c(0.12)))
        r = f.lerp(r, f.c(0.38), gas)
        r = f.lerp(r, f.c(0.8), hilo)
        return f.clamp01(f.lerp(r, f.c(0.85), mug))
    RO = g.pp(rug, [M, Fi], label="Rugosidad")
    ME = g.nodo("uniform", {"color": [0, 0, 0, 1], "color_mode": False}, label="Metálico (0)", tam="padre")
    salidas(g, BC, N, RO, ME, H, AO)


# ---------------------------------------------------------------------------
def hormigon_callejon(g):
    g.exponer("escala", "Escala", 2.0, 1, 8, "Forma", "Repeticiones del ruido y los poros (entero).", 1)
    g.exponer("desgaste", "Desgaste", 0.5, 0, 1, "Desgaste", "Grietas y erosión de la superficie.")
    g.exponer("oxido", "Óxido y humedad", 0.5, 0, 1, "Óxido", "Manchas de humedad y chorreaduras de óxido.")
    g.exponer("hexagono", "Hexágono estampado", 0.8, 0, 1, "Forma", "Profundidad y pintura del hexágono de la ciudad.")
    g.exponer_color("color_hormigon", "Color del hormigón", "#8a847a")
    g.exponer_color("color_mancha", "Color de las manchas", "#2a2522")
    g.exponer_color("color_oxido", "Color del óxido", "#5a2616")
    g.exponer_color("color_estampa", "Color de la estampa", "#8e1b1b")

    G = g.fbm(1, 4, 5, label="fBm grande")
    g.columna()
    Fi = g.fbm(5, 8, 61, contraste=2.6, label="fBm fino")
    g.columna()
    poros = puntos(g, 77, 0.006, "Poros", log2=10, escala=True)
    # grietas: celdas grandes (Distance combinado = color por celda) y sus bordes
    sem = g.pp(lambda f: f.sstep(0.985, 0.986, dos_hash(f, 3)),
               label="Semillas de grietas", tam=9)
    vor = g.nodo("distance", {"distance": 256.0}, label="Celdas de grietas", tam=9)
    g.con(sem, vor, "mask")
    vb = g.blur(vor, 1.2)
    # los bordes entre celdas son valles del campo de distancia: curvatura cóncava
    bordes = g.pp(lambda f: f.clamp01(f.mul(f.sub(f.sample(f.pos(), 1), f.sample(f.pos(), 0)), f.c(300))),
                  [vor, vb], label="Bordes de celda", tam=9)
    bl = g.nodo("transformation", label="Grietas a tamaño", tam="padre")
    g.con(bordes, bl)
    alab = g.nodo("warp", {"intensity": 3.0}, label="Grietas alabeadas")
    g.con(bl, alab, "input")
    g.con(G, alab, "gradient")
    gr = g.blur(alab, 0.6)
    g.columna()
    gotas = puntos(g, 88, 0.0015, "Gotas", log2=10)
    chor = rayas(g, gotas, 60, 0.25, "Chorreaduras")
    g.columna()

    def hexa(f):
        p = f.sub(f.pos(), f.c2(0.5, 0.5))
        ax, ay = f.abs(f.x(p)), f.abs(f.y(p))
        dh = f.max(f.add(f.mul(ax, f.c(0.8660254)), f.mul(ay, f.c(0.5))), ay)
        anillo = f.sub(f.c(1), f.sstep(0.012, 0.02, f.abs(f.sub(dh, f.c(0.2)))))
        interior = f.sub(f.c(1), f.sstep(0.006, 0.013, f.abs(f.sub(dh, f.c(0.12)))))
        nucleo = f.sub(f.c(1), f.sstep(0.035, 0.045, dh))
        return f.clamp01(f.max(f.max(anillo, interior), nucleo))
    HX = g.pp(hexa, label="Hexágono de la ciudad")
    g.columna()

    def mascaras(f):
        gv, fi, gri, hx, ch = (f.sample(f.pos(), i) for i in range(5))
        d, o, hxv = f.get1("desgaste"), f.get1("oxido"), f.get1("hexagono")
        tg = f.sub(f.c(0.72), f.mul(d, f.c(0.5)))
        grieta = f.mul(f.clamp01(f.mul(gri, f.c(4))), f.ss(f.sub(tg, f.c(0.06)), f.add(tg, f.c(0.06)), f.add(f.mul(gv, f.c(0.7)), f.mul(fi, f.c(0.3)))))
        th = f.sub(f.c(0.9), f.mul(o, f.c(0.55)))
        hum = f.ss(f.sub(th, f.c(0.15)), f.add(th, f.c(0.15)), f.add(f.mul(f.sub(f.c(1), gv), f.c(0.75)), f.mul(fi, f.c(0.25))))
        zona = f.sstep(0.45, 0.7, f.add(fi, f.mul(f.sub(f.c(1), gv), f.c(0.3))))
        oxi = f.clamp01(f.mul(f.mul(ch, f.c(70)), f.mul(o, zona)))
        # estampa gastada: se come en las zonas de desgaste
        est = f.mul(f.mul(hx, hxv), f.sstep(0.45, 0.62, f.add(fi, f.mul(f.sub(f.c(1), d), f.c(0.3)))))
        est = f.mul(est, f.sub(f.c(1), f.mul(hum, f.c(0.5))))
        return f.vec4(grieta, hum, oxi, est)
    M = g.pp(mascaras, [G, Fi, gr, HX, chor], color=True, label="Máscaras (grieta, humedad, óxido, estampa)")
    g.columna()

    def alto(f):
        m = f.samplec(f.pos(), 0)
        gv, fi, po, hx = f.sample(f.pos(), 1), f.sample(f.pos(), 2), f.sample(f.pos(), 3), f.sample(f.pos(), 4)
        h = f.add(f.c(0.55), f.add(f.mul(f.sub(gv, f.c(0.5)), f.c(0.22)), f.mul(f.sub(fi, f.c(0.5)), f.c(0.12))))
        h = f.sub(h, f.mul(f.clamp01(f.mul(po, f.c(1.5))), f.c(0.06)))
        h = f.sub(h, f.mul(f.ch(m, 0), f.c(0.35)))
        h = f.sub(h, f.mul(f.mul(hx, f.get1("hexagono")), f.add(f.c(0.1), f.mul(fi, f.c(0.06)))))
        return f.clamp01(h)
    H = g.pp(alto, [M, G, Fi, poros, HX], label="Altura")
    g.columna()
    N = g.normal(H, 5.0)
    AO = ao_desde_alto(g, H, 6.0, 3.0)
    g.columna()

    def color(f):
        m = f.samplec(f.pos(), 0)
        gv, fi, ao = f.sample(f.pos(), 1), f.sample(f.pos(), 2), f.sample(f.pos(), 3)
        gri, hum, oxi, est = (f.ch(m, i) for i in range(4))
        c = f.muls(f.col("color_hormigon"), f.add(f.c(0.62), f.add(f.mul(fi, f.c(0.4)), f.mul(gv, f.c(0.25)))))
        c = f.lerp(c, f.muls(f.col("color_mancha"), f.add(f.c(0.7), f.mul(fi, f.c(0.6)))), f.mul(hum, f.c(0.75)))
        c = f.lerp(c, f.muls(f.col("color_oxido"), f.add(f.c(0.6), f.mul(fi, f.c(0.6)))), f.mul(oxi, f.c(0.8)))
        c = f.lerp(c, f.muls(f.col("color_estampa"), f.add(f.c(0.6), f.mul(fi, f.c(0.5)))), f.mul(est, f.c(0.9)))
        c = f.lerp(c, f.col("color_mancha"), f.mul(gri, f.c(0.9)))
        c = f.muls(c, f.add(f.c(0.35), f.mul(ao, f.c(0.65))))
        return f.rgb1(c)
    BC = g.pp(color, [M, G, Fi, AO], color=True, label="Color base")

    def rug(f):
        m = f.samplec(f.pos(), 0)
        fi = f.sample(f.pos(), 1)
        r = f.add(f.c(0.82), f.mul(fi, f.c(0.14)))
        r = f.lerp(r, f.c(0.62), f.mul(f.ch(m, 1), f.c(0.6)))
        r = f.lerp(r, f.c(0.55), f.mul(f.ch(m, 3), f.c(0.8)))
        return f.clamp01(r)
    RO = g.pp(rug, [M, Fi], label="Rugosidad")
    ME = g.nodo("uniform", {"color": [0, 0, 0, 1], "color_mode": False}, label="Metálico (0)", tam="padre")
    salidas(g, BC, N, RO, ME, H, AO)


FUNCS = {'hierro': 'hierro_ennegrecido', 'oro': 'oro_oxidado', 'cuero': 'cuero_carmesi', 'hormigon': 'hormigon_callejon'}

