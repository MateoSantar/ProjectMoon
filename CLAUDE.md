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

## Mini-campaña (`Mini-Campaña/`)

- Los jugadores son fixers grado 9 de la oficina **Light House** (clasificada "Plaga Urbana"). Representante: **Kai** (mujer, fixer grado 6). Base: Sector 12. Ver `Mini-Campaña/Lore/Lore.md`.
- **El Músico de Bremen** (año 6 d.F., Sector 12, parador «Bremen» sobre la Ruta 9): entidad que controlaba la mente de los seres conscientes con su música. Light House se encargó de él y quedó reducida a su sede principal (la del 12). **Kai fue la fixer principal** que lo enfrentó y por eso hoy es la representante. En material de jugadores no se la nombra: aparece como rumor («volvió una sola, caminando»).
- Contrato actual: Orlando (tienda en el Sector 11) es hostigado por el sindicato **Sangre de Silicio** (artífices y constructos prototipo venidos del Sector 9); le atacaron la tienda y secuestraron a su hija. Black Knives controla el Sector 11: discreción. Alsto los lleva al WARP Train.
- **Continuidad separada de la partida principal**: los eventos de `Sesiones/` NO ocurrieron (p. ej. Kromer no murió).
- **Material para jugadores sin lore oculto**: no nombrar COGITO, las clases de Anormalidades (ZAYIN…ALEPH), que E Corp usaba Anormalidades, WhiteNight, La Bruja Gris ni el objetivo secreto de The Hand. El Pianista solo en un glitch esporádico. Angela sí puede insinuarse ("A█GEL█", "Yo lo recuerdo bien").
- **Todo entregable va en `Mini-Campaña/`**, nunca en carpetas nuevas en la raíz del vault. Cada sesión tiene su carpeta `Mini-Campaña/Sesión <n>/` (`Sesión 1/`, `Sesión 2/`…): ahí va solo lo de esa sesión (`Videos/`, `Imagenes/`, `Audio/`, guiones `.md`, `Documentos/`) y sus anotaciones de juego en `Notas.md`. Lo que no es de una sesión puntual va directo en `Mini-Campaña/`: `Documentos/` (Manual, Enciclopedia, bestiarios, Precios y sueldos…), `Lore/` (premisa, lore de las webs, los Sinners), `Servidor/`, `Videos/` e `Imagenes/` generales. Excepción: emblemas de corps → `Corps/<Corp>/`.
- **Personajes con nombre** (PNJ de la mini-campaña: Valencina, Kai, Orlando, Alsto…): **ficha en PDF, nunca en `.md`**, en `Mini-Campaña/Personajes/<Aliados|Neutrales|Enemigos>/<Nombre>.pdf` (Aliados: Kai, Alsto · Neutrales: Orlando, Roland · Enemigos: Valencina, Ivo, La Reina del Odio, y `Enemigos/Sangre de Silicio/` para ese sindicato; imágenes sueltas en `<Categoría>/Imagenes/`), hecha con la skill `hojas-nueva-ciudad` (generador `C:\Users\Pc\craft\docs\personajes\`: datos en `personajes.py`, después `gen.py` y `build.py`). El retrato va adentro del PDF; el original queda en `C:\Users\Pc\craft\docs\personajes\retratos\Retrato - <Nombre>.png` (fuera del vault). Lo inventado marcado *sugerencia*; los secretos, en recuadro «solo máster». **Si tiene Shin y/o Mang**, va en una sección aparte de la ficha (clave `shin` en `personajes.py`: título, imagen, texto; `salto=False` para que no abra página) con una **imagen del personaje con el Shin encendido**: img2img del retrato con Z-Image (`craft/docs/personajes/herramientas/zi2i.py`, denoise 0,55–0,7) + aura con PIL (`herramientas/aura.py`: halo dorado-naranja alrededor de la silueta, llamas que suben, brasas, borde dorado; `--anillo` dibuja un anillo de Mang perpendicular al arma). Guardada como `retratos/<Nombre> - Shin.png` y `extras=['Shin']`. Hoy: Kai (Shin) y Valencina (Shin + 1 Mang). **E.G.O Florecido** de un PNJ: otra sección aparte (clave `ego`, admite `imagenes=[(img, pie), …]` y `ancho`), con imagen de cada etapa. Kai: «Vigilia» (a medias = su *Volver caminando*; florece del todo si niega a La Voz por 5+; lo que Iara le dijo en Bremen queda abierto).
- **Personajes de los jugadores**: `Mini-Campaña/Personajes/Jugadores/<Jugador>/` (lore en `.md` tal cual lo escribió, con `#PJ #Mini-Campaña`, e `Imagenes/` adentro). Ej.: `Jugadores/Bonnie/Bonnie.md`. Los docx que trae el usuario se pasan a `.md` sin tocar el texto.
- **Retratos de personajes**: estilo de ficha de personaje de RPG coreano oscuro (cercano al de la serie, sin copiar): cuerpo entero o medio cuerpo de pie, fondo gris liso, cara anime semirrealista, línea fina marrón oscura, sombreado pintado con pinceladas y algo de mugre en la ropa, colores apagados. Z-Image, 832×1216: «Full-body character standing art of <quién> for a dark urban fantasy game, in the style of a modern Korean mobile RPG character illustration: anime-influenced semi-realistic face, thin dark brown lineart, rough painterly brush shading with visible strokes and slight grunge texture on the clothes, muted desaturated colors, flat plain medium grey background, no scenery. <descripción>». Probar 2–3 semillas y elegir. Animagine con la etiqueta de la serie sale abstracto: no usar.
- **Ilustraciones del Manual** (escenas, no retratos): conceptuales estilo novela gráfica, nunca realistas. Z-Image con el sufijo «stylized graphic novel concept illustration, bold ink lines, flat cel shading with hard shadows, mostly black and bone white with deep crimson and rusted gold accents, minimal background of abstract angular shapes, dark and ominous».
- Entregables actuales: `Sesión 1/Videos/Informe - Contrato de Orlando.mp4` (Kai), `Mini-Campaña/Videos/La Nueva Ciudad.mp4` (anuncio de La Cabeza narrado por Angela) y su `Guion - La Nueva Ciudad.md` al lado.

## Mundo: datos fijos (ya decididos)

- **Mapa**: espiral de hexágonos como La Ciudad de Limbus Company, **no anillos**. S1 al centro; S2–S7 alrededor (S2 O, S3 NO, S4 NE, S5 E, S6 SE, S7 SO); S8–S12 segunda vuelta al norte. Fuera: Las Afueras.
- **Normas de La Cabeza** (7). La **Séptima Norma** restringe las armas de fuego (como The Head en Project Moon): fabricar, vender o portar solo con licencia de La Cabeza; muy pocos talleres autorizados; **Lineamientos de fuego** (más calibre = cañón más corto, nada atraviesa acero ni muros, todo disparo se oye, prohibido investigar tecnología que los viole); balas a 5.000 ahn con impuesto; portar exige permiso de Black Judge aparte de la licencia de fixer (grado 6+, seguridad corporativa o contrato). Fabricar fuera de los Lineamientos: el taller y sus dueños desaparecen del Registro. Los personajes no fabrican armas de fuego ni balas.
- La **Sexta Norma** prohíbe crear mentes artificiales: no se juzga, el laboratorio y su gente dejan de existir. Por eso **Angela siendo una IA es tabú**. Los forjados son personas convertidas, no mentes creadas (necesitan registro de Black Judge).
- **Nido y Callejones**: cada sector tiene su Nido (centro corporativo) y sus Callejones (barrios pobres). Black Judge lleva el **Registro de Fixers** (licencias, grados, sanciones). 1 po = 1.000 ahn. Año 7 d.F.
- **La Noche de los Callejones**: los **Sweepers** salen de **2:33 a 3:53**, solo en los Callejones (nunca en los Nidos), en tres oleadas (2:33 / 3:00 / 3:25). Puerta cerrada = a salvo. Nota: `Conceptos/Sweepers.md`.
- **Niveles de amenaza** (para cualquier amenaza, no solo oficinas): Mito Urbano → Leyenda Urbana → Plaga Urbana → Pesadilla Urbana → Estrella de la Ciudad → Impuritas Civitatis.
- **Nunca nombrar las inspiraciones** (Project Moon, Limbus Company, Library of Ruina, Lobotomy Corporation como juego, ni otros juegos o sistemas) en ningún documento, nota nueva ni PDF, ni siquiera en material del máster: nada de cajas «Inspiración», «Origen» o créditos. Las ideas se toman sin decir de dónde.
- **Siempre censurado en material de jugadores** (franja `{{texto}}`): que Angela es una IA, **toda** mención de la Biblioteca/Librería, y lo restringido de los Sectores 1–3 (razas Aasimar/Vedalken y sus trasfondos solo con permiso del máster).

**Distorsiones y La Voz**
- **La Voz** es Carmen: le habla a quien está al borde (deseo sincero + golpe personal), solo esa persona la oye. Cálida, amable, insistente; nunca ordena ni miente, siempre pregunta. Darle la razón acerca a la **Distorsión**; negarla puede florecer en E.G.O. El nombre «Carmen» solo en material del máster.
- Mecánica (copia del máster del Manual del Fixer): habla al entrar en Sobrecarga, en un Quiebre bajo la mitad de PG o ante un golpe narrativo (máx. 1 vez por sesión y PJ); cuesta 1 Punto de Escena y congela la ronda; medidor oculto **Eco 0–3**. Darle la razón: +1 Eco, ventaja en el Choque hasta el final del combate, Tensión a 0. Negarla: salvación de CAR CD 10/15/20 (éxito −1 Eco y Sobrecarga a 0; fallo: desventaja en salvaciones de SAB hasta descanso largo). Eco 3 + darle la razón = Distorsión (1 ronda intocable; un Quiebre provocado por aliados antes de su próximo turno la corta y deja Eco 2).
- En el **manual de jugadores** La Voz es solo una página distorsionada: título «La Voz», texto del manual que se desarma, «No la escuches.» limpio y «Escuchala.» en rojo corrido debajo. Nada de reglas ni del nombre Carmen.
- **En Las Afueras no ocurren Distorsiones.** Todo incidente va dentro de un sector.
- En material de jugadores **nunca se dice «Distorsión»**: son «entidades de origen no determinado» del **Registro de incidentes** de La Cabeza (Enciclopedia, Parte 4). Cada ficha: apodo, sector, año, nivel de amenaza, hecho, saldo, explicación oficial (siempre falsa: laboratorio ilegal, gas, ruinas, «criatura de Las Afueras») y un testimonio. **Patrón oculto: siempre falta alguien** (la persona que se distorsionó no figura entre muertos ni detenidos; muchas veces la vieron «hablando sola»).
- **La Segunda Noche** (IC-001, año 4 d.F., Sector 4, Distrito 4-17): primer **Impuritas Civitatis**. Apagón total de 9 h 12 min; una ventana encendida flotando donde no hay edificio; quien la miraba caminaba hacia ella. Origen: la señora del 14, que dejó una lámpara en la ventana los 762 días esperando a su hijo. Respuesta: **Black Judge y Nails & Hammer en alianza temporal** (el Acuerdo del 4-17; los purificadores entraron vendados), Lobotomy de testigo. Secuelas: los Sentados (Pabellón 17), la Noche del Cordón (aniversario), la Ordenanza 4-17 (prohibido dejar luz en ventanas; las familias lo hacen igual), los Vendados de Nails & Hammer.
- Incidentes publicados: La Madre de las Cuevas (S12, año 2), El Último en Pie (S5, año 3), La Última Mano (S8, año 5), El Penitente (S10, año 5), El Músico de Bremen (S12, año 6) y 9 menores en tabla. Fuente: `C:\Users\Pc\craft\docs\enciclopedia\incidentes.py`.

## Mecánicas de casa (fuente: notas de `Conceptos/`)

**Choque** (`Conceptos/Choque.md`)
- Reacción contra un ataque **cuerpo a cuerpo** (no distancia, conjuros, armas de fuego ni ataques de Orden).
- Tirada enfrentada d20 + ataque, sin CA. Gana el atacante: daño normal. Gana el defensor: anula y devuelve el daño de su arma. Empate: nada.
- **Aplastante** (gana por 5+ o 20 natural): +1 dado de daño. Con E.G.O: +2 y 1 punto de Sobrecarga.

**Aturdimiento** (`Conceptos/Aturdimiento.md`)
- Tensión: +1 por Choque o golpe perdido (+1 si es aplastante), por crítico o por Efecto de Conjunto recibido; Bloqueo ganado +1 al rival; Esquiva ganada −1; Recomponerse (acción) −2.
- Umbral: PJ y enemigos 3 + comp.; tropa 3; jefe 5 + comp. y **umbrales de vida que decide el máster** (no fijarlos por defecto).
- Quiebre: aturdido (5e) + Expuesto (+1 dado por impacto) hasta el final de su próximo turno; sin Choque, Órdenes ni Conjunto; Tensión a 0. Portador de E.G.O: +1 Sobrecarga. Primer quiebre de un jefe = Escena Simultánea gratis.

**Técnicas** (`Conceptos/Técnicas.md`)
- Ataque dividido en 2–4 **golpes** (no «monedas»): ATQ, BLQ, ESQ, ◆ irrompible; cada uno con daño y efecto propio. Reemplaza la acción de Atacar.
- Se tira **un d20 por golpe, todos juntos**, y el jugador **reparte los resultados** entre los golpes. Sin Choque: cada golpe contra la CA. Con Choque: reparte primero el defensor y después el atacante; par contra par; golpe perdido = 1 Tensión; los golpes sin rival impactan solos.

**Escena Simultánea** (`Conceptos/Escena Simultánea.md`)
- **Puntos de Escena** del máster por combate: 1 normal, 2 jefe, 3 final. Se gasta 1 al final del turno de cualquier criatura (¡Respondan! del Commander inicia una gratis).
- Se congela la ronda, cada uno declara en secreto una acción (atacar, mover ½, proteger, acción simple), se revela y se resuelve en paralelo. Ataque mutuo cuerpo a cuerpo = Choque. No gasta acciones ni reacciones normales.

**Ataque en Conjunto** (`Conceptos/Ataque en Conjunto.md`)
- Etiqueta **Conjunto (X)** + un **Efecto de Conjunto** propio. Hasta 2 compañeros válidos gastan su reacción.
- Con Choque: +2 por compañero (máx. +4); gana el atacante = daño + Efecto. Sin Choque: cada compañero ataca después (no se puede chocar); principal + 1 compañero impactan = Efecto.
- 1 vez por ronda por grupo; uno por Multiataque; las Órdenes no lo activan; en Escena Simultánea no gasta reacciones. Opcional: Sincronía (3 pilas → crítico 19–20).

**Commander** (`Conceptos/Commander.md`): clase de enemigo/jefe
- d10, CD de Mando = 8 + comp. + CAR. Órdenes por ronda 1/2/3 (niveles 1/10/17). Alcance 30–120 pies.
- **Orden Exaltada**: al impactar, un aliado ataca con su reacción sin oposición (no se puede chocar).
- Doctrinas: Señor de la Guerra, Estratega, Cabecilla, Mariscal Corporativo. Dados de Tormenta. Un jefe de facción con aliados casi siempre es Commander.

**E.G.O y Sobrecarga** (`Conceptos/E.G.O.md`, `Conceptos/Sobrecarga de E.G.O.md`)
- 1 uso por ronda; efectos duraderos no se repiten hasta que terminan.
- **Cómo se consigue** (decidido 2026-12-03): solo dos vías. **Hallado**: ruinas de E Corp (cercadas, propiedad de La Cabeza, entrar es ilegal) o mercado negro (I 3–8 M ahn, II 10–30 M, III 40 M+, IV no se vende; a veces se paga con favores). Se declara ante Black Judge; sin registrar es Contrabando (casi nadie lo registra). **Sintonizar**: descanso corto + salvación de CAR CD 10/13/16/19 (Resonancia I–IV), ventaja si comparte el sentimiento; fallo +1 Sobrecarga y reintento en otro descanso; fallo por 5+ también +1 Eco (solo máster). **E.G.O Florecido** (no es equipo): negar a La Voz en un momento clave superando la salvación por 5+ hace **florecer** a la persona (aspecto, aura, arma o armadura propia que no se pierde); el espejo de la Distorsión. Máximo uno por personaje; se arma en los 5 pasos de «E.G.O Florecido» (Equipamiento E.G.O). **Cómo funciona en la mesa lo decide el máster para cada uno.** El equipamiento E.G.O es solo el Hallado; el «Manifestado» ya no existe (se fundió en el Florecido).

**Shin y Mang** (capítulo del Manual, `cap_shin.py`)
- **Cada persona tiene un Shin y un Mang distintos en mecánica** (decidido 2026-12-03): no hay efecto fijo; se arman con el jugador desde la emoción ancla y el recuerdo (guía de potencia y ejemplos en la copia del máster: Shin = 2 efectos tipo +10 pies / ventaja en un atributo / umbral +2 / resistencia / +1 CA / +1 Choque / inmunidad / reacción propia, uno tocando Choque, Tensión, Órdenes o Escena; Mang = efecto chico por anillo que se acumula, fuerte con 3+).
- Shin (心): emoción y voluntad en el cuerpo; aura dorada como fuego. Acción adicional + nombrar la emoción; **dura toda la pelea** (sin concentración); se apaga al terminar el combate, a 0 PG, Quebrado o con el Peso al máximo.
- Mang (望): anillos de luz cálida en el arma, solo con el Shin encendido. Máx. 1/2/3 anillos (niv. 5/11/17). Peso 1, 2, 4 por anillo; máximo 5 + SAB. **El Peso es solo de los jugadores: los PNJ no llevan Peso** (su Shin/Mang se apaga por lo que diga su ficha).
- Cómo se consigue **solo en la copia del máster**. **Shin** = los recuerdos y su fuerza en el cuerpo (vaciar la mente y llenarla con el recuerdo más pesado): maestro 4 semanas + SAB CD 15, o despertar en una escena límite aferrándose al recuerdo (misma tirada). **Negar a La Voz NO da Shin** (da el E.G.O Florecido). **Mang** no viene con el Shin: se consigue con **calma y aceptación** de esa emoción, en una escena (no en una tirada); después, anillos por nivel. Kai tiene Shin («Faro»: umbral 8, aliados a 10 pies +1 al Choque, Cubrir reduce 1d8) sin Mang (no aceptó lo de Bremen). Para jugadores: «El Registro no tiene información».
- Puntos de Sobrecarga 1/2/3 → dificultad 10/15/20, 1d20 sin modificadores. En Sobrecarga el máster ordena una acción.

**Al borde** (`Conceptos/Al borde.md`; Ficha 06 de Mecánicas y `cap_borde.py` del Manual: cambiar las tres juntas)
- Solo PJ, al caer a 0 PG: **Aguantar** (salvaciones de muerte; al fallar la tercera, paga el precio solo si no tiene Marcas) o **Jugársela** (1 por descanso largo): 2d12, **Pulso** contra **Vacío** (+1 por Marca).
- Gana Pulso: se levanta con el dado + CON. Empate: máximo de 2 Dados de Golpe e inspiración. Vacío por 1–5: paga el precio o muere. Vacío por 6+: muere.
- **Pagar el precio**: estable, 2 niveles de agotamiento y una **Marca** (pierde brazo, pierna u ojo, o baja el máximo de PG en su nivel); se va con *restauración mayor* o en la historia. La prótesis cubre la pérdida, no la Marca.
- **Solo máster**: si gana el Vacío, La Voz puede hablar antes. Darle la razón: se levanta sin Marca, +1 Eco. Negarla: salvación de siempre y después paga o muere; por 5+ en un momento clave, puede florecer.

**Estados propios**
- **Estática** (Sangre de Silicio): hasta 3 cargas, −1 por carga a ataque y Choque, pierde 1 por turno, acción para descargarse.
- **Enganchado** (Sweepers): por un impacto que supera la CA por 5+ o por perder un Choque contra un Sweeper. Apresado, −2 al Choque contra Sweepers, objetivo de Extraer combustible.
- **Implacable** (rasgo de Sweeper): pierde el Choque y aun así hiere a la mitad.
- Regla de diseño: todo estado o rasgo nuevo debería tocar el **Choque**, las **Órdenes** o la **Escena Simultánea**.

**Manual del Fixer** (creación de personajes, reglas propias)
- 18 razas con linajes de sector, 17 trasfondos, 14 subclases (al menos una por clase: Protesista, Senda del Coliseo, Colegio de la Ficha, El Contrato, Dominio del Aliento, Círculo de las Ruinas, Guía de Las Afueras, Fixer de Oficina y **Estilo Palermitano** (los dos de Guerrero; el segundo es la duelista de las Familias del 8: La Presa y Escalada, Contragolpe o ataque unilateral cuando esquiva, la Técnica Disección), Los 762 Días, Doctrina del Cuerpo Arcano, Camino del Clavo, Juramento de la Toga Negra, Cuchillo).
- **Armas de fuego**: no permiten Choque; cada bala cuesta 5.000 ahn; permiso de portación 300.000 ahn/año; nunca ignoran cobertura completa; sin silenciadores (Séptima Norma). La licencia de fixer no alcanza para portarlas.
- **Armas de Workshop**: arma base + mecanismo con cargas (se recuperan en descanso largo o en un taller).
- **Prótesis**: de grado civil (sin límite) o de combate (máximo 1 + mod. CON).
- Nivel ↔ grado de referencia: 1–2 grado 9 … 17–18 grado 1, 19–20 Color (el grado lo otorga el Registro).

## Documentos de la mini-campaña (`Mini-Campaña/Documentos/`)

Se hacen con la skill `hojas-nueva-ciudad` (estilo "expediente de La Cabeza"); fuentes en `C:\Users\Pc\craft\docs\<nombre>\`. Lista y cómo regenerar cada uno: `.claude/skills/hojas-nueva-ciudad/references/mecanicas-casa.md`.
- Enciclopedia de La Nueva Ciudad, Manual del Fixer (+ copia del máster), Mecánicas de La Nueva Ciudad, Ataque en Conjunto, Commander, Equipamiento E.G.O, Bestiarios (Sangre de Silicio, Sweepers), Registros y Archivo de E Corp.
- Documentos de antes de La Fuga: siempre muy deteriorados (`registros-ecorp/danar.py`).
- **Manual del Fixer**: `C:\Users\Pc\craft\docs\manual\` → `python gen.py --master` + build `--nombre manual_master`, después `python gen.py` + build `--nombre manual` (comparten `cuerpo.html`). La Voz está en `cap_voz.py` (página distorsionada para los dos, mecánica solo con `--master`); su fondo glicheado lo genera `fondo_voz.py`.
- **Lista de Armamento y Equipamiento extendida de La Nueva Ciudad** (capítulo 6 del Manual, `cap_arsenal.py`): calidades (Callejón ×½ / Fábrica / Workshop / Firma), legalidad (Libre, Licencia, Registro, Permiso, Contrabando) y ley de cada sector; 21 propiedades atadas al Choque/Tensión (Firme, Quebradora, Temeraria, Desesperada, Guardia, Rápida, Reventar…); 6 estados por pilas (máx. 5): Sangrado, Quemadura, Temblor, Clavado, Escarcha (3+ = sin reacciones ni Choque), Humo; armas de sector (S1–3 censuradas; «armas de origen» a mitad de precio); 17 talleres **inventados** registrados en la **Cámara de Talleres** (bajo The Hand), categorías I–IV con grado mínimo; catálogo de Workshop; fuego y munición especial (los explosivos se plantan, no se arrojan); armaduras con **envolturas** (nunca «forro»); aumentos (no son prótesis, no dan habilidad) y prótesis Remiendo/Serie/Fina; consumibles, servicios de taller, armas de firma (rumores) y equipo de corporación. Chibis `img/a_*.png` (recorte: `recortar_arsenal.py`). Talleres y armas siempre con nombres propios: nada de nombres oficiales (ni rangos en alemán, etc.).
- Los trasfondos arrancan con un arma de su sector (equipo en `enciclopedia/datos.py` y `manual/trasfondos.py`): cambiar ahí afecta a la Enciclopedia y al Manual.
- **Enciclopedia**: `C:\Users\Pc\craft\docs\enciclopedia\` → `python gen.py` + build `--nombre enciclopedia`. Partes: 1 Vida en la Ciudad, 2 Razas y orígenes, 3 Sectores, **4 Incidentes** (`incidentes.py`), 5 Las Afueras.
- Build: `python .claude/skills/hojas-nueva-ciudad/scripts/build.py <carpeta> --nombre <x>`; mirar siempre `previa/pag_NN.png` antes de entregar.

**Estilos de página especiales** (además del expediente normal)
- **Página distorsionada** (La Voz): página completa sin encabezado real (`page:portada`), fondo glicheado generado con PIL (cortes horizontales, bloques corridos, separación RGB, estática, barrido, viñeta), texto que se corrompe con █▓▒░ de forma creciente y determinística (semilla fija), renglones corridos con fantasma rojo, encabezado y pie rotos («PÁG. ▒▒ / ▒▒»). El texto clave queda legible.
- **Página de alerta Impuritas**: franjas de peligro diagonales rojo/negro arriba y abajo con texto («ALERTA // IMPURITAS CIVITATIS», «NO MIRAR // NO ACERCARSE // NO DIFUNDIR»), símbolos de peligro propios en SVG (triángulos rojos: «!», ventana encendida, ojo tachado, puerta), escala de amenaza de 6 segmentos con el último rayado, tabla de datos, esquema SVG del perímetro, protocolo en recuadro rojo, testimonio. Una hoja por cara del incidente (hecho / secuelas).
- **Fichas de incidente**: tarjeta con borde según nivel (oro → carmesí), barra de escala de amenaza, «Saldo» y «Explicación oficial» en rótulos mono rojos, testimonio como recorte.

**Entrega y Drive**
- Ver el PDF con el usuario **antes** de subir. Los PDF finales van a `Mini-Campaña/Documentos/` en calidad completa; solo lo que es de una sesión puntual va en `Mini-Campaña/Sesión <n>/Documentos/` (hoy, los de E Corp en `Sesión 1/Documentos/`).
- Drive: carpeta **ROL** (`18jtTjxUvOqKyUmnbV7ZweSroFxqVG3zs`), **solo material de jugadores** (nunca copias del máster). El conector rechaza más de ~7 MB: achicar con `.claude/skills/hojas-nueva-ciudad/scripts/comprimir_drive.py entrada.pdf salida.pdf [--lado 1200 --calidad 62]` (aplana imágenes con transparencia; no usar `rewrite_images` de pymupdf, rompe patrones). Subir desde el scratchpad con referencia `sha256:<hash>:<ruta>`. El conector no reemplaza archivos: sube uno nuevo y el viejo queda duplicado.

## Webs, servidor y panel del máster

- **Webs de las corps**: `Corps/<Corp>/Web/sitio/` (la de Black Knives es `Corps/Black Knives/Hoja del Once/`), cada una con su `LEEME - Máster.md`. Los secretos se sellan por huella SHA-256: fuentes en `secretos/` (no se publica) y `python secretos/sellar.py` regenera lo que ven los teléfonos. Nunca poner un código o contenido secreto en `sitio/`.
- **Servidor** (`Mini-Campaña/Servidor/`): nginx 1.30.8 en `C:\Users\Pc\nginx-1.30.8`. `servidor iniciar | detener | reiniciar | estado | sitios | json`. Lo propio de cada PC (ruta de nginx, `"red": "local" | "wifi"`) va en `config.local.json` (no se commitea); `config.json` es compartido con otra PC. Dominios cortos (`http://azarex/`…) con `dominios.ps1`; el wifi necesita `permitir-firewall.ps1` una vez. Python con `qrcode` y `zeroconf`.
- **Panel del máster**: `panel.cmd` → `http://127.0.0.1:8762/`, solo esta PC (nunca en el wifi). Contraseña con hash en `panel/panel.local.json` (no se commitea; `python panel.py --borrar-clave` si se olvida). Pestañas: Sitios (estado, rutas secretas), Códigos (`panel/codigos.json`: cada secreto con código, variantes leídas en vivo de `secretos/`, pista, qué revela, enlaces para abrir/cerrar), Actividad (visitas por dispositivo, códigos acertados o fallidos) y Registro. **Si se agrega un secreto a una web, sumarlo a `codigos.json`.** Para probarlo sin tocar la contraseña: `python panel.py --puerto 8799 --datos <otro.json>`.
- Al cerrar una sesión de trabajo: `servidor detener` y cerrar el panel.

## Mapas de combate

- Skill `mapas-de-combate`: planos en líneas (negro sobre blanco, grilla de 5 pies cuadrada o hex, coordenadas, leyenda automática) a partir de un JSON → `scripts/mapa.py` saca SVG + PNG. Catálogo en `.claude/skills/mapas-de-combate/references/elementos.md`.
- Los mapas van en `Mini-Campaña/Sesión 1/Imagenes/mapas/` (JSON + SVG + PNG). Mirar siempre el PNG antes de entregar. Versión del máster con `marca` y `entrada`; la de jugadores sin eso ni lore oculto.

## Pipeline de producción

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
- EffectCraft acepta scripts estilo After Effects (`file.runScript` con un `.jsx`): los generadores están en `C:\Users\Pc\craft\video\artcraft\` (proyecto `nueva-ciudad.ecproj`) y el script en el scratchpad (`gen-v2.mjs` → `v2.jsx`). Render: `renderQueue.add` + `renderQueue.render {wait:false}` (~25 min para 3:32).
- FilmCraft para el montaje: voz como *dialogue*, música como *music* con `Duck Under Dialogue` + `generateDucking`, export con `loudnessLufs: -14`. Proyecto `nueva-ciudad.fcproj`.
- Después: comprimir con ffmpeg (`-crf 25`) y copiar a `Mini-Campaña/Videos/` (o a `Mini-Campaña/Sesión <n>/Videos/` si es de una sesión). Formato teléfono 1080×1920, 30 fps.
- **Cuidado**: si Claude Code se reinicia, los MCP de EffectCraft/FilmCraft arrancan con un proyecto vacío. Abrir el `.ecproj`/`.fcproj` (o el autoguardado) ANTES de guardar; nunca guardar encima sin verificar `get_project`.

**Música (SoundCraft, skills `musica-soundcraft` + `arreglo-y-mezcla-musical`)**
- Estilo aprobado: ambient electrónico tipo "Neutral 04" de Lobotomy Corporation (original, sin copiar): 120 BPM, Mi menor, pedal de Mi, secuencia en semicorcheas, campana de vidrio, "sonrisa corporativa" Cmaj7/E y Fmaj7/E, tritono oculto. Generadores en el scratchpad (`musica-full/gen-v2.mjs`). WAV en `C:\Users\Pc\craft\audio\`.
- Banda 1–4 kHz despejada para la voz; máster ≈ -16 LUFS, pico real ≤ -1.5 dBTP.

**Estética de terror (analog horror)**: en los momentos clave la música se corta en seco y queda "aire" de cinta (hiss + zumbido 50 Hz); la imagen pasa a blanco y negro con glitch breve; la voz de Angela sigue serena (micro-corte + copia grave casi subliminal); la música vuelve de golpe como si nada. Nada de jump scares ni texto "de terror"; lo institucional asusta más. Evitar placas tipo "FIN DEL COMUNICADO".

## Rolea2

- App de notas del máster. Todo vive en la base SQLite `%APPDATA%\ar.rolea2.app\carpeta.db` (adjuntos en `archivos/`). Para traer al vault lo nuevo: skill `rolea2-a-vault` (`scripts/exportar.py`, prueba sin escribir y después `--escribir`; nunca pisa notas existentes; las anotaciones de una sesión van a `Mini-Campaña/Sesión <n>/`).

## Rutas útiles

- Proyectos de trabajo (fuera del vault): `C:\Users\Pc\craft\` — `in/` (imágenes generadas), `out/`, `audio/`, `video/artcraft/` (EffectCraft/FilmCraft, voces en `voz/carmen/`).
- MCP disponibles: ElevenLabs, ComfyUI, PhotoCraft, EffectCraft, FilmCraft, SoundCraft, VectorCraft, LightCraft, DeckCraft.
