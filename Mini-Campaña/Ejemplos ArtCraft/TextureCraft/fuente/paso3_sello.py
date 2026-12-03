"""Paso 3: sello del taller «HIERROS CUÑA» estampado en las dos caras de la carcasa (decal como máscara)."""
from tc import TC

t = TC()
t.call("project.open", {"path": "TextureCraft/espadon.tcraft"})
t.run("textureSet.select", {"ts": 1})
for capa in t.run("layer.list", {"ts": 1}):          # si se corre de nuevo, saca los sellos anteriores
    if capa["name"].startswith("Sello"):
        t.run("layer.remove", {"layer": capa["id"]})
t.run("layer.select", {"layer": t.run("layer.list", {"ts": 1})[0]["id"]})   # arriba de todo
txt = t.run("resource.text", {"text": "HIERROS\nCUÑA", "font": "Arial", "style": "Black", "size": 256,
                              "color": "#ffffff", "name": "sello_hierros_cuna"})
img = txt.get("name", "sello_hierros_cuna") if isinstance(txt, dict) else "sello_hierros_cuna"
print("texto:", txt)
# Zona libre de la carcasa: entre los bulones de abajo y el tambor (y 0.045–0.075 m), centrada en x −0.02
for lado, z in (("frente", 0.0221), ("dorso", -0.0221)):
    r = t.run("layer.add.decal", {"image": img, "channel": "mask", "position": [-0.021, 0.059, z],
                                  "normal": [0, 0, 1 if z > 0 else -1], "up": [0, 1, 0],
                                  "size": [0.046, 0.026], "depth": 0.01,
                                  "name": f"Sello HIERROS CUÑA ({lado})"})
    capa = r["layer"]
    # Estampado: metal más claro y liso al fondo del golpe, hundido en la altura
    t.run("layer.fill.set", {"layer": capa, "channel": "baseColor", "color": "#b3a88f"})
    t.run("layer.fill.set", {"layer": capa, "channel": "roughness", "value": 0.38})
    t.run("layer.fill.set", {"layer": capa, "channel": "metallic", "value": 1.0})
    t.run("layer.fill.set", {"layer": capa, "channel": "height", "value": 0.0})
    t.run("layer.blend", {"layer": capa, "channel": "normal", "enabled": False})
    print(lado, r)
t.call("project.save", {"path": "espadon.tcraft"})
t.close()
