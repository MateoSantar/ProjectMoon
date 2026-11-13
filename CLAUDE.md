# ProjectMoon — vault de rol

Vault de Obsidian de una campaña de rol propia (sistema **D&D 5e**) ambientada en un universo basado en Project Moon (Lobotomy Corporation, Library of Ruina, Limbus Company), pero con lore propio. El máster es el usuario. Todo en **español rioplatense**.

## El mundo en corto

- **La Ciudad** → **La Fuga** (hace 7 años): Entropy Corp (E Corp), con sede en lo que hoy es el Sector 1, colapsó; hubo 762 días sin luz y supercélulas sobre el epicentro. Ver `Project Moon.md` y `Sucesos/La Fuga.md`.
- **La Nueva Ciudad**: la reconstrucción. **Tiene el tamaño de un continente**: 12 sectores enormes (escala de miles de km), cada uno gobernado por una corporación.
- **La Cabeza**: autoridad máxima = The Hand + Black Judge + The Mind.
- Moneda: **ahn**. Fixers por grado (9 → 1, por encima los *Color*).

| Sector | Corp | Resumen |
|---|---|---|
| 1 | The Hand | Vedalkens; epicentro sobre las ruinas de E Corp; regula a las corps. La Cabeza. |
| 2 | Black Judge | Varias razas; castiga a quien rompe las leyes. La Cabeza. |
| 3 | The Mind | Aasimar; conocimiento a cualquier precio; creadores del Cronos. La Cabeza. Sindicato: El Clan Shiroi Tori. |
| 4 | Lobotomy Corp | Genera la energía que vende a la ciudad; I.A. Angela; bajo su Nido, la Librería de Ruina. |
| 5 | The Body | Guerreros, orcos y semiorcos; la mano dura. Contratan a El Puño. |
| 6 | Third Eye | Enseñanza de magia con filosofía militarista; Blue Bible Academy. |
| 7 | The Soul | Culto del espíritu; odian máquinas y constructos; Preservadores de Alma. |
| 8 | Azarex | Casinos; se negocia jugando blackjack; extraen la suerte (Lucky Patcher). |
| 9 | Transhumanism & Upgrade | Ex compañía militar; el soldado es una herramienta descartable. |
| 10 | Nails & Hammer | Lo no humano debe ser purificado; muchos conflictos con La Cabeza. |
| 11 | Black Knives | Más gremio de ladrones que corp; suburbios, estafadores, criptos. |
| 12 | Green | Goblins y hobgoblins; campo, ruinas y cuevas; caos. |

Fuera de los sectores: **Las Afueras** (sin supervisión de La Cabeza) y **S Corp** (Sinners Corp, recolecta Brotes Dorados).

## Estructura del vault

- `Corps/<Corp>/<Corp>.md` + `<Corp>.png` (emblema). Cada corp tiene su carpeta.
- `Sectores/`, `Lugares/`, `Sucesos/`, `Conceptos/`, `Sindicatos/`, `Singularidades/`, `Anormalidades/` (+ `Registros/`), `Personajes/` (Jugadores, Fixers, NPC, Enemigos, Genericos, Otros), `Sesiones/`, `Templates/`.
- Convenciones de nota: primera línea con etiqueta (`#Corporacion`, `#Sector`, `#Concepto`, …), relaciones como `Clave = [[Enlace]]`, wikilinks por todos lados. Los enlaces resuelven por nombre de archivo, así que mover notas a subcarpetas no los rompe.
- **No editar notas existentes sin que el usuario lo pida.** No commitear sin pedido.

## Mini-campaña (`Mini-Campaña/1/`)

- Los jugadores son fixers grado 9 de la oficina **Light House** (clasificada "Plaga Urbana"). Representante: **Kai** (mujer, fixer grado 6). Base: Sector 12. Ver `Mini-Campaña/1/Lore.md`.
- Contrato actual: Orlando (tienda en el Sector 11) es hostigado por el sindicato **Sangre de Silicio** (artífices y constructos prototipo venidos del Sector 9); le atacaron la tienda y secuestraron a su hija. Black Knives controla el Sector 11: discreción. Alsto los lleva al WARP Train.
- **Continuidad separada de la partida principal**: los eventos de `Sesiones/` NO ocurrieron (p. ej. Kromer no murió).
- **Material para jugadores sin lore oculto**: no nombrar COGITO, las clases de Anormalidades (ZAYIN…ALEPH), que E Corp usaba Anormalidades, WhiteNight, La Bruja Gris ni el objetivo secreto de The Hand. El Pianista solo en un glitch esporádico. Angela sí puede insinuarse ("A█GEL█", "Yo lo recuerdo bien").
- **Todo entregable va en `Mini-Campaña/1/`** (`Videos/`, `Imagenes/`, `Audio/`, guiones `.md`). Nunca carpetas nuevas en la raíz del vault. Excepción: emblemas de corps → `Corps/<Corp>/`.
- Entregables actuales: `Videos/Informe - Contrato de Orlando.mp4` (Kai), `Videos/La Nueva Ciudad.mp4` (anuncio de La Cabeza narrado por Angela) y su `Guion - La Nueva Ciudad.md`.

## Pipeline de producción

**Voces (ElevenLabs, `eleven_v3`)**
- Angela = **Carmen** `8gK5gnQBZnJWm1ta8R8X` (grave, calma, castellana; sin efecto robótico).
- Kai = **Graciela** `Tc7dePDnjW90vlgpLnhZ`.
- La cola gratuita a veces rechaza ("Free generations are busy"): no cobra; reintentar en otro turno, mejor con pedidos cortos de 1 toma. Para cambiar frases, generar solo esas y empalmarlas con ffmpeg en el mismo hueco de tiempo.
- Tiempos por palabra: Whisper (`faster-whisper` small) → usar el texto del guion para subtítulos y Whisper solo para tiempos.

**Imágenes (ComfyUI, skill `imagenes-comfyui-photocraft`)**
- Emblemas de corps: medallón siniestro de hierro ennegrecido y oro oxidado con brillo rojo, fondo negro, `realista`, semilla `3207426129`; poner el símbolo al principio del prompt y "gem, red orb" en el negativo para que no salga una gema genérica. Cerrar ComfyUI al terminar.
- Paleta del mundo: negro, carmesí profundo (#d0262c / #8e1b1b), oro oxidado (#9c7a35), hueso (#d6cbb6). Tono oscuro y siniestro.

**Video (ArtCraft: EffectCraft + FilmCraft, sin Remotion)**
- EffectCraft acepta scripts estilo After Effects (`file.runScript` con un `.jsx`): los generadores están en `C:\Users\Pc\craft\video\artcraft\` (proyecto `nueva-ciudad.ecproj`) y el script en el scratchpad (`gen-v2.mjs` → `v2.jsx`). Render: `renderQueue.add` + `renderQueue.render {wait:false}` (~25 min para 3:32).
- FilmCraft para el montaje: voz como *dialogue*, música como *music* con `Duck Under Dialogue` + `generateDucking`, export con `loudnessLufs: -14`. Proyecto `nueva-ciudad.fcproj`.
- Después: comprimir con ffmpeg (`-crf 25`) y copiar a `Mini-Campaña/1/Videos/`. Formato teléfono 1080×1920, 30 fps.
- **Cuidado**: si Claude Code se reinicia, los MCP de EffectCraft/FilmCraft arrancan con un proyecto vacío. Abrir el `.ecproj`/`.fcproj` (o el autoguardado) ANTES de guardar; nunca guardar encima sin verificar `get_project`.

**Música (SoundCraft, skills `musica-soundcraft` + `arreglo-y-mezcla-musical`)**
- Estilo aprobado: ambient electrónico tipo "Neutral 04" de Lobotomy Corporation (original, sin copiar): 120 BPM, Mi menor, pedal de Mi, secuencia en semicorcheas, campana de vidrio, "sonrisa corporativa" Cmaj7/E y Fmaj7/E, tritono oculto. Generadores en el scratchpad (`musica-full/gen-v2.mjs`). WAV en `C:\Users\Pc\craft\audio\`.
- Banda 1–4 kHz despejada para la voz; máster ≈ -16 LUFS, pico real ≤ -1.5 dBTP.

**Estética de terror (analog horror)**: en los momentos clave la música se corta en seco y queda "aire" de cinta (hiss + zumbido 50 Hz); la imagen pasa a blanco y negro con glitch breve; la voz de Angela sigue serena (micro-corte + copia grave casi subliminal); la música vuelve de golpe como si nada. Nada de jump scares ni texto "de terror"; lo institucional asusta más. Evitar placas tipo "FIN DEL COMUNICADO".

## Rutas útiles

- Proyectos de trabajo (fuera del vault): `C:\Users\Pc\craft\` — `in/` (imágenes generadas), `out/`, `audio/`, `video/artcraft/` (EffectCraft/FilmCraft, voces en `voz/carmen/`).
- MCP disponibles: ElevenLabs, ComfyUI, PhotoCraft, EffectCraft, FilmCraft, SoundCraft, VectorCraft, LightCraft, DeckCraft.
