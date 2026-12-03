# -*- coding: utf-8 -*-
"""Constructor de grafos de material de MaterialCraft sobre el modo `serve`.

Solo nodos atómicos (la app no trae librería de generadores): los ruidos se arman
con Pixel Processors chicos + Transformation (bilineal) + Blur, y los mapas finales
con Pixel Processors que leen los parámetros expuestos con Get Float/Float4.
"""
from fgraph import F
import ruidos as R

USOS = {"basecolor": 0, "normal": 1, "roughness": 2, "metallic": 3,
        "height": 4, "ambientocclusion": 5, "any": 9}


def hexcol(h, a=1.0):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)] + [a]


class Grafo:
    def __init__(self, mc, indice):
        self.m = mc
        self.indice = indice
        self.col = 0
        self.fila = 0
        self.etiquetas = {}

    def run(self, cid, params):
        return self.m("command.run", {"id": cid, "params": params})

    # --- posiciones automáticas en el lienzo
    def _at(self):
        self.fila += 1
        return [self.col * 220.0, self.fila * 150.0]

    def columna(self):
        self.col += 1
        self.fila = 0

    # --- nodos
    def nodo(self, defn, params=None, label=None, tam=None):
        p = {"def": defn, "at": self._at()}
        if params:
            p["params"] = params
        if label:
            p["label"] = label
        nid = self.run("graph.node.add", p)["id"]
        if label:
            self.run("graph.node.rename", {"id": nid, "label": label})
            self.etiquetas.setdefault(label, []).append(nid)
        if tam == "padre":
            self.run("graph.node.base", {"id": nid, "param": "outputsize", "value": [0, 0],
                                         "inheritance": "relativeToParent"})
        elif isinstance(tam, int):
            self.run("graph.node.base", {"id": nid, "param": "outputsize", "value": [tam, tam],
                                         "inheritance": "absolute"})
        return nid

    def con(self, a, b, port=None):
        p = {"from": a, "to": b}
        if port:
            p["toPort"] = port
        self.run("graph.connect", p)

    def funcion(self, nid, param, fn):
        """Parámetro dinámico: fn(F) devuelve el id de salida."""
        f = F()
        out = fn(f)
        self.run("graph.node.function", {"id": nid, "param": param,
                                         "function": {"nodes": f.nodes, "output": out}})

    def pp(self, fn, entradas=(), color=False, label=None, tam="padre"):
        f = F()
        out = fn(f)
        nid = self.nodo("pixel_processor", {"color_mode": color, "function": f.build(out)},
                        label=label, tam=tam)
        for k, e in enumerate(entradas):
            self.con(e, nid, "input%d" % k)
        return nid

    def exponer(self, ident, label, default, mn=0.0, mx=1.0, grupo=None, desc=None, paso=None):
        p = {"id": ident, "label": label, "default": default, "min": mn, "max": mx}
        if grupo:
            p["group"] = grupo
        if desc:
            p["description"] = desc
        if paso:
            p["step"] = paso
        self.run("graph.exposed.add", p)

    def exponer_color(self, ident, label, hexa, grupo="Color", desc=None):
        p = {"id": ident, "label": label, "default": {"t": "color", "v": hexcol(hexa)}, "group": grupo}
        if desc:
            p["description"] = desc
        self.run("graph.exposed.add", p)

    def salida(self, nid, ident):
        o = self.nodo("output", {"identifier": ident, "usage": USOS[ident]}, label=ident)
        self.con(nid, o)
        return o

    # --- bloques
    def ruido_blanco(self, log2, seed, label=None):
        return self.pp(lambda f: R.hash2(f, f.floor(f.mul(f.pos(), f.get2("$size"))), seed),
                       label=label or "Ruido blanco %d" % (2 ** log2), tam=log2)

    def octava(self, log2, seed, suave=0.55):
        """Ruido de valor tileable: blanco chico -> escala (1/escala) bilineal -> blur."""
        wn = self.ruido_blanco(log2, seed)
        tr = self.nodo("transformation", label="Escala x%d" % (2 ** log2), tam="padre")
        self.con(wn, tr)
        self.funcion(tr, "matrix", lambda f: (lambda s: f.vec4(s, f.c(0), f.c(0), s))(
            f.div(f.c(1), f.get1("escala"))))
        bl = self.nodo("blur", {"intensity": 4.0}, label="Suavizado")
        self.con(tr, bl)
        celda = 256.0 / (2 ** log2)  # tamaño de celda en la referencia de 256 px
        self.funcion(bl, "intensity", lambda f: f.min(f.c(32), f.div(f.c(celda * suave), f.get1("escala"))))
        return bl

    def fbm(self, k0, k1, seed, ganancia=0.55, contraste=2.2, label="fBm"):
        octs = [self.octava(k, seed + 17 * k) for k in range(k0, k1 + 1)]
        pesos = [ganancia ** i for i in range(len(octs))]
        tot = sum(pesos)

        def fn(f):
            acc = None
            for i, w in enumerate(pesos):
                t = f.mul(f.sample(f.pos(), i), f.c(w / tot))
                acc = t if acc is None else f.add(acc, t)
            return f.clamp01(f.add(f.mul(f.sub(acc, f.c(0.5)), f.c(contraste)), f.c(0.5)))
        self.columna()
        return self.pp(fn, octs, label=label)

    def niveles(self, nid, il=0.0, ih=1.0, ol=0.0, oh=1.0, mid=0.5):
        n = self.nodo("levels", {"in_low": [il] * 3 + [0.0], "in_high": [ih] * 3 + [1.0],
                                 "in_mid": [mid] * 3 + [0.5],
                                 "out_low": [ol] * 3 + [0.0], "out_high": [oh] * 3 + [1.0]})
        self.con(nid, n)
        return n

    def blur(self, nid, it):
        n = self.nodo("blur", {"intensity": float(it)})
        self.con(nid, n)
        return n

    def normal(self, alto, intensidad):
        n = self.nodo("normal", {"intensity": float(intensidad), "opengl": True}, label="Normal")
        self.con(alto, n)
        return n
