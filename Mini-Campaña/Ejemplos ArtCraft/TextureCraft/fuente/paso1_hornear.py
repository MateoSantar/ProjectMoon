"""Paso 1: importar el espadón (desplegado UV automático al importar) y hornear los mapas de malla."""
import json, time
from tc import TC

t = TC()
r = t.call("mesh.import", {"path": "SolidCraft/espadon.glb", "resolution": 2048})
print("importado:", r["mesh"])
print(t.call("project.save", {"path": "espadon.tcraft"}))
# Horneado: AO, curvatura (de malla), posición, grosor, normal de mundo, ID; antialias 4x
t.run("bake.settings", {"ts": "all", "antialiasing": 4, "dilation": 8,
                        "ao": {"rays": 128},
                        "maps": ["normal", "worldNormal", "id", "ambientOcclusion",
                                 "curvature", "position", "thickness"]})
t0 = time.time()
print(json.dumps(t.run("bake.run", {"ts": "all"}))[:800])
print("horneado en %.1f s" % (time.time() - t0))
print(t.call("project.save", {"path": "espadon.tcraft"}))
t.close()
