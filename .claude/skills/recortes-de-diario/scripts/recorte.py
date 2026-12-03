# -*- coding: utf-8 -*-
"""Recortes de diario de La Nueva Ciudad.

Uso:
    python recorte.py <recorte.json> [--salida DIR] [--nombre X] [--escala 3] [--semilla N]

1. Arma la nota con DesignCraft (designcraft-cli script): folio del diario, volanta,
   titular, bajada, foto con epígrafe y cuerpo en columnas balanceadas. Dos pasadas:
   la primera mide lo que ocupa cada bloque, la segunda lo acomoda.
2. La exporta a PNG y le da el acabado con PIL: papel de diario envejecido, grano,
   corte de tijera o rasgado, pliegue, manchas, cinta, giro y sombra.

Deja al lado del JSON (o en --salida):
    <nombre>.png            el recorte con fondo transparente (para pegar en un tablero o un PDF)
    <nombre> - mesa.jpg     el recorte sobre una mesa oscura (para mostrar en el teléfono)
    <nombre>.designcraft    la maqueta editable
"""
import argparse
import json
import math
import os
import random
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

CLI = r"C:\Program Files\ArtCraft\DesignCraft\designcraft-cli.exe"
AQUI = os.path.dirname(os.path.abspath(__file__))

# ───────────────────────────── estilos por tipo de diario ─────────────────────────────
SERIF, SANS, COND = "Source Serif 4", "Source Sans 3", "Bahnschrift"
ESTILOS = {
    # pasquín de barrio: titulares condensados, acento carmesí (La Hoja del Once)
    "pasquin": dict(acento="#d0262c", tit=(COND, "Bold Condensed"), tit_track=0, cab=("Georgia", "Bold"),
                    cuerpo=(SERIF, "Regular"), volanta_color="Acento", cab_fondo="Acento"),
    # diario serio / boletín: titulares serif, reglas doradas, acento oro oxidado
    "oficial": dict(acento="#9c7a35", tit=("Georgia", "Bold"), tit_track=-10, cab=("Georgia", "Bold"),
                    cuerpo=(SERIF, "Regular"), volanta_color="Acento", cab_fondo="Negro tinta"),
    # amarillista: todo grande, negro y rojo, Impact
    "amarillo": dict(acento="#d0262c", tit=("Impact", "Regular"), tit_track=0, cab=("Impact", "Regular"),
                     cuerpo=(SANS, "Regular"), volanta_color="Acento", cab_fondo="Acento"),
}

MARK = re.compile(r"\[\[([^|\]]+)\|([^\]]*)\]\]")


def pts(v):
    return {"kind": "points", "value": v}


class Guion:
    def __init__(self):
        self.cmds = []

    def c(self, cmd, **p):
        self.cmds.append((cmd, p))
        return len(self.cmds) - 1

    def escribir(self, ruta):
        with open(ruta, "w", encoding="utf-8", newline="\n") as fh:
            for cmd, p in self.cmds:
                fh.write(cmd + " " + json.dumps(p, ensure_ascii=False) + "\n")


def limpiar(t):
    """[[Estilo|texto]] -> (texto, [(ini, fin, estilo)]) con posiciones en bytes UTF-8."""
    out, spans, pos = "", [], 0
    for m in MARK.finditer(t):
        out += t[pos:m.start()]
        a = len(out.encode("utf-8"))
        out += m.group(2)
        spans.append((a, len(out.encode("utf-8")), m.group(1)))
        pos = m.end()
    out += t[pos:]
    return out, spans


def marco_texto(g, rect, paras, cols=1, gutter=10, auto=False, regla=False, balance=False, inset=None):
    limpios, spans, base = [], [], 0
    for est, t in paras:
        t2, sp = limpiar(t)
        spans += [(base + a, base + b, e) for a, b, e in sp]
        limpios.append((est, t2, base))
        base += len(t2.encode("utf-8")) + 1
    full = "\n".join(t for _, t, _ in limpios)
    f = g.c("frame.create", spread=0, rect=rect, content="text", text=full)
    opts = {}
    if cols > 1:
        opts.update(columns=cols, gutter=gutter)
    if balance:
        opts["balanceColumns"] = True
    if regla:
        opts.update(columnRule=True, columnRuleWeight=0.35, columnRuleColor="Negro tinta", columnRuleTint=0.5)
    if auto:
        opts.update(autoSize="heightOnly", autoSizeReference="topLeft")
    if inset is not None:
        opts["inset"] = inset
    if opts:
        g.c("object.textFrameOptions", ids=["$%d.id" % f], **opts)
    i = 0
    while i < len(limpios):
        j = i
        while j + 1 < len(limpios) and limpios[j + 1][0] == limpios[i][0]:
            j += 1
        a = limpios[i][2]
        b = limpios[j][2] + len(limpios[j][1].encode("utf-8"))
        g.c("text.select", story="$%d.story" % f, anchor=a, focus=b)
        g.c("style.paragraph.apply", name=limpios[i][0], clearOverrides=True)
        i = j + 1
    for a, b, e in spans:
        g.c("text.select", story="$%d.story" % f, anchor=a, focus=b)
        g.c("style.character.apply", name=e)
    return f


def linea(g, a, b, peso=0.5, color="Negro tinta"):
    f = g.c("line.create", spread=0, a=a, b=b)
    g.c("object.stroke", swatch=color, weight=peso, ids=["$%d.id" % f])


def caja(g, rect, color):
    f = g.c("frame.create", spread=0, rect=rect, content="unassigned")
    g.c("object.stroke", swatch="[None]", ids=["$%d.id" % f])
    g.c("object.fill", swatch=color, ids=["$%d.id" % f])


def estilos(g, e, tam_tit=30):
    g.c("swatch.create", name="Negro tinta", color="#141210")
    g.c("swatch.create", name="Acento", color=e["acento"])
    lang = dict(language="es", fill="Negro tinta")
    cf, cs = e["cuerpo"]
    tf, ts = e["tit"]

    def ps(name, chars, para=None, basedOn=None):
        kw = dict(name=name, chars=chars, para=para or {})
        if basedOn:
            kw["basedOn"] = basedOn
        g.c("style.paragraph.create", **kw)

    g.c("style.character.create", name="Negrita", chars=dict(fontStyle="Bold" if cf == SANS else "Semibold"))
    g.c("style.character.create", name="Rojo", chars=dict(fontStyle="Bold" if cf == SANS else "Semibold", fill="Acento"))
    g.c("style.character.create", name="Cursiva", chars=dict(fontStyle="Italic"))
    g.c("style.character.create", name="Capitular", chars=dict(fontFamily=tf, fontStyle=ts, fill="Acento"))
    ps("Cuerpo", dict(fontFamily=cf, fontStyle=cs, size=9, leading=pts(11.2), **lang),
       dict(align="leftJustified", firstLineIndent=9, hyphenate=True, keepFirst=2, keepLast=2))
    ps("Cuerpo inicial", {}, dict(firstLineIndent=0, dropCapLines=3, dropCapChars=1, dropCapStyle="Capitular"),
       basedOn="Cuerpo")
    ps("Cuerpo sin sangría", {}, dict(firstLineIndent=0), basedOn="Cuerpo")
    ps("Intertítulo", dict(fontFamily=tf, fontStyle=ts, size=11.5, leading=pts(12), fill="Acento", language="es"),
       dict(align="left", hyphenate=False, spaceBefore=7, spaceAfter=1, keepWithNext=2))
    ps("Folio", dict(fontFamily=SANS, fontStyle="Semibold", size=6.8, leading=pts(9), tracking=70,
                     capitalization="allCaps", **lang), dict(align="left", hyphenate=False))
    ps("Folio derecha", {}, dict(align="right"), basedOn="Folio")
    ps("Volanta", dict(fontFamily=SANS, fontStyle="Bold", size=7.5, leading=pts(10), tracking=80,
                       capitalization="allCaps", fill=e["volanta_color"], language="es"),
       dict(align="left", hyphenate=False, spaceAfter=2))
    ps("Titular", dict(fontFamily=tf, fontStyle=ts, size=tam_tit, leading=pts(tam_tit * 0.97),
                       tracking=e["tit_track"], **lang),
       dict(align="left", hyphenate=False, balanceRagged=True, spaceAfter=5))
    ps("Bajada", dict(fontFamily=SERIF, fontStyle="Semibold", size=10.5, leading=pts(13.5), **lang),
       dict(align="left", hyphenate=False, spaceAfter=2))
    ps("Epígrafe", dict(fontFamily=SANS, fontStyle="Regular", size=7.2, leading=pts(9), **lang),
       dict(align="left", hyphenate=False))
    ps("Cita", dict(fontFamily=SERIF, fontStyle="Italic", size=13, leading=pts(16), fill="Acento", language="es"),
       dict(align="center", hyphenate=False, balanceRagged=True, spaceBefore=6, spaceAfter=6))
    ps("Firma", dict(fontFamily=SANS, fontStyle="Semibold", size=7, leading=pts(10), tracking=60,
                     capitalization="allCaps", **lang), dict(align="right", hyphenate=False, spaceBefore=4))
    cfnt, csty = e["cab"]
    ps("Cabecera", dict(fontFamily=cfnt, fontStyle=csty, size=34, leading=pts(36), tracking=-10,
                        fill="[Paper]", language="es"), dict(align="center", hyphenate=False))


def cuerpo_paras(cuerpo):
    """Lista de strings -> [(estilo, texto)]. '## X' = intertítulo, '> X' = cita, '-- X' = firma."""
    out = []
    primero = True
    sig_sin_sangria = False
    for p in cuerpo:
        if p.startswith("## "):
            out.append(("Intertítulo", p[3:]))
            sig_sin_sangria = True
        elif p.startswith("> "):
            out.append(("Cita", p[2:]))
            sig_sin_sangria = True
        elif p.startswith("-- "):
            out.append(("Firma", p[3:]))
        else:
            if primero:
                out.append(("Cuerpo inicial", p))
                primero = False
            elif sig_sin_sangria:
                out.append(("Cuerpo sin sangría", p))
            else:
                out.append(("Cuerpo", p))
            sig_sin_sangria = False
    return out


VECINO = [
    "la ventanilla volvió a cerrar antes de hora y la fila, que daba la vuelta a la manzana, se desarmó sin que",
    "nadie supiera explicar por qué. Los que estaban adelante dijeron que les habían dado número; los de atrás,",
    "que el número no existía. En el Once eso no es novedad. Lo novedoso fue el cartel que apareció a la mañana",
    "siguiente, pegado con engrudo sobre la persiana: «Vuelva mañana». No decía cuál. Un vecino que pidió no",
    "ser nombrado aseguró que es el mismo cartel de hace tres años, «solo que ahora tiene otra fecha encima».",
]


# ───────────────────────────── maquetación ─────────────────────────────
def construir(spec, medidas=None):
    """Devuelve (guion, info). Sin medidas: pasada 1 (marcos que se miden). Con medidas: pasada 2."""
    e = ESTILOS[spec.get("estilo", "pasquin")]
    cols = int(spec.get("columnas", 2))
    cw = float(spec.get("ancho_columna", 128))
    gut = 10.0
    M = 14.0
    vecino = bool(spec.get("vecino", False))
    W = M * 2 + cols * cw + (cols - 1) * gut
    extra = (cw * 0.55 + gut) if vecino else 0.0       # columna del artículo de al lado, que queda cortada
    WP = W + extra
    HP = 2400.0
    g = Guion()
    g.c("file.new", width=WP, height=HP, pages=1, facingPages=False, margins=0, title=spec.get("titular", "Recorte"))
    estilos(g, e, float(spec.get("tamano_titular", 30 if cols >= 3 or cw >= 128 else 24)))
    x0, x1 = M, W - M
    y = 10.0
    info = {"W": WP, "H": HP, "x1_art": W}

    # folio del diario (arriba del recorte)
    diario = spec.get("diario", "La Hoja del Once")
    if spec.get("cabecera"):
        caja(g, [x0, y, x1, y + 44], e["cab_fondo"])
        marco_texto(g, [x0, y + 3, x1, y + 44], [("Cabecera", diario)])
        y += 48
        izq = spec.get("fecha", "")
        der = "Página %s" % spec.get("pagina", 1)
    else:
        izq = diario
        der = " · ".join(x for x in [spec.get("fecha", ""), "Pág. %s" % spec.get("pagina", 3)] if x)
    if spec.get("folio", True):
        marco_texto(g, [x0, y, x1 * 0.55 + x0 * 0.45, y + 10], [("Folio", izq)])
        marco_texto(g, [x1 * 0.45 + x0 * 0.55, y, x1, y + 10], [("Folio derecha", der)])
        linea(g, [x0, y + 12], [x1, y + 12], peso=1.6)
        linea(g, [x0, y + 14.6], [x1, y + 14.6], peso=0.35)
        y += 22
        if vecino:
            linea(g, [W - M + gut, y - 9.4], [WP, y - 9.4], peso=1.6)
            linea(g, [W - M + gut, y - 6.8], [WP, y - 6.8], peso=0.35)

    # cabeza: volanta + titular + bajada en un marco que se ajusta solo
    cab = []
    if spec.get("volanta"):
        cab.append(("Volanta", spec["volanta"]))
    cab.append(("Titular", spec.get("titular", "")))
    if spec.get("bajada"):
        cab.append(("Bajada", spec["bajada"]))
    fcab = marco_texto(g, [x0, y, x1, y + 600], cab, auto=True)
    info["cab"] = fcab
    hcab = medidas["cab"] if medidas else 200
    y += hcab + 6

    # foto + epígrafe (ocupa `foto.columnas` columnas desde la izquierda; el texto la rodea)
    foto = spec.get("foto")
    wrap_rect = None
    if foto:
        fc = int(foto.get("columnas", cols))
        fw = fc * cw + (fc - 1) * gut
        ruta = foto["ruta"]
        with Image.open(ruta) as im:
            ar = im.height / im.width
        fh = min(fw * ar, float(foto.get("alto_max", 260)))
        fr = g.c("frame.create", spread=0, rect=[x0, y, x0 + fw, y + fh], content="graphic")
        g.c("object.stroke", swatch="[None]", ids=["$%d.id" % fr])
        g.c("file.place", path=ruta, frame="$%d.id" % fr)
        g.c("object.fit", mode="fillProportionally", ids=["$%d.id" % fr])
        yy = y + fh + 3
        if foto.get("epigrafe"):
            fep = marco_texto(g, [x0, yy, x0 + fw, yy + 200], [("Epígrafe", foto["epigrafe"])], auto=True)
            info["ep"] = fep
            yy += (medidas["ep"] if medidas else 40) + 2
        if fc < cols:
            wrap_rect = [x0, y, x0 + fw, yy + 4]
        else:
            y = yy + 8

    # cuerpo
    paras = cuerpo_paras(spec.get("cuerpo", []))
    fb = marco_texto(g, [x0, y, x1, HP - 20], paras, cols=cols, gutter=gut, balance=True,
                     regla=spec.get("regla", True))
    if wrap_rect:
        # marco vacío que hace de contorneo para la foto que no ocupa todo el ancho
        w = g.c("frame.create", spread=0, rect=wrap_rect, content="unassigned")
        g.c("object.stroke", swatch="[None]", ids=["$%d.id" % w])
        g.c("object.textWrap", mode="boundingBox", offset=[0, 0, 6, gut], ids=["$%d.id" % w])
    info["cuerpo_y"] = y

    # artículo vecino, que el corte deja a medias
    if vecino:
        vx = W - M + gut
        linea(g, [vx - gut / 2, y - 4], [vx - gut / 2, HP - 40], peso=0.35)
        txt = " ".join(VECINO * 6)
        marco_texto(g, [vx, y - 2, WP + 60, HP - 20], [("Cuerpo sin sangría", txt)])

    g.c("edit.deselectAll")
    g.c("document.inspect")
    return g, info


def correr(g, ruta_dcs, guardar=None):
    g.escribir(ruta_dcs)
    args = [CLI, "script", ruta_dcs]
    if guardar:
        args += ["--save", guardar]
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit("DesignCraft falló:\n" + r.stderr[-3000:] + r.stdout[-2000:])
    return json.loads(r.stdout)


def altura(res, idx):
    fid = res["results"][idx]["id"]
    ins = res["results"][-1]
    for it in ins["spreads"][0]["items"] if isinstance(ins["spreads"][0]["items"], list) else []:
        if it["id"] == fid:
            b = it["bounds"]
            return b[3] - b[1]
    raise RuntimeError("no encontré el marco %s" % fid)


def overset(res):
    return [s for s in res["results"][-1]["stories"] if s.get("overset")]


# ───────────────────────────── acabado de papel ─────────────────────────────
def ruido(w, h, escala, rng, suave=1.0):
    base = Image.effect_noise((max(2, int(w / escala)), max(2, int(h / escala))), 64).convert("L")
    base = base.resize((w, h), Image.BICUBIC)
    if suave:
        base = base.filter(ImageFilter.GaussianBlur(suave))
    return base


def papel(w, h, edad, rng):
    nuevo = (236, 230, 214)
    viejo = (214, 196, 154)
    col = tuple(int(nuevo[i] + (viejo[i] - nuevo[i]) * edad) for i in range(3))
    p = Image.new("RGB", (w, h), col)
    # nubes de color irregular
    nub = ruido(w, h, 90, rng, 18)
    nub = ImageOps.autocontrast(nub)
    oscuro = Image.new("RGB", (w, h), tuple(int(c * 0.86) for c in col))
    p = Image.composite(oscuro, p, nub.point(lambda v: int(v * (0.25 + 0.45 * edad))))
    # grano fino y fibras
    gr = Image.effect_noise((w, h), 22).convert("L")
    p = ImageChops.multiply(p, Image.merge("RGB", [gr.point(lambda v: 225 + v // 8)] * 3))
    d = ImageDraw.Draw(p)
    for _ in range(int(w * h / 9000)):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        a = rng.uniform(0, math.pi)
        l = rng.uniform(4, 16)
        c = tuple(int(v * rng.uniform(0.80, 0.93)) for v in col)
        d.line([x, y, x + math.cos(a) * l, y + math.sin(a) * l], fill=c, width=1)
    # bordes más tostados (el papel se oxida desde afuera)
    borde = Image.new("L", (w, h), 0)
    ImageDraw.Draw(borde).rectangle([0, 0, w - 1, h - 1], outline=255, width=max(6, int(min(w, h) * 0.035)))
    borde = borde.filter(ImageFilter.GaussianBlur(min(w, h) * 0.05))
    tostado = Image.new("RGB", (w, h), tuple(int(c * 0.74) for c in viejo))
    p = Image.composite(tostado, p, borde.point(lambda v: int(v * (0.35 + 0.5 * edad))))
    return p


def manchas(p, edad, cafe, rng):
    w, h = p.size
    capa = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(capa)
    for _ in range(int(edad * 26)):        # foxing: puntitos de óxido
        x, y, r = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1.5, 7) * (w / 900)
        d.ellipse([x - r, y - r, x + r, y + r], fill=int(rng.uniform(60, 150)))
    if cafe:                                # aro de taza
        cx, cy = rng.uniform(w * 0.25, w * 0.85), rng.uniform(h * 0.15, h * 0.8)
        R = min(w, h) * rng.uniform(0.16, 0.24)
        for k in range(3):
            rr = R * (1 + k * 0.012)
            d.arc([cx - rr, cy - rr, cx + rr, cy + rr], rng.uniform(0, 60), rng.uniform(250, 350),
                  fill=150 - k * 30, width=max(2, int(R * 0.035)))
        d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=None)
        tint = Image.new("L", (w, h), 0)
        ImageDraw.Draw(tint).ellipse([cx - R, cy - R, cx + R, cy + R], fill=28)
        capa = ImageChops.lighter(capa, tint)
    capa = capa.filter(ImageFilter.GaussianBlur(max(1.5, w / 700)))
    mancha = Image.new("RGB", (w, h), (150, 105, 55))
    return Image.composite(mancha, p, capa.point(lambda v: int(v * 0.55)))


def tinta(render, p, rng):
    """Imprime el render (fondo blanco) sobre el papel: multiplicar, tinta algo corrida y gastada."""
    r = render.convert("RGB")
    r = r.filter(ImageFilter.GaussianBlur(0.55))
    # tinta gastada: aclarar un poco al azar
    w, h = r.size
    gasto = ruido(w, h, 2.5, rng, 0.5).point(lambda v: 228 + (v * 27) // 255)
    r = ImageChops.screen(r, Image.merge("RGB", [ImageOps.invert(gasto)] * 3))
    # transparencia del papel: se adivina el reverso (corrido, para que no se lea como el mismo texto)
    rev = ImageOps.mirror(render.convert("L"))
    rev = ImageChops.offset(rev, int(w * 0.13), int(h * 0.07)).filter(ImageFilter.GaussianBlur(3.2))
    rev = rev.point(lambda v: 255 - (255 - v) // 30)
    out = ImageChops.multiply(p, Image.merge("RGB", [rev] * 3))
    return ImageChops.multiply(out, r)


def forma_corte(w, h, tipo, rng, lados_cortados):
    """Máscara del recorte. tijera: lados rectos con desvíos; rasgado: borde fibroso."""
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    pad = int(min(w, h) * 0.012) + 4

    def lado(a, b, n, cortado):
        pts_ = []
        for i in range(n + 1):
            t = i / n
            x = a[0] + (b[0] - a[0]) * t
            y = a[1] + (b[1] - a[1]) * t
            pts_.append([x, y])
        if tipo == "rasgado" and cortado:
            # desplazamiento perpendicular con ruido de varias escalas
            nx, ny = -(b[1] - a[1]), (b[0] - a[0])
            L = math.hypot(nx, ny) or 1
            nx, ny = nx / L, ny / L
            fase = [rng.uniform(0, 6.28) for _ in range(4)]
            amp = min(w, h) * 0.012
            for i, pnt in enumerate(pts_):
                t = i / n
                off = (math.sin(t * 9 + fase[0]) * 1.6 + math.sin(t * 31 + fase[1]) * 0.8
                       + math.sin(t * 87 + fase[2]) * 0.35) * amp + rng.uniform(-1, 1) * amp * 0.45
                pnt[0] += nx * off
                pnt[1] += ny * off
        else:
            # tijera: cada tramo recto con un leve quiebre donde se reacomodó la tijera
            nx, ny = -(b[1] - a[1]), (b[0] - a[0])
            L = math.hypot(nx, ny) or 1
            nx, ny = nx / L, ny / L
            cortes = sorted(rng.sample(range(1, n), k=min(2, n - 1))) if cortado and n > 2 else []
            off = 0.0
            for i, pnt in enumerate(pts_):
                if i in cortes:
                    off += rng.uniform(-1, 1) * min(w, h) * 0.006
                pnt[0] += nx * off
                pnt[1] += ny * off
        return pts_

    N = 120 if tipo == "rasgado" else 12
    esquinas = [(pad, pad), (w - pad, pad), (w - pad, h - pad), (pad, h - pad)]
    # leve desvío de las esquinas (nadie corta a escuadra)
    esquinas = [(x + rng.uniform(-1, 1) * w * 0.006, y + rng.uniform(-1, 1) * h * 0.004) for x, y in esquinas]
    nombres = ["arriba", "derecha", "abajo", "izquierda"]
    poly = []
    for k in range(4):
        a, b = esquinas[k], esquinas[(k + 1) % 4]
        poly += lado(a, b, N, nombres[k] in lados_cortados)[:-1]
    d.polygon([tuple(p_) for p_ in poly], fill=255)
    if tipo == "rasgado":
        m = m.filter(ImageFilter.GaussianBlur(0.8))
    return m


def fibras_rasgado(img, mascara, rng):
    """Borde blanco deshilachado del papel rasgado."""
    borde = ImageChops.subtract(mascara, mascara.filter(ImageFilter.MinFilter(7)))
    fib = ruido(img.width, img.height, 2, rng, 0.4).point(lambda v: 255 if v > 120 else 0)
    borde = ImageChops.multiply(borde, fib)
    blanco = Image.new("RGB", img.size, (246, 241, 228))
    return Image.composite(blanco, img, borde)


def pliegue(img, rng, vertical=None):
    w, h = img.size
    vertical = rng.random() < 0.5 if vertical is None else vertical
    pos = rng.uniform(0.38, 0.62)
    luz = Image.new("L", (w, h), 0)
    som = Image.new("L", (w, h), 0)
    dl, ds = ImageDraw.Draw(luz), ImageDraw.Draw(som)
    if vertical:
        x = int(w * pos)
        ds.line([x - 2, 0, x - 2 + rng.uniform(-4, 4), h], fill=120, width=3)
        dl.line([x + 2, 0, x + 2 + rng.uniform(-4, 4), h], fill=140, width=3)
    else:
        y = int(h * pos)
        ds.line([0, y - 2, w, y - 2 + rng.uniform(-4, 4)], fill=120, width=3)
        dl.line([0, y + 2, w, y + 2 + rng.uniform(-4, 4)], fill=140, width=3)
    som = som.filter(ImageFilter.GaussianBlur(4))
    luz = luz.filter(ImageFilter.GaussianBlur(5))
    img = Image.composite(Image.new("RGB", img.size, (60, 50, 35)), img, som.point(lambda v: v // 3))
    img = Image.composite(Image.new("RGB", img.size, (255, 252, 240)), img, luz.point(lambda v: v // 3))
    return img


def cinta(lienzo, cx, cy, ang, largo, rng):
    ancho = largo * 0.34
    t = Image.new("RGBA", (int(largo), int(ancho)), (232, 226, 200, 150))
    d = ImageDraw.Draw(t)
    # bordes dentados de la cinta cortada con los dientes
    for x in (0, int(largo) - 1):
        for yy in range(0, int(ancho), 4):
            d.line([x, yy, x + (3 if x == 0 else -3), yy + 2], fill=(0, 0, 0, 0), width=3)
    gr = Image.effect_noise(t.size, 30).convert("L").point(lambda v: 130 + v // 6)
    t.putalpha(ImageChops.multiply(t.getchannel("A"), gr))
    t = t.rotate(ang, expand=True, resample=Image.BICUBIC)
    lienzo.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))


def acabar(render_png, spec, salida_png, salida_mesa, escala, semilla):
    rng = random.Random(semilla)
    random.seed(semilla)
    a = spec.get("acabado", {})
    edad = float(a.get("edad", 0.5))
    tipo = a.get("corte", "tijera")
    render = Image.open(render_png).convert("RGB")

    # recortar al contenido (+ margen), y si se pide, cortar el cuerpo a una altura
    gris = ImageOps.invert(render.convert("L"))
    if spec.get("vecino"):
        # el alto lo marca la nota principal, no la vecina (que sigue de largo)
        gris = gris.crop((0, 0, int((spec["_x1_art"] - 14) * escala), gris.height))
    bbox = gris.point(lambda v: 255 if v > 18 else 0).getbbox()
    mx = int((18 if tipo == "rasgado" else 10) * escala)
    x0, y0, x1, y1 = bbox
    x0, y0 = max(0, x0 - mx), max(0, y0 - mx)
    x1, y1 = min(render.width, x1 + mx), min(render.height, y1 + mx)
    lados = set(a.get("lados_cortados", ["arriba", "derecha", "abajo", "izquierda"]))
    if spec.get("vecino"):
        # el artículo de al lado queda cortado con la tijera a un tercio de columna
        x1 = int((spec["_x1_art"] + float(spec.get("ancho_columna", 128)) * 0.33) * escala)
    if a.get("cortar_abajo"):
        y1 = y0 + int((y1 - y0) * float(a["cortar_abajo"]))
    render = render.crop((x0, y0, x1, y1))
    w, h = render.size

    p = papel(w, h, edad, rng)
    p = manchas(p, edad, a.get("cafe", False), rng)
    img = tinta(render, p, rng)
    if a.get("pliegue", True):
        img = pliegue(img, rng, a.get("pliegue_vertical"))
    # amarilleo general y algo de desaturación
    img = Image.blend(img, ImageOps.grayscale(img).convert("RGB"), 0.12 + 0.2 * edad)

    mascara = forma_corte(w, h, tipo, rng, lados)
    if tipo == "rasgado":
        img = fibras_rasgado(img, mascara, rng)
    rec = img.convert("RGBA")
    rec.putalpha(mascara)

    # giro, sombra y cinta sobre un lienzo transparente
    giro = float(a.get("giro", rng.uniform(-2.5, 2.5)))
    rot = rec.rotate(giro, expand=True, resample=Image.BICUBIC)
    m = int(max(w, h) * 0.06)
    L = Image.new("RGBA", (rot.width + 2 * m, rot.height + 2 * m), (0, 0, 0, 0))
    sombra = Image.new("RGBA", L.size, (0, 0, 0, 0))
    sa = rot.getchannel("A").point(lambda v: v * 0.55)
    sombra.paste(Image.new("RGBA", rot.size, (10, 8, 6, 255)), (m + int(m * 0.18), m + int(m * 0.28)), sa)
    sombra = sombra.filter(ImageFilter.GaussianBlur(m * 0.25))
    L.alpha_composite(sombra)
    L.alpha_composite(rot, (m, m))
    if a.get("cinta", False):
        lg = min(w, h) * 0.26
        cinta(L, m + rot.width * 0.12, m + rot.height * 0.03, 35 + rng.uniform(-8, 8), lg, rng)
        cinta(L, m + rot.width * 0.88, m + rot.height * 0.03, -35 + rng.uniform(-8, 8), lg, rng)
    L.save(salida_png)

    # versión sobre mesa
    mesa = Image.new("RGB", L.size, (28, 24, 21))
    vet = ruido(L.width, L.height, 3, rng, 0).resize((L.width, L.height))
    vet = vet.resize((max(2, L.width // 40), L.height), Image.BICUBIC).resize(L.size, Image.BICUBIC)
    mesa = ImageChops.multiply(mesa.convert("RGB"), Image.merge("RGB", [vet.point(lambda v: 200 + v // 5)] * 3))
    vin = Image.new("L", L.size, 0)
    ImageDraw.Draw(vin).ellipse([-L.width * 0.2, -L.height * 0.2, L.width * 1.2, L.height * 1.2], fill=255)
    vin = vin.filter(ImageFilter.GaussianBlur(min(L.size) * 0.12))
    mesa = Image.composite(mesa, Image.new("RGB", L.size, (8, 7, 6)), vin)
    mesa = mesa.convert("RGBA")
    mesa.alpha_composite(L)
    mesa.convert("RGB").save(salida_mesa, quality=92)


# ───────────────────────────── principal ─────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("json")
    ap.add_argument("--salida")
    ap.add_argument("--nombre")
    ap.add_argument("--escala", type=float, default=3.0)
    ap.add_argument("--semilla", type=int)
    args = ap.parse_args()

    with open(args.json, encoding="utf-8-sig") as fh:
        spec = json.load(fh)
    base = os.path.dirname(os.path.abspath(args.json))
    if spec.get("foto") and not os.path.isabs(spec["foto"]["ruta"]):
        spec["foto"]["ruta"] = os.path.normpath(os.path.join(base, spec["foto"]["ruta"]))
    nombre = args.nombre or os.path.splitext(os.path.basename(args.json))[0]
    salida = args.salida or base
    os.makedirs(salida, exist_ok=True)
    semilla = args.semilla if args.semilla is not None else spec.get("semilla", sum(map(ord, nombre)))

    tmp = tempfile.mkdtemp(prefix="recorte-")
    # pasada 1: medir
    g1, info = construir(spec)
    r1 = correr(g1, os.path.join(tmp, "p1.dcs"))
    medidas = {"cab": altura(r1, info["cab"])}
    if "ep" in info:
        medidas["ep"] = altura(r1, info["ep"])
    # pasada 2: armar, guardar y exportar
    g2, info2 = construir(spec, medidas)
    spec["_x1_art"] = info2["x1_art"]
    dc = os.path.join(salida, nombre + ".designcraft")
    r2 = correr(g2, os.path.join(tmp, "p2.dcs"), guardar=dc)
    for s in overset(r2):
        print("AVISO: texto que no entra:", s.get("preview", "")[:60])
    png = os.path.join(tmp, "render.png")
    r = subprocess.run([CLI, "run", "--in", dc, "--page", "0", "--scale", str(args.escala), "--export", png],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0 or not os.path.exists(png):
        sys.exit("No se pudo exportar el PNG:\n" + r.stderr[-2000:])
    out = os.path.join(salida, nombre + ".png")
    mesa = os.path.join(salida, nombre + " - mesa.jpg")
    acabar(png, spec, out, mesa, args.escala, semilla)
    print(out)
    print(mesa)
    print(dc)


if __name__ == "__main__":
    main()
