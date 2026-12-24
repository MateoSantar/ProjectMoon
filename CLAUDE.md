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

## Qué leer según la tarea

El detalle no se carga solo. Leé el archivo **antes** de empezar:

| Tarea | Leer |
|---|---|
| Escribir o usar reglas: Choque, Tensión, Técnicas, Escena Simultánea, Commander, E.G.O, Shin/Mang, Al borde, La Voz, estados, creación de PJ | `.claude/skills/hojas-nueva-ciudad/references/mecanicas-casa.md` |
| PDF (Manual, Enciclopedia, bestiarios, fichas de personaje), regenerarlos o subirlos a Drive | skill `hojas-nueva-ciudad` + su `references/documentos.md` |
| Distorsiones, incidentes, La Segunda Noche, armas de fuego en el lore | `.claude/referencias/mundo.md` |
| Voces, imágenes, retratos, video, música | `.claude/referencias/produccion.md` |
| Webs de las corps, servidor, panel del máster | `.claude/referencias/servidor.md` |
| Mapa de combate · guion de capítulo · recorte de diario | skills `mapas-de-combate` · `guion-de-capitulo` · `recortes-de-diario` |

## Mini-campaña (`Mini-Campaña/`)

- Los jugadores son fixers grado 9 de la oficina **Light House** (clasificada "Plaga Urbana"). Representante: **Kai** (mujer, fixer grado 6). Base: Sector 12. Ver `Mini-Campaña/Lore/Lore.md`.
- **El Músico de Bremen** (año 6 d.F., Sector 12, parador «Bremen» sobre la Ruta 9): entidad que controlaba la mente de los seres conscientes con su música. Light House se encargó de él y quedó reducida a su sede principal (la del 12). **Kai fue la fixer principal** que lo enfrentó y por eso hoy es la representante. En material de jugadores no se la nombra: aparece como rumor («volvió una sola, caminando»).
- Contrato actual: Orlando (tienda en el Sector 11) es hostigado por el sindicato **Sangre de Silicio** (artífices y constructos prototipo venidos del Sector 9); le atacaron la tienda y secuestraron a su hija. Black Knives controla el Sector 11: discreción. Alsto los lleva al WARP Train.
- **Continuidad separada de la partida principal**: los eventos de `Sesiones/` NO ocurrieron (p. ej. Kromer no murió).
- **Material para jugadores sin lore oculto**: no nombrar COGITO, las clases de Anormalidades (ZAYIN…ALEPH), que E Corp usaba Anormalidades, WhiteNight, La Bruja Gris ni el objetivo secreto de The Hand. El Pianista solo en un glitch esporádico. Angela sí puede insinuarse ("A█GEL█", "Yo lo recuerdo bien").
- **Todo entregable va en `Mini-Campaña/`**, nunca en carpetas nuevas en la raíz del vault. Cada sesión tiene su carpeta `Mini-Campaña/Sesión <n>/` (`Sesión 1/`, `Sesión 2/`…): ahí va solo lo de esa sesión (`Videos/`, `Imagenes/`, `Audio/`, guiones `.md`, `Documentos/`) y sus anotaciones de juego en `Notas.md`. Lo que no es de una sesión puntual va directo en `Mini-Campaña/`: `Documentos/` (Manual, Enciclopedia, bestiarios, Precios y sueldos…), `Lore/` (premisa, lore de las webs, los Sinners), `Servidor/`, `Videos/` e `Imagenes/` generales. Excepción: emblemas de corps → `Corps/<Corp>/`.
- **PNJ con nombre**: ficha en **PDF, nunca en `.md`**, en `Mini-Campaña/Personajes/<Aliados|Neutrales|Enemigos>/<Nombre>.pdf`, con la skill `hojas-nueva-ciudad`. Lo inventado va marcado *sugerencia*; los secretos, en recuadro «solo máster».
- **Personajes de los jugadores**: `Mini-Campaña/Personajes/Jugadores/<Jugador>/`, con su lore en `.md` tal cual lo escribió (los docx se pasan a `.md` sin tocar el texto).
- Mostrarle el PDF al usuario **antes** de subirlo. A Drive (carpeta ROL) va **solo material de jugadores**, nunca copias del máster.
- Ilustraciones: estilo novela gráfica conceptual, **nunca realistas**. Los retratos tienen receta propia.

## Mundo: datos fijos (ya decididos)

- **Mapa**: espiral de hexágonos como La Ciudad de Limbus Company, **no anillos**. S1 al centro; S2–S7 alrededor (S2 O, S3 NO, S4 NE, S5 E, S6 SE, S7 SO); S8–S12 segunda vuelta al norte. Fuera: Las Afueras.
- **Séptima Norma de La Cabeza** (son 7): armas de fuego solo con licencia de La Cabeza, y permiso de portación de Black Judge aparte de la licencia de fixer. Balas a 5.000 ahn. Los personajes no fabrican armas de fuego ni balas.
- La **Sexta Norma** prohíbe crear mentes artificiales: no se juzga, el laboratorio y su gente dejan de existir. Por eso **Angela siendo una IA es tabú**. Los forjados son personas convertidas, no mentes creadas (necesitan registro de Black Judge).
- **Nido y Callejones**: cada sector tiene su Nido (centro corporativo) y sus Callejones (barrios pobres). Black Judge lleva el **Registro de Fixers** (licencias, grados, sanciones). 1 po = 1.000 ahn. Año 7 d.F.
- **La Noche de los Callejones**: los **Sweepers** salen de **2:33 a 3:53**, solo en los Callejones (nunca en los Nidos), en tres oleadas (2:33 / 3:00 / 3:25). Puerta cerrada = a salvo. Nota: `Conceptos/Sweepers.md`.
- **Niveles de amenaza** (para cualquier amenaza, no solo oficinas): Mito Urbano → Leyenda Urbana → Plaga Urbana → Pesadilla Urbana → Estrella de la Ciudad → Impuritas Civitatis.
- **Nunca nombrar las inspiraciones** (Project Moon, Limbus Company, Library of Ruina, Lobotomy Corporation como juego, ni otros juegos o sistemas) en ningún documento, nota nueva ni PDF, ni siquiera en material del máster: nada de cajas «Inspiración», «Origen» o créditos. Las ideas se toman sin decir de dónde.
- **Siempre censurado en material de jugadores** (franja `{{texto}}`): que Angela es una IA, **toda** mención de la Biblioteca/Librería, y lo restringido de los Sectores 1–3 (razas Aasimar/Vedalken y sus trasfondos solo con permiso del máster).
- **La Voz** le habla a quien está al borde; solo esa persona la oye. Que es **Carmen** se dice solo en material del máster. En el manual de jugadores es una página distorsionada, sin reglas ni ese nombre.
- **En Las Afueras no ocurren Distorsiones.** Todo incidente va dentro de un sector.
- En material de jugadores **nunca se dice «Distorsión»**: son «entidades de origen no determinado». La explicación oficial siempre es falsa y **siempre falta alguien**.

## Mecánicas de casa

- La fuente de verdad son las notas de `Conceptos/`; el resumen está en `mecanicas-casa.md` (tabla de arriba).
- Todo estado o rasgo nuevo debería tocar el **Choque**, las **Órdenes** o la **Escena Simultánea**.
- Los golpes de una Técnica se llaman «golpes», nunca «monedas». Los umbrales de vida de un jefe los decide el máster: no fijarlos por defecto.
- «Al borde» vive en tres lugares (`Conceptos/Al borde.md`, Mecánicas y Manual): cambiar los tres juntos.
- Talleres y armas siempre con nombres propios, nunca oficiales.

## Producción y herramientas

- Voces con Qwen3-TTS local (`E:\Qwen3-TTS`), no con ElevenLabs. Angela = Carmen (voz por defecto); Kai tiene la suya.
- Tres modelos de imagen, **no borrar ninguno**: RealVisXL para emblemas de corps, Animagine XL para chibis, Z-Image Turbo para escenas, ilustraciones y retratos. Cerrar ComfyUI al terminar.
- Paleta: negro, carmesí profundo (#d0262c / #8e1b1b), oro oxidado (#9c7a35), hueso (#d6cbb6).
- **EffectCraft y FilmCraft arrancan con un proyecto vacío** si Claude Code se reinicia. Abrir el `.ecproj`/`.fcproj` antes de guardar y verificar con `get_project`.
- Webs: nunca poner un código o contenido secreto en `sitio/`. Si se agrega un secreto, sumarlo a `codigos.json`. Al cerrar la sesión de trabajo, `servidor detener` y cerrar el panel.
- Mapas de combate: solo los PNG en `Mini-Campaña/Sesión <n>/Imagenes/mapas/`.
- **Rolea2** (app de notas del máster): para traer lo nuevo al vault, skill `rolea2-a-vault`.
- Proyectos de trabajo, fuera del vault: `C:\Users\Pc\craft\` (`in/` imágenes generadas, `out/`, `audio/`, `video/artcraft/`, `docs/` fuentes de los PDF).
