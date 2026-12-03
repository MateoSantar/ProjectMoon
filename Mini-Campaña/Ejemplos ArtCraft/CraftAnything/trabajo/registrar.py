"""Carga en el proyecto de Craft Anything el plan, los hallazgos, las preguntas abiertas y el traspaso."""
import json, subprocess, os, sys

CLI = r"C:\Program Files\Craft Anything\craft-anything-cli.exe"
PROJ = r"C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\auditoria.cany"
TMP = r"C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\_param.json"

E = {
    "eof": "ev_dfca53c49ef8ed9bda4e6cd6916234f7a58c71be09da372936eba372b7abf2fd",
    "bj_byterange": "ev_4afd28be01a05df728c5e2369f80869c685923f88906f1e5735059fb70ecd462",
    "bj_js": "ev_ce5001c5f742047abccb4d60012bc5d0f1cdcea04338ac399231c412bbea6f1a",
    "bj_acroform": "ev_d310c253e247236ec00f93b345166036f7e5efef7a4b3c725ca33e04e4ff5b6c",
    "bj_raw_mp": "ev_711b85f8d5e1244b39f08650be4451ecf3d93c8064bfda51c7388a0a2fb2207e",
    "bj_dec_mp0417": "ev_6f8ff913d44958224466bc64b2677ada1421e1305036f3a1480b47631e98fb02",
    "bj_dec_mp0522": "ev_96d2a5c5f920514b9bf1889ffcf791bfa70f9e0e26414bc723058627a9783028",
    "bj_dec_excep": "ev_ef00dd1825a770010424267bd4ffda00febcc553a86cd9e727f75cfa9ca94584",
    "bj_dec_reservado": "ev_4c3782998c3cbf4ec4288eaa989410115bb9acd76f7648ce40e2212255cadf3a",
    "bj_afmake": "ev_d3fb9893c481c1d322adc71e3cd0880e5f2750f1391bec88b85638398a07d638",
    "bj_afsimple": "ev_4e29186647f23451c4e183f58ae1043539e124a04952c21b66b40cb38d982362",
    "bj_openssl": "ev_9994148186a1dcc0be8ae995c0061fa0a4abbca1361a30c88190dca95dfdb5cb",
    "insp1": "ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45",
    "insp2a": "ev_6250293d4fcc67a61f1592bf476f0095255de4bf6b9129873eb27a28582bcde3",
    "insp2b": "ev_d9f486e61fc83a9f997940aa6e2253c13474e3768f71925aba0ef9ccb53a3902",
    "extra": "ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc",
    "dx_inv": "ev_24e3533d690b20c6898e3d79d85b70b77eeac5af6033735fadd9fafcc5613833",
    "dx_core": "ev_27468c516d168a38b8673db36db6858be2500bb571891c568492f8ef3bcebf06",
    "dx_custom": "ev_d000410002d73c47c3cf278284cc50cf1968d7d5e86a268025b832c098d93c3e",
    "dx_comments": "ev_52b1d0f45dd87bc55d4f9a03d22b0af8eba639231c62c62f5a69777be01bf832",
    "dx_deltext": "ev_72e4842e4affde9560fe9f63901d57289c800565625294ea432e65deb54dd0d3",
    "dx_ins": "ev_377fd69faaa5c48a4749289a928f5fb037a398ac82bbec096dd1d55ac0d5f56e",
    "dx_del": "ev_bdc07c14614c1ed1cffae80bb5651e535cda2027353d455851f83a7cf29f785f",
    "dx_author": "ev_344f569118e34a0e127799dd01f6007ef46f2d08ccf5cf4c42fbab02374007a1",
    "dx_anchor": "ev_6a1fbe9d6f8384be53322432f3164afab9c21c3653ae72294f9916cf7e1c9781",
    "ho_font": "ev_dcd139eb457e80311f9f056c108fc923f7b4dff2950160e0360b0df243ea8131",
    "ho_img": "ev_38cc7e4391f792836cb68350ecdfba44b9c60212ddfe5ed321d8568a84998aa9",
    "ho_dct": "ev_ac63f18155e963cb3707c310a1e89dc27d41e0f1b0d687839ca441193e0313cb",
    "ho_js": "ev_7f4ce28bb3e3154ab65e7485c0ff1e27c000d199a6fc0113f07aaa79098e40b1",
    "ho_author": "ev_081b5ac4b5c29a7747eeba6f7e2f151bbb24fb7ac150df018882cb7b90f16ecd",
    "ho_annots": "ev_39759547b4367eb7e59b6aa93636521e92aca8816ccee1f351e8903aabfd58c5",
    "ho_dc": "ev_8024fcd9153f5a418d71b77e2885deeba9e06408892a4513a446c1e1508be148",
    "sv_read": "ev_8c99122b909e619140d7a83f0e52df62b97e5f6b1bc788acfe720b4446fa7c27",
    "sv_font": "ev_7baa22923c64874186bffdcdacf4b5a271e9a527c350458f79054f5274a9677f",
    "sv_fontface": "ev_18f2bb58cbd9ddb7abac7741321070bdd002e32aea7ccf9562dd62242f531a2a",
    "sv_image": "ev_7fed6fc834953615ecfa99303d6eb16d73b2c95da17874acf23e77910e2e5361",
    "sv_script": "ev_6445ca88da139864a514de2dc193aadd931dabbe1e26ecf3835434f2bdf5eb09",
    "sv_meta": "ev_b7018351430ecd2d018d1fd2814be375717ba6aea0fcafdc9e9f467e512756cc",
    "sv_comment": "ev_d27f2934d3465f4fcba1ac67da4f935e0532b7b865346e3b5bcf0c993d0e4e8e",
    "sv_vc": "ev_85b313abcb3bf5bfab0c1404376d6a0e9169471ac65547e29ae58961f469d2f4",
    "sv_title": "ev_9809791ff4a5d3601d53ca4926cc25776884c4545624f02ccf677e4b46defe5a",
}


def run(tool, params):
    with open(TMP, "w", encoding="utf-8") as f:
        json.dump(params, f, ensure_ascii=False)
    r = subprocess.run([CLI, "--project", PROJ, tool, "@" + TMP, "--output-format", "json"],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        print("ERROR", tool, r.stdout[:400], r.stderr[:400])
        sys.exit(1)
    j = json.loads(r.stdout)
    print(tool, "ok", (j.get("summary") or "")[:110])
    return j


F = [
    # BJ-7
    ("[BJ-7 · redacción] La redacción del inciso 8.2 es real: el texto original («Nómina de excepciones vigentes», "
     "expedientes MP-0417 y MP-0522) no aparece en los bytes crudos ni en ninguno de los 193 flujos descomprimidos de las dos "
     "revisiones; en su lugar solo queda el rótulo «RESERVADO · BLACK JUDGE · INCISO 8.2». "
     "Recomendación: se puede compartir; no hace falta repetir la redacción.",
     "observed", ["bj_raw_mp", "bj_dec_mp0417", "bj_dec_mp0522", "bj_dec_excep", "bj_dec_reservado"]),
    ("[BJ-7 · revisiones] El PDF tiene dos revisiones (dos marcas %%EOF): la primera termina en el byte 1.825.553, que coincide "
     "con el tamaño de «BJ-7 en blanco.pdf»; la segunda agrega el relleno, los comentarios y la firma. Cualquiera puede extraer "
     "la versión en blanco, que no contiene nada sensible. Recomendación: aceptable; si se quiere un archivo de una sola "
     "revisión, guardar «como copia» antes de firmar.",
     "observed", ["eof", "extra"]),
    ("[BJ-7 · JavaScript] Tiene JavaScript solo en los campos: 9 acciones /JavaScript; cálculo en «importe_balas» "
     "(balas × arancel_bala con AFMakeNumber) y en «total» (AFSimple_Calculate SUM de importe_balas y permiso_anual), más "
     "formato y validación de tecleo en 5 campos numéricos. No hay JavaScript a nivel documento ni acciones al abrir "
     "(OpenAction solo ajusta la vista). Recomendación: inofensivo; si se distribuye a lectores sin JS, los totales ya "
     "quedaron con su apariencia guardada (60.000 y 360.000 ahn).",
     "observed", ["bj_js", "bj_afmake", "bj_afsimple", "insp1"]),
    ("[BJ-7 · campos] El formulario lleva 23 campos (AcroForm) con datos personales extraíbles como datos, no solo como "
     "imagen: nombre (Irupé Santoro), licencia LF-12-004417, grado, oficina, n.º de serie del arma TQ-7-22081, taller, fecha y "
     "lugar. Los campos no quedan bloqueados. Recomendación: es el propósito del formulario; para material de jugadores "
     "usar «BJ-7 en blanco.pdf» o aplanar los campos en una copia.",
     "observed", ["bj_acroform", "insp1"]),
    ("[BJ-7 · comentarios] Quedaron dos anotaciones internas firmadas por «Mesa de Portación» en la página 1: una nota "
     "«Verificado: 12 balas × 5.000 ahn = 60.000 ahn; más el permiso anual…» y un subrayado «Cotejar el grado con el Registro "
     "antes de sellar.». Están dentro de la parte firmada: quitarlas ahora invalida la firma. Recomendación: borrar o aplanar "
     "los comentarios de revisión ANTES de firmar y volver a firmar.",
     "observed", ["insp1", "insp2a"]),
    ("[BJ-7 · firma] La firma es CMS desprendida (ETSI.CAdES.detached, SHA-256 con RSA) y es íntegra: openssl verifica el "
     "contenido y el ByteRange [0 1848614 1866824 18876] cubre hasta el último byte, así que nada se agregó después de firmar. "
     "El certificado es autofirmado (C=AR, O=Oficina Cardo Negro, OU=Fixer grado 6, CN=Irupé Santoro; vigente del "
     "2026-12-02 al 2027-12-02), por eso un lector lo marcará «identidad desconocida». No hay certificación DocMDP ni /Lock. "
     "Recomendación: suficiente para la mesa de juego; no presentarla como firma válida fuera de ella.",
     "observed", ["bj_openssl", "bj_byterange", "insp2a", "extra"]),
    ("[BJ-7 · metadatos] Título, autor («Black Judge · Registro de Fixers»), asunto y palabras clave son descriptivos y del "
     "mundo de juego; Creator y Producer vacíos y sin XMP. La fecha de modificación incluye el huso horario -03:00 y el "
     "diccionario de firma nombra la app (Prop_Build PdfCraft). Recomendación: nada crítico; el huso horario revela la zona "
     "del autor.",
     "observed", ["insp1", "insp2a"]),
    ("[BJ-7 · peso] Una sola imagen sin pérdida de 1024×1024 (1,75 MB, 92,5 % del archivo) se muestra en 68×68 pt (≈1084 ppi). "
     "Las fuentes son las estándar no incrustadas (Helvetica, Courier, Times), lo normal en formularios. Recomendación: "
     "reducir esa imagen a ~300 ppi (≈280 px) en el original antes de rellenar y firmar: el archivo bajaría a unos 150 KB.",
     "derived", ["extra", "insp1"]),
    # DOCX
    ("[Contrato CF-12 · control de cambios] El .docx tiene control de cambios sin aceptar de «Asesoría legal de Light House»: "
     "dos borrados («, incluido lo que le da vergüenza» y «diez (10)») y dos inserciones («cinco (5)» y «El Cliente recibe el "
     "informe aunque no lo haya pedido.»). El texto borrado sigue en word/document.xml y cualquiera lo ve activando las marcas. "
     "Recomendación: aceptar o rechazar todos los cambios antes de enviarlo.",
     "observed", ["dx_deltext", "dx_ins", "dx_del", "dx_author", "extra"]),
    ("[Contrato CF-12 · comentarios] Hay 4 comentarios internos (3 de «Asesoría legal de Light House» y una respuesta de "
     "«Dirección de Light House») anclados en «2 % semanal», «pagar en término;» y «siete (7) años». Revelan la estrategia de "
     "la oficina: «En la revisión anterior figuraba 3 % y el Registro lo observó», «los clientes lo leen y dejan de contar», "
     "«el plazo largo tranquiliza al cliente». Recomendación: quitar todos los comentarios antes de enviar el contrato "
     "(o mandar el PDF limpio «Contrato CF-12.pdf», nunca el «(con marcas)»).",
     "observed", ["dx_comments", "dx_anchor", "extra"]),
    ("[Contrato CF-12 · metadatos] Propiedades: autor «Light House — Oficina de fixers, Sector 12», último en modificar "
     "«WordCraft User», revisión 2, creado 2026-12-02 14:33:41Z y modificado 15:43:43Z, categoría «Modelos de contrato»; "
     "propiedades personalizadas Modelo=CF-12 y Revisión=4; aplicación WordCraft. No hay nombres reales de personas. "
     "Recomendación: aceptable; borrar las propiedades personalizadas si no se quiere mostrar el número de revisión interna.",
     "observed", ["dx_core", "dx_custom", "insp1"]),
    ("[Contrato CF-12 · contenido del paquete] El paquete tiene 24 partes: una imagen (sello, 323 KB), 3 encabezados, 3 pies, "
     "notas al pie y las partes de comentarios. Sin macros, sin vínculos externos y sin texto oculto. "
     "Recomendación: no hay más datos ocultos que los comentarios y las marcas.",
     "observed", ["dx_inv", "insp1", "extra"]),
    # Hoja del Once
    ("[La Hoja del Once · fuentes] Las 9 fuentes están incrustadas como subconjunto (TrueType/Type0): Source Sans 3 "
     "(Regular, Semibold, Bold), Source Serif 4 (Regular, Semibold, Italic), Impact, Bahnschrift y Georgia Bold. "
     "El PDF se ve igual en cualquier equipo. Recomendación: ninguna técnica; para distribución pública, confirmar que la "
     "licencia de Impact, Bahnschrift y Georgia (fuentes del sistema) permita incrustarlas.",
     "observed", ["ho_font", "insp1"]),
    ("[La Hoja del Once · peso] De 4,22 MB, 3,39 MB (80 %) son 6 imágenes; 4 están sin pérdida (FlateDecode): 1664×640 "
     "(1,17 MB, 305 ppi), 640×1536 (1,39 MB, 203 ppi), 579×746 (≈597 ppi) y 642×700 (≈752 ppi); solo dos usan JPEG "
     "(1216×832, 340 ppi). Recomendación: pasar las ilustraciones a JPEG calidad ~80 y bajar las dos pequeñas a 300 ppi; "
     "debería quedar por debajo de 1,5 MB, útil para el límite de ~7 MB del Drive y para teléfonos.",
     "derived", ["ho_img", "ho_dct", "insp1", "insp2b"]),
    ("[La Hoja del Once · datos ocultos] No se encontraron datos ocultos: sin anotaciones, sin JavaScript, sin autor, sin "
     "texto fuera de página ni invisible. Solo declara Creator/Producer «DesignCraft», título «La Hoja del Once» (también en "
     "XMP) y la fecha de creación 2026-12-02 15:45:47Z. Recomendación: lista para compartir.",
     "observed", ["ho_js", "ho_author", "ho_annots", "ho_dc", "insp1", "insp2b"]),
    # SVG
    ("[Mapa SVG · fuentes] Las fuentes NO están incrustadas: 132 elementos de texto vivo piden «Chakra Petch», «IBM Plex Sans» "
     "e «IBM Plex Mono» (con sans-serif/monospace de respaldo) y no hay @font-face. En un equipo sin esas fuentes, los rótulos "
     "cambian de forma y de ancho. Recomendación: para compartir, convertir el texto a contornos o mandar el PDF/PNG que ya "
     "existen junto al SVG.",
     "observed", ["sv_font", "sv_fontface", "insp2b"]),
    ("[Mapa SVG · datos ocultos] El SVG (94,7 KB, 132 textos, 28 trazados, filtros y degradados) está limpio: sin <metadata>, "
     "sin comentarios, sin <script>, sin imágenes incrustadas ni rutas locales. Solo tiene <title>mapa-nueva-ciudad</title> y "
     "27 atributos propios «data-vc-blend» del editor. Recomendación: listo para compartir en cuanto a datos ocultos.",
     "observed", ["sv_meta", "sv_comment", "sv_script", "sv_image", "sv_title", "sv_vc", "sv_read", "insp1"]),
]

if __name__ == "__main__":
    run("core-plan-update", {"steps": [
        {"title": "Triage de los cuatro archivos", "status": "done",
         "why": "Primer vistazo de Craft Anything: los PDF no se reconocen, el DOCX sale como ZIP y el SVG como texto"},
        {"title": "Búsquedas de bytes y lectura de partes", "status": "done",
         "why": "native_bytes_find, core_archive_show y core_text_read dejan evidencia con hash en el proyecto"},
        {"title": "Verificación independiente (pymupdf, zlib, openssl)", "status": "done",
         "why": "Craft Anything no abre PDF por dentro: los flujos comprimidos se volcaron a texto y se buscaron con la app"},
        {"title": "Hallazgos y recomendaciones", "status": "done", "why": "Uno por tema, con evidencia citada"},
        {"title": "Informe en Markdown y HTML", "status": "doing", "why": "core_report_write / report"},
    ]})
    for st, conf, ev in F:
        run("core-finding-record", {"statement": st, "confidence": conf, "evidence_ids": [E[k] for k in ev]})
    run("core-unknown-add", {"question": "¿Las licencias de Impact, Bahnschrift y Georgia permiten incrustarlas en un PDF que se distribuya?",
                             "domain": "La Hoja del Once", "severity": "low",
                             "probes": ["Leer el campo fsType de cada fuente instalada", "Revisar la licencia de las fuentes de Windows"],
                             "evidence_for": [E["ho_font"]]})
    run("core-unknown-add", {"question": "¿Los atributos data-vc-blend del SVG cambian cómo se ve el mapa fuera de VectorCraft?",
                             "domain": "Mapa SVG", "severity": "low",
                             "probes": ["Abrir el SVG en un navegador y compararlo con mapa-nueva-ciudad.png"],
                             "evidence_for": [E["sv_vc"]]})
    run("core-handoff-write", {"text": (
        "Auditoría terminada sobre 4 entregables. Lo urgente: el contrato CF-12 (.docx) lleva control de cambios sin aceptar y "
        "4 comentarios internos; el BJ-7 lleva 2 anotaciones de la Mesa de Portación dentro de la parte firmada. La redacción "
        "del 8.2 es real. Pendiente: licencias de fuentes de sistema en La Hoja del Once y render del SVG fuera del editor. "
        "Trampa: Craft Anything no reconoce PDF (triage = 'unknown') y los PDF comprimen sus objetos: una búsqueda de bytes "
        "sin resultados en el PDF crudo no prueba ausencia; buscar en trabajo/bj7_flujos.txt (flujos descomprimidos).")})
