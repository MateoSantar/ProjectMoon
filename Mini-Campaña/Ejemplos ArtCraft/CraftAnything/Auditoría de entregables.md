# Auditoría de entregables — qué filtra cada archivo antes de compartirlo

**Pregunta:** ¿Qué información filtra cada entregable propio (formulario PDF, contrato DOCX, hoja PDF maquetada y mapa SVG) si se comparte tal cual?

**Propósito:** Revisión de privacidad y calidad antes de compartir material propio de la campaña con los jugadores

**Terminado cuando:** Cada archivo tiene hallazgos con evidencia y una recomendación concreta antes de compartirlo

## Resumen por archivo

| Archivo | Riesgo al compartir | Qué filtra | Qué hacer antes de enviarlo |
|---|---|---|---|
| Contrato CF-12.docx | Alta | Control de cambios sin aceptar (texto borrado recuperable) y 4 comentarios internos de Asesoría legal y Dirección. | Aceptar o rechazar todos los cambios y quitar los comentarios antes de enviarlo; o mandar «Contrato CF-12.pdf» (nunca el «(con marcas)»). |
| BJ-7 rellenado.pdf | Media | Dos anotaciones internas de la «Mesa de Portación» dentro de la parte firmada; datos del solicitante en 23 campos; firma con certificado autofirmado. La redacción del 8.2 es real. | Borrar o aplanar los comentarios ANTES de firmar y volver a firmar; achicar la imagen de 1,75 MB. |
| la-hoja-del-once.pdf | Baja | Nada oculto; 9 fuentes incrustadas como subconjunto; 80 % del peso son imágenes sin pérdida. | Recomprimir las ilustraciones (JPEG ~80, máx. 300 ppi) para bajar de 4,2 MB. |
| mapa-nueva-ciudad.svg | Baja | Sin metadatos, scripts ni imágenes; las fuentes NO están incrustadas (132 textos vivos). | Convertir el texto a contornos o compartir el PDF/PNG. |

## Qué se revisó

- BJ-7 rellenado.pdf (desconocido)
- Contrato CF-12.docx (zip)
- bj7_flujos.txt (desconocido)
- comments.xml (texto)
- core.xml (texto)
- custom.xml (texto)
- document.xml (texto)
- extra.txt (texto)
- firma_openssl.txt (texto)
- inspeccion.txt (texto)
- inspeccion2.txt (texto)
- la-hoja-del-once.pdf (desconocido)
- mapa-nueva-ciudad.svg (texto)
- C:\Users\Pc\craft\out\ejemplos-artcraft\PdfCraft\BJ-7 rellenado.pdf
- C:\Users\Pc\craft\out\ejemplos-artcraft\WordCraft\Contrato CF-12.docx
- C:\Users\Pc\craft\out\ejemplos-artcraft\DesignCraft\la-hoja-del-once.pdf
- C:\Users\Pc\craft\out\ejemplos-artcraft\VectorCraft\mapa-nueva-ciudad.svg

## Hallazgos

### [BJ-7 · redacción] La redacción del inciso 8.2 es real: el texto original («Nómina de excepciones vigentes», expedientes MP-0417 y MP-0522) no aparece en los bytes crudos ni en ninguno de los 193 flujos descomprimidos de las dos revisiones; en su lugar solo queda el rótulo «RESERVADO · BLACK JUDGE · INCISO 8.2». Recomendación: se puede compartir; no hace falta repetir la redacción.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_711b85f8d5e1244b39f08650be4451ecf3d93c8064bfda51c7388a0a2fb2207e` — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf.
  - `ev_6f8ff913d44958224466bc64b2677ada1421e1305036f3a1480b47631e98fb02` — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt.
  - `ev_96d2a5c5f920514b9bf1889ffcf791bfa70f9e0e26414bc723058627a9783028` — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt.
  - `ev_ef00dd1825a770010424267bd4ffda00febcc553a86cd9e727f75cfa9ca94584` — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt.
  - `ev_4c3782998c3cbf4ec4288eaa989410115bb9acd76f7648ce40e2212255cadf3a` — 1 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 1. (file_offset=0x305982)

### [BJ-7 · revisiones] El PDF tiene dos revisiones (dos marcas %%EOF): la primera termina en el byte 1.825.553, que coincide con el tamaño de «BJ-7 en blanco.pdf»; la segunda agrega el relleno, los comentarios y la firma. Cualquiera puede extraer la versión en blanco, que no contiene nada sensible. Recomendación: aceptable; si se quiere un archivo de una sola revisión, guardar «como copia» antes de firmar.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_dfca53c49ef8ed9bda4e6cd6916234f7a58c71be09da372936eba372b7abf2fd` — 2 coincidencia(s) (utf8) en BJ-7 rellenado.pdf; se muestran 2. (file_offset=0x1bdb0c, file_offset=0x1cc5fe)
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)

### [BJ-7 · JavaScript] Tiene JavaScript solo en los campos: 9 acciones /JavaScript; cálculo en «importe_balas» (balas × arancel_bala con AFMakeNumber) y en «total» (AFSimple_Calculate SUM de importe_balas y permiso_anual), más formato y validación de tecleo en 5 campos numéricos. No hay JavaScript a nivel documento ni acciones al abrir (OpenAction solo ajusta la vista). Recomendación: inofensivo; si se distribuye a lectores sin JS, los totales ya quedaron con su apariencia guardada (60.000 y 360.000 ahn).

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_ce5001c5f742047abccb4d60012bc5d0f1cdcea04338ac399231c412bbea6f1a` — 9 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 9. (file_offset=0x1c098d, file_offset=0x1c09d0, file_offset=0x1c0a16, file_offset=0x1c0c5d, file_offset=0x1c0ca0, file_offset=0x1c0ce6, file_offset=0x1c0fc4, file_offset=0x1c1007)
  - `ev_d3fb9893c481c1d322adc71e3cd0880e5f2750f1391bec88b85638398a07d638` — 2 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 2. (file_offset=0x30ad0f, file_offset=0x30ad40)
  - `ev_4e29186647f23451c4e183f58ae1043539e124a04952c21b66b40cb38d982362` — 1 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 1. (file_offset=0x30b23a)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

### [BJ-7 · campos] El formulario lleva 23 campos (AcroForm) con datos personales extraíbles como datos, no solo como imagen: nombre (Irupé Santoro), licencia LF-12-004417, grado, oficina, n.º de serie del arma TQ-7-22081, taller, fecha y lugar. Los campos no quedan bloqueados. Recomendación: es el propósito del formulario; para material de jugadores usar «BJ-7 en blanco.pdf» o aplanar los campos en una copia.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_d310c253e247236ec00f93b345166036f7e5efef7a4b3c725ca33e04e4ff5b6c` — 1 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 1. (file_offset=0x1bdb36)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

### [BJ-7 · comentarios] Quedaron dos anotaciones internas firmadas por «Mesa de Portación» en la página 1: una nota «Verificado: 12 balas × 5.000 ahn = 60.000 ahn; más el permiso anual…» y un subrayado «Cotejar el grado con el Registro antes de sellar.». Están dentro de la parte firmada: quitarlas ahora invalida la firma. Recomendación: borrar o aplanar los comentarios de revisión ANTES de firmar y volver a firmar.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)
  - `ev_6250293d4fcc67a61f1592bf476f0095255de4bf6b9129873eb27a28582bcde3` — inspeccion2.txt: líneas 1–80 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)

### [BJ-7 · firma] La firma es CMS desprendida (ETSI.CAdES.detached, SHA-256 con RSA) y es íntegra: openssl verifica el contenido y el ByteRange [0 1848614 1866824 18876] cubre hasta el último byte, así que nada se agregó después de firmar. El certificado es autofirmado (C=AR, O=Oficina Cardo Negro, OU=Fixer grado 6, CN=Irupé Santoro; vigente del 2026-12-02 al 2027-12-02), por eso un lector lo marcará «identidad desconocida». No hay certificación DocMDP ni /Lock. Recomendación: suficiente para la mesa de juego; no presentarla como firma válida fuera de ella.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_9994148186a1dcc0be8ae995c0061fa0a4abbca1361a30c88190dca95dfdb5cb` — firma_openssl.txt: líneas 1–11 de 11 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\firma_openssl.txt)
  - `ev_4afd28be01a05df728c5e2369f80869c685923f88906f1e5735059fb70ecd462` — 1 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 1. (file_offset=0x1c34ed)
  - `ev_6250293d4fcc67a61f1592bf476f0095255de4bf6b9129873eb27a28582bcde3` — inspeccion2.txt: líneas 1–80 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)

### [BJ-7 · metadatos] Título, autor («Black Judge · Registro de Fixers»), asunto y palabras clave son descriptivos y del mundo de juego; Creator y Producer vacíos y sin XMP. La fecha de modificación incluye el huso horario -03:00 y el diccionario de firma nombra la app (Prop_Build PdfCraft). Recomendación: nada crítico; el huso horario revela la zona del autor.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)
  - `ev_6250293d4fcc67a61f1592bf476f0095255de4bf6b9129873eb27a28582bcde3` — inspeccion2.txt: líneas 1–80 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)

### [BJ-7 · peso] Una sola imagen sin pérdida de 1024×1024 (1,75 MB, 92,5 % del archivo) se muestra en 68×68 pt (≈1084 ppi). Las fuentes son las estándar no incrustadas (Helvetica, Courier, Times), lo normal en formularios. Recomendación: reducir esa imagen a ~300 ppi (≈280 px) en el original antes de rellenar y firmar: el archivo bajaría a unos 150 KB.

- **Confianza:** Deducido (derivado)
- **Evidencia:**
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

### [Contrato CF-12 · control de cambios] El .docx tiene control de cambios sin aceptar de «Asesoría legal de Light House»: dos borrados («, incluido lo que le da vergüenza» y «diez (10)») y dos inserciones («cinco (5)» y «El Cliente recibe el informe aunque no lo haya pedido.»). El texto borrado sigue en word/document.xml y cualquiera lo ve activando las marcas. Recomendación: aceptar o rechazar todos los cambios antes de enviarlo.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_72e4842e4affde9560fe9f63901d57289c800565625294ea432e65deb54dd0d3` — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (file_offset=0xa25c, file_offset=0xb443)
  - `ev_377fd69faaa5c48a4749289a928f5fb037a398ac82bbec096dd1d55ac0d5f56e` — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (file_offset=0xb306, file_offset=0xce38)
  - `ev_bdc07c14614c1ed1cffae80bb5651e535cda2027353d455851f83a7cf29f785f` — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (file_offset=0xa1d9, file_offset=0xb3c0)
  - `ev_344f569118e34a0e127799dd01f6007ef46f2d08ccf5cf4c42fbab02374007a1` — 4 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 4. (file_offset=0xa1e9, file_offset=0xb316, file_offset=0xb3d0, file_offset=0xce48)
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)

### [Contrato CF-12 · comentarios] Hay 4 comentarios internos (3 de «Asesoría legal de Light House» y una respuesta de «Dirección de Light House») anclados en «2 % semanal», «pagar en término;» y «siete (7) años». Revelan la estrategia de la oficina: «En la revisión anterior figuraba 3 % y el Registro lo observó», «los clientes lo leen y dejan de contar», «el plazo largo tranquiliza al cliente». Recomendación: quitar todos los comentarios antes de enviar el contrato (o mandar el PDF limpio «Contrato CF-12.pdf», nunca el «(con marcas)»).

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_52b1d0f45dd87bc55d4f9a03d22b0af8eba639231c62c62f5a69777be01bf832` — comments.xml: líneas 1–2 de 2 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\docx\word\comments.xml)
  - `ev_6a1fbe9d6f8384be53322432f3164afab9c21c3653ae72294f9916cf7e1c9781` — 3 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 3. (file_offset=0x95a2, file_offset=0xa367, file_offset=0xc510)
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)

### [Contrato CF-12 · metadatos] Propiedades: autor «Light House — Oficina de fixers, Sector 12», último en modificar «WordCraft User», revisión 2, creado 2026-12-02 14:33:41Z y modificado 15:43:43Z, categoría «Modelos de contrato»; propiedades personalizadas Modelo=CF-12 y Revisión=4; aplicación WordCraft. No hay nombres reales de personas. Recomendación: aceptable; borrar las propiedades personalizadas si no se quiere mostrar el número de revisión interna.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_27468c516d168a38b8673db36db6858be2500bb571891c568492f8ef3bcebf06` — core.xml: líneas 1–2 de 2 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\docx\docProps\core.xml)
  - `ev_d000410002d73c47c3cf278284cc50cf1968d7d5e86a268025b832c098d93c3e` — custom.xml: líneas 1–2 de 2 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\docx\docProps\custom.xml)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

### [Contrato CF-12 · contenido del paquete] El paquete tiene 24 partes: una imagen (sello, 323 KB), 3 encabezados, 3 pies, notas al pie y las partes de comentarios. Sin macros, sin vínculos externos y sin texto oculto. Recomendación: no hay más datos ocultos que los comentarios y las marcas.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_24e3533d690b20c6898e3d79d85b70b77eeac5af6033735fadd9fafcc5613833` — Contrato CF-12.docx (zip) contiene 24 archivos; 0 contenedores anidados. (path=C:\Users\Pc\craft\out\ejemplos-artcraft\WordCraft\Contrato CF-12.docx)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)
  - `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` — extra.txt: líneas 1–13 de 13 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\extra.txt)

### [La Hoja del Once · fuentes] Las 9 fuentes están incrustadas como subconjunto (TrueType/Type0): Source Sans 3 (Regular, Semibold, Bold), Source Serif 4 (Regular, Semibold, Italic), Impact, Bahnschrift y Georgia Bold. El PDF se ve igual en cualquier equipo. Recomendación: ninguna técnica; para distribución pública, confirmar que la licencia de Impact, Bahnschrift y Georgia (fuentes del sistema) permita incrustarlas.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_dcd139eb457e80311f9f056c108fc923f7b4dff2950160e0360b0df243ea8131` — 9 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 9. (file_offset=0x702, file_offset=0x9f2, file_offset=0xd5a, file_offset=0x136f, file_offset=0x17f7, file_offset=0x1bef, file_offset=0x20ca, file_offset=0x2426)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

### [La Hoja del Once · peso] De 4,22 MB, 3,39 MB (80 %) son 6 imágenes; 4 están sin pérdida (FlateDecode): 1664×640 (1,17 MB, 305 ppi), 640×1536 (1,39 MB, 203 ppi), 579×746 (≈597 ppi) y 642×700 (≈752 ppi); solo dos usan JPEG (1216×832, 340 ppi). Recomendación: pasar las ilustraciones a JPEG calidad ~80 y bajar las dos pequeñas a 300 ppi; debería quedar por debajo de 1,5 MB, útil para el límite de ~7 MB del Drive y para teléfonos.

- **Confianza:** Deducido (derivado)
- **Evidencia:**
  - `ev_38cc7e4391f792836cb68350ecdfba44b9c60212ddfe5ed321d8568a84998aa9` — 6 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 6. (file_offset=0x19784, file_offset=0x13639e, file_offset=0x1682bc, file_offset=0x188a40, file_offset=0x1c46f3, file_offset=0x200097)
  - `ev_ac63f18155e963cb3707c310a1e89dc27d41e0f1b0d687839ca441193e0313cb` — 2 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 2. (file_offset=0x1363b3, file_offset=0x188a55)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)
  - `ev_d9f486e61fc83a9f997940aa6e2253c13474e3768f71925aba0ef9ccb53a3902` — inspeccion2.txt: líneas 81–230 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)

### [La Hoja del Once · datos ocultos] No se encontraron datos ocultos: sin anotaciones, sin JavaScript, sin autor, sin texto fuera de página ni invisible. Solo declara Creator/Producer «DesignCraft», título «La Hoja del Once» (también en XMP) y la fecha de creación 2026-12-02 15:45:47Z. Recomendación: lista para compartir.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_7f4ce28bb3e3154ab65e7485c0ff1e27c000d199a6fc0113f07aaa79098e40b1` — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf.
  - `ev_081b5ac4b5c29a7747eeba6f7e2f151bbb24fb7ac150df018882cb7b90f16ecd` — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf.
  - `ev_39759547b4367eb7e59b6aa93636521e92aca8816ccee1f351e8903aabfd58c5` — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf.
  - `ev_8024fcd9153f5a418d71b77e2885deeba9e06408892a4513a446c1e1508be148` — 4 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 4. (file_offset=0x354ce9, file_offset=0x354cff, file_offset=0x354fa9, file_offset=0x354fd4)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)
  - `ev_d9f486e61fc83a9f997940aa6e2253c13474e3768f71925aba0ef9ccb53a3902` — inspeccion2.txt: líneas 81–230 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)

### [Mapa SVG · fuentes] Las fuentes NO están incrustadas: 132 elementos de texto vivo piden «Chakra Petch», «IBM Plex Sans» e «IBM Plex Mono» (con sans-serif/monospace de respaldo) y no hay @font-face. En un equipo sin esas fuentes, los rótulos cambian de forma y de ancho. Recomendación: para compartir, convertir el texto a contornos o mandar el PDF/PNG que ya existen junto al SVG.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_7baa22923c64874186bffdcdacf4b5a271e9a527c350458f79054f5274a9677f` — 132 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 100. (file_offset=0xc301, file_offset=0xc3e0, file_offset=0xc4cd, file_offset=0xc5c2, file_offset=0xc6a3, file_offset=0xc792, file_offset=0xc88b, file_offset=0xc96d)
  - `ev_18f2bb58cbd9ddb7abac7741321070bdd002e32aea7ccf9562dd62242f531a2a` — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg.
  - `ev_d9f486e61fc83a9f997940aa6e2253c13474e3768f71925aba0ef9ccb53a3902` — inspeccion2.txt: líneas 81–230 de 230 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion2.txt)

### [Mapa SVG · datos ocultos] El SVG (94,7 KB, 132 textos, 28 trazados, filtros y degradados) está limpio: sin <metadata>, sin comentarios, sin <script>, sin imágenes incrustadas ni rutas locales. Solo tiene <title>mapa-nueva-ciudad</title> y 27 atributos propios «data-vc-blend» del editor. Recomendación: listo para compartir en cuanto a datos ocultos.

- **Confianza:** Visto (observado)
- **Evidencia:**
  - `ev_b7018351430ecd2d018d1fd2814be375717ba6aea0fcafdc9e9f467e512756cc` — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg.
  - `ev_d27f2934d3465f4fcba1ac67da4f935e0532b7b865346e3b5bcf0c993d0e4e8e` — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg.
  - `ev_6445ca88da139864a514de2dc193aadd931dabbe1e26ecf3835434f2bdf5eb09` — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg.
  - `ev_7fed6fc834953615ecfa99303d6eb16d73b2c95da17874acf23e77910e2e5361` — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg.
  - `ev_9809791ff4a5d3601d53ca4926cc25776884c4545624f02ccf677e4b46defe5a` — 1 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 1. (file_offset=0x5202)
  - `ev_85b313abcb3bf5bfab0c1404376d6a0e9169471ac65547e29ae58961f469d2f4` — 27 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 27. (file_offset=0x22d, file_offset=0x52d, file_offset=0x7dc, file_offset=0xa89, file_offset=0xd38, file_offset=0xfe7, file_offset=0x1294, file_offset=0x1543)
  - `ev_8c99122b909e619140d7a83f0e52df62b97e5f6b1bc788acfe720b4446fa7c27` — mapa-nueva-ciudad.svg: líneas 1–40 de 439 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\VectorCraft\mapa-nueva-ciudad.svg)
  - `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (path=C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo\inspeccion.txt)

## Preguntas abiertas

- ¿Los atributos data-vc-blend del SVG cambian cómo se ve el mapa fuera de VectorCraft? _(gravedad baja, abierta)_
  - lo resolvería: Abrir el SVG en un navegador y compararlo con mapa-nueva-ciudad.png
- ¿Las licencias de Impact, Bahnschrift y Georgia permiten incrustarlas en un PDF que se distribuya? _(gravedad baja, abierta)_
  - lo resolvería: Leer el campo fsType de cada fuente instalada
  - lo resolvería: Revisar la licencia de las fuentes de Windows

## Cómo se hizo

- Herramienta: Craft Anything (CLI) — `triage`, `native-bytes-find`, `core-archive-show`, `core-text-read`, `core-brief-write`, `core-plan-update`, `core-finding-record`, `core-unknown-add`, `core-handoff-write` y `report`, con el proyecto `auditoria.cany`.
- Verificación cruzada de solo lectura: pymupdf (campos, fuentes, imágenes, anotaciones), zlib (flujos de las dos revisiones del BJ-7 volcados a `trabajo/bj7_flujos.txt`) y openssl (firma CMS). Sus salidas se registraron como evidencia con `core-text-read`.

- **Modo:** Profundo (se pudo leer el contenido de los archivos)
- **Motores:** motor propio (sin motores externos)
- **Limitaciones:**
  - Las imágenes de disco, instaladores y tarballs comprimidos se listan como un solo archivo, sin abrirlos.
  - El archivo se lee como texto tal como está guardado: no se ejecuta ni se dibuja nada.
  - Los bytes se buscan tal como están guardados: lo comprimido no se ve, así que «sin coincidencias» en un PDF crudo no prueba ausencia (por eso se buscó también en los flujos descomprimidos).
  - Como no son programas, las coincidencias se ubican solo por desplazamiento en el archivo.
  - el tipo se detecta por los primeros bytes y, si hay empate, por el nombre: los PDF quedaron como «desconocido»

## Traspaso

Auditoría terminada sobre 4 entregables. Lo urgente: el contrato CF-12 (.docx) lleva control de cambios sin aceptar y 4 comentarios internos; el BJ-7 lleva 2 anotaciones de la Mesa de Portación dentro de la parte firmada. La redacción del 8.2 es real. Pendiente: licencias de fuentes de sistema en La Hoja del Once y render del SVG fuera del editor. Trampa: Craft Anything no reconoce PDF (triage = 'unknown') y los PDF comprimen sus objetos: una búsqueda de bytes sin resultados en el PDF crudo no prueba ausencia; buscar en trabajo/bj7_flujos.txt (flujos descomprimidos).

## Registro de evidencias

- `ev_4945d2006332af3d3419a4015ed924dae2ced1f667bd496b9a1683cd3d344564` **core_target_triage** — BJ-7 rellenado.pdf no es un formato que la app reconozca todavía. (suposición)
- `ev_951e31cf2b32c7c9be14addcd917ce1dab89900352e17f0a54fcd1644c288fb4` **core_target_triage** — Contrato CF-12.docx es un archivo ZIP. (suposición)
- `ev_82b65ebda32d0d711fa2b96e1588d3c89f72694df7ac85bfeb662e499e61f954` **core_target_triage** — la-hoja-del-once.pdf no es un formato que la app reconozca todavía. (suposición)
- `ev_971e8126f0b848a8117cf80eefc273202963c0d221331c785c8ca00396425718` **core_target_triage** — mapa-nueva-ciudad.svg es un archivo de texto. (suposición)
- `ev_dfca53c49ef8ed9bda4e6cd6916234f7a58c71be09da372936eba372b7abf2fd` **native_bytes_find** — 2 coincidencia(s) (utf8) en BJ-7 rellenado.pdf; se muestran 2. (visto)
- `ev_4afd28be01a05df728c5e2369f80869c685923f88906f1e5735059fb70ecd462` **native_bytes_find** — 1 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 1. (visto)
- `ev_c43ac34da5d2d0602af0a249dfb827625872638d54190cbc0dd100b9da0ee3fb` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf. (visto)
- `ev_ce5001c5f742047abccb4d60012bc5d0f1cdcea04338ac399231c412bbea6f1a` **native_bytes_find** — 9 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 9. (visto)
- `ev_d310c253e247236ec00f93b345166036f7e5efef7a4b3c725ca33e04e4ff5b6c` **native_bytes_find** — 1 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf; se muestran 1. (visto)
- `ev_60f8bea4154549b380a21ada2ae21a87aaa3f363d3ae6287efa784be5a7440f2` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf. (visto)
- `ev_af9405d244f1990cf669accf16d288ea3072110e23212fdd83c58fcd598530e1` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf. (visto)
- `ev_1a68d838a42fea998ccab1db740db847edfbb4d6f23f29d4703d7904e7f6e894` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf. (visto)
- `ev_711b85f8d5e1244b39f08650be4451ecf3d93c8064bfda51c7388a0a2fb2207e` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en BJ-7 rellenado.pdf. (visto)
- `ev_6f8ff913d44958224466bc64b2677ada1421e1305036f3a1480b47631e98fb02` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt. (visto)
- `ev_96d2a5c5f920514b9bf1889ffcf791bfa70f9e0e26414bc723058627a9783028` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt. (visto)
- `ev_ef00dd1825a770010424267bd4ffda00febcc553a86cd9e727f75cfa9ca94584` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt. (visto)
- `ev_4c3782998c3cbf4ec4288eaa989410115bb9acd76f7648ce40e2212255cadf3a` **native_bytes_find** — 1 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 1. (visto)
- `ev_d3fb9893c481c1d322adc71e3cd0880e5f2750f1391bec88b85638398a07d638` **native_bytes_find** — 2 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 2. (visto)
- `ev_4e29186647f23451c4e183f58ae1043539e124a04952c21b66b40cb38d982362` **native_bytes_find** — 1 coincidencia(s) (utf8 + utf16le) en bj7_flujos.txt; se muestran 1. (visto)
- `ev_9994148186a1dcc0be8ae995c0061fa0a4abbca1361a30c88190dca95dfdb5cb` **core_text_read** — firma_openssl.txt: líneas 1–11 de 11 (UTF-8). (visto)
- `ev_4d0173e811ef76cc4e3a2af69fff792a55d33d844bcf005c32462ab9d4c08a45` **core_text_read** — inspeccion.txt: líneas 1–140 de 168 (UTF-8). (visto)
- `ev_6250293d4fcc67a61f1592bf476f0095255de4bf6b9129873eb27a28582bcde3` **core_text_read** — inspeccion2.txt: líneas 1–80 de 230 (UTF-8). (visto)
- `ev_24e3533d690b20c6898e3d79d85b70b77eeac5af6033735fadd9fafcc5613833` **core_archive_show** — Contrato CF-12.docx (zip) contiene 24 archivos; 0 contenedores anidados. (visto)
- `ev_27468c516d168a38b8673db36db6858be2500bb571891c568492f8ef3bcebf06` **core_text_read** — core.xml: líneas 1–2 de 2 (UTF-8). (visto)
- `ev_d000410002d73c47c3cf278284cc50cf1968d7d5e86a268025b832c098d93c3e` **core_text_read** — custom.xml: líneas 1–2 de 2 (UTF-8). (visto)
- `ev_52b1d0f45dd87bc55d4f9a03d22b0af8eba639231c62c62f5a69777be01bf832` **core_text_read** — comments.xml: líneas 1–2 de 2 (UTF-8). (visto)
- `ev_72e4842e4affde9560fe9f63901d57289c800565625294ea432e65deb54dd0d3` **native_bytes_find** — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (visto)
- `ev_377fd69faaa5c48a4749289a928f5fb037a398ac82bbec096dd1d55ac0d5f56e` **native_bytes_find** — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (visto)
- `ev_bdc07c14614c1ed1cffae80bb5651e535cda2027353d455851f83a7cf29f785f` **native_bytes_find** — 2 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 2. (visto)
- `ev_344f569118e34a0e127799dd01f6007ef46f2d08ccf5cf4c42fbab02374007a1` **native_bytes_find** — 4 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 4. (visto)
- `ev_6a1fbe9d6f8384be53322432f3164afab9c21c3653ae72294f9916cf7e1c9781` **native_bytes_find** — 3 coincidencia(s) (utf8 + utf16le) en document.xml; se muestran 3. (visto)
- `ev_dcd139eb457e80311f9f056c108fc923f7b4dff2950160e0360b0df243ea8131` **native_bytes_find** — 9 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 9. (visto)
- `ev_38cc7e4391f792836cb68350ecdfba44b9c60212ddfe5ed321d8568a84998aa9` **native_bytes_find** — 6 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 6. (visto)
- `ev_ac63f18155e963cb3707c310a1e89dc27d41e0f1b0d687839ca441193e0313cb` **native_bytes_find** — 2 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 2. (visto)
- `ev_7f4ce28bb3e3154ab65e7485c0ff1e27c000d199a6fc0113f07aaa79098e40b1` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf. (visto)
- `ev_081b5ac4b5c29a7747eeba6f7e2f151bbb24fb7ac150df018882cb7b90f16ecd` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf. (visto)
- `ev_39759547b4367eb7e59b6aa93636521e92aca8816ccee1f351e8903aabfd58c5` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf. (visto)
- `ev_8024fcd9153f5a418d71b77e2885deeba9e06408892a4513a446c1e1508be148` **native_bytes_find** — 4 coincidencia(s) (utf8 + utf16le) en la-hoja-del-once.pdf; se muestran 4. (visto)
- `ev_8c99122b909e619140d7a83f0e52df62b97e5f6b1bc788acfe720b4446fa7c27` **core_text_read** — mapa-nueva-ciudad.svg: líneas 1–40 de 439 (UTF-8). (visto)
- `ev_7baa22923c64874186bffdcdacf4b5a271e9a527c350458f79054f5274a9677f` **native_bytes_find** — 132 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 100. (visto)
- `ev_18f2bb58cbd9ddb7abac7741321070bdd002e32aea7ccf9562dd62242f531a2a` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg. (visto)
- `ev_7fed6fc834953615ecfa99303d6eb16d73b2c95da17874acf23e77910e2e5361` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg. (visto)
- `ev_6445ca88da139864a514de2dc193aadd931dabbe1e26ecf3835434f2bdf5eb09` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg. (visto)
- `ev_b7018351430ecd2d018d1fd2814be375717ba6aea0fcafdc9e9f467e512756cc` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg. (visto)
- `ev_d27f2934d3465f4fcba1ac67da4f935e0532b7b865346e3b5bcf0c993d0e4e8e` **native_bytes_find** — 0 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg. (visto)
- `ev_85b313abcb3bf5bfab0c1404376d6a0e9169471ac65547e29ae58961f469d2f4` **native_bytes_find** — 27 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 27. (visto)
- `ev_9809791ff4a5d3601d53ca4926cc25776884c4545624f02ccf677e4b46defe5a` **native_bytes_find** — 1 coincidencia(s) (utf8 + utf16le) en mapa-nueva-ciudad.svg; se muestran 1. (visto)
- `ev_3439cfc96f5c24bb90484032830f5aa7219c46ec0a7b4771f1842bae427514cc` **core_text_read** — extra.txt: líneas 1–13 de 13 (UTF-8). (visto)
- `ev_d9f486e61fc83a9f997940aa6e2253c13474e3768f71925aba0ef9ccb53a3902` **core_text_read** — inspeccion2.txt: líneas 81–230 de 230 (UTF-8). (visto)

