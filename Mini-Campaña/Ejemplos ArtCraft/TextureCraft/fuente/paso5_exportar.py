"""Paso 5: exportar texturas por material (preset glTF PBR Metal Roughness + mapas sueltos) y el .glb texturizado."""
import json
from tc import TC

t = TC()
t.call("project.open", {"path": "TextureCraft/espadon.tcraft"})
plan = t.run("export.plan", {"preset": "glTF PBR Metal Roughness", "ts": "all", "format": "png"})
print("plan:", json.dumps([p["file"] for p in plan], ensure_ascii=False))
r = t.call("textures.export", {"dir": "texturas/gltf", "preset": "glTF PBR Metal Roughness",
                               "format": "png", "padding": "dilationDefault"})
print("gltf:", json.dumps(r, ensure_ascii=False)[:1500])
r = t.call("textures.export", {"dir": "texturas/separados", "preset": "Separate maps",
                               "format": "png", "padding": "dilationDefault"})
print("separados:", json.dumps(r, ensure_ascii=False)[:1500])
r = t.call("mesh.export", {"path": "espadon-texturizado.glb"})
print("glb:", json.dumps(r, ensure_ascii=False)[:800])
t.close()
