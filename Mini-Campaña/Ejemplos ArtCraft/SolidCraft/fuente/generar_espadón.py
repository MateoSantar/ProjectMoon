# Genera el guion de operaciones de SolidCraft para el «Espadón rompeguardias» (taller Hierros Cuña).
# Salida: espadón.json (una lista de comandos que solidcraft-cli run reproduce como línea de tiempo).
import json, math, pathlib

c = []
def cmd(n, **p):
    c.append({"command": n, "params": p})

def par(nombre, expr, unidad=None, nota=None):
    p = {"name": nombre, "expression": expr}
    if unidad is not None: p["unit"] = unidad
    if nota: p["comment"] = nota
    cmd("parameters.add", **p)

# ---------------- Parámetros con nombre
par("largo_hoja", "1100 mm", nota="Hoja completa, recazo incluido")
par("ancho_hoja", "90 mm", nota="Ancho de lomo a filo")
par("espesor_hoja", "8 mm")
par("largo_punta", "160 mm", nota="Tramo del corte en diagonal de la punta")
par("largo_recazo", "200 mm", nota="Tramo sin filo donde va el mecanismo")
par("bisel", "24 mm", nota="Ancho del bisel del filo")
par("ancho_canal", "18 mm")
par("profundidad_canal", "1.6 mm")
par("dientes", "3", "", "Dientes rompeguardias del lomo")
par("cargas", "3", "", "Cartuchos del tambor (cargas del mecanismo)")
par("tambor_x", "-10 mm")
par("tambor_z", "115 mm")
par("radio_tambor", "36 mm")
par("ancho_tambor", "84 mm")
par("radio_orbita", "20 mm", nota="Del eje del tambor al eje de cada cartucho")
par("radio_cartucho", "7 mm")
par("espesor_carcasa", "44 mm")
par("ancho_guarda", "300 mm")
par("alto_guarda", "45 mm")
par("espesor_guarda", "30 mm")
par("largo_empunadura", "400 mm", nota="Empuñadura a dos manos")
par("radio_empunadura", "16 mm")
par("anillos", "6", "")
par("paso_anillo", "largo_empunadura / (anillos + 1)", "mm")
par("radio_pomo", "30 mm", nota="Radio a los vértices del hexágono")
par("alto_pomo", "45 mm")

P = {"origin": [0, 0, 0], "x_dir": [1, 0, 0], "y_dir": [0, 0, 1]}  # plano de la hoja: x = X, y = Z

# ---------------- Hoja
cmd("component.create", name="Hoja")
cmd("sketch.create", plane=P, name="Perfil de la hoja")
cmd("sketch.line", points=[[-45, 0], [45, 0], [45, 940], [-45, 1100]], closed=True,
    ids=["h_base", "h_filo", "h_punta", "h_lomo"])
cmd("sketch.constraint.symmetry", a="h_base.start", b="h_base.end", line="y")
cmd("sketch.constraint.coincident", a="h_base.start", b="x")
cmd("sketch.constraint.vertical", line="h_filo")
cmd("sketch.constraint.vertical", line="h_lomo")
cmd("sketch.dimension", entities=["h_base"], type="length", value="ancho_hoja")
cmd("sketch.dimension", entities=["h_lomo"], type="length", value="largo_hoja")
cmd("sketch.dimension", entities=["h_filo"], type="length", value="largo_hoja - largo_punta")
cmd("sketch.finish")
cmd("solid.extrude", sketch="Perfil de la hoja", distance="espesor_hoja", direction="symmetric",
    operation="new", body_name="Hoja", name="Extrusión de la hoja")
media = "espesor_hoja / 2 - 0.3 mm"
cmd("solid.chamfer", edges=[[45, 4, 500]], distance="bisel", distance2=media, body="Hoja",
    tangent_chain=False, name="Bisel del filo (cara A)")
cmd("solid.chamfer", edges=[[45, -4, 500]], distance=media, distance2="bisel", body="Hoja",
    tangent_chain=False, name="Bisel del filo (cara B)")
cmd("solid.chamfer", edges=[[-10, 4, 1037.8]], distance=media, distance2="bisel - 4 mm", body="Hoja",
    tangent_chain=False, name="Bisel de la punta (cara A)")
cmd("solid.chamfer", edges=[[-10, -4, 1037.8]], distance=media, distance2="bisel - 4 mm", body="Hoja",
    tangent_chain=False, name="Bisel de la punta (cara B)")
# Canal (fuller) y su simetría
cmd("sketch.create", plane={"origin": [0, "espesor_hoja / 2", 0], "x_dir": [1, 0, 0], "y_dir": [0, 0, 1]},
    name="Boceto del canal")
cmd("sketch.rectangle.rounded", p0=["-ancho_hoja / 2 + 26 mm - ancho_canal / 2", "largo_recazo + 30 mm"],
    p1=["-ancho_hoja / 2 + 26 mm + ancho_canal / 2", "largo_hoja - largo_punta - 40 mm"],
    radius="ancho_canal / 2 - 0.5 mm")
cmd("sketch.finish")
cmd("solid.extrude", sketch="Boceto del canal", distance="profundidad_canal", operation="cut",
    targets=["Hoja"], name="Canal")
cmd("solid.mirror", features=["Canal"], plane="XZ", name="Simetría del canal")
# Dientes rompeguardias en el lomo
cmd("sketch.create", plane=P, name="Boceto del diente")
cmd("sketch.line", points=[["-ancho_hoja / 2 - 1 mm", "largo_hoja - largo_punta - 300 mm"],
                           ["-ancho_hoja / 2 + 16 mm", "largo_hoja - largo_punta - 289 mm"],
                           ["-ancho_hoja / 2 - 1 mm", "largo_hoja - largo_punta - 278 mm"]],
    closed=True, ids=["d1", "d2", "d3"])
cmd("sketch.finish")
cmd("solid.extrude", sketch="Boceto del diente", distance="espesor_hoja + 10 mm", direction="symmetric",
    operation="cut", targets=["Hoja"], name="Diente")
cmd("solid.pattern.rectangular", features=["Diente"], dir1=[0, 0, 1], count1="dientes", spacing1="40 mm",
    name="Patrón de dientes")

# ---------------- Mecanismo (pistón y tambor de cargas)
cmd("component.create", name="Mecanismo", parent=0)
cmd("sketch.create", plane=P, name="Perfil de la carcasa")
cmd("sketch.line", points=[[-68, 45], [-50, 25], [20, 25], [30, 40], [30, "largo_recazo - 15 mm"],
                           [15, "largo_recazo + 5 mm"], [-68, "largo_recazo + 5 mm"]], closed=True)
cmd("sketch.finish")
cmd("solid.extrude", sketch="Perfil de la carcasa", distance="espesor_carcasa", direction="symmetric",
    operation="new", body_name="Carcasa", name="Extrusión de la carcasa")
mids = [(-59, 35), (-15, 25), (25, 32.5), (30, 112.5), (22.5, 195), (-26.5, 205), (-68, 125)]
cmd("solid.chamfer", edges=[[x, s * 22, z] for s in (1, -1) for x, z in mids], distance="3 mm",
    body="Carcasa", name="Chaflán de la carcasa")
cmd("solid.cylinder", radius="4 mm", height="3 mm", base=[-58, "espesor_carcasa / 2", 40], axis="Y",
    operation="new", body_name="Bulón 0", name="Bulón")
cmd("appearance.assign", bodies=["Bulón 0"], color="#3a3d42", name="Metal oscuro",
    pbr={"metallic": 0.85, "roughness": 0.55, "dielectric_ior": 1.5})
cmd("solid.pattern.rectangular", bodies=["Bulón 0"], dir1=[1, 0, 0], count1=2, spacing1="70 mm",
    dir2=[0, 0, 1], count2=2, spacing2="150 mm", body_name_template="Bulón {i}", name="Patrón de bulones")
cmd("solid.mirror", bodies=["Bulón 0", "Bulón 1", "Bulón 2", "Bulón 3"], plane="XZ", name="Simetría de bulones")
for k in range(4):
    cmd("body.rename", body=f"Bulón {k} (2)", name=f"Bulón {k + 4}")
cmd("sketch.create", plane={"origin": ["tambor_x", 0, "tambor_z"], "x_dir": [1, 0, 0], "y_dir": [0, 1, 0]},
    name="Perfil del tambor")
cmd("sketch.line", points=[[0, "-ancho_tambor / 2"], ["radio_tambor - 4 mm", "-ancho_tambor / 2"],
                           ["radio_tambor", "-ancho_tambor / 2 + 4 mm"], ["radio_tambor", "ancho_tambor / 2 - 4 mm"],
                           ["radio_tambor - 4 mm", "ancho_tambor / 2"], [0, "ancho_tambor / 2"]], closed=True)
cmd("sketch.finish")
cmd("solid.revolve", sketch="Perfil del tambor", axis="y", operation="new", body_name="Tambor",
    name="Revolución del tambor")
cmd("solid.combine", target="Carcasa", tools=["Tambor"], operation="cut", keep_tools=True, offset="0.8 mm",
    name="Alojamiento del tambor")
cmd("solid.combine", target="Hoja", tools=["Tambor"], operation="cut", keep_tools=True, offset="0.8 mm",
    name="Ventana del recazo")
cmd("sketch.create", plane={"origin": ["tambor_x", "ancho_tambor / 2", "tambor_z"], "x_dir": [1, 0, 0],
                            "y_dir": [0, 0, 1]}, name="Boceto de la recámara")
cmd("sketch.circle.center", center=["radio_orbita", 0], radius="radio_cartucho + 0.5 mm")
cmd("sketch.finish")
cmd("solid.extrude", sketch="Boceto de la recámara", distance="ancho_tambor", operation="cut",
    targets=["Tambor"], name="Recámara")
EJE = {"origin": ["tambor_x", 0, "tambor_z"], "dir": [0, 1, 0]}
cmd("solid.pattern.circular", features=["Recámara"], axis=EJE, count="cargas", name="Patrón de recámaras")
cmd("solid.cylinder", radius="6 mm", height="ancho_tambor + 8 mm",
    base=["tambor_x", "-ancho_tambor / 2 - 4 mm", "tambor_z"], axis="Y", operation="new",
    body_name="Eje del tambor", name="Eje del tambor")
cmd("sketch.create", plane={"origin": ["tambor_x + radio_orbita", 0, "tambor_z"], "x_dir": [1, 0, 0],
                            "y_dir": [0, 1, 0]}, name="Perfil del cartucho")
cmd("sketch.line", points=[[0, "-ancho_tambor / 2 + 1 mm"], ["radio_cartucho", "-ancho_tambor / 2 + 1 mm"],
                           ["radio_cartucho", "ancho_tambor / 2 - 1 mm"], ["radio_cartucho + 2 mm", "ancho_tambor / 2 - 1 mm"],
                           ["radio_cartucho + 2 mm", "ancho_tambor / 2 + 3 mm"], [0, "ancho_tambor / 2 + 3 mm"]],
    closed=True)
cmd("sketch.finish")
cmd("solid.revolve", sketch="Perfil del cartucho", axis="y", operation="new", body_name="Cartucho 0",
    name="Revolución del cartucho")
cmd("appearance.assign", bodies=["Cartucho 0"], color="#9c7a35", name="Latón de cartucho",
    pbr={"metallic": 1, "roughness": 0.4, "dielectric_ior": 1.5})
cmd("solid.pattern.circular", bodies=["Cartucho 0"], axis=EJE, count="cargas",
    body_name_template="Cartucho {i}", name="Patrón de cartuchos")
cmd("sketch.create", plane=P, name="Perfil del pistón")
z = lambda k: f"largo_recazo + {k} mm"
cmd("sketch.line", points=[[-56, z(5)], [-47, z(5)], [-47, z(65)], [-51, z(69)], [-51, z(145)],
                           [-47, z(145)], [-47, z(160)], [-56, z(160)]], closed=True)
cmd("sketch.line", points=[[-56, z(-5)], [-56, z(175)]], construction=True, ids=["eje_piston"])
cmd("sketch.finish")
cmd("solid.revolve", sketch="Perfil del pistón", axis="eje_piston", operation="new", body_name="Pistón",
    name="Revolución del pistón")

# ---------------- Guarda
cmd("component.create", name="Guarda", parent=0)
cmd("sketch.create", plane=P, name="Perfil de la guarda")
cmd("sketch.line", points=[[0, 0], [120, 0], [150, -12], [100, -45], [0, -45]], ids=["g1", "g2", "g3", "g4"])
cmd("sketch.constraint.horizontal", line="g1")
cmd("sketch.constraint.horizontal", line="g4")
cmd("sketch.constraint.coincident", a="g4.end", b="y")
cmd("sketch.dimension", entities=["g1"], type="length", value="ancho_guarda / 2 - 30 mm")
cmd("sketch.dimension", entities=["g1.end", "g2.end"], type="horizontal", value="30 mm")
cmd("sketch.dimension", entities=["g1.end", "g2.end"], type="vertical", value="12 mm")
cmd("sketch.dimension", entities=["g1.start", "g4.end"], type="vertical", value="alto_guarda")
cmd("sketch.dimension", entities=["g4"], type="length", value="ancho_guarda / 2 - 50 mm")
cmd("sketch.mirror", entities=["g1", "g2", "g3", "g4"], line="y")
cmd("sketch.finish")
cmd("solid.extrude", sketch="Perfil de la guarda", distance="espesor_guarda", direction="symmetric",
    operation="new", body_name="Guarda", name="Extrusión de la guarda")
gm = [(60, 0), (135, -6), (125, -28.5), (50, -45), (-135, -6), (-125, -28.5)]
cmd("solid.chamfer", edges=[[x, s * 15, zz] for s in (1, -1) for x, zz in gm], distance="4 mm",
    body="Guarda", name="Chaflán de la guarda")

# ---------------- Empuñadura, anillos y pomo
cmd("component.create", name="Empuñadura", parent=0)
cmd("sketch.create", plane=P, name="Perfil de la empuñadura")
cmd("sketch.line", points=[[0, "-alto_guarda"], ["radio_empunadura - 2 mm", "-alto_guarda"],
                           ["radio_empunadura", "-alto_guarda - 2 mm"],
                           ["radio_empunadura", "-alto_guarda - largo_empunadura + 2 mm"],
                           ["radio_empunadura - 2 mm", "-alto_guarda - largo_empunadura"],
                           [0, "-alto_guarda - largo_empunadura"]], closed=True)
cmd("sketch.finish")
cmd("solid.revolve", sketch="Perfil de la empuñadura", axis="y", operation="new", body_name="Empuñadura",
    name="Revolución de la empuñadura")
cmd("sketch.create", plane=P, name="Perfil del anillo")
cmd("sketch.rectangle.two_point", p0=["radio_empunadura - 0.5 mm", "-alto_guarda - paso_anillo - 5 mm"],
    p1=["radio_empunadura + 3 mm", "-alto_guarda - paso_anillo + 5 mm"])
cmd("sketch.finish")
cmd("solid.revolve", sketch="Perfil del anillo", axis="y", operation="new", body_name="Anillo 0",
    name="Revolución del anillo")
cmd("appearance.assign", bodies=["Anillo 0"], color="#3a3d42", name="Metal oscuro",
    pbr={"metallic": 0.85, "roughness": 0.55, "dielectric_ior": 1.5})
cmd("solid.pattern.rectangular", bodies=["Anillo 0"], dir1=[0, 0, -1], count1="anillos", spacing1="paso_anillo",
    body_name_template="Anillo {i}", name="Patrón de anillos")
cmd("sketch.create", plane={"origin": [0, 0, "-alto_guarda - largo_empunadura"], "x_dir": [1, 0, 0],
                            "y_dir": [0, 1, 0]}, name="Boceto del pomo")
cmd("sketch.polygon.inscribed", center=[0, 0], radius=30, sides=6, angle=0)
cmd("sketch.dimension", entities=["c1"], type="radius", value="radio_pomo")
cmd("sketch.constraint.horizontal", points=["p1", "c1.center"])
cmd("sketch.finish")
cmd("solid.extrude", sketch="Boceto del pomo", distance="alto_pomo", direction="negative", operation="new",
    body_name="Pomo", name="Extrusión del pomo")
zb = -490
ap = 30 * math.cos(math.radians(30))
cmd("solid.chamfer", edges=[[round(ap * math.cos(math.radians(30 + 60 * k)), 3),
                             round(ap * math.sin(math.radians(30 + 60 * k)), 3), zb] for k in range(6)],
    distance="5 mm", body="Pomo", tangent_chain=False, name="Chaflán del pomo")
cmd("solid.hole", position=[0, 0, zb], diameter="10 mm", depth="12 mm", targets=["Pomo"],
    name="Agujero del remache")

# ---------------- Materiales y apariencias (una por material, para texturizar después)
cmd("appearance.assign", bodies=["Hoja"], color="#b9bec4", name="Acero de la hoja",
    pbr={"metallic": 1, "roughness": 0.28, "dielectric_ior": 1.5})
cmd("appearance.assign", bodies=["Carcasa", "Tambor", "Eje del tambor", "Pistón", "Pomo"], color="#3a3d42",
    name="Metal oscuro", pbr={"metallic": 0.85, "roughness": 0.55, "dielectric_ior": 1.5})
cmd("appearance.assign", bodies=["Guarda"], color="#4b4540", name="Hierro de la guarda",
    pbr={"metallic": 0.8, "roughness": 0.62, "dielectric_ior": 1.5})
cmd("appearance.assign", bodies=["Empuñadura"], color="#3b2418", name="Cuero de la empuñadura",
    pbr={"metallic": 0, "roughness": 0.85, "dielectric_ior": 1.5})
cmd("material.assign", bodies=["Hoja", "Carcasa", "Tambor", "Eje del tambor", "Pistón", "Guarda", "Pomo"],
    material="Steel")

# ---------------- Ensamblaje: todo rígido respecto de la hoja
for comp in ("Mecanismo", "Guarda", "Empuñadura"):
    cmd("joint.as_built", type="rigid", a="Hoja", b=comp, name=f"Unión {comp}")

aqui = pathlib.Path(__file__).parent
(aqui / "espadón.json").write_text(json.dumps({"commands": c}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(c), "comandos")
