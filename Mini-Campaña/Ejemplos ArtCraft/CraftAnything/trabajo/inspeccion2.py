import re, os, json, zipfile
import pymupdf as fitz

B = r"C:\Users\Pc\craft\out\ejemplos-artcraft"
bj = os.path.join(B, "PdfCraft", "BJ-7 rellenado.pdf")
raw = open(bj, "rb").read()
print("EOF count", raw.count(b"%%EOF"), "startxref", raw.count(b"startxref"))
d = fitz.open(bj)
p2 = d[1].get_text()
i = p2.find("8.1")
print("P2 FULL:\n", p2)
# palabras alrededor de 8.2 con posición
for w in d[1].get_text("words"):
    pass
# buscar rectángulos negros sobre 8.2
blocks = d[1].get_text("dict")["blocks"]
for b in blocks:
    for l in b.get("lines", []):
        t = "".join(s["text"] for s in l["spans"])
        if "8.2" in t or "8.3" in t or "reservado" in t:
            print("LINE", [round(v) for v in l["bbox"]], t)
for dr in d[1].get_drawings():
    r = dr["rect"]
    if dr.get("fill") and max(dr["fill"]) < 0.15 and r.width > 100 and r.height < 60:
        print("DARK RECT", [round(v) for v in r], dr["fill"])
# texto dentro de la zona entre 8.2 y 8.3
print("annots p1 detail")
for a in d[0].annots():
    print(" ", a.type, a.info, [round(v) for v in a.rect])
# firma: certificado
x = 245
o = d.xref_object(x, compressed=False)
for k in ("Name", "M", "Reason", "Location", "ContactInfo", "Prop_Build"):
    print("sig", k, d.xref_get_key(x, k))
br = [int(v) for v in d.xref_get_key(x, "ByteRange")[1].strip("[]").split()]
hexs = raw[br[1]:br[2]].strip(b"<>").decode()
der = bytes.fromhex(hexs)
der = der.rstrip(b"\x00")
print("cert strings", re.findall(rb"[\x20-\x7e]{4,}", der)[:40])
print("byterange", br, "covers file", br[2] + br[3] == len(raw))
# verificación criptográfica con cryptography si está
try:
    from cryptography.hazmat.primitives.serialization import pkcs7
    from cryptography import x509
    certs = pkcs7.load_der_pkcs7_certificates(der.rstrip(b"\x00"))
    for c in certs:
        print("CERT subject", c.subject.rfc4514_string(), "| issuer", c.issuer.rfc4514_string(), "| self-signed", c.subject == c.issuer, "| valid", c.not_valid_before_utc, c.not_valid_after_utc)
except Exception as e:
    print("crypto err", e)
# digest check
import hashlib
signed = raw[br[0]:br[0] + br[1]] + raw[br[2]:br[2] + br[3]]
print("sha256 signed bytes", hashlib.sha256(signed).hexdigest())
print("messageDigest in CMS?", hashlib.sha256(signed).digest() in der)

# fuente usada en el blanco: qué se redactó
pb = os.path.join(B, "PdfCraft", "fuente", "pasos_lleno.json")
print("PASOS LLENO", open(pb, encoding="utf8").read()[:3000])

# Hoja del Once: fsType de fuentes de sistema
h = fitz.open(os.path.join(B, "DesignCraft", "la-hoja-del-once.pdf"))
for pg in h:
    for im in pg.get_image_info(xrefs=True):
        bb = im["bbox"]
        wpt = bb[2] - bb[0]; hpt = bb[3] - bb[1]
        print("img p%d xref %s %dx%d placed %.0fx%.0f pt -> %.0f ppi" % (pg.number + 1, im["xref"], im["width"], im["height"], wpt, hpt, im["width"] / (wpt / 72) if wpt else 0))
    print("page", pg.number + 1, pg.rect)
# texto fuera de página o invisible
for pg in h:
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                r = fitz.Rect(s["bbox"])
                if not r.intersects(pg.rect) or s["size"] < 3 or s["alpha"] == 0:
                    print("odd span", pg.number + 1, s["text"][:40], s["size"], r)
    print("p%d text render 3?" % (pg.number + 1), "3 Tr" in pg.read_contents().decode("latin1"))
print("hoja raw size breakdown: fonts")
tot = 0
for x in range(1, h.xref_length()):
    try:
        if h.xref_get_key(x, "Length1")[0] != "null" or h.xref_get_key(x, "Subtype")[1] == "/CIDFontType0C":
            l = len(h.xref_stream_raw(x)); tot += l
    except Exception:
        pass
print("font streams bytes", tot)

# SVG fuentes
s = open(os.path.join(B, "VectorCraft", "mapa-nueva-ciudad.svg"), encoding="utf8").read()
print("svg font-family values", sorted(set(re.findall(r'font-family="([^"]+)"', s))))
print("svg font-family css", sorted(set(re.findall(r'font-family:([^;"]+)', s)))[:20])
print("svg title", re.findall(r"<title>(.*?)</title>", s))
print("svg data-vc attrs", sorted(set(re.findall(r'(data-vc-[a-z-]+)=', s))))
print("svg id sample", re.findall(r'id="([^"]+)"', s)[:40])
print("svg count text", s.count("<text"), "paths", s.count("<path"))
