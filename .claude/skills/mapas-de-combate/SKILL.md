---
name: mapas-de-combate
description: Dibujar mapas de combate en líneas (negro sobre blanco, estilo plano de arquitecto) con grilla de casillas de 5 pies, coordenadas, coberturas y leyenda automática, para la campaña de La Nueva Ciudad (D&D 5e). Salen en SVG y PNG, listos para imprimir o cargar en un tablero virtual. Usala siempre que el usuario pida «un mapa de combate», «un layout», «un plano», «el mapa del encuentro», «pasá esta imagen a líneas», «dibujame el taller/bar/depósito», un battlemap o una grilla para una escena, aunque no diga «líneas» ni «SVG».
---

# Mapas de combate en líneas

Planos de combate limpios: **solo líneas negras sobre blanco**, grilla gris de casillas de 5 pies, símbolos simples y una leyenda que se arma sola con lo que se usó. Nada de texturas ni color: se leen bien impresos en blanco y negro, en el celular o como fondo de un tablero virtual.

El mapa se escribe como un **JSON** de elementos en coordenadas de casillas, y `scripts/mapa.py` lo convierte en SVG y PNG. El ejemplo completo está en `assets/ejemplo-plaza-callejones.json` (con su `.png` al lado): leelo antes del primer mapa de la conversación.

## Flujo

1. **Entender la escena.** Puede llegar de tres formas:
   - **Una descripción** («el taller de Sangre de Silicio, nivel −1, con escalera y depósito»): buscá en el vault lo que ya existe del lugar (`Mini-Campaña/Sesión 1/`, `Lugares/`, las guías del máster de las webs, el croquis de `celda44.json`) y respetalo.
   - **Una imagen** (un mapa ilustrado, una captura): miralo con Read, estimá la grilla (ancho de la imagen ÷ casillas) y pasá cada cosa a coordenadas. Simplificá: lo que no cambia el combate (manchas, basura chica) se va.
   - **Un boceto del usuario**, aunque sea una foto de un papel: respetá su disposición al pie de la letra y solo prolijá.
2. **Preguntar solo lo que cambia el mapa**: el tamaño si no se deduce, si es para el máster (con marcas y entradas) o para mostrar a los jugadores (sin marcas, sin secretos). Default razonable: 20–26 casillas por lado, grilla cuadrada con coordenadas, versión del máster.
3. **Planear el encuentro antes de dibujar** (ver «Diseño» abajo): dónde arranca cada bando, qué cubre, por dónde se entra y se sale, qué se puede romper o usar.
4. **Escribir el JSON** fuera del vault, en el scratchpad (`<nombre>.json`). Formato y tipos en `references/elementos.md`.
5. **Renderizar:**
   ```
   python .claude/skills/mapas-de-combate/scripts/mapa.py "<scratchpad>/<nombre>.json"
   ```
   Deja `<nombre>.svg` y `<nombre>.png` al lado del JSON; cuando el PNG esté revisado, copiá solo el PNG a la carpeta de mapas de la sesión. `--escala 2` para un PNG de doble resolución (imprimir). `--salida` y `--nombre` cambian dónde y cómo se guarda.
6. **Mirar el PNG siempre** con Read y corregir: objetos que se pisan, puertas tapadas por el muro, rótulos encimados, una marca encima de una etiqueta, cosas fuera del borde. Repetí hasta que esté limpio.
7. **Entregar** con la lista de marcas numeradas explicadas (qué es cada «1, 2, 3») y las reglas de lo especial (qué es terreno difícil, qué cobertura da qué). Si el usuario quiere la versión para jugadores, generá una copia del JSON sin `marca`, sin `entrada` y sin lo secreto (`--nombre <x>-jugadores`).

## Diseño de encuentros

Un buen mapa le da al grupo **decisiones**, no solo un fondo.

- **Coberturas repartidas y asimétricas.** Mezclá cobertura media (`barrera`) y total (`columna`, `cobertura_total`, contenedores), sin espejar los lados. Un claro en el medio sin nada obliga a decidir si cruzarlo.
- **El Choque es solo cuerpo a cuerpo.** Los tiradores enemigos quieren distancia y cobertura; los fixers quieren cerrar distancia para chocar. Poné líneas de visión largas para unos y rutas de flanqueo cubiertas para los otros.
- **Tres caminos.** Toda zona importante debería tener al menos dos accesos y, si se puede, uno escondido o vertical (escalera, ventana, trampilla, techo).
- **Cuellos de botella** (pasillos de 1–2 casillas, puertas): ahí brilla el Ataque en Conjunto y un Commander puede taponar con sus tropas.
- **Cosas para usar**: algo que se pueda empujar, romper, prender fuego o apagar (farolas: apagarlas crea `zona` de oscuridad; contenedores para trepar; cables o charcos como `zona` de peligro).
- **Entradas de enemigos y refuerzos** marcadas con `entrada`. En los Callejones de noche, por dónde llegan los **Sweepers** (2:33, 3:00 y 3:25) y qué puertas se pueden cerrar: puerta cerrada = a salvo.
- **Luz**: en los Callejones casi todo está a oscuras salvo los radios de las farolas (`farola` con `luz`). Marcá la oscuridad donde importe.
- **Tamaño**: escaramuza 12–16 casillas; encuentro normal 20–26; jefe o persecución 30+ (o varias hojas).

## Ambientación de La Nueva Ciudad

- **Callejones**: contenedores, volquetes, cajones, escombros, rejas, farolas rotas, persianas metálicas, puestos cerrados.
- **Nido / corporativo**: columnas, mostradores, barreras de seguridad, molinetes, ascensores, vidrio (ventanas), escritorios en hileras.
- **Taller / fábrica**: mesas de trabajo, máquinas (`objeto` con etiqueta), cadenas, cajas de baterías, pozos, pasarelas (`baranda`) y escaleras.
- **Sector 12 / ruinas**: árboles, agua, escombros, muros a medio caer (muros cortados en tramos).
- Rótulos cortos en mayúsculas para lo que no se deduce del dibujo (`MÁQUINAS`, `BARRA`, `ASCENSOR`). Sin marcas comerciales ni nombres de los juegos de inspiración.

## Reglas

- Todo en **español rioplatense**.
- Los mapas van en `Mini-Campaña/Sesión <n>/Imagenes/mapas/` (solo los PNG). Nunca en la raíz del vault.
- La versión para jugadores no lleva lore oculto (ver `CLAUDE.md`: nada de la Biblioteca, de Angela como IA, etc.).
- Si hace falta un símbolo que no existe, agregalo a `scripts/mapa.py` (método nuevo + entrada en `TIPOS` y en `LEYENDA`) y documentalo en `references/elementos.md`, en lugar de improvisarlo con polígonos sueltos en cada mapa.
