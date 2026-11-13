"""Genera un PDF estilo "expediente de La Cabeza" a partir de un cuerpo.html.

Uso:
    python build.py <carpeta_de_trabajo> [--nombre archivo] [--copiar "ruta/destino.pdf"]

<carpeta_de_trabajo>/cuerpo.html debe tener <!--CSS--> dentro de <head> y puede declarar:
    <meta name="enc-izq"  content="LA CABEZA // REGISTRO DE SINDICATOS">
    <meta name="enc-der"  content="SANGRE DE SILICIO · REF. SDS-01">
    <meta name="pie"      content="DOCUMENTO DE USO INTERNO · LA NUEVA CIUDAD">
    <meta name="etiqueta" content="EXPEDIENTE">   (prefijo de cada h1: EXPEDIENTE 01 //)

Salida en la carpeta: <nombre>.html, <nombre>.pdf, previa/pag_NN.png y previa/hoja.png (hoja de contactos).
Verifica que no haya fuentes Type3 e informa la cantidad de páginas.
"""
import argparse, re, shutil, subprocess, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
EDGE = [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"]
DEFAULTS = {"enc-izq": "LA CABEZA // ARCHIVO", "enc-der": "LA NUEVA CIUDAD",
            "pie": "DOCUMENTO DE USO INTERNO · LA NUEVA CIUDAD", "etiqueta": "ARCHIVO"}


def meta(html, name):
    m = re.search(r'<meta\s+name="%s"\s+content="([^"]*)"' % re.escape(name), html)
    return m.group(1) if m else DEFAULTS[name]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("carpeta")
    ap.add_argument("--nombre", default=None)
    ap.add_argument("--copiar", default=None)
    a = ap.parse_args()

    d = Path(a.carpeta).resolve()
    cuerpo = (d / "cuerpo.html").read_text(encoding="utf-8")
    if "<!--CSS-->" not in cuerpo:
        sys.exit("cuerpo.html no tiene el marcador <!--CSS--> en <head>")
    nombre = a.nombre or d.name

    fonts = (SKILL / "assets" / "fonts").as_uri()
    css = (SKILL / "assets" / "estilo.css").read_text(encoding="utf-8")
    css = (css.replace("{{FONTS}}", fonts)
              .replace("{{ENC_IZQ}}", meta(cuerpo, "enc-izq"))
              .replace("{{ENC_DER}}", meta(cuerpo, "enc-der"))
              .replace("{{PIE}}", meta(cuerpo, "pie"))
              .replace("{{ETIQUETA}}", meta(cuerpo, "etiqueta")))
    html = d / f"{nombre}.html"
    html.write_text(cuerpo.replace("<!--CSS-->", "<style>\n" + css + "\n</style>"), encoding="utf-8")

    pdf = d / f"{nombre}.pdf"
    edge = next((e for e in EDGE if Path(e).exists()), None)
    if not edge:
        sys.exit("No encontré Microsoft Edge")
    subprocess.run([edge, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--virtual-time-budget=15000", f"--print-to-pdf={pdf}", html.as_uri()],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    import pymupdf
    doc = pymupdf.open(pdf)
    fuentes = {f[3]: f[2] for p in doc for f in p.get_fonts()}
    type3 = [n for n, t in fuentes.items() if t == "Type3"]

    prev = d / "previa"
    prev.mkdir(exist_ok=True)
    for f in prev.glob("*.png"):
        f.unlink()
    for i, p in enumerate(doc):
        p.get_pixmap(dpi=80).save(prev / f"pag_{i+1:02d}.png")

    # Hoja de contactos: 5 páginas por fila
    n, cols = len(doc), 5
    w, h = doc[0].rect.width, doc[0].rect.height
    filas = (n + cols - 1) // cols
    hoja = pymupdf.open()
    pg = hoja.new_page(width=w * cols, height=h * filas)
    for i in range(n):
        r = pymupdf.Rect((i % cols) * w, (i // cols) * h, (i % cols + 1) * w, (i // cols + 1) * h)
        pg.show_pdf_page(r, doc, i)
    pg.get_pixmap(dpi=36).save(prev / "hoja.png")

    print(f"PDF: {pdf}")
    print(f"Páginas: {n}")
    print("Fuentes Type3: " + (", ".join(type3) if type3 else "ninguna"))
    print(f"Previas: {prev}  (hoja.png = todas; pag_NN.png = de cerca)")
    if a.copiar:
        dest = Path(a.copiar)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(pdf, dest)
        print(f"Copiado a: {dest}")


if __name__ == "__main__":
    main()
