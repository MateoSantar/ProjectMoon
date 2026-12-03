# -*- coding: utf-8 -*-
"""Genera el guion de comandos de DesignCraft para «La Hoja del Once».

Uso:  python generar.py  ->  escribe hoja.dcs (una línea `comando {json}` por paso)
Después: designcraft-cli script hoja.dcs --save ..\la-hoja-del-once.designcraft
"""
import json, re, os

AQUI = os.path.dirname(os.path.abspath(__file__))
IMG_IN = r"C:\Users\Pc\craft\in"
IMG_MAN = r"C:\Users\Pc\craft\docs\manual\img"

W, H = 595.2755905511812, 841.8897637795277
ML, MR, MT, MB = 34.0, 34.0, 54.0, 48.0
GUT = 12.0
CW = (W - ML - MR - 3 * GUT) / 4
X = [ML + i * (CW + GUT) for i in range(4)]          # borde izquierdo de cada columna
XR = [x + CW for x in X]                              # borde derecho
R = XR[3]
PN = "\ue000"                                         # marcador de número de página actual

cmds = []


def c(cmd, **p):
    cmds.append((cmd, p))
    return len(cmds) - 1


def rid(i):
    return "$%d.id" % i


def rst(i):
    return "$%d.story" % i


MARK = re.compile(r"\[\[([^|\]]+)\|([^\]]*)\]\]")


def limpiar(t):
    """Quita el marcado [[Estilo|texto]] y devuelve (texto, [(ini, fin, estilo)]) en bytes UTF-8."""
    out, spans, pos = "", [], 0
    for m in MARK.finditer(t):
        out += t[pos:m.start()]
        a = len(out.encode("utf-8"))
        out += m.group(2)
        spans.append((a, len(out.encode("utf-8")), m.group(1)))
        pos = m.end()
    out += t[pos:]
    return out, spans


def texto(pag, rect, paras, cols=1, gutter=GUT, inset=None, fill=None, vj=None,
          balance=False, regla=False, parent=False, tint=None):
    """Marco de texto con párrafos [(estilo, texto)]. Devuelve el índice del comando frame.create."""
    limpios, spans, base = [], [], 0
    for est, t in paras:
        t2, sp = limpiar(t)
        spans += [(base + a, base + b, e) for a, b, e in sp]
        limpios.append((est, t2, base))
        base += len(t2.encode("utf-8")) + 1
    full = "\n".join(t for _, t, _ in limpios)
    spread = {"kind": "parent", "index": 0} if parent else pag
    f = c("frame.create", spread=spread, rect=rect, content="text", text=full)
    opts = {}
    if cols > 1:
        opts.update(columns=cols, gutter=gutter)
    if inset is not None:
        opts["inset"] = inset
    if vj:
        opts["verticalJustification"] = vj
    if balance:
        opts["balanceColumns"] = True
    if regla:
        opts.update(columnRule=True, columnRuleWeight=0.4, columnRuleColor="Oro oxidado")
    if opts:
        c("object.textFrameOptions", ids=[rid(f)], **opts)
    if fill:
        kw = {"swatch": fill, "ids": [rid(f)]}
        if tint is not None:
            kw["tint"] = tint
        c("object.fill", **kw)
    # estilos de párrafo, agrupando los consecutivos iguales
    i = 0
    while i < len(limpios):
        j = i
        while j + 1 < len(limpios) and limpios[j + 1][0] == limpios[i][0]:
            j += 1
        a = limpios[i][2]
        b = limpios[j][2] + len(limpios[j][1].encode("utf-8"))
        c("text.select", story=rst(f), anchor=a, focus=b)
        c("style.paragraph.apply", name=limpios[i][0], clearOverrides=True)
        i = j + 1
    for a, b, e in spans:
        c("text.select", story=rst(f), anchor=a, focus=b)
        c("style.character.apply", name=e)
    return f


def vacio(pag, rect, cols=1, gutter=GUT, balance=False):
    f = c("frame.create", spread=pag, rect=rect, content="text")
    opts = {}
    if cols > 1:
        opts.update(columns=cols, gutter=gutter)
    if balance:
        opts["balanceColumns"] = True
    if opts:
        c("object.textFrameOptions", ids=[rid(f)], **opts)
    return f


def caja(pag, rect, fill, tint=None, stroke=None, peso=0.0, parent=False, forma=None, **extra):
    spread = {"kind": "parent", "index": 0} if parent else pag
    kw = dict(spread=spread, rect=rect, content="unassigned")
    if forma:
        kw["shape"] = forma
    kw.update(extra)
    f = c("frame.create", **kw)
    if stroke:
        c("object.stroke", swatch=stroke, weight=peso, ids=[rid(f)])
    else:
        c("object.stroke", swatch="[None]", ids=[rid(f)])
    kf = {"swatch": fill, "ids": [rid(f)]}
    if tint is not None:
        kf["tint"] = tint
    c("object.fill", **kf)
    return f


def linea(pag, a, b, peso=0.5, color="[Black]", parent=False, tipo=None):
    spread = {"kind": "parent", "index": 0} if parent else pag
    f = c("line.create", spread=spread, a=a, b=b)
    kw = dict(swatch=color, weight=peso, ids=[rid(f)])
    if tipo:
        kw["type"] = tipo
    c("object.stroke", **kw)
    return f


def imagen(pag, rect, ruta, fit="fillProportionally"):
    f = c("frame.create", spread=pag, rect=rect, content="graphic")
    c("object.stroke", swatch="[None]", ids=[rid(f)])
    c("file.place", path=ruta, frame=rid(f))
    c("object.fit", mode=fit, ids=[rid(f)])
    return f


def tabla(f, pos, filas, anchos, cabecera=True):
    """Inserta una tabla en el párrafo vacío que empieza en el byte `pos` del relato del marco f."""
    c("text.select", story=rst(f), anchor=pos, focus=pos)
    t = c("table.insert", rows=len(filas) - 1, cols=len(filas[0]), headerRows=1,
          tableStyle="Tabla Hoja", width=sum(anchos))
    for k, w in enumerate(anchos):
        c("table.setColumnWidth", width=w, col=k, story=rst(f), table="$%d.table" % t)
    for r, fila in enumerate(filas):
        for k, val in enumerate(fila):
            c("table.setCell", text=val, row=r, col=k, story=rst(f), table="$%d.table" % t)
    return t


# ───────────────────────────── documento ─────────────────────────────
c("file.new", preset="A4", pages=4, facingPages=False, columns=4, gutter=GUT,
  margins={"top": MT, "bottom": MB, "inside": ML, "outside": MR}, title="La Hoja del Once")
c("document.preferences", baselineGrid={"start": 54, "increment": 11, "relativeTo": "topOfPage"})
c("file.info", title="La Hoja del Once", author="Redacción de La Hoja del Once") if False else None

# muestras de color (paleta del mundo)
c("swatch.create", name="Hueso", color="#d6cbb6")
c("swatch.create", name="Carmesí", color="#d0262c")
c("swatch.create", name="Oro oxidado", color="#9c7a35")
c("swatch.create", name="Negro tinta", color="#141210")

SERIF, SANS, COND = "Source Serif 4", "Source Sans 3", "Bahnschrift"


def pts(v):
    return {"kind": "points", "value": v}


def pstyle(name, chars, para=None, basedOn=None):
    kw = dict(name=name, chars=chars, para=para or {})
    if basedOn:
        kw["basedOn"] = basedOn
    c("style.paragraph.create", **kw)


def cstyle(name, **chars):
    c("style.character.create", name=name, chars=chars)


# estilos de carácter
cstyle("Capitular", fontFamily=COND, fontStyle="Bold Condensed", fill="Carmesí")
cstyle("Negrita", fontStyle="Semibold")
cstyle("Rojo", fontStyle="Semibold", fill="Carmesí")
cstyle("Firma", fontFamily=SERIF, fontStyle="Italic")
cstyle("Clasificado entrada", fontFamily=SANS, fontStyle="Bold")
cstyle("Número de página", fontFamily=COND, fontStyle="Bold Condensed", fill="Carmesí")
cstyle("Oro", fill="Oro oxidado")

# estilos de párrafo
pstyle("Cuerpo",
       dict(fontFamily=SERIF, fontStyle="Regular", size=9, leading=pts(11), language="es", fill="Negro tinta"),
       dict(align="leftJustified", firstLineIndent=9, hyphenate=True, gridAlign="allLines",
            keepFirst=2, keepLast=2, keepLinesTogether=True))
pstyle("Cuerpo inicial", {}, dict(firstLineIndent=0, dropCapLines=3, dropCapChars=1, dropCapStyle="Capitular"),
       basedOn="Cuerpo")
pstyle("Cuerpo sin sangría", {}, dict(firstLineIndent=0), basedOn="Cuerpo")
pstyle("Cuerpo suelto", {}, dict(firstLineIndent=0, spaceAfter=5.5, gridAlign="none"), basedOn="Cuerpo")
pstyle("Cabecera",
       dict(fontFamily="Georgia", fontStyle="Bold", size=57, leading=pts(60), tracking=-10, fill="[Paper]", language="es"),
       dict(align="center", hyphenate=False))
pstyle("Titular",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=47, leading=pts(44), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False, balanceRagged=True))
pstyle("Titular 2", dict(size=29, leading=pts(29)), {}, basedOn="Titular")
pstyle("Titular 3", dict(size=17, leading=pts(18)), {}, basedOn="Titular")
pstyle("Volanta",
       dict(fontFamily=SANS, fontStyle="Bold", size=7.5, leading=pts(10), tracking=80,
            capitalization="allCaps", fill="Carmesí", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Bajada",
       dict(fontFamily=SERIF, fontStyle="Semibold", size=11, leading=pts(14), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Intertítulo",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=12, leading=pts(11), fill="Carmesí", language="es"),
       dict(align="left", hyphenate=False, spaceBefore=11, keepWithNext=2, gridAlign="allLines"))
pstyle("Epígrafe",
       dict(fontFamily=SANS, fontStyle="Regular", size=7.5, leading=pts(9), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Epígrafe claro", dict(fill="Hueso"), {}, basedOn="Epígrafe")
pstyle("Cita",
       dict(fontFamily=SERIF, fontStyle="Italic", size=15.5, leading=pts(19), fill="Carmesí", language="es"),
       dict(align="center", hyphenate=False, balanceRagged=True))
pstyle("Cita firma",
       dict(fontFamily=SANS, fontStyle="Semibold", size=7, leading=pts(10), tracking=60,
            capitalization="allCaps", fill="Negro tinta", language="es"),
       dict(align="center", hyphenate=False, spaceBefore=4))
pstyle("Folio",
       dict(fontFamily=SANS, fontStyle="Semibold", size=7.5, leading=pts(10), tracking=70,
            capitalization="allCaps", fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Folio derecha", {}, dict(align="right"), basedOn="Folio")
pstyle("Folio centro", {}, dict(align="center"), basedOn="Folio")
pstyle("Sección",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=11, leading=pts(12), tracking=60,
            capitalization="allCaps", fill="[Paper]", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Sumario título",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=15, leading=pts(16), tracking=40,
            capitalization="allCaps", fill="Carmesí", language="es"),
       dict(align="left", hyphenate=False, spaceAfter=6))
pstyle("Sumario",
       dict(fontFamily=SERIF, fontStyle="Regular", size=8.6, leading=pts(11), fill="Hueso", language="es"),
       dict(align="left", hyphenate=False, spaceAfter=5, leftIndent=13, firstLineIndent=-13,
            ruleBelow=dict(on=True, weight=0.4, color="Oro oxidado", offset=4)))
pstyle("Recuadro título",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=15, leading=pts(16), fill="Carmesí", language="es"),
       dict(align="left", hyphenate=False, spaceAfter=5))
pstyle("Recuadro texto",
       dict(fontFamily=SANS, fontStyle="Regular", size=8.3, leading=pts(10.5), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False, spaceAfter=5,
            ruleAbove=dict(on=True, weight=0.4, color="Oro oxidado", offset=9)))
pstyle("Tabla cabeza",
       dict(fontFamily=SANS, fontStyle="Bold", size=7, leading=pts(9), tracking=40,
            capitalization="allCaps", fill="Hueso", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Tabla celda",
       dict(fontFamily=SANS, fontStyle="Regular", size=8, leading=pts(10), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Tabla nota",
       dict(fontFamily=SERIF, fontStyle="Italic", size=7.5, leading=pts(9.5), fill="Negro tinta", language="es"),
       dict(align="left", hyphenate=False, spaceBefore=3))
pstyle("Clasificado",
       dict(fontFamily=SANS, fontStyle="Regular", size=7.6, leading=pts(9.2), fill="Negro tinta", language="es"),
       dict(align="leftJustified", hyphenate=True, spaceAfter=4.6,
            grepStyles=[{"style": "Clasificado entrada", "pattern": "^\\p{Lu}[\\p{Lu} ]+"}]))
pstyle("Clasificado rubro",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=10.5, leading=pts(13), tracking=60,
            capitalization="allCaps", fill="Hueso", language="es"),
       dict(align="center", hyphenate=False, spaceBefore=2, spaceAfter=5, keepWithNext=1,
            shadingOn=True, shadingColor="Carmesí", shadingTint=100))
pstyle("Dato número",
       dict(fontFamily="Impact", fontStyle="Regular", size=50, leading=pts(46), fill="Carmesí", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Dato texto",
       dict(fontFamily=SANS, fontStyle="Regular", size=8.3, leading=pts(10.5), fill="Hueso", language="es"),
       dict(align="left", hyphenate=False))
# contratapa
pstyle("Aviso rótulo",
       dict(fontFamily=SANS, fontStyle="Semibold", size=8, leading=pts(10), tracking=300,
            capitalization="allCaps", fill="Oro oxidado", language="es"), dict(align="left", hyphenate=False))
pstyle("Aviso hora chica",
       dict(fontFamily="Impact", fontStyle="Regular", size=54, leading=pts(54), fill="Hueso", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Aviso hora",
       dict(fontFamily="Impact", fontStyle="Regular", size=150, leading=pts(132), tracking=-10, fill="Carmesí",
            language="es"), dict(align="left", hyphenate=False))
pstyle("Aviso lema",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=39, leading=pts(38), fill="Hueso", language="es"),
       dict(align="left", hyphenate=False))
pstyle("Aviso texto",
       dict(fontFamily=SERIF, fontStyle="Regular", size=11.5, leading=pts(16), fill="Hueso", language="es"),
       dict(align="left", hyphenate=False, spaceAfter=8))
pstyle("Aviso marca",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=50, leading=pts(50), tracking=20,
            fill="Oro oxidado", language="es"), dict(align="center", hyphenate=False))
pstyle("Aviso pie",
       dict(fontFamily=SANS, fontStyle="Regular", size=9, leading=pts(12), tracking=40, fill="Hueso", language="es"),
       dict(align="center", hyphenate=False))
pstyle("Aviso cierre",
       dict(fontFamily=SANS, fontStyle="Bold", size=10, leading=pts(12), tracking=260,
            capitalization="allCaps", fill="Carmesí", language="es"), dict(align="center", hyphenate=False))
pstyle("Aviso estrella",
       dict(fontFamily=COND, fontStyle="Bold Condensed", size=13, leading=pts(13), fill="[Paper]", language="es"),
       dict(align="center", hyphenate=False))

# estilos de celda y de tabla
c("style.cell.create", name="Celda cabeza", fill="Negro tinta", insets=[3, 4, 3, 4], paragraphStyle="Tabla cabeza",
  stroke=dict(weight=0))
c("style.cell.create", name="Celda", insets=[1.7, 4, 1.7, 4], paragraphStyle="Tabla celda",
  stroke=dict(weight=0))
c("style.table.create", name="Tabla Hoja", header="Celda cabeza", body="Celda",
  border=dict(weight=0.8, color="Negro tinta"),
  altRows=dict(first=1, firstColor="[None]", next=1, nextColor="Hueso"), spaceBefore=3, spaceAfter=2)

# ───────────────────────────── página maestra A ─────────────────────────────
PAPEL_TINTE = 0.30
caja(0, [0, 0, W, H], "Hueso", tint=PAPEL_TINTE, parent=True)
texto(0, [ML, 27, 300, 39], [("Folio", "La Hoja del Once")], parent=True)
texto(0, [300, 27, R, 39],
      [("Folio derecha", "Sector 11 · Año 7 d.F. · N.º 311 · Página [[Número de página|" + PN + "]]")], parent=True)
linea(0, [ML, 42], [R, 42], peso=2.2, color="Negro tinta", parent=True)
linea(0, [ML, 45.4], [R, 45.4], peso=0.4, color="Negro tinta", parent=True)
linea(0, [ML, 801], [R, 801], peso=0.4, color="Negro tinta", parent=True)
texto(0, [ML, 805, R, 817],
      [("Folio centro", "Puerta cerrada, a salvo  ·  [[Número de página|" + PN + "]]  ·  Se imprime de día y se reparte antes de las 2:33")],
      parent=True)
# tapa y contratapa no llevan folio
c("layout.pages.applyParent", pages=[0, 3], parent=None)


def pestana(pag, y, rotulo, ancho=92):
    caja(pag, [ML, y, ML + ancho, y + 15], "Carmesí")
    texto(pag, [ML, y, ML + ancho, y + 15], [("Sección", rotulo)], inset=[0, 6, 0, 4], vj="center")
    linea(pag, [ML + ancho, y + 14.5], [R, y + 14.5], peso=1.0, color="Negro tinta")


# ───────────────────────────── página 1 · tapa ─────────────────────────────
P = 0
caja(P, [0, 0, W, H], "Hueso", tint=PAPEL_TINTE)
texto(P, [ML, 21, 330, 33], [("Folio", "El pasquín del Sector 11 · Sale cuando puede")])
texto(P, [330, 21, R, 33], [("Folio derecha", "Nadie nos banca · Nadie nos calla")])
caja(P, [ML, 36, R, 108], "Carmesí")
texto(P, [ML, 36, R, 108], [("Cabecera", "La Hoja del Once")], vj="center")
linea(P, [ML, 111.5], [R, 111.5], peso=0.4, color="Negro tinta")
texto(P, [ML, 114, 300, 126], [("Folio", "Edición de la madrugada · Año 7 d.F. · N.º 311")])
texto(P, [300, 114, R, 126], [("Folio derecha", "Precio: [[Rojo|80 ahn]] · Fiado: 100 · Leída de ojito: gratis")])
linea(P, [ML, 128.5], [R, 128.5], peso=2.2, color="Negro tinta")

texto(P, [ML, 136, R, 148], [("Volanta", "Contrato fallido en la calle Tuerca")])
texto(P, [ML, 149, R, 240], [("Titular", "Entraron con contrato y salieron sin un zapato")])
imagen(P, [X[0], 246, XR[2], 397], IMG_IN + r"\hp_choque-5.png")
texto(P, [X[0], 400, XR[2], 420],
      [("Epígrafe", "[[Negrita|Reconstrucción.]] El momento en que se terminó el diálogo, según el dibujante de la casa. "
                    "A esa hora La Hoja no tenía fotógrafo; a esa hora nadie tiene nada.")])
texto(P, [X[3], 246, R, 420],
      [("Bajada", "Tres fixers de grado 8 fueron a recuperar cuatro cajas de repuestos y volvieron con una queja, "
                  "dos versiones y media, y un pie descalzo. El cliente reclama el adelanto. La oficina, que alguien "
                  "explique de quién eran las cajas.")])

NOTA = [
    ("Cuerpo inicial", "El martes, un rato antes de que el Once trabe la puerta, tres fixers de grado 8 de la oficina "
     "Farol Tuerto entraron a un depósito de la calle Tuerca con un contrato firmado, sellado y con adelanto. "
     "A las dos y cuarto salieron por la ventana del fondo: sin contrato, sin adelanto y, en el caso del más alto, "
     "sin el zapato izquierdo."),
    ("Cuerpo", "El encargo parecía de los fáciles. Un comerciante de repuestos —que pidió que no lo nombremos y por eso "
     "lo vamos a llamar «el de la esquina de Remache»— quería recuperar cuatro cajas que, según él, le habían llevado "
     "«por error». Pagaba 60.000 ahn, la mitad por adelantado, y prometía que adentro no había nadie."),
    ("Cuerpo", "Adentro había once personas, una mesa de truco y un cartel que decía «Propiedad de los primos Garfio»."),
    ("Intertítulo", "Dos versiones y media"),
    ("Cuerpo sin sangría", "A partir de ahí los relatos se separan. La oficina sostiene que sus muchachos pidieron "
     "permiso, mostraron el papel y fueron invitados a retirarse «con cierto apuro». Los Garfio dicen que nadie pidió "
     "nada, que uno de los fixers quiso llevarse una caja bajo el brazo y que el zapato quedó «en garantía»."),
    ("Cuerpo", "La media versión es la de doña Ilda, que atiende el puesto de enfrente y vio todo desde atrás de la "
     "persiana: «Entraron tres, salieron tres. Lo demás es literatura. Eso sí: corrían lindo»."),
    ("Cuerpo", "Lo que nadie discute es el reloj. Eran las dos y veinte y en la calle Tuerca ya no quedaba ni el gato. "
     "Los tres llegaron a la pensión de la vuelta a las 2:31, golpearon como se golpea a esa hora, y el sereno les "
     "abrió, les cobró la noche completa y trabó."),
    ("Intertítulo", "¿De quién eran las cajas?"),
    ("Cuerpo sin sangría", "Ahí está el nudo. El comerciante jura que eran suyas y muestra una factura escrita a mano, "
     "con fecha de la semana que viene. Los Garfio muestran las cajas, que es un argumento más pesado. En los papeles "
     "nadie figura como dueño de nada, cosa que en el Once no sorprende a nadie."),
    ("Cuerpo", "Black Knives, que acá es lo más parecido a una ventanilla, no hizo comentarios. Nunca los hace. Un "
     "allegado se limitó a observar que «cuatro cajas no son un problema; un problema son cinco»."),
    ("Cuerpo", "La oficina Farol Tuerto, mientras tanto, hizo lo que se hace en estos casos: devolvió el adelanto "
     "«menos gastos de calzado» y presentó una queja por contrato mal informado. Si prospera, el cliente no va a poder "
     "contratar fixers en el sector por tres meses. Si no prospera, tampoco: ya le avisaron que no lo atienden más."),
    ("Intertítulo", "El zapato"),
    ("Cuerpo sin sangría", "Sigue en el depósito, arriba de la mesa de truco, con un cartelito: «Se devuelve contra "
     "disculpa». El dueño, grado 8 y cuarenta y cuatro de horma, todavía no pasó a buscarlo."),
    ("Cuerpo", "Esta Hoja le recuerda al lector que un contrato dice qué hay que hacer, pero nunca quién más está en "
     "la pieza. Pregunte antes. Y átese bien los cordones."),
]
n1 = texto(P, [X[0], 430, XR[2], 606], NOTA, cols=3)
texto(P, [X[1], 607, XR[2], 619], [("Folio derecha", "Sigue en la página 2 [[Rojo|»]]")])

# sumario
texto(P, [X[3], 430, R, 619],
      [("Sumario título", "En esta Hoja"),
       ("Sumario", "[[Rojo|2]]\tPortación: el permiso se iría a 345.000 ahn"),
       ("Sumario", "[[Rojo|2]]\tCuánto cobra un fixer, grado por grado"),
       ("Sumario", "[[Rojo|3]]\tRadio Pasillo: lo que se dice y nadie firma"),
       ("Sumario", "[[Rojo|3]]\tMesa de cambio: cuánto pan compra su ahn"),
       ("Sumario", "[[Rojo|3]]\tHoróscopo del fixer y clasificados")],
      inset=[9, 9, 6, 9], fill="Negro tinta")

linea(P, [ML, 627], [R, 627], peso=2.2, color="Negro tinta")
imagen(P, [X[0], 636, XR[1], 794], IMG_MAN + r"\p_s11.jpg")
texto(P, [X[0], 780, XR[1], 794],
      [("Epígrafe claro", "Calle Tuerca, a la hora en que todavía se puede andar.")],
      inset=[0, 6, 0, 6], vj="center", fill="Negro tinta")
texto(P, [X[2], 636, R, 712],
      [("Volanta", "Armas de fuego"), ("Titular 2", "Portar va a salir todavía más caro")])
texto(P, [X[2], 716, R, 794],
      [("Cuerpo sin sangría", "El permiso anual para portar armas de fuego pasaría de 300.000 a 345.000 ahn, según un "
        "borrador que circula por las ventanillas de Black Judge. Nadie lo firmó y nadie lo desmintió, que en este "
        "sector es casi una confirmación. Los gestores ya cobran a precio nuevo; los afiladores, mientras tanto, "
        "sonríen. [[Rojo|Página 2]]")], cols=2)
linea(P, [ML, 801], [R, 801], peso=0.4, color="Negro tinta")
texto(P, [ML, 805, R, 817],
      [("Folio centro", "Puerta cerrada, a salvo  ·  De 2:33 a 3:53 esta Hoja no se reparte ni se lee en la vereda")])

# ───────────────────────────── página 2 ─────────────────────────────
P = 1
pestana(P, 54, "Contratos")
texto(P, [ML, 75, R, 96],
      [("Titular 3", "Entraron con contrato y salieron sin un zapato [[Oro|· viene de tapa]]")])
N2_BOT = 300
n2 = vacio(P, [X[0], 99, R, N2_BOT], cols=4, balance=True)
c("text.thread", **{"from": rid(n1), "to": rid(n2)})
# cita destacada: marco con contorneo, a caballo de las columnas 2 y 3
cita = texto(P, [X[1], 143, XR[2], 213],
             [("Cita", "«Entraron tres, salieron tres. Lo demás es literatura»"),
              ("Cita firma", "Doña Ilda, puestera de la calle Tuerca")],
             inset=[7, 6, 5, 6], vj="center")
c("object.textWrap", mode="boundingBox", offset=[5, 0, 4, 0], ids=[rid(cita)])
linea(P, [X[1], 144], [XR[2], 144], peso=1.2, color="Oro oxidado")
linea(P, [X[1], 212], [XR[2], 212], peso=1.2, color="Oro oxidado")

Y2 = N2_BOT + 12
pestana(P, Y2, "La ciudad")
texto(P, [X[0], Y2 + 22, XR[2], Y2 + 96],
      [("Volanta", "Armas de fuego · La cuenta que nadie quiere hacer"),
       ("Titular 2", "El permiso de portación se iría de 300.000 a 345.000 ahn")])
texto(P, [X[0], Y2 + 99, XR[2], Y2 + 130],
      [("Bajada", "La suba todavía es un rumor de pasillo. En el Once, los rumores de pasillo suelen llegar con recibo.")])
PORT = [
    ("Cuerpo inicial", "En las ventanillas de Black Judge circula desde la semana pasada un borrador que lleva el permiso "
     "anual de portación de 300.000 a 345.000 ahn. Nadie lo firmó, nadie lo desmintió y dos gestores del Once ya "
     "cobran «a precio nuevo, por las dudas»."),
    ("Cuerpo", "La licencia de fixer no alcanza para andar calzado: hace falta el "
     "permiso aparte, y solo lo consiguen los de grado 6 para arriba, la seguridad de las corporaciones y quien tenga "
     "un contrato que lo justifique. A eso hay que sumarle la bala, que sale 5.000 ahn con impuesto. Cada una."
     ""),
    ("Cuerpo", "«Con lo que sale un cargador me compro un cuchillo bueno, lo afilo todo el año y me sobra para el asado», "
     "calculó un fixer de grado 7 que no porta y aun así está indignado."),
    ("Intertítulo", "Quién gana y quién pierde"),
    ("Cuerpo sin sangría", "Ganan los de siempre: los afiladores, los talleres de armas blancas y los gestores. En la "
     "calle Remache ya hay un cartel que ofrece «trámite completo, con foto y cara de inocente»."),
    ("Cuerpo", "Pierden las oficinas chicas que mantenían un solo permiso «para mostrar». Tres nos dijeron que lo van a "
     "dejar vencer. Una cuarta preguntó si se podía compartir entre dos. No se puede."),
    ("Cuerpo", "La Hoja consultó en la ventanilla. Nos dieron número y nos dijeron que volviéramos "
     "el jueves. No aclararon cuál."),
]
PB_TOP, PB_BOT = Y2 + 136, 644
texto(P, [X[0], PB_TOP, XR[2], PB_BOT], PORT, cols=3)
# imagen recortada con contorneo por canal alfa, a caballo de las columnas 1 y 2
ch = imagen(P, [XR[0] - 44, PB_TOP + 40, X[1] + 40, PB_TOP + 40 + 90], IMG_MAN + r"\a_bala.png", fit="fitProportionally")
c("object.textWrap", mode="contour", contour="alphaChannel", offset=5, ids=[rid(ch)])

# recuadro
texto(P, [X[3], Y2 + 22, R, PB_BOT],
      [("Recuadro título", "Lo que dice la Séptima Norma"),
       ("Recuadro texto", "[[Negrita|Licencia.]] Fabricar, vender o portar armas de fuego, solo con licencia de La Cabeza."),
       ("Recuadro texto", "[[Negrita|Permiso.]] Portar exige además el permiso de Black Judge: grado 6 o más, seguridad corporativa o contrato."),
       ("Recuadro texto", "[[Negrita|Ruido.]] Todo disparo se oye. No existen los silenciadores: quien le ofrezca uno le está vendiendo un caño."),
       ("Recuadro texto", "[[Negrita|Paredes.]] Nada atraviesa acero ni muros. Una pared sigue siendo una pared."),
       ("Recuadro texto", "[[Negrita|Balas.]] 5.000 ahn cada una, impuesto incluido."),
       ("Recuadro texto", "[[Negrita|Talleres.]] El que fabrica por afuera de los Lineamientos deja de figurar, con taller y todo. No es una forma de decir.")],
      inset=[9, 8, 6, 8], fill="Hueso")
linea(P, [X[3], Y2 + 22], [R, Y2 + 22], peso=2.2, color="Carmesí")

linea(P, [ML, 651], [R, 651], peso=0.4, color="Negro tinta")
# tabla de tarifas
tt = texto(P, [X[0], 657, XR[2], 799],
           [("Recuadro título", "Tarifas de referencia: cuánto pide un fixer en el Once"),
            ("Tabla celda", ""),
            ("Tabla nota", "Valores en ahn, antes del regateo. Relevado en tres bares y una peluquería.")])
pos = len("Tarifas de referencia: cuánto pide un fixer en el Once".encode("utf-8")) + 1
AN = XR[2] - X[0]
tabla(tt, pos,
      [["Grado", "Jornada", "Escolta nocturna", "Recupero", "Dónde se lo consigue"],
       ["9", "4.000", "no sale de noche", "10 %", "En la vereda"],
       ["8", "7.000", "15.000", "12 %", "Oficina con cartel pintado"],
       ["7", "12.000", "26.000", "15 %", "Oficina con puerta"],
       ["6", "22.000", "48.000", "18 %", "Con turno"],
       ["5", "40.000", "90.000", "20 %", "Con recomendación"],
       ["4 a 1", "a convenir", "a convenir", "a convenir", "No en este sector"],
       ["Color", "no se pregunta", "no se pregunta", "—", "Lo encuentran ellos a usted"]],
      [44, 62, 88, 58, AN - 252])
# el dato
texto(P, [X[3], 661, R, 794],
      [("Sumario título", "El dato"),
       ("Dato número", "2:33"),
       ("Dato texto", "A esa hora se traba. Hasta las 3:53 nadie sale a los Callejones. Si un contrato lo deja en la "
                      "vereda a las dos y media, estaba mal hecho.")],
      inset=[8, 9, 6, 9], fill="Negro tinta")

# ───────────────────────────── página 3 ─────────────────────────────
P = 2
pestana(P, 54, "La calle")
imagen(P, [X[0], 77, XR[1], 232], IMG_MAN + r"\p_s08.jpg")
texto(P, [X[0], 235, XR[1], 256],
      [("Epígrafe", "[[Negrita|Enfrente.]] El Sector 8 de noche, visto desde donde se lo mira con ganas. Allá la suerte "
                    "se juega; acá, a lo sumo, se fía.")])
texto(P, [X[0], 262, XR[1], 306], [("Volanta", "Se dice, se comenta"), ("Titular 2", "Radio Pasillo")])
texto(P, [X[0], 310, XR[1], 547],
      [("Cuerpo suelto", "[[Rojo|Mesa caliente.]] Dicen que una casa de Azarex anda buscando crupieres del Once «por la "
        "mano rápida». Los que fueron a preguntar volvieron con trabajo y sin reloj."),
       ("Cuerpo suelto", "[[Rojo|El pasaje.]] Que el boleto al Sector 8 vuelve a subir. Que no sube. Que sube solamente "
        "para los que preguntan."),
       ("Cuerpo suelto", "[[Rojo|Persiana nueva.]] El bar de Remache y Tuerca estrenó persiana de tres trabas. El dueño "
        "jura que es por el frío."),
       ("Cuerpo suelto", "[[Rojo|Se ofrece.]] Un fixer de grado 9 anda promocionando «experiencia en recupero de "
        "calzado». No dio más detalles."),
       ("Cuerpo suelto", "[[Rojo|Cambio de mano.]] La esquina de los relojes ya no es de quien era. El nuevo saluda "
        "igual, cobra igual y tampoco da recibo."),
       ("Cuerpo suelto", "[[Rojo|Desmentida.]] Esta Hoja no publicó que el almacenero de la calle Buje estira la harina "
        "con yeso. Publicó que «rinde mucho»."),
       ("Cuerpo suelto", "[[Rojo|Tarifa.]] En la pensión de la vuelta ahora cobran aparte el golpe en la puerta pasadas "
        "las dos. Precio único: lo que tenga encima.")],
      cols=2)

# horóscopo
chibi = imagen(P, [R - 62, 72, R, 139], IMG_MAN + r"\c_s11.png", fit="fitProportionally")
texto(P, [X[2], 77, R - 66, 130], [("Volanta", "Horóscopo del fixer"), ("Titular 2", "Las trabas hablan")])
texto(P, [X[2], 143, R, 388],
      [("Cuerpo suelto", "[[Rojo|El Cerrojo.]] Semana para quedarse adentro. Un cliente le va a decir «es un "
        "trabajito». Cobre por adelantado."),
       ("Cuerpo suelto", "[[Rojo|La Ficha.]] La suerte está de su lado hasta el jueves. El viernes cambia de vereda "
        "sin avisar."),
       ("Cuerpo suelto", "[[Rojo|El Farol.]] Alguien lo mira de lejos. Puede ser un admirador o un cobrador; en su "
        "caso suelen ser la misma persona."),
       ("Cuerpo suelto", "[[Rojo|La Tuerca.]] Le ofrecen un contrato fácil. No existen. Lea la letra chica, sobre todo "
        "la que no está."),
       ("Cuerpo suelto", "[[Rojo|El Gato de Callejón.]] Siete vidas son un buen capital. No lo invierta todo en una "
        "sola noche."),
       ("Cuerpo suelto", "[[Rojo|La Moneda Parada.]] Indecisión en el trabajo. Decida antes de las 2:33; después "
        "decide la puerta."),
       ("Cuerpo suelto", "[[Rojo|El Zapato.]] Signo nuevo, incorporado esta semana. Pérdidas materiales, ganancia en "
        "humildad."),
       ("Cuerpo suelto", "[[Rojo|El Recibo.]] Nadie cree en usted hasta que aparece. Aparezca.")],
      cols=2)

# mesa de cambio
mc = texto(P, [X[2], 398, R, 547],
           [("Recuadro título", "Mesa de cambio: qué le dan por 1.000 ahn"),
            ("Tabla celda", ""),
            ("Tabla nota", "Cierre de ayer en Remache. El cambista se reserva el derecho de no estar.")],
           inset=[8, 8, 5, 8], fill="Hueso")
pos = len("Mesa de cambio: qué le dan por 1.000 ahn".encode("utf-8")) + 1
AM = R - X[2] - 16
tabla(mc, pos,
      [["Por 1.000 ahn", "Ayer", "Hoy", "Tendencia"],
       ["Fichas rojas de Azarex, en el 8", "10", "10", "quieta"],
       ["Fichas rojas de Azarex, acá", "7", "6", "en baja"],
       ["Panes del día", "14", "13", "en baja"],
       ["Cafés con algo", "5", "5", "firme"],
       ["Afiladas de cuchillo", "2", "2", "firme"],
       ["Balas, con impuesto", "0,2", "0,2", "ni pregunte"]],
      [AM - 118, 30, 30, 58])
linea(P, [X[2], 398], [R, 398], peso=2.2, color="Carmesí")

# clasificados
caja(P, [ML, 558, R, 577], "Negro tinta")
texto(P, [ML, 558, 300, 577], [("Sumario título", "Clasificados")], inset=[0, 8, 0, 8], vj="center")
texto(P, [300, 558, R, 577], [("Epígrafe claro", "40 ahn la línea · Se reciben hasta las 2 · Después, por debajo de la puerta")],
      inset=[0, 8, 0, 8], vj="center")
c("text.select", story="$%d.story" % (len(cmds) - 4), anchor=0, focus=0) if False else None
CLAS = [
    ("Clasificado rubro", "Servicios"),
    ("Clasificado", "AFILADOR. Paso los martes por Tuerca y los jueves por Buje. Cuchillos, tijeras y opiniones. Silbo dos veces."),
    ("Clasificado", "CERRAJERO DE GUARDIA. Abro lo que usted cerró. De 6 a 2. Después de las 2 no insista: tampoco estoy."),
    ("Clasificado", "GESTORÍA REMACHE. Licencias, renovaciones, permisos y caras de inocente. Trámite en el día o en el mes."),
    ("Clasificado", "COSTURA INVISIBLE. Zurzo sacos, chalecos y reputaciones. Manchas difíciles, sin preguntas."),
    ("Clasificado", "LUSTRADOR. De a pares o de a uno, según cómo le haya ido."),
    ("Clasificado rubro", "Compra y venta"),
    ("Clasificado", "VENDO ZAPATO derecho, horma 44, poco uso. El izquierdo se perdió en acto de servicio. Escucho ofertas."),
    ("Clasificado", "COMPRO RELOJES que anden. Los que no andan también, a otro precio. Esquina de los relojes, preguntar por el nuevo."),
    ("Clasificado", "VENDO PERSIANA de dos trabas por haber comprado una de tres. Sana, con historia."),
    ("Clasificado", "PERMUTO cuchillo bueno por cuchillo mejor. Pongo la diferencia en fichas."),
    ("Clasificado", "LIQUIDO cuatro cajas de repuestos, sin abrir. No pregunte. Retira el comprador, de día."),
    ("Clasificado rubro", "Se busca"),
    ("Clasificado", "FIXER GRADO 9 para cargar cajas. Las cajas son nuestras, lo juramos. Calle Remache, el de la esquina."),
    ("Clasificado", "SOCIO PARA TRUCO que no haga señas con la ceja rota. Depósito de Tuerca, de noche hasta temprano."),
    ("Clasificado", "SEÑORA SERIA para atender puesto. Requisitos: buena vista y mala memoria."),
    ("Clasificado", "TESTIGO del martes en la calle Tuerca. Se gratifica. También se gratifica al que no vio nada."),
    ("Clasificado rubro", "Varios"),
    ("Clasificado", "PIEZA EN PENSIÓN con puerta de hierro y sereno puntual. Se traba a las 2:30. No hay excepciones ni con plata."),
    ("Clasificado", "CLASES DE CUENTAS. Aprenda a dividir un adelanto entre tres sin que falte. Método propio."),
    ("Clasificado", "PERDIDO gato gris, responde a «Adelanto». Nunca vuelve cuando se lo llama."),
    ("Clasificado", "AGRADECIMIENTO al sereno de la pensión de la vuelta. Los tres del martes."),
    ("Clasificado", "ESTA HOJA publica su aviso a 40 ahn la línea. Los de amor, a 60: ocupan más."),
]
texto(P, [ML, 585, R, 795], CLAS, cols=4, regla=True)

# ───────────────────────────── página 4 · contratapa ─────────────────────────────
P = 3
caja(P, [0, 0, W, H], "Negro tinta")
caja(P, [18, 18, W - 18, H - 18], "[None]", stroke="Oro oxidado", peso=1.0)
caja(P, [23, 23, W - 23, H - 23], "[None]", stroke="Oro oxidado", peso=0.35)
im4 = imagen(P, [322, 58, 549, 603], IMG_IN + r"\hp_lateral-21.png")
c("object.stroke", swatch="Oro oxidado", weight=0.8, ids=[rid(im4)])
texto(P, [46, 58, 310, 72], [("Aviso rótulo", "Espacio de publicidad")])
texto(P, [46, 96, 310, 152], [("Aviso hora chica", "A LAS")])
texto(P, [44, 146, 318, 286], [("Aviso hora", "2:33")])
texto(P, [46, 300, 312, 420], [("Aviso lema", "NO SE DISCUTE CON LA PUERTA.")])
linea(P, [46, 432], [150, 432], peso=2.2, color="Carmesí")
texto(P, [46, 446, 300, 603],
      [("Aviso texto", "Tres pasadores de hierro, marco reforzado y mirilla ciega. Colocamos de día y garantizamos de noche."),
       ("Aviso texto", "Más de mil puertas del Once cierran con nosotros. Ninguna volvió a quejarse.")])
est = caja(P, [392, 548, 532, 688], "Carmesí", forma="polygon", sides=18, starInset=18)
et = texto(P, [400, 578, 524, 658],
           [("Aviso estrella", "COLOCADA DESDE"), ("Aviso lema", "18.000"), ("Aviso estrella", "AHN · EN EL DÍA")], vj="center")
c("text.select", story=rst(et), anchor=15, focus=21)
c("type.char", attrs={"size": 30, "leading": pts(28), "fill": "[Paper]"})
c("type.align", align="center")
c("transform.rotate", angle=10, ids=[rid(est), rid(et)])
linea(P, [46, 700], [W - 46, 700], peso=0.8, color="Oro oxidado")
texto(P, [46, 708, W - 46, 762], [("Aviso marca", "CERROJOS TRANCA HNOS.")])
texto(P, [46, 762, W - 46, 776],
      [("Aviso pie", "Casa fundada el día 763  ·  Pasaje del Remache 114, Sector 11  ·  Aceptamos ahn, fichas y trueque razonable")])
texto(P, [46, 786, W - 46, 800], [("Aviso cierre", "Puerta cerrada, a salvo")])

c("edit.deselectAll")

with open(os.path.join(AQUI, "hoja.dcs"), "w", encoding="utf-8", newline="\n") as fh:
    n = 0
    real = [x for x in cmds if x is not None]
    for cmd, p in real:
        fh.write(cmd + " " + json.dumps(p, ensure_ascii=False) + "\n")
print(len(real), "comandos")
