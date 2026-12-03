# Genera los pasos (JSON) para pdfcraft-cli: Formulario BJ-7 de Black Judge.
#   python gen_bj7.py blanco  ->  pasos_blanco.json  (arma el formulario y guarda «BJ-7 en blanco.pdf»)
#   python gen_bj7.py lleno   ->  pasos_lleno.json   (abre el blanco, lo rellena, comenta, firma y guarda «BJ-7 rellenado.pdf»)
#   pdfcraft-cli run --script pasos_<x>.json --report
import json, os, sys

OUT = r"C:\Users\Pc\craft\out\ejemplos-artcraft\PdfCraft"
HERE = os.path.dirname(os.path.abspath(__file__))
EMBLEMA = r"C:\Users\Pc\craft\in\corp_judge_oscuro-3207426129.png"

NEGRO, HUESO, CARMESI, CARM2, ORO = "#0d0b0c", "#d6cbb6", "#d0262c", "#8e1b1b", "#9c7a35"
TENUE = "#8f8676"     # hueso apagado
CAMPO = "#1b1718"     # relleno de campo
PANEL = "#201a1b"
D = 1
L, R = 40, 555

formas, textos, campos, extra = [], [], [], []


def rect(p, r, fill=None, color=None, width=0.75):
    a = {"doc": D, "page": p, "type": "rectangle", "rect": r, "width": width,
         "color": color or fill or ORO}
    if fill:
        a["fill"] = fill
    formas.append({"tool": "comment_add", "args": a})


def linea(p, x0, y0, x1, y1, color=ORO, width=0.6):
    formas.append({"tool": "comment_add", "args": {
        "doc": D, "page": p, "type": "line", "from": [x0, y0], "to": [x1, y1],
        "color": color, "width": width, "endings": ["None", "None"]}})


def t(p, x, y, text, size=9, color=HUESO, font="helvetica", bold=False, italic=False,
      width=None, align=None, sp=None):
    a = {"doc": D, "page": p, "at": [x, y], "text": text, "size": size, "color": color,
         "font": font, "bold": bold, "italic": italic, "width": width or (R - x)}
    if align:
        a["align"] = align
    if sp is not None:
        a["char_spacing"] = sp
    textos.append({"tool": "page_add_text", "args": a})


def rot(p, x, y, text, width=None):
    """Rótulo de campo: mono, oro, mayúsculas."""
    t(p, x, y, text.upper(), size=6.5, color=ORO, font="courier", bold=True, width=width, sp=0.4)


def seccion(p, y, titulo):
    rect(p, [L, y, R, y + 16], fill=CARM2, color=CARM2)
    t(p, L + 8, y + 4.2, titulo.upper(), size=8, color=HUESO, font="courier", bold=True, sp=1.2)


def campo(p, tipo, nombre, r, tooltip, **kw):
    a = {"doc": D, "page": p, "type": tipo, "name": nombre, "rect": r}
    for k in ("options", "group", "export", "multiline", "editable"):
        if k in kw:
            a[k] = kw.pop(k)
    campos.append({"tool": "form_add_field", "args": a})
    props = {"doc": D, "field": nombre, "tooltip": tooltip}
    if tipo in ("text", "combo"):
        props["appearance"] = {"border": ORO, "fill": CAMPO, "text_color": HUESO,
                               "width": 1, "style": "solid", "font": "helvetica"}
        props["font_size"] = kw.pop("font_size", 10)
    elif tipo == "checkbox":
        props["appearance"] = {"border": ORO, "fill": CAMPO, "text_color": CARMESI,
                               "width": 1, "style": "solid"}
        props["check_style"] = "cross"
    elif tipo == "signature":
        props["appearance"] = {"border": CARMESI, "fill": "none", "width": 1, "style": "dashed"}
    props.update(kw)
    campos.append({"tool": "form_set_props", "args": props})


# ------------------------------------------------------------------ PÁGINA 1
P = 1
textos.append({"tool": "page_add_image", "args": {"doc": D, "page": P, "path": EMBLEMA,
                                                  "rect": [L, 30, L + 68, 98]}})
t(P, 120, 36, "BLACK JUDGE  ·  REGISTRO DE FIXERS", 7.5, ORO, "courier", True, sp=1.6)
t(P, 120, 48, "FORMULARIO BJ-7", 24, HUESO, "helvetica", True, sp=0.6)
t(P, 120, 77, "Solicitud de permiso de portación de armas de fuego", 10.5, HUESO)
t(P, 120, 91, "Séptima Norma de La Cabeza  ·  Año 7 d.F.", 7.5, TENUE, "courier")
rot(P, 440, 36, "N.º de trámite")
campo(P, "text", "tramite", [440, 46, R, 64], "Número de trámite. Lo asigna Black Judge al recibir la solicitud.",
      read_only=True, align="center", font_size=9)
t(P, 440, 70, "Presentar por duplicado. Esta hoja queda en poder del solicitante.", 6.2, TENUE, width=115)
linea(P, L, 106, R, 106, CARMESI, 1.6)
linea(P, L, 109, R, 109, ORO, 0.5)

# 1 · solicitante
y = 120
seccion(P, y, "1 · Datos del solicitante")
rot(P, L, y + 23, "Nombre y apellido")
campo(P, "text", "nombre", [L, y + 32, 330, y + 52], "Nombre y apellido tal como figura en la licencia de fixer.", required=True)
rot(P, 340, y + 23, "N.º de licencia de fixer")
campo(P, "text", "licencia", [340, y + 32, R, y + 52], "Número de licencia asentado en el Registro de Fixers (formato LF-00-000000).", required=True)
rot(P, L, y + 60, "Grado")
campo(P, "combo", "grado", [L, y + 69, 150, y + 89], "Grado vigente. El permiso solo se otorga a grado 6 o superior.",
      options=["Grado 6", "Grado 5", "Grado 4", "Grado 3", "Grado 2", "Grado 1", "Color"], required=True)
rot(P, 160, y + 60, "Oficina")
campo(P, "text", "oficina", [160, y + 69, 420, y + 89], "Oficina de fixers a la que pertenece el solicitante.")
rot(P, 430, y + 60, "Sector de asiento")
campo(P, "combo", "sector", [430, y + 69, R, y + 89], "Sector donde tiene sede la oficina.",
      options=["Sector %d" % i for i in range(1, 13)], required=True)

# 2 · arma
y = 224
seccion(P, y, "2 · Arma y trámite")
rot(P, L, y + 23, "Tipo de arma")
campo(P, "combo", "tipo_arma", [L, y + 32, 250, y + 52], "Elegí el tipo de arma para la que pedís el permiso.",
      options=["Arma corta (de puño)", "Arma larga", "Arma de taller con mecanismo de fuego"], required=True)
rot(P, 260, y + 23, "Calibre declarado")
campo(P, "text", "calibre", [260, y + 32, 360, y + 52], "Calibre de la munición. A mayor calibre, cañón más corto.")
rot(P, 370, y + 23, "N.º de serie")
campo(P, "text", "serie", [370, y + 32, R, y + 52], "Número de serie grabado por el taller autorizado.")
rot(P, L, y + 60, "Carácter del trámite")
for i, (exp, etq) in enumerate([("Alta", "Alta"), ("Renovacion", "Renovación anual"), ("Reposicion", "Reposición")]):
    x = L + [0, 62, 172][i]
    campos.append({"tool": "form_add_field", "args": {"doc": D, "page": P, "type": "radio", "name": "tramite_tipo",
                                                     "group": "tramite_tipo", "export": exp,
                                                     "rect": [x, y + 71, x + 14, y + 85]}})
    t(P, x + 19, y + 73.5, etq, 9)
campos.append({"tool": "form_set_props", "args": {
    "doc": D, "field": "tramite_tipo",
    "tooltip": "Alta: primer permiso. Renovación: cada año. Reposición: por extravío de la credencial.",
    "appearance": {"border": ORO, "fill": CAMPO, "text_color": CARMESI, "width": 1}, "check_style": "circle"}})
rot(P, 300, y + 60, "Taller autorizado de origen")
campo(P, "text", "taller", [300, y + 69, R, y + 89], "Taller con licencia de La Cabeza que fabricó o vendió el arma.")

# 3 · declaración
y = 328
seccion(P, y, "3 · Declaración jurada")
decl = [
    ("decl_grado", "Poseo licencia de fixer vigente, de grado 6 o superior, asentada en el Registro de Fixers.",
     "Requisito: licencia vigente de grado 6 o superior."),
    ("decl_lineamientos", "Conozco y acepto los Lineamientos de fuego y las condiciones de la página 2.",
     "Los Lineamientos de fuego están en la página 2."),
    ("decl_silenciador", "El arma no lleva silenciador ni modificación alguna que contravenga la Séptima Norma.",
     "No se autorizan silenciadores: todo disparo se oye."),
    ("decl_municion", "Compraré la munición solo en talleres autorizados; cada bala queda asentada a mi nombre.",
     "Cada bala cuesta 5.000 ahn, con impuesto, y queda registrada."),
]
for i, (n, txt, tip) in enumerate(decl):
    yy = y + 24 + i * 18
    campo(P, "checkbox", n, [L, yy, L + 13, yy + 13], tip, required=True)
    t(P, L + 20, yy + 2, txt, 9)
ylink = y + 24 + 4 * 18 + 1
t(P, L + 20, ylink, "Ver los Lineamientos de fuego (página 2)  »", 8, CARMESI, "courier", True)
linea(P, L + 20, ylink + 10.5, L + 232, ylink + 10.5, CARMESI, 0.5)
extra.append({"tool": "link_add", "args": {"doc": D, "page": 1, "rect": [L + 18, ylink - 2, L + 236, ylink + 12],
                                          "to_page": 2, "zoom": "fit_page", "visible": False, "highlight": "invert"}})

# 4 · aranceles
y = 446
seccion(P, y, "4 · Aranceles")
cx = [L, 262, 352, 452, R]
ty = y + 22
rect(P, [L, ty, R, ty + 16], fill=PANEL, color=ORO, width=0.6)
for j, h in enumerate(["Concepto", "Cantidad", "Arancel (ahn)", "Importe (ahn)"]):
    t(P, cx[j] + 6, ty + 5, h.upper(), 6.5, ORO, "courier", True, sp=0.4)
r1, r2, r3 = ty + 16, ty + 42, ty + 68
rect(P, [L, r1, R, r3], color=ORO, width=0.6)
linea(P, L, r2, R, r2)
for xx in cx[1:4]:
    linea(P, xx, ty, xx, r3)
t(P, L + 6, r1 + 8.5, "Munición registrada (por bala)", 9)
t(P, L + 6, r2 + 8.5, "Permiso anual de portación", 9)
NUM = {"type": "number", "decimals": 0, "separator": 2, "currency": "", "negative": 0}
campo(P, "text", "balas", [cx[1] + 5, r1 + 4, cx[2] - 5, r1 + 22],
      "Cantidad de balas que vas a registrar. El importe se calcula solo.",
      align="right", format=NUM, validate={"min": 0, "max": 9999})
campo(P, "text", "arancel_bala", [cx[2] + 5, r1 + 4, cx[3] - 5, r1 + 22], "Arancel fijo por bala: 5.000 ahn.",
      align="right", format=NUM, default="5000")
campo(P, "text", "importe_balas", [cx[3] + 5, r1 + 4, cx[4] - 5, r1 + 22], "Calculado: cantidad de balas × 5.000 ahn.",
      align="right", format=NUM, read_only=True, calculate={"notation": "balas * arancel_bala"})
t(P, cx[1] + 5, r2 + 8.5, "1", 9, width=cx[2] - cx[1] - 12, align="right")
t(P, cx[2] + 5, r2 + 8.5, "300.000", 9, width=cx[3] - cx[2] - 12, align="right")
campo(P, "text", "permiso_anual", [cx[3] + 5, r2 + 4, cx[4] - 5, r2 + 22], "Arancel fijo del permiso anual: 300.000 ahn.",
      align="right", format=NUM, default="300000")
rect(P, [cx[2], r3 + 6, R, r3 + 34], fill=PANEL, color=CARMESI, width=1.2)
t(P, cx[2] + 8, r3 + 16, "TOTAL A ABONAR", 7.5, HUESO, "courier", True, sp=0.8)
campo(P, "text", "total", [cx[3] + 5, r3 + 10, cx[4] - 5, r3 + 30], "Calculado: importe de la munición + permiso anual.",
      align="right", format=NUM, read_only=True, font_size=12,
      calculate={"op": "sum", "fields": ["importe_balas", "permiso_anual"]})
t(P, L, r3 + 9, "Total = cantidad de balas × 5.000 ahn + permiso anual de 300.000 ahn. "
  "Los importes no se reintegran si el permiso es denegado.", 7, TENUE, italic=True, width=cx[2] - L - 14)

# 5 · fecha y firma
y = 584
seccion(P, y, "5 · Fecha y firma")
rot(P, L, y + 23, "Fecha (día / mes / año d.F.)")
campo(P, "text", "fecha", [L, y + 32, 180, y + 52], "Fecha de presentación: día / mes / año después de La Fuga.", required=True)
rot(P, 190, y + 23, "Lugar")
campo(P, "text", "lugar", [190, y + 32, 330, y + 52], "Sede de Black Judge donde presentás la solicitud.")
t(P, L, y + 60, "Lo declarado tiene carácter de declaración jurada. Falsear un dato es causa de "
  "baja de la licencia y de asiento en el Registro.", 7, TENUE, italic=True, width=290)
rot(P, 345, y + 23, "Firma del solicitante")
FIRMA = [345, y + 32, R, y + 88]
rect(P, FIRMA, fill=HUESO, color=HUESO)          # tira de papel hueso: la firma se dibuja en negro
campo(P, "signature", "firma", FIRMA, "Firmá acá con tu identificación digital.")

# uso interno
y = 690
rect(P, [L, y, R, y + 84], color=ORO, width=0.8)
rect(P, [L, y, R, y + 14], fill=ORO, color=ORO)
t(P, L + 8, y + 3.6, "USO EXCLUSIVO DE BLACK JUDGE  ·  NO ESCRIBIR", 7, NEGRO, "courier", True, sp=1.0)
rot(P, L + 10, y + 24, "Resolución")
for i, e in enumerate(["Otorgado", "Denegado", "Observado"]):
    x = L + 10 + i * 78
    rect(P, [x, y + 36, x + 10, y + 46], color=TENUE, width=0.7)
    t(P, x + 15, y + 37, e, 8.5, TENUE)
rot(P, L + 10, y + 58, "Agente interviniente")
linea(P, L + 10, y + 77, 270, y + 77, TENUE, 0.5)
rot(P, 290, y + 24, "Vigencia hasta")
linea(P, 290, y + 46, 400, y + 46, TENUE, 0.5)
rot(P, 290, y + 58, "Asiento en el Registro")
linea(P, 290, y + 77, 400, y + 77, TENUE, 0.5)
rect(P, [420, y + 22, R - 10, y + 76], color=TENUE, width=0.5)
t(P, 420, y + 45, "SELLO", 7, TENUE, "courier", True, width=R - 10 - 420, align="center", sp=2)

# ------------------------------------------------------------------ PÁGINA 2
P = 2
t(P, L, 36, "BLACK JUDGE  ·  REGISTRO DE FIXERS", 7.5, ORO, "courier", True, sp=1.6)
t(P, L, 48, "FORMULARIO BJ-7", 16, HUESO, "helvetica", True, sp=0.6)
t(P, L, 69, "Condiciones del permiso de portación", 10.5, HUESO)
t(P, 380, 50, "«  Volver al formulario (página 1)", 8, CARMESI, "courier", True, width=175, align="right")
extra.append({"tool": "link_add", "args": {"doc": D, "page": 2, "rect": [376, 46, R, 62],
                                          "to_page": 1, "zoom": "fit_page", "visible": False, "highlight": "invert"}})
linea(P, L, 88, R, 88, CARMESI, 1.6)
linea(P, L, 91, R, 91, ORO, 0.5)

y = 104
seccion(P, y, "6 · Lineamientos de fuego")
lin = [
    ("I", "A mayor calibre, cañón más corto.",
     "Ningún arma autorizada combina potencia y alcance. El taller ajusta el largo del cañón al calibre declarado "
     "y lo graba junto al número de serie."),
    ("II", "Nada atraviesa acero ni muros.",
     "La munición autorizada no perfora blindaje ni mampostería. Una pared o una chapa de acero son cobertura "
     "suficiente frente a cualquier arma con permiso."),
    ("III", "Todo disparo se oye.",
     "No se autorizan silenciadores, supresores ni cargas reducidas. Quien dispara acepta que el sector entero lo sepa."),
    ("IV", "No se investiga lo que los viole.",
     "Queda prohibido diseñar, ensayar o encargar tecnología que contravenga estos Lineamientos, aunque no llegue a fabricarse."),
]
yy = y + 28
for num, tit, desc in lin:
    rect(P, [L, yy - 3, L + 30, yy + 37], fill=PANEL, color=ORO, width=0.6)
    t(P, L, yy + 9, num, 13, CARMESI, "times", True, width=30, align="center")
    t(P, L + 42, yy - 2, tit, 11, HUESO, "helvetica", True)
    t(P, L + 42, yy + 13, desc, 8.8, HUESO, width=R - L - 42)
    yy += 50

y = yy + 4
Y7 = y
seccion(P, y, "7 · Condiciones de portación")
cond = [
    "El permiso es personal e intransferible, vale un año y cuesta 300.000 ahn. La licencia de fixer, por sí sola, no habilita a portar.",
    "Solo se otorga a fixers de grado 6 o superior, a personal de seguridad corporativa o a quien acredite un contrato habilitante.",
    "Cada bala cuesta 5.000 ahn con el impuesto incluido, se compra en un taller autorizado y queda asentada a nombre del titular.",
    "El titular no fabrica, modifica ni recarga armas de fuego ni munición. Eso es tarea exclusiva de los talleres con licencia de La Cabeza.",
    "Fabricar fuera de los Lineamientos no se sanciona con multa: el taller y sus dueños desaparecen del Registro.",
]
yy = y + 26
for i, c in enumerate(cond):
    t(P, L, yy, "7.%d" % (i + 1), 8, ORO, "courier", True)
    t(P, L + 30, yy - 0.5, c, 8.8, HUESO, width=R - L - 30)
    yy += 13 + 11 * (1 if len(c) < 112 else 2)

y = yy + 6
Y8 = y
seccion(P, y, "8 · Excepciones")
t(P, L, y + 26, "8.1", 8, ORO, "courier", True)
t(P, L + 30, y + 25.5, "Las excepciones a este régimen se tramitan únicamente ante la Mesa de Portación de Black Judge, "
  "por expediente separado.", 8.8, HUESO, width=R - L - 30)
t(P, L, y + 54, "8.2", 8, ORO, "courier", True)
# Texto real que después se redacta (queda eliminado del archivo, no tapado):
SECRETO = ("Nómina de excepciones vigentes: expediente MP-0417, calibre superior al tope, otorgado por resolución "
           "reservada a pedido de una corporación; expediente MP-0522, portación sin asiento de munición.")
t(P, L + 30, y + 53.5, SECRETO, 8.8, HUESO, width=R - L - 30)
REDACT = [L + 26, y + 50, R, y + 78]
t(P, L, y + 84, "8.3", 8, ORO, "courier", True)
t(P, L + 30, y + 83.5, "El inciso 8.2 es de acceso reservado y no se entrega en la copia del solicitante.", 8.8, HUESO,
  width=R - L - 30)

y = y + 110
seccion(P, y, "9 · Caducidad")
t(P, L, y + 26, "El permiso caduca al vencer el año, al bajar el titular de grado 6 o al registrarse un disparo "
  "que no pueda explicar. Black Judge no avisa: el permiso, simplemente, deja de figurar.", 8.8, HUESO, width=R - L)

y = y + 62
rect(P, [L, y, R, y + 76], color=CARMESI, width=1.0)
rect(P, [L, y, L + 6, y + 76], fill=CARMESI, color=CARMESI)
t(P, L + 20, y + 11, "ANTES DE FIRMAR", 8, CARMESI, "courier", True, sp=1.4)
t(P, L + 20, y + 26, "La licencia de fixer no alcanza para portar un arma de fuego.", 11, HUESO, "helvetica", True)
t(P, L + 20, y + 43, "Este formulario es la única vía. Portar sin permiso vigente, o con un permiso que dejó de figurar, "
  "se trata como portación ilegal: interviene Black Judge y la licencia queda asentada con sanción en el Registro de Fixers.",
  8.8, HUESO, width=R - L - 34)

# ------------------------------------------------------------------ ARMADO
ARG = sys.argv[1] if len(sys.argv) > 1 else "blanco"
pasos = []
if ARG == "blanco":
    pasos.append({"tool": "doc_create", "args": {"from": "blank", "pages": 2, "width": 595, "height": 842,
                                                "name": "BJ-7"}})
    # 1) Formas: comentarios (rectángulos y líneas) que se aplanan al contenido de la página.
    pasos += formas
    pasos.append({"tool": "doc_flatten", "args": {"doc": D, "comments": True, "fields": False}})
    # 2) Textos. Los que son solo ASCII van primero: la fuente de la página se reescribe con cada texto
    #    y, si el ÚLTIMO texto de esa fuente es solo ASCII, queda sin codificación WinAnsi (acentos rotos).
    pasos += sorted(textos, key=lambda s: any(ord(c) > 127 for c in s["args"].get("text", "")))
    # 3) Redacción real del inciso 8.2 (antes del fondo: aplicar la redacción se lleva el fondo de la página).
    pasos.append({"tool": "redact_mark", "args": {"doc": D, "page": 2, "rect": REDACT, "fill": HUESO,
                                                 "overlay": "RESERVADO  ·  BLACK JUDGE  ·  INCISO 8.2"}})
    pasos.append({"tool": "redact_apply", "args": {"doc": D}})
    pasos.append({"tool": "doc_background", "args": {"doc": D, "color": NEGRO}})
    pasos.append({"tool": "text_find", "args": {"doc": D, "query": "MP-0417"}})
    pasos.append({"tool": "doc_audit_redactions", "args": {"doc": D}})
    # 4) Campos, cálculos, tabulación
    pasos += campos
    pasos.append({"tool": "form_fill", "args": {"doc": D, "values": {"arancel_bala": "5000", "permiso_anual": "300000"}}})
    pasos.append({"tool": "form_set_props", "args": {"doc": D, "fields": ["arancel_bala", "permiso_anual"], "read_only": True}})
    pasos.append({"tool": "form_tab_order", "args": {"doc": D, "order": "row"}})
    pasos.append({"tool": "form_calculation_order", "args": {"doc": D, "order": ["importe_balas", "total"]}})
    # 5) Enlaces, marca de agua, pie, marcadores, metadatos, vista inicial
    pasos += extra
    pasos.append({"tool": "doc_watermark", "args": {"doc": D, "text": "COPIA DEL SOLICITANTE", "rotation": 52,
                                                   "opacity": 0.10, "color": HUESO, "font_size": 54}})
    pasos.append({"tool": "doc_header_footer", "args": {
        "doc": D, "footer_left": "Formulario BJ-7  ·  Black Judge  ·  Registro de Fixers",
        "footer_right": "Página <<1>> de <<n>>", "font": "Courier", "font_size": 7, "color": TENUE,
        "margins": [36, 30, 40, 40]}})
    pasos += [
        {"tool": "bookmark_add", "args": {"doc": D, "title": "Formulario BJ-7 — Solicitud", "page": 1}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "1 · Datos del solicitante", "page": 1, "top": 114, "parent": [1]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "2 · Arma y trámite", "page": 1, "top": 218, "parent": [1]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "3 · Declaración jurada", "page": 1, "top": 322, "parent": [1]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "4 · Aranceles", "page": 1, "top": 440, "parent": [1]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "5 · Fecha y firma", "page": 1, "top": 578, "parent": [1]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "Condiciones del permiso", "page": 2}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "6 · Lineamientos de fuego", "page": 2, "top": 98, "parent": [2]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "7 · Condiciones de portación", "page": 2, "top": Y7 - 6, "parent": [2]}},
        {"tool": "bookmark_add", "args": {"doc": D, "title": "8 · Excepciones (reservado)", "page": 2, "top": Y8 - 6, "parent": [2]}},
        {"tool": "bookmark_set_style", "args": {"doc": D, "path": [1], "bold": True}},
        {"tool": "bookmark_set_style", "args": {"doc": D, "path": [2], "bold": True}},
        {"tool": "bookmark_set_style", "args": {"doc": D, "path": [2, 3], "color": [0.82, 0.15, 0.17], "italic": True}},
        {"tool": "bookmark_list", "args": {"doc": D}},
        {"tool": "link_list", "args": {"doc": D}},
    ]
    for k, v in [("Title", "Formulario BJ-7 — Solicitud de permiso de portación"),
                 ("Author", "Black Judge · Registro de Fixers"),
                 ("Subject", "Permiso anual de portación de armas de fuego (Séptima Norma). Copia del solicitante."),
                 ("Keywords", "BJ-7, permiso de portación, Séptima Norma, Lineamientos de fuego, Registro de Fixers, La Nueva Ciudad"),
                 ("Formulario", "BJ-7"), ("Vigencia", "Año 7 d.F.")]:
        pasos.append({"tool": "doc_set_info", "args": {"doc": D, "key": k, "value": v}})
    pasos.append({"tool": "doc_initial_view", "args": {"doc": D, "navigation": "bookmarks", "magnification": "fit_page",
                                                      "display_title": True, "language": "es-AR", "layout": "single"}})
    pasos.append({"tool": "form_fields", "args": {"doc": D}})
    pasos.append({"tool": "doc_save", "args": {"doc": D, "path": os.path.join(OUT, "BJ-7 en blanco.pdf")}})
    pasos.append({"tool": "doc_info", "args": {"doc": D}})
else:
    P12 = os.path.join(HERE, "irupe.p12")
    CLAVE = "muestra-bj7-2026"
    pasos += [
        {"tool": "doc_open", "args": {"path": os.path.join(OUT, "BJ-7 en blanco.pdf")}},
        {"tool": "form_set_props", "args": {"doc": D, "field": "tramite", "read_only": False}},
        {"tool": "form_fill", "args": {"doc": D, "values": {
            "tramite": "BJ7-12-000318",
            "nombre": "Irupé Santoro", "licencia": "LF-12-004417", "grado": "Grado 6",
            "oficina": "Oficina Cardo Negro", "sector": "Sector 12",
            "tipo_arma": "Arma corta (de puño)", "calibre": "9 mm", "serie": "TQ-7-22081",
            "tramite_tipo": "Alta", "taller": "Taller Quebracho e Hijos",
            "decl_grado": True, "decl_lineamientos": True, "decl_silenciador": True, "decl_municion": True,
            "balas": "12", "fecha": "14 / 03 / 7 d.F.", "lugar": "Sede Black Judge, Sector 12"}}},
        {"tool": "form_set_props", "args": {"doc": D, "field": "tramite", "read_only": True}},
        {"tool": "form_fields", "args": {"doc": D}},
        {"tool": "comment_add", "args": {"doc": D, "page": 1, "type": "note", "at": [L - 22, 492], "icon": "Check",
                                        "color": ORO, "author": "Mesa de Portación",
                                        "contents": "Verificado: 12 balas × 5.000 ahn = 60.000 ahn; más el permiso anual de 300.000 ahn. Total 360.000 ahn."}},
        {"tool": "comment_add", "args": {"doc": D, "page": 1, "type": "underline", "find": "grado 6 o superior",
                                        "color": CARMESI, "author": "Mesa de Portación",
                                        "contents": "Cotejar el grado con el Registro antes de sellar."}},
        {"tool": "comment_list", "args": {"doc": D}},
        {"tool": "sign_id_create", "args": {"path": P12, "name": "Irupé Santoro", "organization": "Oficina Cardo Negro",
                                           "unit": "Fixer grado 6", "password": CLAVE, "country": "AR", "years": 1}},
        {"tool": "sign_document", "args": {"doc": D, "id": P12, "password": CLAVE, "field": "firma",
                                          "out": os.path.join(OUT, "BJ-7 rellenado.pdf"),
                                          "reason": "Solicitud de permiso de portación (BJ-7)",
                                          "location": "Sector 12", "graphic": {"text": "Irupé Santoro"},
                                          "appearance": {"name": True, "date": False, "labels": True, "reason": True},
                                          "labels": {"signed_by": "Firmado digitalmente por", "reason": "Motivo: ",
                                                     "location": "Lugar: ", "date": "Fecha: "}}},
        {"tool": "sign_list", "args": {"doc": D}},
    ]

dest = os.path.join(HERE, "pasos_%s.json" % ARG)
json.dump(pasos, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(dest, len(pasos))
