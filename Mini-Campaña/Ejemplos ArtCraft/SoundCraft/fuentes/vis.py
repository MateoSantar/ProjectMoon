# vis.png: forma de onda + espectrograma (ffmpeg) con las secciones rotuladas (PIL)
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont
wav, out = sys.argv[1], sys.argv[2]
W, HW, HS, M = 1400, 240, 430, 26
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", wav, "-filter_complex",
    f"[0:a]aformat=channel_layouts=mono,showwavespic=s={W}x{HW}:colors=0xd0262c:scale=sqrt,format=rgb24[w];"
    f"[0:a]showspectrumpic=s={W}x{HS}:legend=0:scale=log:fscale=log:color=fiery:stop=16000,format=rgb24[s];[w][s]vstack",
    "-frames:v", "1", out + ".tmp.png"], check=True)
src = Image.open(out + ".tmp.png").convert("RGB")
img = Image.new("RGB", (W, M + HW + HS), (13, 13, 16)); img.paste(src, (0, M))
d = ImageDraw.Draw(img); f = ImageFont.truetype("arial.ttf", 14)
BARS = 41
for nombre, bar in [("Tensión (c. 1)", 0), ("Cuerpo (c. 9)", 8), ("Cuerpo: respuesta (c. 17)", 16), ("Quiebre (c. 25)", 24),
                    ("Vuelta (c. 26)", 25), ("Enlace (c. 38)", 37)]:
    x = round(bar / BARS * W)
    d.line([(x, M if nombre.startswith("Quiebre") else 0), (x, M + HW + HS)], fill=(214, 203, 182), width=1)
    if nombre.startswith("Quiebre"): d.text((x - 104, M + 6), nombre, fill=(214, 203, 182), font=f)
    else: d.text((x + 5, 5), nombre, fill=(214, 203, 182), font=f)
img.save(out)
import os; os.remove(out + ".tmp.png")
