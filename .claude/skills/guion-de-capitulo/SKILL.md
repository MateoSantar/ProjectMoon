---
name: guion-de-capitulo
description: Armar el guion del máster de un capítulo (o arco de varias sesiones) de la mini-campaña de La Nueva Ciudad como una página HTML autocontenida con estilo de expediente oscuro — tapa con ilustración, índice de tarjetas, barra lateral, escenas con texto para leer en voz alta, recuadros «solo máster», notas por PJ, tablas d6, bloques de E.G.O/objetos, reparto y cierre — con ilustraciones conceptuales generadas con Z-Image. Usala siempre que el usuario pida «el guion del capítulo», «armame el capítulo», «guion de la sesión en html», «planificá el arco», «ideas para el próximo capítulo… armalo», o un documento de preparación de partida para el máster, aunque no diga HTML.
---

# Guion de capítulo (HTML, estilo expediente)

Un capítulo = un arco de 3–5 sesiones con un jefe final. El guion es **material del máster**: una sola página HTML que se abre en el navegador durante la partida, con todo adentro (fuentes e imágenes en base64, sin archivos sueltos). El usuario aprobó este estilo con el Capítulo 2 («La casa siempre gana»): no lo cambies sin pedido.

Todo en **español rioplatense**. Leé el `CLAUDE.md` del vault antes de escribir lore.

## Flujo

1. **Investigar** (antes de proponer nada):
   - Lore de los PJ involucrados: `Mini-Campaña/Personajes/Jugadores/<PJ>/` (+ notas del máster si hay) y `Mini-Campaña/Documentos/La Voz - Preguntas para los jugadores.md` (deseo, golpe, voz de cada uno).
   - Fichas PDF de PNJ y jefes (`Mini-Campaña/Personajes/**`): leelas con pymupdf (`fitz`) y usá sus mecánicas tal cual (no reinventes stats que ya existen).
   - Notas de lo que pasó: `Mini-Campaña/Sesión <n>/Notas.md`.
   - Material reutilizable: fichas de rango (`Enemigos/<Corp>/Rangos/`), Archivo de E Corp (`Sesión 1/Documentos/`), registros de `Anormalidades/Registros/`, bestiarios de `Documentos/`.
2. **Proponer ideas primero** si el usuario todavía está pensando el capítulo (actos, escenas, opciones). Cuando diga «armalo», escribí el guion. Lo que él ya decidió va como decidido; lo que inventás, con `sug()` (SUGERENCIA) o `sug('ABIERTO')`. **No cierres tramas abiertas**: dalas como tabla de finales posibles.
3. **Ilustraciones** (Z-Image, ~45 s c/u, ~210 s la primera por la carga del modelo). Una por escena fuerte (8–10 por capítulo) + la portada. Ver «Ilustraciones».
4. **Escribir el generador** en `C:\Users\Pc\craft\docs\<capituloN>\gen.py` usando la librería `scripts/guion.py` (ver «Generador»). Ejemplo completo y aprobado: `references/ejemplo-capitulo2.py` (generador monolítico del Cap. 2, mismo CSS; para capítulos nuevos usá la librería).
5. **Revisar**: captura de página entera con Edge headless y mirarla (ver «Revisión»). Corregir y regenerar.
6. **Entregar** en `Mini-Campaña/Capítulos/Capítulo <N> - <Título> - Guion del máster.html`, abrirlo (`cmd //c start "" "<ruta>"`), cerrar ComfyUI, y contarle al usuario qué decisiones tomaste vos.

## Estructura del guion (la del Cap. 2)

- **Tapa**: ilustración de portada a todo el ancho con velo, rótulo mono rojo («Mini-campaña · Light House · Guion del máster»), título grande («Capítulo N · Título») y una línea con sector, sesiones y jefe final.
- **Índice de tarjetas** (4 por fila) y **barra lateral fija** con las secciones.
- **00 · Antes de jugar**: dónde quedó el grupo (de las Notas), la idea que ordena el capítulo en una frase, «Decisiones de este guion · cambiá lo que no te cierre», nivel y ritmo, material que ya existe, y un recuadro «solo máster» con lo que no puede ir a jugadores.
- **01..0N · Sesión X · Título**: una sección por sesión. Cada una empieza con `nota('En corto', …)` y sigue con **Escenas** (`h3`) que tienen: ilustración, `leer()` para leer en voz alta (segunda persona plural, presente, sensorial, sin explicar), viñetas de qué pasa / tiradas con CD / qué deja, tablas de opciones, `pj('SHOKO', …)` para el momento de cada PJ, y `master()` para secretos. Cerrar cada sesión con **«Fin de la sesión N»**: dónde quedan.
- **Final**: qué lo desata (tabla disparador / dónde / cómo empieza), arenas posibles (`grid2` con dos `nota`), contador propio de cada arena, cómo se juega la pelea (rasgos de la ficha del jefe que importan), y **Cómo puede terminar** con `sug('ABIERTO')`.
- **Secciones de reglas propias** (un E.G.O, un PNJ que cambia): `bloque(nombre, tipo, html)` con `<div class="sec">` para subtítulos. Lo nuevo con `sug()`. Si toca una ficha existente, agregá `nota('Para la ficha de X', …)` y ofrecé regenerarla.
- **Reparto**: tabla quién / qué quiere / dónde aparece, y una **tabla d6** de color («Lo que pasa en el salón»).
- **Después del capítulo**: hilos abiertos para el siguiente.

## Generador

```python
import sys; sys.path.insert(0, r'C:\Users\Pc\orca\ProjectMoon\.claude\skills\guion-de-capitulo\scripts')
from guion import *          # Guion, figura, leer, master, nota, pj, tabla, grid2, bloque, sug, reloj
I = r'C:\Users\Pc\craft\in'
g = Guion('Capítulo 3 · Título · Guion del máster', barra_titulo='CAPÍTULO 3')
g.tapa(rf'{I}\c3_portada-11.png', 'Mini-campaña · Light House · Guion del máster', 'Capítulo 3 · Título',
       'Sector X · Sesiones 7 a 10 (aprox.) · Jefe final: …')
g.seccion('prep', '00', 'Antes de jugar')
g.add('<p>…</p>' + nota('Decisiones de este guion · cambiá lo que no te cierre', '<ul><li>…</li></ul>'))
g.seccion('s7', '01 · SESIÓN 7', 'Título')
g.add(nota('En corto', '…'))
g.add(figura(rf'{I}\c3_escena-11.png', 'FIG. 01 · PIE EN MAYÚSCULAS.'))
g.add('<h3>Escena 1 · …</h3>' + leer('…') + '<ul><li>…</li></ul>')
g.guardar(r'C:\Users\Pc\craft\docs\capitulo3\guion.html')
```

- `seccion()` suma la sección a la barra y al índice de tarjetas. El `█` (texto corrupto) se envuelve solo en una fuente que lo tiene.
- Clases CSS disponibles para HTML a mano: `.reloj` (horas en rojo mono), `.sug`, `.leer`, `.master`, `.nota`, `.pj`, `.grid2`, `.bloque` (`.nom`, `.tipo`, `.sec`), `.indice`, `.ilus`. En tablas, la primera columna sale en oro mono: poné ahí el nombre corto (d6, camino, disparador).
- Las imágenes se achican a 1400 px y JPEG 80: el HTML queda en ~3–4 MB con 10 ilustraciones. Fuentes: Chakra Petch (títulos), IBM Plex Sans (cuerpo), IBM Plex Mono (rótulos), desde `hojas-nueva-ciudad/assets/fonts`.
- Paleta: negro #0c0c0d, hueso #d6cbb6, carmesí #d0262c / #8e1b1b, oro oxidado #9c7a35, azul #5b7c99 (solo para las notas de PJ).

## Ilustraciones

Estilo conceptual de novela gráfica, **nunca realista** (decidido: ver CLAUDE.md). Z-Image, **1536×864**, semilla 11, nombre `c<N>_<clave>`:

```
python C:\Users\Pc\ComfyUI-claude\zimage.py "<escena>, stylized graphic novel concept illustration, bold ink lines, flat cel shading with hard shadows, mostly black and bone white with deep crimson and rusted gold accents, minimal background of abstract angular shapes, dark and ominous" --nombre c3_portada --ancho 1536 --alto 864 --semilla 11
```
(con el Python de `C:\Users\Pc\ComfyUI-claude\venv\Scripts\python.exe`). Plantilla con diccionario de prompts: `references/ejemplo-ilustraciones-capitulo2.py`.

- Arrancar ComfyUI: `Start-Process C:\Users\Pc\ComfyUI\venv\Scripts\python.exe main.py --listen 127.0.0.1` (cwd `C:\Users\Pc\ComfyUI`), esperar `/system_stats`. Correr la tanda en segundo plano y escribir el guion mientras tanto. Cerrar ComfyUI al terminar (solo el pid que lanzaste).
- **Describir a los personajes con sus rasgos de ficha** (pelo, orejas, ropa): si no, Z-Image inventa (salió una idol de pelo negro con uniforme escolar en vez de rubia ceniza con vestido de chica mágica).
- **Carteles sin texto**: Z-Image escribe letras inventadas en inglés. Pedí «a blank glowing sign with no letters».
- Mirá una hoja de contactos de toda la tanda antes de armar (PIL, 2 columnas) y rehacé las que fallen.
- Nada de material de jugadores acá, así que pueden aparecer Anormalidades y ruinas de E Corp.

## Revisión

```
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=1400,30000 --screenshot="<scratchpad>/g.png" "file:///<ruta>/guion.html"
```
Recortá por tramos con PIL (la página mide ~18.000 px para 4 sesiones) y miralos: imágenes duplicadas (la portada no va también como FIG. 01), glifos vacíos, tablas que se rompen, numeración de figuras.

## Reglas de contenido

- Es copia del máster: puede nombrar Anormalidades, Carmen, E Corp. Pero cuando algo se **entrega** a jugadores (placas, registros), avisá en un `master()` qué se censura (clases ZAYIN…ALEPH, que E Corp las contenía, la Biblioteca, que Angela es IA).
- Nunca nombrar las inspiraciones (Project Moon, Limbus, Library of Ruina…). Talleres, armas y E.G.O con nombres propios.
- Mecánicas de la casa (Choque, Tensión/Quiebre, Puntos de Escena, Commander, La Voz/Eco, Shin/Mang, E.G.O Hallado y Florecido): usarlas como están en `.claude/skills/hojas-nueva-ciudad/references/mecanicas-casa.md`. Todo rasgo nuevo debería tocar Choque, Órdenes o Escena Simultánea.
- Cada PJ involucrado tiene al menos un momento propio (`pj()`), atado a su lore y a sus respuestas de La Voz.
- Nivel: decí en qué nivel arranca el grupo y cuándo sube, según el jefe final.
