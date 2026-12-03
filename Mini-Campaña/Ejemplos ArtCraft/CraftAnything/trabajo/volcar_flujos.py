"""Descomprime TODOS los flujos Flate del PDF crudo (también los de revisiones anteriores) y los vuelca a texto
para buscar restos del inciso 8.2. Además saca la CMS de la firma a un .der para openssl."""
import re, zlib, sys, os
src = sys.argv[1]
dst = sys.argv[2]
raw = open(src, "rb").read()
out = []
n = ok = 0
for m in re.finditer(rb"stream\r?\n", raw):
    s = m.end()
    e = raw.find(b"endstream", s)
    if e < 0:
        continue
    n += 1
    try:
        data = zlib.decompressobj().decompress(raw[s:e])
        ok += 1
        out.append(b"\n=== flujo en offset %d ===\n" % s + data)
    except Exception:
        pass
open(dst, "wb").write(b"".join(out))
print("flujos", n, "descomprimidos", ok, "bytes", sum(len(x) for x in out))
if len(sys.argv) > 3:
    i = raw.rfind(b"/ByteRange")
    br = [int(v) for v in re.match(rb"/ByteRange\s*\[([^\]]*)\]", raw[i:]).group(1).split()]
    der = bytes.fromhex(raw[br[1]:br[2]].strip(b"<>").decode()).rstrip(b"\x00")
    open(sys.argv[3], "wb").write(der)
    print("cms", len(der))
