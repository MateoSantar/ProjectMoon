"""Mira los mapas horneados en el visor (vistas 2D y 3D) para revisar el horneado."""
import sys
from tc import TC

t = TC()
t.call("project.open", {"path": "TextureCraft/espadon.tcraft"})
d = r"C:\Users\Pc\craft\out\ejemplos-artcraft\TextureCraft\fuente\_rev"
import os; os.makedirs(d, exist_ok=True)
mapas = sys.argv[1:] or ["curvature", "ambientOcclusion"]
for ts in range(5):
    t.run("textureSet.select", {"ts": ts})
    for m in mapas:
        t.run("viewport.view", {"mode": "map:" + m})
        print(t.render(f"{d}\\ts{ts}_{m}_2d.png", size="768x768", view="2d"))
t.run("viewport.view", {"mode": "map:curvature"})
print(t.render(f"{d}\\curv_3d.png", size="1400x700", yaw=0, pitch=0))
t.close()
