"""Inspección de solo lectura de los cuatro entregables (verificación independiente)."""
import sys, zipfile, re, json, os
import fitz  # pymupdf

B = r"C:\Users\Pc\craft\out\ejemplos-artcraft"
OUT = r"C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo"


def pdf(path, nombre):
    print("=" * 20, nombre)
    d = fitz.open(path)
    print("paginas", d.page_count, "bytes", os.path.getsize(path))
    print("metadata", json.dumps(d.metadata, ensure_ascii=False))
    xmp = d.get_xml_metadata()
    print("xmp", len(xmp), xmp[:600].replace("\n", " "))
    print("is_form", d.is_form_pdf, "encrypted", d.is_encrypted)
    print("embfiles", d.embfile_names())
    # JS a nivel documento
    cat = d.pdf_catalog()
    print("catalog", d.xref_object(cat, compressed=True)[:400])
    js_xrefs = []
    sig = []
    redact_annots = 0
    for x in range(1, d.xref_length()):
        try:
            o = d.xref_object(x, compressed=True)
        except Exception:
            continue
        if "/JS" in o or "/JavaScript" in o:
            js_xrefs.append(x)
        if "/Type/Sig" in o or "/FT/Sig" in o or "/ByteRange" in o:
            sig.append((x, o[:300]))
        if "/Subtype/Redact" in o:
            redact_annots += 1
    print("js xrefs", js_xrefs)
    for x in js_xrefs[:20]:
        print("  JS", x, d.xref_object(x, compressed=True)[:300])
    print("redact annots", redact_annots)
    for s in sig:
        print("  SIG", s)
    # campos
    for p in d:
        for w in p.widgets() or []:
            print("  field p%d" % (p.number + 1), w.field_type_string, repr(w.field_name), repr(w.field_value)[:60],
                  "flags", w.field_flags, "script_calc", bool(w.script_calc), "script_fmt", bool(w.script_format),
                  "script_ks", bool(w.script_stroke))
            if w.script_calc:
                print("     calc:", w.script_calc[:200])
    # fuentes / imágenes
    fonts = set()
    for p in d:
        for f in p.get_fonts(full=True):
            fonts.add((f[3], f[1], f[2], f[0]))
    for f in sorted(fonts):
        x = f[3]
        emb = "?"
        try:
            fd = d.xref_get_key(x, "FontDescriptor")
            if fd[0] == "xref":
                fdx = int(fd[1].split()[0])
                emb = any(d.xref_get_key(fdx, k)[0] != "null" for k in ("FontFile", "FontFile2", "FontFile3"))
            else:
                df = d.xref_get_key(x, "DescendantFonts")
                emb = df[1][:40]
        except Exception as e:
            emb = str(e)
        print("  font", f, "embedded:", emb)
    imgs = {}
    for p in d:
        for im in p.get_images(full=True):
            imgs[im[0]] = im
    tot = 0
    for x, im in imgs.items():
        try:
            info = d.extract_image(x)
            sz = len(info["image"])
        except Exception:
            sz = -1
        tot += max(sz, 0)
        print("  img xref", x, "w", im[2], "h", im[3], "bpc", im[4], "cs", im[5], "filter", im[8], "bytes", sz)
    print("  imgs total bytes", tot)
    # texto por página (para redacción)
    for p in d:
        t = p.get_text()
        print("  text p%d (%d chars):" % (p.number + 1, len(t)), t[:1500].replace("\n", " | "))
        print("  annots", [(a.type[1], a.info.get("content", "")[:60]) for a in p.annots()])
    return d


def docx(path):
    print("=" * 20, "docx")
    z = zipfile.ZipFile(path)
    for i in z.infolist():
        print("  ", i.filename, i.file_size)
    for n in ("docProps/core.xml", "docProps/app.xml", "docProps/custom.xml", "word/comments.xml", "word/people.xml", "word/settings.xml"):
        if n in z.namelist():
            print("---", n)
            print(z.read(n).decode("utf8")[:3000])
    doc = z.read("word/document.xml").decode("utf8")
    ins = re.findall(r"<w:ins [^>]*>", doc)
    dels = re.findall(r"<w:del [^>]*>", doc)
    print("ins", len(ins), ins[:5])
    print("del", len(dels), dels[:5])
    deltext = re.findall(r"<w:delText[^>]*>([^<]*)</w:delText>", doc)
    print("delText", deltext)
    instext = []
    for m in re.finditer(r"<w:ins [^>]*>(.*?)</w:ins>", doc, re.S):
        instext.append("".join(re.findall(r"<w:t[^>]*>([^<]*)</w:t>", m.group(1))))
    print("insText", instext)
    print("rsid count", len(set(re.findall(r'w:rsid\w*="([0-9A-F]+)"', doc))))
    print("authors", sorted(set(re.findall(r'w:author="([^"]*)"', doc + z.read("word/comments.xml").decode("utf8") if "word/comments.xml" in z.namelist() else doc))))
    print("hidden(vanish)", doc.count("<w:vanish/>"))
    # extraer xml a trabajo/docx para lectura con Craft Anything
    dst = os.path.join(OUT, "docx")
    for n in z.namelist():
        if n.endswith(".xml") or n.endswith(".rels"):
            p = os.path.join(dst, n.replace("/", os.sep))
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "wb") as f:
                f.write(z.read(n))


def svg(path):
    print("=" * 20, "svg")
    s = open(path, encoding="utf8").read()
    print("bytes", len(s.encode()))
    print("head", s[:700])
    for k in ("<metadata", "<!--", "inkscape", "sodipodi", "data:image", "<image", "font-family", "@font-face", "<script", "xlink:href", "display:none", "visibility", "opacity=\"0\"", "<desc", "<title", "C:\\", "Users"):
        print(" ", k, s.count(k))
    print("fonts", sorted(set(re.findall(r'font-family[=:]\s*"?([^;"]+)', s))))
    print("comments", re.findall(r"<!--(.*?)-->", s, re.S)[:10])
    print("elements", sorted(set(re.findall(r"<([a-zA-Z:]+)[\s>]", s))))
    print("text", re.findall(r"<text[^>]*>(.*?)</text>", s, re.S)[:80])


if __name__ == "__main__":
    pdf(os.path.join(B, "PdfCraft", "BJ-7 rellenado.pdf"), "BJ-7")
    pdf(os.path.join(B, "DesignCraft", "la-hoja-del-once.pdf"), "Hoja del Once")
    docx(os.path.join(B, "WordCraft", "Contrato CF-12.docx"))
    svg(os.path.join(B, "VectorCraft", "mapa-nueva-ciudad.svg"))
