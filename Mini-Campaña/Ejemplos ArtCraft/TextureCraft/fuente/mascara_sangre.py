"""Genera la máscara de sangre seca (blanco = sangre) para proyectar como decal cerca de la punta."""
import random
from PIL import Image, ImageDraw, ImageFilter

random.seed(762)
W, H = 512, 1280
im = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(im)
# Mancha principal arriba (zona de impacto), salpicaduras y chorreados hacia abajo
for _ in range(70):
    x = random.gauss(W * 0.5, W * 0.2); y = random.gauss(H * 0.22, H * 0.09)
    r = abs(random.gauss(26, 14))
    d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=random.randint(170, 255))
for _ in range(160):
    x = random.uniform(0, W); y = random.gauss(H * 0.3, H * 0.16); r = random.uniform(2, 9)
    d.ellipse([x - r, y - r, x + r, y + r], fill=random.randint(140, 255))
for _ in range(9):   # chorreados (la hoja apunta hacia arriba: la sangre baja hacia la guarda)
    x = random.gauss(W * 0.5, W * 0.18); y0 = random.gauss(H * 0.28, 40); largo = random.uniform(150, 650)
    ancho = random.uniform(4, 11)
    pasos = int(largo / 4)
    for i in range(pasos):
        y = y0 + i * 4; x += random.gauss(0, 0.8); w = ancho * (1 - i / pasos * 0.6)
        d.ellipse([x - w, y - w, x + w, y + w], fill=230)
    d.ellipse([x - ancho * 1.3, y - ancho * 1.3, x + ancho * 1.3, y + ancho * 1.3], fill=255)
im = im.filter(ImageFilter.GaussianBlur(2.2))
# Borde que se desvanece para que no se vea el rectángulo del decal
fade = Image.new("L", (W, H), 0)
ImageDraw.Draw(fade).rounded_rectangle([20, 20, W - 20, H - 20], radius=60, fill=255)
fade = fade.filter(ImageFilter.GaussianBlur(18))
im = Image.composite(im, Image.new("L", (W, H), 0), fade)
im.save(r"C:\Users\Pc\craft\out\ejemplos-artcraft\TextureCraft\fuente\mascara_sangre.png")
print("ok")
