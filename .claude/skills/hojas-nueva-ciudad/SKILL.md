---
name: hojas-nueva-ciudad
description: Generar hojas y documentos PDF de la campaña de La Nueva Ciudad (D&D 5e con mundo Project Moon) con el estilo "expediente de La Cabeza" — fichas de personaje de PNJ con retrato, bestiarios y bloques de estadísticas de enemigos, jefes Commander, fichas de mecánicas y reglas caseras, clases, subclases, objetos o E.G.O, sindicatos y facciones. Usala siempre que el usuario pida "hojas", "fichas", "la hoja de <personaje>", "un PNJ", "stat blocks", "bestiario", "estadísticas de enemigos", "un PDF de reglas/mecánicas", "una clase nueva", o diga "generame las hojas de X", aunque no mencione PDF ni el estilo. Las fichas de personaje siempre van en PDF, nunca en Markdown.
---

# Hojas de La Nueva Ciudad

Documentos PDF para la mesa, todos con la misma identidad: un **expediente técnico de La Cabeza**. Fondo negro, texto hueso, acentos carmesí y oro oxidado, títulos en sans técnica (Chakra Petch), cuerpo en IBM Plex Sans y rótulos en IBM Plex Mono. **Nada de estética de pergamino o de manual de D&D**: el usuario la rechazó porque La Nueva Ciudad es tecnológicamente avanzada.

Todo en **español rioplatense**. Leé el `CLAUDE.md` del vault antes de escribir lore.

## Flujo

1. **Investigar el material.**
   - Leé las notas del vault que correspondan (`Conceptos/`, `Personajes/Enemigos/`, `Sindicatos/`, `Corps/`, `Mini-Campaña/Lore/Lore.md`).
   - Leé `references/mecanicas-casa.md` para que lo nuevo interactúe con Choque, Escena Simultánea, Commander y E.G.O.
   - Para regenerar un documento que ya existe, mirá `references/documentos.md`.
   - Si el usuario nombra una inspiración de Project Moon (un sindicato de Library of Ruina, un personaje de Limbus Company), buscala en la web (libraryofruina.wiki.gg, limbuscompany.wiki.gg) y tomá la **idea**, no la copies: nombres, números y textos propios.
2. **Preguntar solo lo que cambia el resultado.** Para qué nivel de grupo es, si es para jugadores o solo para el máster. Si no está claro y hay un default razonable (mini-campaña: 4 fixers de **nivel 5**, grado 9 en el Registro; umbrales del grupo en PX ajustados: medio 2.000, difícil 3.000, mortal 4.400), usalo y decilo.
3. **Escribir el contenido.** Copiá `assets/plantilla.html` como `cuerpo.html` en una carpeta de trabajo nueva: `C:\Users\Pc\craft\docs\<nombre>\`. Reemplazá los textos y borrá los componentes que no uses. La plantilla lista todos los componentes en un comentario.
4. **Generar el PDF:**
   ```
   python "<skill>/scripts/build.py" "C:\Users\Pc\craft\docs\<nombre>" --nombre <nombre>
   ```
   Se usa el Python del sistema (ya tiene pymupdf). El script inyecta el CSS con las fuentes locales e imprime con Edge headless. También genera previas en `previa/` y avisa si quedó alguna fuente Type3.
5. **Mirar las previas antes de entregar.** Siempre.
   - Leé `previa/hoja.png` para ver la diagramación general.
   - Leé uno o dos `previa/pag_NN.png` para comprobar la legibilidad.
   - Buscá páginas medio vacías, bloques cortados, títulos que se parten feo y columnas desbalanceadas. Corregí y volvé a generar.
6. **Entregar.** Agregá `--copiar "C:\Users\Pc\orca\ProjectMoon\Mini-Campaña\Documentos\<Título>.pdf"` (o `Mini-Campaña\Sesión <n>\Documentos\` si es de una sesión puntual) y abrilo con `cmd //c start "" "<ruta>"`. Las carpetas `Mini-Campaña/Sesión <n>/` son las sesiones; las fichas de PNJ van aparte, en `Mini-Campaña/Personajes/Aliados|Neutrales|Enemigos/` (un sindicato con varios enemigos, en su subcarpeta: `Enemigos/Sangre de Silicio/`), y el lore de los jugadores en `Mini-Campaña/Personajes/Jugadores/<Jugador>/`.
   - Al usuario, contale qué contiene.
   - Marcá **qué inventaste**: nombres, lore, interpretaciones de reglas ambiguas. Así lo puede revisar.

## Por tipo de hoja

### Fichas de personaje (PNJ con nombre)
**Siempre PDF, nunca notas `.md`**: el usuario lo pidió así. Un PDF por personaje en `Mini-Campaña/Personajes/<Aliados|Neutrales|Enemigos>/<Nombre>.pdf`; el retrato va adentro del PDF y el original queda en `C:\Users\Pc\craft\docs\personajes\retratos\Retrato - <Nombre>.png`, fuera del vault.

- **Generador:** `C:\Users\Pc\craft\docs\personajes\`. Los datos de cada personaje van en `personajes.py` (diccionario `PERSONAJES`); `gen.py [slug…]` escribe `<slug>/cuerpo.html` y copia el retrato a `<slug>/img/retrato.jpg`. Después:
  ```
  python "<skill>/scripts/build.py" "C:\Users\Pc\craft\docs\personajes\<slug>" --nombre <slug>
  copy <slug>\<slug>.pdf "C:\Users\Pc\orca\ProjectMoon\Mini-Campaña\Personajes\<Categoría>\<Nombre>.pdf"
  ```
  (No uses `--copiar` con rutas armadas en bash con variables: ya dejó un archivo con nombre roto.)
- **Shin y Mang:** si el personaje los tiene, van en una **sección aparte** (clave `shin` del personaje: `titulo`, `imagen`, `pie`, `html`, `salto`) con una imagen del personaje con el Shin encendido: aura dorada como fuego que envuelve la silueta (halo dorado-naranja, llamas que suben, brasas, borde dorado) y, si tiene Mang, anillos de luz cálida alrededor del arma, perpendiculares al filo. Se hace con img2img del retrato (Z-Image, denoise 0,55–0,7) y el aura con PIL encima; la imagen va en `retratos/<Nombre> - Shin.png` con `extras=['Shin']`. Cada Shin y cada Mang tiene efectos propios: escribí los del personaje, no un efecto genérico. En las estadísticas, solo una línea que remite a la sección.
- **E.G.O Florecido:** si el personaje lo tiene, otra sección aparte con la clave `ego` (mismas claves que `shin`; `imagenes=[(img, pie), …]` para mostrar cada etapa y `ancho` en cm para la columna de imágenes). Se arma en los 5 pasos (frase, forma y arma, pasivo, activación 1/2 puntos, Sobrecarga propia) más cómo funciona en la mesa.
- **Glosario automático:** `gen.py` agrega al final de cada ficha un glosario con los términos de reglas de la casa que aparecen (Tensión, Quiebre, Choque, Humo, Temblor…), sacados de `glosario.py`. Si una ficha usa un término nuevo (un estado, una mecánica), sumalo a `glosario.py`. El usuario lo pidió para tenerlo a mano en la mesa.
- **Daño siempre explícito:** cada golpe de una Técnica lleva sus dados y su promedio, nunca solo «daño»; cada Técnica, el total si impactan todos.
- **Página 1:** componente `.perfil`. Retrato a la izquierda (`figure.retrato` con `figcaption` corto: REF y una palabra), a la derecha `.alias`, `.nombre`, `.cargo`, `.datosp` (4–6 datos: sector, afiliación, grado, sesión…) y `.frases`. Debajo, en `section.cols`: Quién es (quiere, cómo habla, sabe), Aspecto, equipo o rasgos de color, Ganchos. Los secretos van en `.solo-master`. Lo inventado, con `<span class="lvl">SUGERENCIA</span>` en el título.
- **Estadísticas:** combatientes, `.bloque.jefe` en su propia `section` (con `.seccion` si es largo). Civiles: un bloque de Plebeyo en `<section style="margin-top:.4cm">` (fuera de `.cols`, si no se monta sobre el texto).
- **Jefes con ataques propios:** una página más de **Técnicas** (`h3` por técnica, `.vineta` con armas y golpes, lista de golpes, la técnica final en `.nota.roja`, cierre `.ejemplo` «Cómo pelea»). Si el personaje viene de una inspiración, investigá sus ataques reales y adaptalos a golpes, Choque, Tensión y estados por pilas. Ojo: los estados tienen máximo 5 pilas (Manual, cap. 6); si el jefe las supera, dale un rasgo que lo permita. **Los talleres de sus armas se cambian por los de la Cámara de Talleres de la partida** (lista `TALLERES` en `C:\Users\Pc\craft\docs\manual\cap_arsenal.py`), eligiendo el de la misma especialidad: lanza rápida → Sesgo, espadón rompeguardias → Hierros Cuña, arma barata convertible → Bisagra, martillo → Ancla, filo fino → Vela, garras → Zarpa, espadas gemelas de contraataque → Vidrio, fuego → Armería Mirilla o Vela. Nunca nombres oficiales de talleres. Los nombres de técnicas propias de un personaje sí pueden quedar.
- **Retrato:** estilo de ficha de RPG coreano pintado, fondo gris liso, de pie (receta en `.claude/referencias/produccion.md`). Generá 2–3 semillas con Z-Image y elegí; mirá la cara de cerca.
- La ficha es material del máster: pie `FICHA DE PERSONAJE · COPIA DEL MÁSTER`.

### Bestiario / enemigos
- **Primera sección: el grupo.**
  - Quiénes son y su credo.
  - El precio o la debilidad de su estilo de vida.
  - Cómo pelean.
  - Un **estado o mecánica propia** en una `.nota.roja`. Ejemplo: la Estática de Sangre de Silicio, −1 por carga a ataque y Choque. Que toque al Choque, las Órdenes o la Escena Simultánea.
  - Botín. **Nunca** una caja de «Inspiración»: no se nombran las fuentes (ni Project Moon, ni Limbus, ni Library of Ruina, ni otros juegos).
- **Tropa:** bloques en `.grilla`, de a dos por fila. Cerrá con un `.ejemplo` "Cómo jugarlos".
- **Élite / variantes:** bloques en `.grilla`. Dales un rasgo con **tabla d6** de color narrativo, por ejemplo frases residuales o piezas que se rompen. Esas tablas son lo que más vida da.
- **Jefe:**
  - `.bloque.jefe` a lo ancho, casi siempre un **Commander** con su nivel y Doctrina. Usá los números de "Construcción rápida" en `references/mecanicas-casa.md`.
  - Un **rasgo propio** que conecte su mecánica de grupo con las Órdenes.
  - Un párrafo "En combate" con su turno tipo y su punto de quiebre.
- **Encuentros:** tabla de escuadras con Puntos de Escena, escenarios del sector, tácticas y un recordatorio de reglas.
- **Números:** `references/reglas-5e.md` (VD, PX, CA, PG, ataque, daño). Revisá que el promedio de los dados esté bien calculado.

### Fichas de mecánicas
- Una mecánica por página (`section.cols.seccion`), cada una con:
  - `.resumen` (tipo, cuándo, costo, tirada);
  - explicación;
  - `ol.pasos` para la resolución;
  - tabla de resultados;
  - **un ejemplo jugado con números** en `.ejemplo`;
  - una `.nota` "Criterios para la mesa" con los casos borde.
- Si una regla de las notas es ambigua, elegí una interpretación, escribila clara y avisale al usuario cuál elegiste.
- Reglas inventadas que no estaban en las notas: en `.nota.opcional` y marcadas como opcionales.
- Cerrá con una página de **referencia rápida**.

### Clases, subclases, objetos
- Tabla de progresión ancha (`<table class="ancho">` con `colgroup` y `table-layout:fixed`).
- Rasgos con `<span class="lvl">Nivel 3</span>` en el `h4`.
- Notas de diseño al final.

## Reglas de contenido

- **Material de jugadores sin lore oculto.** En las copias del máster sí puede aparecer. En lo que ven los jugadores, no nombres:
  - COGITO;
  - las clases ZAYIN…ALEPH;
  - que E Corp usaba Anormalidades;
  - WhiteNight;
  - La Bruja Gris;
  - el objetivo secreto de The Hand.

  Los eventos de `Sesiones/` no ocurrieron en la mini-campaña.
- **No decidas tramas abiertas.** Ejemplo: qué le pasó a la hija de Orlando. Si un enemigo lo toca, dejalo como gancho para el máster.
- **No edites notas existentes del vault** sin pedido. Los PDF generales van a `Mini-Campaña/Documentos/` y solo los de una sesión puntual a `Mini-Campaña/Sesión <n>/Documentos/` (las fichas de PNJ, a `Mini-Campaña/Personajes/Aliados|Neutrales|Enemigos/`); las fuentes de trabajo, a `C:\Users\Pc\craft\docs\`.
- El tono es institucional: lo inquietante sale de lo frío y lo burocrático, no de adjetivos de terror.

## Diagramación: lo que ya falló y cómo se arregla

- **Bloques de estadísticas en `.cols`.** Chrome los manda a columnas raras y deja medias páginas vacías. Usá siempre `.grilla` (grid de dos columnas) para los bloques.
- **Una fila de la grilla no entra en el resto de la página.** Pasa entera a la siguiente. Compactá (los bloques ya son compactos), reordená cuál bloque va con cuál o mové el `.ejemplo` a otra fila.
- **Nombres largos en `.nombre`.** Se parten feo. Poné el nombre corto ("Cáscara") y la clasificación en `.tipo` ("Prototipo Serie-C · Constructo mediano").
- **Párrafos de introducción en `.cols`.** Se parten entre columnas. Usá `<p class="intro">`.
- **Fuentes.** No agregues fuentes de Google por `<link>`: las variables se incrustan como Type3. Si hace falta otra, bajá el TTF estático con `curl -A "Wget/1.21" "https://fonts.googleapis.com/css2?family=..."` y ponela en `assets/fonts/`.
- **Imágenes.** Si el usuario las quiere, generalas con la skill `imagenes-comfyui-photocraft` usando la paleta del mundo. Ponelas en la carpeta de trabajo y usalas con `.emblema`, `.arte` o en la `.tapa` (`<img>` + `<div class="velo">`).

## Ilustraciones chicas (`.ilus`)

Para ilustrar mecánicas o reglas: chibis sin rostro con traje negro y corbata roja (estilo Project Moon), generados con ComfyUI `anime` en 1216×832. Receta de prompt que funcionó: `1other, chibi, cute, faceless, blank face, empty face, black hair, short hair, black suit, red necktie, white shirt, black gloves, <acción>, full body, simple background, white background, flat color, thick outline, safe` y en el negativo `eyes, mouth, nose, facial features, text, watermark, colorful clothes, giant head`. Evitar "super deformed / round head" (salen cabezas gigantes). Recortar y blanquear el fondo con `C:\Users\Pc\craft\docs\mecanicas\recortar.py` (Python del venv de ComfyUI, que tiene PIL) y poner `<figure class="ilus"><img src="img/x.png"><figcaption><b>FIG. 01</b><span>texto</span></figcaption></figure>` dentro de las columnas.
