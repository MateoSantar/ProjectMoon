"""Paso 4: renders del visor de TextureCraft (trazado de rayos con --samples) a previa/."""
import sys
from tc import TC

PREVIA = r"C:\Users\Pc\craft\out\ejemplos-artcraft\TextureCraft\previa"
MUESTRAS = int(sys.argv[1]) if len(sys.argv) > 1 else 0

t = TC()
t.call("project.open", {"path": "TextureCraft/espadon.tcraft"})
t.run("viewport.view", {"mode": "material"})
t.run("display.set", {"environment": "Studio Soft", "shadows": True, "toneMapping": "aces",
                      "exposure": 0.7, "postEffects": True, "vignette": 0.25})

def foto(nombre, size, **cam):
    t.run("camera.set", cam)
    extra = {"samples": MUESTRAS} if MUESTRAS else {}
    print(nombre, t.render(f"{PREVIA}\\{nombre}.png", width=int(size.split("x")[0]),
                          height=int(size.split("x")[1]), **extra))

# Isométrica: el arma entera, en diagonal
foto("isometrica", "1600x1600", yaw=35, pitch=24, distance=2.45, target=[0.0, 0.31, 0.0], fov=40)
# Mecanismo: carcasa, tambor, cartuchos, pistón y el sello
foto("detalle-mecanismo", "1600x1200", yaw=18, pitch=12, distance=0.42, target=[-0.02, 0.15, 0.0], fov=40)
# Empuñadura: cuero, anillos, pomo y guarda
foto("detalle-empunadura", "1200x1600", yaw=-30, pitch=15, distance=0.75, target=[0.0, -0.24, 0.0], fov=40)
t.close()
