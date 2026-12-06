"""Renderiza un mapa de combate en líneas (negro sobre blanco) a partir de un JSON.

Uso:
    python mapa.py mapa.json [--salida CARPETA] [--nombre NOMBRE] [--escala 2] [--sin-png]

Genera <nombre>.svg y <nombre>.png (el PNG con Edge/Chrome headless).
Coordenadas en casillas, origen arriba a la izquierda; x crece a la derecha, y hacia abajo.
Los elementos se dibujan en el orden del JSON (lo último queda arriba).
El formato y todos los tipos están en references/elementos.md.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import random
import shutil
import subprocess
import sys
from pathlib import Path
from xml.sax.saxutils import escape

TINTA = "#111"


class Mapa:
    def __init__(self, spec: dict):
        self.s = spec
        self.C = int(spec.get("celda", 40))
        self.ancho = float(spec.get("ancho", 24))
        self.alto = float(spec.get("alto", 24))
        self.grilla = spec.get("grilla", "cuadrada")          # cuadrada | hex | no
        self.coords = bool(spec.get("coordenadas", self.grilla == "cuadrada"))
        self.M = 40 if self.coords else 24
        self.out: list[str] = []
        self.usados: list[str] = []
        self.rng = random.Random(spec.get("semilla", 4242))

    # ---------- utilidades ----------
    def X(self, v): return round(self.M + float(v) * self.C, 1)
    def Y(self, v): return round(self.M + float(v) * self.C, 1)
    def L(self, v): return round(float(v) * self.C, 1)
    def add(self, s): self.out.append(s)
    def pts(self, puntos): return " ".join(f"{self.X(x)},{self.Y(y)}" for x, y in puntos)

    def usar(self, tipo):
        if tipo not in self.usados:
            self.usados.append(tipo)

    def rect(self, x, y, w, h, cls="obj", rx=0):
        r = f' rx="{self.L(rx)}"' if rx else ""
        self.add(f'<rect x="{self.X(x)}" y="{self.Y(y)}" width="{self.L(w)}" height="{self.L(h)}" class="{cls}"{r}/>')

    def linea(self, x1, y1, x2, y2, cls="fino"):
        self.add(f'<line x1="{self.X(x1)}" y1="{self.Y(y1)}" x2="{self.X(x2)}" y2="{self.Y(y2)}" class="{cls}"/>')

    def circulo(self, cx, cy, r, cls="obj"):
        self.add(f'<circle cx="{self.X(cx)}" cy="{self.Y(cy)}" r="{self.L(r)}" class="{cls}"/>')

    def texto(self, x, y, t, cls="rotulo", rot=0):
        tr = f' transform="rotate({rot} {self.X(x)} {self.Y(y)})"' if rot else ""
        self.add(f'<text x="{self.X(x)}" y="{self.Y(y)}" class="{cls}"{tr}>{escape(str(t))}</text>')

    def etiqueta(self, e, x, y, w, h):
        if e.get("etiqueta"):
            self.texto(x + w / 2, y + h / 2 + .12, e["etiqueta"], "rotulo", 90 if h > w * 1.6 and w < 1.5 else 0)

    # ---------- elementos ----------
    def muro(self, e):
        self.usar("muro")
        puntos = e["puntos"]
        tag = "polygon" if e.get("cerrado") else "polyline"
        self.add(f'<{tag} points="{self.pts(puntos)}" class="muro" style="stroke-width:{e.get("grosor", 6)}"/>')

    def tabique(self, e):
        self.usar("tabique")
        self.add(f'<polyline points="{self.pts(e["puntos"])}" class="tabique"/>')

    def _doble(self, x1, y1, x2, y2, sep=.07, cls="vidrio", cerrar=True):
        """Dos líneas paralelas sobre el hueco (como en un plano): ventana o persiana."""
        dx, dy = x2 - x1, y2 - y1
        largo = math.hypot(dx, dy) or 1
        nx, ny = -dy / largo * sep, dx / largo * sep
        self.linea(x1 + nx, y1 + ny, x2 + nx, y2 + ny, cls)
        self.linea(x1 - nx, y1 - ny, x2 - nx, y2 - ny, cls)
        if cerrar:
            self.linea(x1 + nx, y1 + ny, x1 - nx, y1 - ny, cls)
            self.linea(x2 + nx, y2 + ny, x2 - nx, y2 - ny, cls)

    def ventana(self, e):
        self.usar("ventana")
        x1, y1, x2, y2 = e["desde"] + e["hasta"]
        self.linea(x1, y1, x2, y2, "hueco")
        self._doble(x1, y1, x2, y2)

    def puerta(self, e):
        """Hueco en el muro + hoja abierta con arco. desde/hasta sobre la línea del muro; 'abre' = lado (+1/-1)."""
        self.usar("puerta")
        x1, y1, x2, y2 = e["desde"] + e["hasta"]
        self.linea(x1, y1, x2, y2, "hueco")
        if e.get("abierta", True):
            dx, dy = x2 - x1, y2 - y1
            largo = math.hypot(dx, dy)
            s = e.get("abre", 1)
            nx, ny = -dy / largo * s, dx / largo * s            # normal hacia donde abre
            hx, hy = x1 + nx * largo, y1 + ny * largo
            self.linea(x1, y1, hx, hy, "obj")
            barrido = 1 if (dx * ny - dy * nx) < 0 else 0
            self.add(f'<path d="M{self.X(hx)},{self.Y(hy)} A{self.L(largo)},{self.L(largo)} 0 0 {barrido} {self.X(x2)},{self.Y(y2)}" class="arco"/>')
        else:
            self.usar("persiana")
            self._doble(x1, y1, x2, y2, sep=.1, cls="obj")
            n = max(2, int(math.hypot(x2 - x1, y2 - y1) * 3))
            for i in range(1, n):
                t = i / n
                px_, py_ = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
                dx, dy = x2 - x1, y2 - y1
                largo = math.hypot(dx, dy)
                nx, ny = -dy / largo * .1, dx / largo * .1
                self.linea(px_ + nx, py_ + ny, px_ - nx, py_ - ny)

    def objeto(self, e):
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        self.rect(x, y, w, h, "obj", e.get("redondeo", 0))
        self.etiqueta(e, x, y, w, h)

    def caja(self, e):
        self.usar("caja")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        self.rect(x, y, w, h)
        self.linea(x, y, x + w, y + h)
        if e.get("doble"):
            self.linea(x + w, y, x, y + h)

    def contenedor(self, e):
        self.usar("contenedor")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        self.rect(x, y, w, h)
        vertical = e.get("vertical", h > w)
        largo = h if vertical else w
        n = max(2, int(largo * 3))
        for i in range(1, n):
            t = i / n
            if vertical: self.linea(x + .15, y + t * h, x + w - .15, y + t * h)
            else:        self.linea(x + t * w, y + .15, x + t * w, y + h - .15)

    def volquete(self, e):
        self.usar("volquete")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        self.rect(x, y, w, h)
        if w >= h: self.linea(x, y + h * .25, x + w, y + h * .25)
        else:      self.linea(x + w * .25, y, x + w * .25, y + h)

    def barrera(self, e):
        self.usar("barrera")
        self.rect(e["x"], e["y"], e["w"], e["h"], "barrera")

    def cobertura_total(self, e):
        self.usar("cobertura_total")
        self.rect(e["x"], e["y"], e["w"], e["h"], "total")

    def columna(self, e):
        self.usar("columna")
        r = e.get("r", .35)
        if e.get("forma", "redonda") == "cuadrada":
            self.rect(e["x"] - r, e["y"] - r, 2 * r, 2 * r, "total")
        else:
            self.add(f'<circle cx="{self.X(e["x"])}" cy="{self.Y(e["y"])}" r="{self.L(r)}" class="total"/>')

    def mesa(self, e):
        self.usar("mesa")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        if e.get("redonda"):
            r = min(w, h) / 2
            self.circulo(x + w / 2, y + h / 2, r)
            n = e.get("sillas", 4)
            for i in range(n):
                a = i * 2 * math.pi / n
                self.circulo(x + w / 2 + math.cos(a) * (r + .3), y + h / 2 + math.sin(a) * (r + .3), .17, "fino")
        else:
            self.rect(x, y, w, h)
            for i in range(e.get("sillas", 0)):
                lado = i % 2
                k = i // 2
                n = max(1, (e.get("sillas", 0) + 1) // 2)
                cx = x + (k + .5) * w / n
                self.rect(cx - .2, (y - .5) if lado == 0 else (y + h + .1), .4, .4, "fino")

    def escombro(self, e):
        self.usar("escombro")
        cx, cy, rx, ry = e["x"], e["y"], e.get("rx", 1), e.get("ry", 1)
        for _ in range(int(e.get("n", 22))):
            a = self.rng.uniform(0, 2 * math.pi)
            d = self.rng.uniform(0, 1) ** .6
            x, y = cx + math.cos(a) * rx * d, cy + math.sin(a) * ry * d
            r = self.rng.uniform(.12, .32)
            k = self.rng.randint(5, 7)
            g = self.rng.uniform(0, 6.3)
            pp = [(x + math.cos(g + j * 6.283 / k) * r * self.rng.uniform(.7, 1.2),
                   y + math.sin(g + j * 6.283 / k) * r * self.rng.uniform(.7, 1.2)) for j in range(k)]
            self.add(f'<polygon points="{self.pts(pp)}" class="fino"/>')

    def farola(self, e):
        self.usar("farola")
        self.circulo(e["x"], e["y"], .22)
        if e.get("luz", 1.6):
            self.circulo(e["x"], e["y"], e.get("luz", 1.6), "luz")

    def antena(self, e):
        """Mástil de antena o torre de celosía visto desde arriba: triángulo de patas dentro de un círculo."""
        self.usar("antena")
        x, y, r = e["x"], e["y"], e.get("r", .3)
        pp = [(x + math.cos(math.radians(-90 + 120 * k)) * r, y + math.sin(math.radians(-90 + 120 * k)) * r) for k in range(3)]
        self.circulo(x, y, r, "fino")
        self.add(f'<polygon points="{self.pts(pp)}" class="obj"/>')

    def tambor(self, e):
        """Tambor o barril visto desde arriba: dos aros y la tapa. Cobertura media; si es de combustible, se puede prender."""
        self.usar("tambor")
        x, y, r = e["x"], e["y"], e.get("r", .3)
        self.circulo(x, y, r)
        self.circulo(x, y, r * .78, "fino")
        self.circulo(x + r * .35, y - r * .2, r * .14, "fino")

    def circulo_el(self, e):
        self.circulo(e["x"], e["y"], e["r"], e.get("estilo", "obj"))

    def fuente(self, e):
        cx, cy, r = e["x"], e["y"], e.get("r", 1.4)
        self.circulo(cx, cy, r)
        self.circulo(cx, cy, r * .8, "fino")
        self.circulo(cx, cy, r * .25)
        for k in range(8):
            a = k * math.pi / 4
            self.linea(cx + math.cos(a) * r * .32, cy + math.sin(a) * r * .32, cx + math.cos(a) * r * .76, cy + math.sin(a) * r * .76)

    def alcantarilla(self, e):
        self.circulo(e["x"], e["y"], e.get("r", .35), "fino")
        self.circulo(e["x"], e["y"], e.get("r", .35) * .55, "fino")

    def grieta(self, e):
        self.usar("grieta")
        self.add(f'<polyline points="{self.pts(e["puntos"])}" class="grieta"/>')

    def pintura(self, e):
        self.usar("pintura")
        if "puntos" in e:
            tag = "polygon" if e.get("cerrado") else "polyline"
            self.add(f'<{tag} points="{self.pts(e["puntos"])}" class="pintura"/>')
        else:
            self.rect(e["x"], e["y"], e["w"], e["h"], "pintura")

    def escalera(self, e):
        """Escalones perpendiculares a 'sube' (n, s, e, o) + flecha hacia donde sube."""
        self.usar("escalera")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        sube = e.get("sube", "n")
        self.rect(x, y, w, h)
        vertical = sube in ("n", "s")
        largo = h if vertical else w
        n = max(3, int(largo * 3))
        for i in range(1, n):
            t = i / n
            if vertical: self.linea(x, y + t * h, x + w, y + t * h)
            else:        self.linea(x + t * w, y, x + t * w, y + h)
        cx, cy = x + w / 2, y + h / 2
        d = {"n": (0, -1), "s": (0, 1), "e": (1, 0), "o": (-1, 0)}[sube]
        a = (cx - d[0] * largo * .35, cy - d[1] * largo * .35)
        b = (cx + d[0] * largo * .35, cy + d[1] * largo * .35)
        self.add(f'<line x1="{self.X(a[0])}" y1="{self.Y(a[1])}" x2="{self.X(b[0])}" y2="{self.Y(b[1])}" class="flecha" marker-end="url(#punta)"/>')

    def agua(self, e):
        self.usar("agua")
        if "puntos" in e:
            self.add(f'<polygon points="{self.pts(e["puntos"])}" class="agua"/>')
        else:
            self.rect(e["x"], e["y"], e["w"], e["h"], "agua")

    def arbol(self, e):
        self.usar("arbol")
        cx, cy, r = e["x"], e["y"], e.get("r", 1)
        n = 9
        d = ""
        for i in range(n + 1):
            a = i * 2 * math.pi / n
            px_, py_ = self.X(cx + math.cos(a) * r), self.Y(cy + math.sin(a) * r)
            if i == 0:
                d += f"M{px_},{py_}"
            else:
                d += f" A{self.L(r * .38)},{self.L(r * .38)} 0 0 1 {px_},{py_}"
        self.add(f'<path d="{d}" class="obj"/>')
        self.circulo(cx, cy, .12, "fino")

    def vehiculo(self, e):
        self.usar("vehiculo")
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        self.rect(x, y, w, h, "obj", .3)
        if w >= h:
            f = x + w * (.72 if e.get("frente", "e") == "e" else .28)
            self.linea(f, y + .15, f, y + h - .15, "obj")
        else:
            f = y + h * (.28 if e.get("frente", "n") == "n" else .72)
            self.linea(x + .15, f, x + w - .15, f, "obj")

    def baranda(self, e):
        self.usar("baranda")
        self.add(f'<polyline points="{self.pts(e["puntos"])}" class="baranda"/>')

    def calle(self, e):
        """Bordes de calle (cordón) y, opcional, línea central discontinua."""
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        if w >= h:
            self.linea(x, y, x + w, y, "obj"); self.linea(x, y + h, x + w, y + h, "obj")
            if e.get("central"): self.linea(x, y + h / 2, x + w, y + h / 2, "pintura")
        else:
            self.linea(x, y, x, y + h, "obj"); self.linea(x + w, y, x + w, y + h, "obj")
            if e.get("central"): self.linea(x + w / 2, y, x + w / 2, y + h, "pintura")

    def senda(self, e):
        x, y, w, h = e["x"], e["y"], e["w"], e["h"]
        franjas = int(e.get("franjas", 6))
        if w >= h:
            paso = w / franjas
            for i in range(franjas): self.rect(x + i * paso + paso * .2, y, paso * .55, h, "fino")
        else:
            paso = h / franjas
            for i in range(franjas): self.rect(x, y + i * paso + paso * .2, w, paso * .55, "fino")

    def zona(self, e):
        """Área marcada: dificil (puntos), oscuridad (rayado cruzado), peligro (rayado), o sin relleno."""
        self.usar("zona_" + e.get("estilo", "borde"))
        cls = {"dificil": "z-dificil", "oscuridad": "z-oscura", "peligro": "z-peligro"}.get(e.get("estilo"), "z-borde")
        if "puntos" in e:
            self.add(f'<polygon points="{self.pts(e["puntos"])}" class="{cls}"/>')
            xs = [p[0] for p in e["puntos"]]; ys = [p[1] for p in e["puntos"]]
            cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        else:
            self.rect(e["x"], e["y"], e["w"], e["h"], cls)
            cx, cy = e["x"] + e["w"] / 2, e["y"] + e["h"] / 2
        if e.get("etiqueta"):
            self.add(f'<text x="{self.X(cx)}" y="{self.Y(cy) + 4}" class="rotulo-zona">{escape(e["etiqueta"])}</text>')

    def marca(self, e):
        """Punto numerado para las notas del máster (1, 2, A…)."""
        self.usar("marca")
        self.add(f'<circle cx="{self.X(e["x"])}" cy="{self.Y(e["y"])}" r="{self.C * .3}" class="marca"/>')
        self.add(f'<text x="{self.X(e["x"])}" y="{self.Y(e["y"]) + 4.5}" class="num-marca">{escape(str(e["n"]))}</text>')

    def entrada(self, e):
        """Flecha de entrada/salida de enemigos o refuerzos."""
        self.usar("entrada")
        x1, y1, x2, y2 = e["desde"] + e["hasta"]
        self.add(f'<line x1="{self.X(x1)}" y1="{self.Y(y1)}" x2="{self.X(x2)}" y2="{self.Y(y2)}" class="entrada" marker-end="url(#punta)"/>')
        if e.get("etiqueta"):
            # pegada a un borde, el rótulo se alinea hacia adentro para no salirse del mapa
            ancla = "end" if x1 > self.ancho - 2 else "start" if x1 < 2 else "middle"
            self.add(f'<text x="{self.X(x1)}" y="{self.Y(y1 - .3)}" class="rotulo" style="text-anchor:{ancla}">{escape(e["etiqueta"])}</text>')

    def texto_el(self, e):
        self.texto(e["x"], e["y"], e["texto"], "rotulo-grande" if e.get("grande") else "rotulo", e.get("rotar", 0))

    def poligono(self, e):
        tag = "polygon" if e.get("cerrado", True) else "polyline"
        self.add(f'<{tag} points="{self.pts(e["puntos"])}" class="{e.get("estilo", "obj")}"/>')

    TIPOS = {
        "muro": muro, "tabique": tabique, "ventana": ventana, "puerta": puerta, "objeto": objeto,
        "caja": caja, "contenedor": contenedor, "volquete": volquete, "barrera": barrera,
        "cobertura_total": cobertura_total, "columna": columna, "mesa": mesa, "escombro": escombro,
        "farola": farola, "antena": antena, "tambor": tambor, "circulo": circulo_el, "fuente": fuente, "alcantarilla": alcantarilla,
        "grieta": grieta, "pintura": pintura, "escalera": escalera, "agua": agua, "arbol": arbol,
        "vehiculo": vehiculo, "baranda": baranda, "calle": calle, "senda": senda, "zona": zona,
        "marca": marca, "entrada": entrada, "texto": texto_el, "poligono": poligono,
    }

    # ---------- grilla y leyenda ----------
    def dibujar_grilla(self) -> str:
        W, H = self.L(self.ancho), self.L(self.alto)
        if self.grilla == "no":
            return ""
        if self.grilla == "hex":
            r = self.C / math.sqrt(3)            # hexágono de punta, ancho = una casilla
            d = []
            fila = 0
            y = 0.0
            while y < H + r:
                off = (self.C / 2) if fila % 2 else 0
                x = off
                while x < W + self.C:
                    cx, cy = self.M + x, self.M + y
                    p = [(cx + r * math.cos(math.radians(60 * k - 30)), cy + r * math.sin(math.radians(60 * k - 30))) for k in range(6)]
                    d.append("M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in p) + "Z")
                    x += self.C
                y += r * 1.5
                fila += 1
            return f'<clipPath id="recorte"><rect x="{self.M}" y="{self.M}" width="{W}" height="{H}"/></clipPath><path d="{" ".join(d)}" class="grilla" clip-path="url(#recorte)"/>'
        lineas = [f'<line x1="{self.X(i)}" y1="{self.M}" x2="{self.X(i)}" y2="{self.M + H}"/>' for i in range(int(self.ancho) + 1)]
        lineas += [f'<line x1="{self.M}" y1="{self.Y(i)}" x2="{self.M + W}" y2="{self.Y(i)}"/>' for i in range(int(self.alto) + 1)]
        g = f'<g class="grilla">{"".join(lineas)}</g>'
        if self.coords:
            def letra(i):
                return chr(65 + i) if i < 26 else chr(64 + i // 26) + chr(65 + i % 26)
            g += "".join(f'<text x="{self.X(i + .5)}" y="{self.M - 12}" class="coord">{letra(i)}</text>' for i in range(int(self.ancho)))
            g += "".join(f'<text x="{self.M - 16}" y="{self.Y(i + .5) + 4}" class="coord">{i + 1}</text>' for i in range(int(self.alto)))
        return g

    LEYENDA = {
        "muro": ('<line x1="0" y1="7" x2="30" y2="7" class="muro" style="stroke-width:6"/>', "Muro"),
        "tabique": ('<line x1="0" y1="7" x2="30" y2="7" class="tabique"/>', "Tabique"),
        "puerta": ('<line x1="0" y1="12" x2="0" y2="0" class="obj"/><path d="M0,0 A12,12 0 0 1 12,12" class="arco"/><line x1="12" y1="12" x2="30" y2="12" class="muro" style="stroke-width:4"/>', "Puerta"),
        "ventana": ('<line x1="0" y1="7" x2="30" y2="7" class="muro" style="stroke-width:6"/><line x1="8" y1="7" x2="22" y2="7" class="hueco"/><rect x="8" y="4.5" width="14" height="5" class="vidrio" fill="none"/>', "Ventana"),
        "persiana": ('<line x1="0" y1="7" x2="30" y2="7" class="muro" style="stroke-width:6"/><line x1="6" y1="7" x2="24" y2="7" class="hueco"/><rect x="6" y="3" width="18" height="8" class="obj"/><line x1="12" y1="3" x2="12" y2="11" class="fino"/><line x1="18" y1="3" x2="18" y2="11" class="fino"/>', "Persiana / puerta cerrada"),
        "barrera": ('<rect x="0" y="1" width="30" height="12" class="barrera"/>', "Cobertura media"),
        "cobertura_total": ('<rect x="0" y="1" width="30" height="12" class="total"/>', "Cobertura total"),
        "columna": ('<circle cx="10" cy="7" r="7" class="total"/>', "Columna"),
        "caja": ('<rect x="0" y="0" width="22" height="14" class="obj"/><line x1="0" y1="0" x2="22" y2="14" class="fino"/>', "Cajón"),
        "contenedor": ('<rect x="0" y="0" width="30" height="14" class="obj"/>' + "".join(f'<line x1="{i}" y1="2" x2="{i}" y2="12" class="fino"/>' for i in range(5, 30, 5)), "Contenedor"),
        "volquete": ('<rect x="0" y="0" width="22" height="14" class="obj"/><line x1="0" y1="4" x2="22" y2="4" class="fino"/>', "Volquete"),
        "mesa": ('<rect x="0" y="2" width="24" height="10" class="obj"/>', "Mesa"),
        "escombro": ('<polygon points="2,9 6,3 12,5 11,11 5,13" class="fino"/><polygon points="14,10 18,6 23,9 20,13" class="fino"/>', "Escombros"),
        "farola": ('<circle cx="10" cy="7" r="4" class="obj"/><circle cx="10" cy="7" r="11" class="luz"/>', "Luz"),
        "antena": ('<circle cx="10" cy="7" r="7" class="fino"/><polygon points="10,0 16,10.5 4,10.5" class="obj"/>', "Mástil de antena"),
        "tambor": ('<circle cx="10" cy="7" r="7" class="obj"/><circle cx="10" cy="7" r="5.4" class="fino"/>', "Tambor"),
        "grieta": ('<polyline points="0,10 8,4 16,9 26,3" class="grieta"/>', "Grieta"),
        "pintura": ('<line x1="0" y1="7" x2="30" y2="7" class="pintura"/>', "Línea pintada"),
        "escalera": ('<rect x="0" y="0" width="16" height="14" class="obj"/><line x1="0" y1="5" x2="16" y2="5" class="fino"/><line x1="0" y1="9" x2="16" y2="9" class="fino"/>', "Escalera (flecha: sube)"),
        "agua": ('<rect x="0" y="0" width="30" height="14" class="agua"/>', "Agua"),
        "arbol": ('<circle cx="10" cy="7" r="7" class="obj"/>', "Árbol"),
        "vehiculo": ('<rect x="0" y="0" width="30" height="14" rx="4" class="obj"/><line x1="22" y1="2" x2="22" y2="12" class="obj"/>', "Vehículo"),
        "baranda": ('<line x1="0" y1="7" x2="30" y2="7" class="baranda"/>', "Baranda"),
        "zona_dificil": ('<rect x="0" y="0" width="30" height="14" class="z-dificil"/>', "Terreno difícil"),
        "zona_oscuridad": ('<rect x="0" y="0" width="30" height="14" class="z-oscura"/>', "Oscuridad"),
        "zona_peligro": ('<rect x="0" y="0" width="30" height="14" class="z-peligro"/>', "Peligro"),
        "marca": ('<circle cx="10" cy="7" r="8" class="marca"/><text x="10" y="11" class="num-marca">1</text>', "Nota del máster"),
        "entrada": ('<line x1="0" y1="7" x2="26" y2="7" class="entrada" marker-end="url(#punta)"/>', "Entrada de enemigos"),
    }

    def dibujar_leyenda(self, y0: float, ancho: float) -> tuple[str, float]:
        if not self.s.get("leyenda", True):
            return "", 0
        extra = self.s.get("leyenda_extra", {})               # {"tipo": "texto propio"}
        items = [(k, *self.LEYENDA[k]) for k in self.usados if k in self.LEYENDA]
        partes, x, y = [], 0.0, 0.0
        for k, dibujo, texto in items:
            texto = extra.get(k, texto)
            w = 44 + len(texto) * 7.6 + 26
            if x + w > ancho and x > 0:
                x, y = 0, y + 26
            partes.append(f'<g transform="translate({x:.0f},{y:.0f})">{dibujo}<text x="40" y="11" class="ley">{escape(texto)}</text></g>')
            x += w
        pie = self.s.get("pie", "1 casilla = 5 pies" if self.grilla != "no" else "")
        titulo = self.s.get("titulo", "")
        linea_pie = " · ".join(t for t in (titulo, pie) if t)
        alto = (y + 26 if partes else 0) + (24 if linea_pie else 0)
        if linea_pie:
            partes.append(f'<text x="0" y="{y + (38 if items else 12):.0f}" class="ley pie">{escape(linea_pie)}</text>')
        return f'<g transform="translate({self.M},{y0:.0f})">{"".join(partes)}</g>', alto + 10

    # ---------- todo junto ----------
    def svg(self) -> str:
        for e in self.s.get("elementos", []):
            f = self.TIPOS.get(e.get("tipo"))
            if not f:
                raise ValueError(f"Tipo desconocido: {e.get('tipo')!r}. Ver references/elementos.md")
            if e.get("tapar") and all(k in e for k in ("x", "y", "w", "h")):
                # fondo blanco: el objeto tapa lo que tiene abajo (grilla, rayados de zona)
                r = f' rx="{self.L(.3)}"' if e.get("tipo") == "vehiculo" else ""
                self.add(f'<rect x="{self.X(e["x"])}" y="{self.Y(e["y"])}" width="{self.L(e["w"])}" height="{self.L(e["h"])}" fill="#fff"{r}/>')
            f(self, e)
        W = self.L(self.ancho) + 2 * self.M
        Hmapa = self.L(self.alto) + 2 * self.M
        leyenda, hl = self.dibujar_leyenda(Hmapa - self.M + 22, W - 2 * self.M)
        H = Hmapa + hl
        estilo = f"""
  .obj {{ fill: none; stroke: {TINTA}; stroke-width: 2; stroke-linejoin: round; }}
  .fino {{ fill: none; stroke: {TINTA}; stroke-width: 1.1; }}
  .muro {{ fill: none; stroke: {TINTA}; stroke-linecap: square; stroke-linejoin: miter; }}
  .tabique {{ fill: none; stroke: {TINTA}; stroke-width: 3; }}
  .hueco {{ stroke: #fff; stroke-width: 8; }}
  .vidrio {{ stroke: {TINTA}; stroke-width: 1.2; }}
  .arco {{ fill: none; stroke: {TINTA}; stroke-width: 1; stroke-dasharray: 3 3; }}
  .barrera {{ fill: url(#rayado); stroke: {TINTA}; stroke-width: 2; }}
  .total {{ fill: url(#cruzado); stroke: {TINTA}; stroke-width: 2.4; }}
  .pintura {{ fill: none; stroke: {TINTA}; stroke-width: 1.2; stroke-dasharray: 10 6; }}
  .grieta {{ fill: none; stroke: {TINTA}; stroke-width: 1; stroke-dasharray: 3 3; }}
  .luz {{ fill: none; stroke: {TINTA}; stroke-width: 1; stroke-dasharray: 2 5; }}
  .agua {{ fill: url(#olas); stroke: {TINTA}; stroke-width: 1.5; }}
  .baranda {{ fill: none; stroke: {TINTA}; stroke-width: 1.4; stroke-dasharray: 1 0; }}
  .flecha {{ stroke: {TINTA}; stroke-width: 1.5; }}
  .entrada {{ stroke: {TINTA}; stroke-width: 2.5; stroke-dasharray: 8 4; }}
  .z-dificil {{ fill: url(#puntos); stroke: {TINTA}; stroke-width: 1; stroke-dasharray: 4 3; }}
  .z-oscura {{ fill: url(#cruzado-suave); stroke: {TINTA}; stroke-width: 1; stroke-dasharray: 4 3; }}
  .z-peligro {{ fill: url(#rayado-suave); stroke: {TINTA}; stroke-width: 1.5; stroke-dasharray: 6 3; }}
  .z-borde {{ fill: none; stroke: {TINTA}; stroke-width: 1.2; stroke-dasharray: 6 4; }}
  .marca {{ fill: #fff; stroke: {TINTA}; stroke-width: 2; }}
  .num-marca {{ font: bold 13px Consolas, monospace; fill: {TINTA}; text-anchor: middle; }}
  .grilla, .grilla line {{ fill: none; stroke: #c9c9c9; stroke-width: 1; }}
  .coord {{ font: 12px Consolas, monospace; fill: #555; text-anchor: middle; }}
  .rotulo {{ font: 11px Consolas, monospace; fill: {TINTA}; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 3px; }}
  .rotulo-grande {{ font: bold 15px Consolas, monospace; fill: {TINTA}; text-anchor: middle; letter-spacing: .08em; paint-order: stroke; stroke: #fff; stroke-width: 4px; }}
  .rotulo-zona {{ font: italic 12px Consolas, monospace; fill: {TINTA}; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 4px; }}
  .ley {{ font: 13px Consolas, monospace; fill: #222; }}
  .pie {{ fill: #444; }}"""
        defs = f"""<defs>
  <pattern id="rayado" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="{TINTA}" stroke-width="1.2"/></pattern>
  <pattern id="cruzado" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 V5 M0,0 H5" stroke="{TINTA}" stroke-width="1.2"/></pattern>
  <pattern id="cruzado-suave" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 V12 M0,0 H12" stroke="#777" stroke-width=".8"/></pattern>
  <pattern id="rayado-suave" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#555" stroke-width="1.6"/></pattern>
  <pattern id="puntos" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#444"/><circle cx="7.5" cy="7.5" r="1.1" fill="#444"/></pattern>
  <pattern id="olas" width="20" height="10" patternUnits="userSpaceOnUse"><path d="M0,6 Q5,2 10,6 T20,6" fill="none" stroke="{TINTA}" stroke-width=".9"/></pattern>
  <marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="{TINTA}"/></marker>
</defs>"""
        borde = f'<rect x="{self.M}" y="{self.M}" width="{self.L(self.ancho)}" height="{self.L(self.alto)}" fill="none" stroke="{TINTA}" stroke-width="2"/>'
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}">'
                f'<style>{estilo}</style>{defs}<rect width="100%" height="100%" fill="#fff"/>'
                f'{self.dibujar_grilla()}{"".join(self.out)}{borde}{leyenda}</svg>'), W, H


def navegador() -> str | None:
    candidatos = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for c in candidatos:
        if os.path.exists(c):
            return c
    return shutil.which("msedge") or shutil.which("chrome") or shutil.which("chromium")


def a_png(svg_path: Path, png_path: Path, w: float, h: float, escala: float) -> bool:
    nav = navegador()
    if not nav:
        print("No encontré Edge ni Chrome: quedó solo el SVG.")
        return False
    png_path = png_path.resolve()   # el navegador resuelve las rutas relativas desde su propia carpeta
    if png_path.exists():
        png_path.unlink()
    subprocess.run([nav, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    f"--force-device-scale-factor={escala}", f"--window-size={int(w)},{int(h)}",
                    f"--screenshot={png_path}", svg_path.resolve().as_uri()],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
    return png_path.exists()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("spec")
    p.add_argument("--salida", help="carpeta de salida (por defecto, la del JSON)")
    p.add_argument("--nombre", help="nombre de los archivos (por defecto, el del JSON)")
    p.add_argument("--escala", type=float, default=1, help="resolución del PNG: 2 = doble (para imprimir)")
    p.add_argument("--sin-png", action="store_true")
    a = p.parse_args()
    spec_path = Path(a.spec)
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    salida = Path(a.salida) if a.salida else spec_path.parent
    salida.mkdir(parents=True, exist_ok=True)
    nombre = a.nombre or spec_path.stem
    texto, w, h = Mapa(spec).svg()
    svg_path = salida / f"{nombre}.svg"
    svg_path.write_text(texto, encoding="utf-8")
    print(f"SVG: {svg_path}  ({w:.0f}×{h:.0f})")
    if not a.sin_png:
        png = salida / f"{nombre}.png"
        if a_png(svg_path, png, w, h, a.escala):
            print(f"PNG: {png}  ({w * a.escala:.0f}×{h * a.escala:.0f})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
