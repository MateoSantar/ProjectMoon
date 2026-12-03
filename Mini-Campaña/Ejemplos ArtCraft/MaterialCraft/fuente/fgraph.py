# -*- coding: utf-8 -*-
"""Mini DSL para escribir funciones de Pixel Processor de MaterialCraft en Python.

Cada operación devuelve un Nodo; build(expr) arma {"nodes": [...], "output": id}.
"""


class F:
    def __init__(self):
        self.nodes = []
        self.memo = {}

    def _add(self, op, inputs=(), value=None):
        key = (op, tuple(inputs), repr(value))
        if key in self.memo:
            return self.memo[key]
        nid = len(self.nodes) + 1
        n = {"id": nid, "inputs": list(inputs), "op": op,
             "pos": [140.0 * (nid % 12), 120.0 * (nid // 12)], "type_code": 0}
        if value is not None:
            n["value"] = value
        self.nodes.append(n)
        self.memo[key] = nid
        return nid

    # constantes y variables
    def c(self, v):
        return self._add("const_float1", value={"t": "float", "v": float(v)})

    def c2(self, x, y):
        return self._add("const_float2", value={"t": "float2", "v": [float(x), float(y)]})

    def ci(self, v):
        return self._add("const_int1", value={"t": "int", "v": int(v)})

    def get1(self, name):
        return self._add("get_float1", value={"t": "text", "v": name})

    def get2(self, name):
        return self._add("get_float2", value={"t": "text", "v": name})

    def get4(self, name):
        return self._add("get_float4", value={"t": "text", "v": name})

    def c4(self, r, g, b, a=1.0):
        return self._add("const_float4", value={"t": "float4", "v": [float(r), float(g), float(b), float(a)]})

    def col(self, name):
        """Color expuesto (elegido en sRGB) pasado a lineal, que es como trabaja el grafo."""
        return self.pow(self.get4(name), self.c4(2.2, 2.2, 2.2, 1.0))

    def rgb1(self, v):
        """Fuerza alfa = 1."""
        return self.vec4(self.ch(v, 0), self.ch(v, 1), self.ch(v, 2), self.c(1))

    def ch(self, v, i):
        return self._add("swizzle1", [v], {"t": "int", "v": int(i)})

    def ss(self, e0, e1, x):
        """smoothstep con bordes dinámicos (ids de nodos)."""
        t = self.clamp01(self.div(self.sub(x, e0), self.sub(e1, e0)))
        return self.smooth(t)

    def pos(self):
        return self.get2("$pos")

    def x(self, v):
        return self._add("swizzle1", [v], {"t": "int", "v": 0})

    def y(self, v):
        return self._add("swizzle1", [v], {"t": "int", "v": 1})

    def vec2(self, a, b):
        return self._add("vector2", [a, b])

    def vec4(self, a, b, c, d):
        return self._add("vector4", [self._add("vector3", [self.vec2(a, b), c]), d])

    # aritmética
    def add(self, a, b): return self._add("add", [a, b])
    def sub(self, a, b): return self._add("sub", [a, b])
    def mul(self, a, b): return self._add("mul", [a, b])
    def muls(self, v, s): return self._add("mulscalar", [v, s])
    def div(self, a, b): return self._add("div", [a, b])
    def floor(self, a): return self._add("floor", [a])
    def sin(self, a): return self._add("sin", [a])
    def cos(self, a): return self._add("cos", [a])
    def abs(self, a): return self._add("abs", [a])
    def sqrt(self, a): return self._add("sqrt", [a])
    def min(self, a, b): return self._add("min", [a, b])
    def max(self, a, b): return self._add("max", [a, b])
    def pow(self, a, b): return self._add("pow", [a, b])
    def lerp(self, a, b, t): return self._add("lerp", [a, b, t])
    def dot(self, a, b): return self._add("dot", [a, b])
    def mod(self, a, b): return self._add("mod", [a, b])
    def neg(self, a): return self._add("neg", [a])
    def atan2(self, a): return self._add("atan2", [a])

    def fract(self, a):
        return self.sub(a, self.floor(a))

    def clamp01(self, a):
        return self.min(self.max(a, self.c(0)), self.c(1))

    def smooth(self, t):
        # t*t*(3-2t)
        return self.mul(self.mul(t, t), self.sub(self.c(3), self.mul(self.c(2), t)))

    def sstep(self, e0, e1, x):
        t = self.clamp01(self.div(self.sub(x, self.c(e0)), self.c(e1 - e0)))
        return self.smooth(t)

    def sample(self, p, idx=0):
        return self._add("samplelum", [p], {"t": "int", "v": idx})

    def samplec(self, p, idx=0):
        return self._add("samplecol", [p], {"t": "int", "v": idx})

    def length2(self, v):
        return self.sqrt(self.dot(v, v))

    def build(self, out):
        return {"t": "function", "v": {"nodes": self.nodes, "output": out}}
