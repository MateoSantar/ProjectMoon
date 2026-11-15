# -*- coding: utf-8 -*-
"""Achica un PDF para subirlo a Drive (el conector rechaza más de ~7 MB: 10 MB en base64).

    python comprimir_drive.py entrada.pdf salida.pdf [--lado 1800] [--calidad 78]

Recomprime a JPEG las imágenes de más de 150 KB. Las que tienen transparencia (smask) se aplanan sobre el
fondo de las hojas (#0d0b0c). NO usar doc.rewrite_images de pymupdf: rompe los patrones del PDF.
La versión del vault queda en calidad completa; esta es solo para Drive.
"""
import argparse, io
import pymupdf
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('entrada'); ap.add_argument('salida')
ap.add_argument('--lado', type=int, default=1800); ap.add_argument('--calidad', type=int, default=78)
a = ap.parse_args()

d = pymupdf.open(a.entrada)
hechas = set()
for p in d:
    for im in p.get_images(full=True):
        x, sm = im[0], im[1]
        if x in hechas:
            continue
        hechas.add(x)
        if len(d.xref_stream_raw(x)) < 150_000:
            continue
        if sm:
            pix = pymupdf.Pixmap(pymupdf.Pixmap(d, x), pymupdf.Pixmap(d, sm))
            rgba = Image.frombytes('RGBA', (pix.width, pix.height), pix.samples)
            fondo = Image.new('RGBA', rgba.size, (13, 11, 12, 255)); fondo.alpha_composite(rgba); pil = fondo.convert('RGB')
        else:
            pil = Image.open(io.BytesIO(d.extract_image(x)['image'])).convert('RGB')
        if max(pil.size) > a.lado:
            pil.thumbnail((a.lado, a.lado))
        b = io.BytesIO(); pil.save(b, 'JPEG', quality=a.calidad)
        p.replace_image(x, stream=b.getvalue())
d.save(a.salida, garbage=3, deflate=True)
print(a.salida, round(len(open(a.salida, 'rb').read()) / 1e6, 1), 'MB')
