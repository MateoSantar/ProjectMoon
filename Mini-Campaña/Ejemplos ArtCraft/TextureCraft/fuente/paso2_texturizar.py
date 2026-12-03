"""Paso 2: capas, máscaras y generadores del «Espadón rompeguardias» (taller Hierros Cuña).

Parte del proyecto con los mapas ya horneados (paso1) y guarda espadon.tcraft.
Texture sets: 0 Acero de la hoja · 1 Metal oscuro · 2 Latón de cartucho · 3 Hierro de la guarda · 4 Cuero.
"""
import json
from tc import TC

MAT = "MaterialCraft/mapas/"
PROY = dict(projection="triplanar", scale=14.0, sharpness=8)   # proyección de los materiales de MaterialCraft

t = TC()
t.call("project.open", {"path": "TextureCraft/espadon.tcraft"})

_res = {}
def recurso(carpeta, mapa):
    clave = carpeta + "/" + mapa
    if clave not in _res:
        _res[clave] = t.call("resource.import", {"path": f"{MAT}{carpeta}/{mapa}.png"})["name"]
    return _res[clave]

def limpiar(ts):
    t.run("textureSet.select", {"ts": ts})
    for capa in t.run("layer.list", {"ts": ts}):
        t.run("layer.remove", {"layer": capa["id"]})

def fill(nombre, **canales):
    return t.run("layer.add.fill", {"name": nombre, **canales})["layer"]

def material(nombre, carpeta, color=None, rough_img=True, proy=PROY):
    """Capa de relleno con los PNG de MaterialCraft; `color` reemplaza el basecolor."""
    capa = fill(nombre)
    if color:
        t.run("layer.fill.set", {"layer": capa, "channel": "baseColor", "color": color})
    else:
        t.run("layer.fill.set", {"layer": capa, "channel": "baseColor", "image": recurso(carpeta, "basecolor")})
    if rough_img:
        t.run("layer.fill.set", {"layer": capa, "channel": "roughness", "image": recurso(carpeta, "roughness")})
    t.run("layer.fill.set", {"layer": capa, "channel": "metallic", "image": recurso(carpeta, "metallic")})
    t.run("layer.fill.set", {"layer": capa, "channel": "normal", "image": recurso(carpeta, "normal"),
                             "normalFormat": "openGl"})
    t.run("layer.fill.set", {"layer": capa, "channel": "height", "image": recurso(carpeta, "height")})
    t.run("layer.fill.projection", {"layer": capa, **proy})
    return capa

def solo(capa, **valores):
    """Deja la capa activa solo en los canales dados (el resto sin aportar)."""
    t.run("layer.blend", {"layer": capa, "channel": "all", "enabled": False})
    for ch in valores:
        t.run("layer.blend", {"layer": capa, "channel": ch, "enabled": True})

def mascara_generador(capa, **gen):
    t.run("mask.add.black", {"layer": capa})
    return t.run("effect.add.generator", {"layer": capa, **gen})["effect"]

def bordes_gastados(nombre, color, rough, nivel=0.55, suavidad=0.35, ruido=0.45):
    capa = fill(nombre, color=color, roughness=rough, metallic=1.0)
    solo(capa, baseColor=1, roughness=1, metallic=1)
    mascara_generador(capa, generator="curvature", mode="edges", level=nivel, softness=suavidad, noise=ruido)
    return capa

def suciedad_ao(nombre="Suciedad en cavidades (AO)", nivel=0.5, opac=0.85, color="#17110f"):
    capa = fill(nombre, color=color, roughness=0.92, metallic=0.0)
    solo(capa, baseColor=1, roughness=1, metallic=1)
    mascara_generador(capa, generator="dirt", level=nivel, softness=0.4, noise=0.5)
    t.run("effect.add.generator", {"layer": capa, "generator": "ambientOcclusion", "level": 0.55,
                                   "softness": 0.3})
    t.run("layer.blend", {"layer": capa, "channel": "all", "opacity": opac})
    return capa

def carpeta(nombre, capas):
    t.run("layer.select", {"layer": capas[0]})
    g = t.run("layer.group", {"layer": capas})
    gid = g.get("layer") if isinstance(g, dict) else None
    if gid:
        t.run("layer.rename", {"layer": gid, "name": nombre})
    return gid


# ---------- 0 · Acero de la hoja ----------
limpiar(0)
acero = material("Acero gastado (derivado del hierro)", "hierro_ennegrecido", color="#aaa8a2")
t.run("layer.fill.set", {"layer": acero, "channel": "metallic", "value": 1.0})
t.run("effect.add.levels", {"layer": acero, "target": "content", "name": "Rugosidad más baja",
                            "inLow": 0.0, "inHigh": 1.0, "outLow": 0.22, "outHigh": 0.5})
t.run("layer.blend", {"layer": acero, "channel": "normal", "opacity": 0.3})   # acero liso: poco relieve del hierro
t.run("layer.blend", {"layer": acero, "channel": "height", "opacity": 0.25})
canal = fill("Canal oscuro", color="#3b3a38", roughness=0.55, metallic=1.0)
solo(canal, baseColor=1, roughness=1)
mascara_generador(canal, generator="curvature", mode="cavities", level=0.5, softness=0.5)
t.run("effect.add.generator", {"layer": canal, "generator": "ambientOcclusion", "level": 0.6, "softness": 0.4})
filo = bordes_gastados("Filo pulido", "#d9d7d1", 0.12, nivel=0.45, suavidad=0.25, ruido=0.2)
# Sangre seca: máscara = decal con la salpicadura (mascara_sangre.png) × ruido grunge procedural
img_sangre = t.call("resource.import", {"path": "TextureCraft/fuente/mascara_sangre.png"})["name"]
for lado, z in (("frente", 0.0041), ("dorso", -0.0041)):
    r = t.run("layer.add.decal", {"image": img_sangre, "channel": "mask", "position": [0.004, 0.93, z],
                                  "normal": [0, 0, 1 if z > 0 else -1], "up": [0, 1, 0],
                                  "size": [0.085, 0.21], "depth": 0.006, "rotation": 4 if z > 0 else -4,
                                  "name": f"Sangre seca ({lado})"})
    sangre = r["layer"]
    t.run("layer.fill.set", {"layer": sangre, "channel": "baseColor", "color": "#5a0f12"})
    t.run("layer.fill.set", {"layer": sangre, "channel": "roughness", "value": 0.5})
    t.run("layer.fill.set", {"layer": sangre, "channel": "metallic", "value": 0.0})
    t.run("layer.fill.set", {"layer": sangre, "channel": "height", "value": 0.62})
    t.run("layer.blend", {"layer": sangre, "channel": "normal", "enabled": False})
    ruido = t.run("effect.add.fill", {"layer": sangre, "target": "mask", "name": "Grunge (corta la mancha)",
                                      "procedural": "grunge", "scale": 4.0, "seed": 11 if z > 0 else 23})
    t.run("effect.set", {"effect": ruido["effect"], "blend": "Multiply", "opacity": 0.75}, ok=False)
suciedad_ao(nivel=0.6, opac=0.6)

# ---------- 1 · Metal oscuro y 3 · Hierro de la guarda ----------
for ts in (1, 3):
    limpiar(ts)
    material("Hierro ennegrecido", "hierro_ennegrecido")
    bordes_gastados("Bordes gastados (curvatura)", "#8b867d", 0.28)
    suciedad_ao()

# ---------- 2 · Latón de cartucho ----------
limpiar(2)
material("Oro oxidado", "oro_oxidado")
bordes_gastados("Latón vivo en aristas", "#c9a55a", 0.25, nivel=0.5)
suciedad_ao(opac=0.7)

# ---------- 4 · Cuero de la empuñadura ----------
limpiar(4)
material("Cuero carmesí", "cuero_carmesi")
roce = fill("Roce de mano", color="#5e1517", roughness=0.45, metallic=0.0)
solo(roce, baseColor=1, roughness=1)
mascara_generador(roce, generator="curvature", mode="edges", level=0.5, softness=0.5, noise=0.5)
suciedad_ao(opac=0.75)

print(json.dumps([[(c["id"], c["name"]) for c in t.run("layer.list", {"ts": i})] for i in range(5)],
                 ensure_ascii=False))
t.call("project.save", {"path": "espadon.tcraft"})
t.close()
