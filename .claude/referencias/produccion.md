# Producción: voces, imágenes, video y música

**Voces (Qwen3-TTS local; ya no se usa ElevenLabs)**
- Qwen3-TTS 1.7B Base en `E:\Qwen3-TTS` (`clonar.py <voz> "texto" --salida x.wav` o `--archivo frases.txt`); detalle en la skill `musica-soundcraft`. Voz por defecto: **Carmen**.
- Angela = **Carmen** (clon de sus tomas viejas: grave, calma, castellana; sin efecto robótico) → `voces/carmen`. Kai = clon de su toma del Informe → `voces/kai`.
- Para cambiar frases, generar solo esas y empalmarlas con ffmpeg en el mismo hueco de tiempo.
- Tiempos por palabra: Whisper (`faster-whisper` small) → usar el texto del guion para subtítulos y Whisper solo para tiempos.

**Imágenes (ComfyUI, skill `imagenes-comfyui-photocraft`)**
- **Tres modelos, cada uno para lo suyo (no borrar ninguno)**, todos en `E:\ComfyUI-modelos\`:
  - **RealVisXL** (`realista`) → **emblemas de corps**: medallón siniestro de hierro ennegrecido y oro oxidado con brillo rojo, fondo negro, semilla `3207426129`; poner el símbolo al principio del prompt y "gem, red orb" en el negativo para que no salga una gema genérica. Los prompts originales están en los metadatos de `C:\Users\Pc\craft\in\corp_*_oscuro-3207426129.png`. Se probó Z-Image y el usuario prefirió los actuales.
  - **Animagine XL** (`anime`) → **chibis** sin cara, traje negro y corbata roja (receta en la memoria `ilustraciones-chibi`). Se probó Z-Image y el usuario prefirió los actuales.
  - **Z-Image Turbo** (NVFP4, para la RTX 5060 de 8 GB) → **escenas, ilustraciones y retratos** (en estilo novela gráfica conceptual, ver Mini-campaña). Script: `python C:\Users\Pc\ComfyUI-claude\zimage.py "prompt" --nombre x --ancho --alto --semilla` (8 pasos, cfg 1, ~33 s). Sin negativo: describir en positivo. Sigue prompts largos y escenas con varias figuras mucho mejor que RealVisXL.
- Imagen para un PDF: generar con la proporción del hueco (ej. 1664×640 para una franja ancha) y retocar con PIL: apagar lo que contradiga la escena, dar luz para que las siluetas se recorten y, si es material «de archivo», glitch moderado (cortes, color corrido, barrido, grano) **sin tocar el foco** de la imagen. Mirar siempre el resultado en la página.
- Si ComfyUI se cae (errores de conexión 10061), relanzarlo con `Start-Process ... main.py --listen 127.0.0.1` y esperar `/system_stats`. Cerrar ComfyUI al terminar.
- Paleta del mundo: negro, carmesí profundo (#d0262c / #8e1b1b), oro oxidado (#9c7a35), hueso (#d6cbb6). Tono oscuro y siniestro.

**Video (ArtCraft: EffectCraft + FilmCraft, sin Remotion)**
- EffectCraft acepta scripts estilo After Effects (`file.runScript` con un `.jsx`): el proyecto está en `C:\Users\Pc\craft\video\artcraft\nueva-ciudad.ecproj`; los scripts generadores no se conservan. Render: `renderQueue.add` + `renderQueue.render {wait:false}` (~25 min para 3:32).
- FilmCraft para el montaje: voz como *dialogue*, música como *music* con `Duck Under Dialogue` + `generateDucking`, export con `loudnessLufs: -14`. Proyecto `nueva-ciudad.fcproj`.
- Después: comprimir con ffmpeg (`-crf 25`) y copiar a `Mini-Campaña/Videos/` (o a `Mini-Campaña/Sesión <n>/Videos/` si es de una sesión). Formato teléfono 1080×1920, 30 fps.
- **Cuidado**: si Claude Code se reinicia, los MCP de EffectCraft/FilmCraft arrancan con un proyecto vacío. Abrir el `.ecproj`/`.fcproj` (o el autoguardado) ANTES de guardar; nunca guardar encima sin verificar `get_project`.

**Música (SoundCraft, skills `musica-soundcraft` + `arreglo-y-mezcla-musical`)**
- Estilo aprobado: ambient electrónico tipo "Neutral 04" de Lobotomy Corporation (original, sin copiar): 120 BPM, Mi menor, pedal de Mi, secuencia en semicorcheas, campana de vidrio, "sonrisa corporativa" Cmaj7/E y Fmaj7/E, tritono oculto. WAV en `C:\Users\Pc\craft\audio\`.
- Banda 1–4 kHz despejada para la voz; máster ≈ -16 LUFS, pico real ≤ -1.5 dBTP.

**Estética de terror (analog horror)**: en los momentos clave la música se corta en seco y queda "aire" de cinta (hiss + zumbido 50 Hz); la imagen pasa a blanco y negro con glitch breve; la voz de Angela sigue serena (micro-corte + copia grave casi subliminal); la música vuelve de golpe como si nada. Nada de jump scares ni texto "de terror"; lo institucional asusta más. Evitar placas tipo "FIN DEL COMUNICADO".

## Retratos e ilustraciones

- **Retratos de personajes**: estilo de ficha de personaje de RPG coreano oscuro (cercano al de la serie, sin copiar): cuerpo entero o medio cuerpo de pie, fondo gris liso, cara anime semirrealista, línea fina marrón oscura, sombreado pintado con pinceladas y algo de mugre en la ropa, colores apagados. Z-Image, 832×1216: «Full-body character standing art of <quién> for a dark urban fantasy game, in the style of a modern Korean mobile RPG character illustration: anime-influenced semi-realistic face, thin dark brown lineart, rough painterly brush shading with visible strokes and slight grunge texture on the clothes, muted desaturated colors, flat plain medium grey background, no scenery. <descripción>». Probar 2–3 semillas y elegir. Animagine con la etiqueta de la serie sale abstracto: no usar.
- **Ilustraciones del Manual** (escenas, no retratos): conceptuales estilo novela gráfica, nunca realistas. Z-Image con el sufijo «stylized graphic novel concept illustration, bold ink lines, flat cel shading with hard shadows, mostly black and bone white with deep crimson and rusted gold accents, minimal background of abstract angular shapes, dark and ominous».
