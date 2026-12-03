"""Pasa al castellano los rótulos fijos del informe de Craft Anything (la app los escribe en inglés), pone el título
pedido y agrega un resumen por archivo arriba. No toca hallazgos, evidencias ni ids."""
import re, html

T = r"C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything"
TITULO = "Auditoría de entregables — qué filtra cada archivo antes de compartirlo"

RESUMEN = [
    ("Contrato CF-12.docx", "Alta",
     "Control de cambios sin aceptar (texto borrado recuperable) y 4 comentarios internos de Asesoría legal y Dirección.",
     "Aceptar o rechazar todos los cambios y quitar los comentarios antes de enviarlo; o mandar «Contrato CF-12.pdf» (nunca el «(con marcas)»)."),
    ("BJ-7 rellenado.pdf", "Media",
     "Dos anotaciones internas de la «Mesa de Portación» dentro de la parte firmada; datos del solicitante en 23 campos; firma con certificado autofirmado. La redacción del 8.2 es real.",
     "Borrar o aplanar los comentarios ANTES de firmar y volver a firmar; achicar la imagen de 1,75 MB."),
    ("la-hoja-del-once.pdf", "Baja",
     "Nada oculto; 9 fuentes incrustadas como subconjunto; 80 % del peso son imágenes sin pérdida.",
     "Recomprimir las ilustraciones (JPEG ~80, máx. 300 ppi) para bajar de 4,2 MB."),
    ("mapa-nueva-ciudad.svg", "Baja",
     "Sin metadatos, scripts ni imágenes; las fuentes NO están incrustadas (132 textos vivos).",
     "Convertir el texto a contornos o compartir el PDF/PNG."),
]

COMUN = [
    ("Investigation report", TITULO),
    ("What we looked at", "Qué se revisó"),
    ("What we found", "Hallazgos"),
    ("Open questions", "Preguntas abiertas"),
    ("How this was done", "Cómo se hizo"),
    ("Evidence ledger", "Registro de evidencias"),
    ("Handoff", "Traspaso"),
    ("Done when:", "Terminado cuando:"),
    ("Question:", "Pregunta:"),
    ("Purpose:", "Propósito:"),
    ("Confidence:", "Confianza:"),
    ("Evidence:", "Evidencia:"),
    ("Mode:", "Modo:"),
    ("Engines:", "Motores:"),
    ("Limitations:", "Limitaciones:"),
    ("Seen it · observed", "Visto · observado"),
    ("Best guess · inferred", "Suposición · inferido"),
    ("Worked it out · derived", "Deducido · derivado"),
    ("Seen it (observed)", "Visto (observado)"),
    ("Worked it out (derived)", "Deducido (derivado)"),
    ("(Seen it)", "(visto)"),
    ("(Best guess)", "(suposición)"),
    ("severity Low, Open", "gravedad baja, abierta"),
    ("would settle it:", "lo resolvería:"),
    ("Deep (the original's code and files could be read)", "Profundo (se pudo leer el contenido de los archivos)"),
    ("Deep (the original&#39;s code and files could be read)", "Profundo (se pudo leer el contenido de los archivos)"),
    ("builtin", "motor propio (sin motores externos)"),
    ("Disk images (DMG), installers (PKG/MSI) and compressed tarballs are listed as single files, not opened.",
     "Las imágenes de disco, instaladores y tarballs comprimidos se listan como un solo archivo, sin abrirlos."),
    ("This file is not a readable ELF, PE or Mach-O program, so matches carry file offsets only.",
     "Como no son programas, las coincidencias se ubican solo por desplazamiento en el archivo."),
    ("the kind is detected from the first bytes and, to break ties, the file name",
     "el tipo se detecta por los primeros bytes y, si hay empate, por el nombre: los PDF quedaron como «desconocido»"),
]
VARIANTES = [
    ("The file is read as text as it is stored: nothing is run, rendered or formatted, and text a program builds or downloads while it runs isn't here.",
     "El archivo se lee como texto tal como está guardado: no se ejecuta ni se dibuja nada."),
    ("The file&#39;s bytes are searched as stored: compressed, encrypted or packed regions and data built at run time are not seen, so no match is not proof of absence.",
     "Los bytes se buscan tal como están guardados: lo comprimido no se ve, así que «sin coincidencias» en un PDF crudo no prueba ausencia (por eso se buscó también en los flujos descomprimidos)."),
    ("The file's bytes are searched as stored: compressed, encrypted or packed regions and data built at run time are not seen, so no match is not proof of absence.",
     "Los bytes se buscan tal como están guardados: lo comprimido no se ve, así que «sin coincidencias» en un PDF crudo no prueba ausencia (por eso se buscó también en los flujos descomprimidos)."),
    ("The file is read as text as it is stored: nothing is run, rendered or formatted, and text a program builds or downloads while it runs isn&#39;t here.",
     "El archivo se lee como texto tal como está guardado: no se ejecuta ni se dibuja nada."),
]
TABLA = [("<th>Confidence</th>", "<th>Confianza</th>"), ("<th>Operation</th>", "<th>Operación</th>"),
         ("<th>Summary</th>", "<th>Resumen</th>")]


def regex_comunes(s):
    s = re.sub(r"; showing (\d+) from #\d+\.", r"; se muestran \1.", s)
    s = re.sub(r"(\d+) match\(es\) for ([\w +]+?) in ([^;<\n]+?)(; showing (\d+) from #(\d+))?\.",
               lambda m: "%s coincidencia(s) (%s) en %s%s." % (m.group(1), m.group(2), m.group(3),
                                                                 "; se muestran %s" % m.group(5) if m.group(4) else ""), s)
    s = re.sub(r"lines (\d+)–(\d+) of (\d+) \(UTF-8\)", r"líneas \1–\2 de \3 (UTF-8)", s)
    s = re.sub(r"holds (\d+) files in (\d+) entries; (\d+) nested container\(s\)", r"contiene \1 archivos; \3 contenedores anidados", s)
    s = s.replace("isn't a format we recognise yet.", "no es un formato que la app reconozca todavía.")
    s = s.replace("isn&#39;t a format we recognise yet.", "no es un formato que la app reconozca todavía.")
    s = s.replace("is a ZIP archive.", "es un archivo ZIP.")
    s = s.replace("is a text file (a script, notes or settings).", "es un archivo de texto.")
    s = s.replace("(unknown)", "(desconocido)").replace("(text)", "(texto)")
    return s


def md():
    s = open(T + r"\trabajo\informe_app.md", encoding="utf-8").read()
    for a, b in COMUN + VARIANTES:
        s = s.replace(a, b)
    s = regex_comunes(s)
    filas = "\n".join("| %s | %s | %s | %s |" % r for r in RESUMEN)
    bloque = ("## Resumen por archivo\n\n| Archivo | Riesgo al compartir | Qué filtra | Qué hacer antes de enviarlo |\n"
              "|---|---|---|---|\n" + filas + "\n\n")
    s = s.replace("## Qué se revisó", bloque + "## Qué se revisó", 1)
    s = s.replace("## Cómo se hizo\n", "## Cómo se hizo\n\n- Herramienta: Craft Anything (CLI) — `triage`, `native-bytes-find`, `core-archive-show`, "
                  "`core-text-read`, `core-brief-write`, `core-plan-update`, `core-finding-record`, `core-unknown-add`, "
                  "`core-handoff-write` y `report`, con el proyecto `auditoria.cany`.\n- Verificación cruzada de solo lectura: pymupdf "
                  "(campos, fuentes, imágenes, anotaciones), zlib (flujos de las dos revisiones del BJ-7 volcados a "
                  "`trabajo/bj7_flujos.txt`) y openssl (firma CMS). Sus salidas se registraron como evidencia con `core-text-read`.\n", 1)
    open(T + "\\Auditoría de entregables.md", "w", encoding="utf-8").write(s)


def htm():
    s = open(T + r"\trabajo\informe_app.html", encoding="utf-8").read()
    s = s.replace('<html lang="en">', '<html lang="es-AR">')
    for a, b in COMUN + VARIANTES + TABLA:
        s = s.replace(a, b)
    s = regex_comunes(s)
    color = {"Alta": "#b3261e", "Media": "#b26a00", "Baja": "#1f8a4c"}
    filas = "\n".join(
        '<tr><td><strong>%s</strong></td><td><span class="conf" style="background:%s;margin:0">%s</span></td><td>%s</td><td>%s</td></tr>'
        % (html.escape(a), color[r], r, html.escape(q), html.escape(h)) for a, r, q, h in RESUMEN)
    bloque = ('<h2>Resumen por archivo</h2>\n<table>\n<tr><th>Archivo</th><th>Riesgo</th><th>Qué filtra</th>'
              '<th>Qué hacer antes de enviarlo</th></tr>\n' + filas + "\n</table>\n")
    s = s.replace("<h2>Qué se revisó</h2>", bloque + "<h2>Qué se revisó</h2>", 1)
    s = s.replace("<h2>Cómo se hizo</h2>\n<ul>", "<h2>Cómo se hizo</h2>\n<ul>\n<li><strong>Herramienta:</strong> Craft Anything (CLI): "
                  "<code>triage</code>, <code>native-bytes-find</code>, <code>core-archive-show</code>, <code>core-text-read</code>, "
                  "<code>core-finding-record</code>, <code>core-unknown-add</code> y <code>report</code>, con el proyecto "
                  "<code>auditoria.cany</code>.</li>\n<li><strong>Verificación cruzada (solo lectura):</strong> pymupdf, zlib "
                  "(flujos de las dos revisiones del BJ-7) y openssl (firma CMS); sus salidas quedaron como evidencia.</li>", 1)
    # que cada hallazgo no sea un único título enorme: rótulo como título, texto como párrafo
    s = re.sub(r'<h3>\[([^\]]+)\] (.*?) <span class="conf"(.*?)</span></h3>',
               lambda m: '<h3>%s <span class="conf"%s</span></h3>\n<p>%s</p>' % (m.group(1), m.group(3),
                         m.group(2).replace("Recomendación:", "<br><strong>Recomendación:</strong>")), s, flags=re.S)
    open(T + "\\Auditoría de entregables.html", "w", encoding="utf-8").write(s)


md()
htm()
print("ok")
