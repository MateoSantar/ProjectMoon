# Plan

1. [done] Triage de los cuatro archivos — Primer vistazo de Craft Anything: los PDF no se reconocen, el DOCX sale como ZIP y el SVG como texto
2. [done] Búsquedas de bytes y lectura de partes — native_bytes_find, core_archive_show y core_text_read dejan evidencia con hash en el proyecto
3. [done] Verificación independiente (pymupdf, zlib, openssl) — Craft Anything no abre PDF por dentro: los flujos comprimidos se volcaron a texto y se buscaron con la app
4. [done] Hallazgos y recomendaciones — Uno por tema, con evidencia citada
5. [doing] Informe en Markdown y HTML — core_report_write / report
