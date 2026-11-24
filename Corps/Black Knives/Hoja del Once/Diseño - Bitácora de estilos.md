#Mini-Campaña #Web #Diseño

# Hoja del Once · bitácora de estilos

Cómo se llegó al aspecto actual del diario de Black Knives, qué se probó y qué reglas quedaron. Sirve para que cualquier página nueva del Sector 11 (o de otra corp) se haga igual: investigar, mostrar opciones lado a lado y recién después construir.

## 1. Primera versión (descartada)

Diario oscuro con letra gótica en la cabecera, serif para el texto, dorado y filetes finos.

- **Qué funcionó:** el contenido (notas, panel lateral, la Noche, criptos, la moneda y la Trastienda).
- **Por qué se cambió:** se veía genérico. Es justo uno de los «looks de IA» más repetidos (fondo casi negro + serif + dorado + filetes de diario). No decía nada del Sector 11.

## 2. Investigación

- **Skills de diseño revisadas:** la guía de diseño de artefactos de la sesión y la skill *frontend-design* de Anthropic. Coinciden en:
  - Partir del mundo del tema: sus materiales, sus objetos, su jerga.
  - Elegir tipografías con carácter, combinadas a propósito, y evitar las de siempre.
  - Poner la audacia en un solo lugar y dejar el resto tranquilo.
  - Evitar los clichés: crema + serif + terracota, negro + un solo color ácido, diario con filetes finos, degradé violeta, todo centrado, tarjetas redondeadas iguales.
- **Plugins de Orca:** solo hay temas para el editor; nada útil para páginas web.
- **Materiales del Sector 11 usados como punto de partida:** mercados bajo lonas, Canal Negro, carteles de criptos que cambian de nombre, afiches de «Se busca» con caras raspadas, la moneda partida, el filo, la jerga que cambia, el libro donde se anota todo lo que se cobra, la cara «corporativa» de un gremio de ladrones.

## 3. Las cinco propuestas

Archivo: `propuestas/Propuestas de diseño.html`. Mismo contenido en las cinco, selector de propuesta y de tamaño (teléfono 390 · tablet 820 · desktop 1280). Usa *container queries* para que cada maqueta responda al ancho de su marco.

| # | Propuesta | Material | Maquetación | Tipografías |
|---|---|---|---|---|
| 1 | Mimeógrafo del Callejón | Fanzine impreso a dos tintas (rojo y azul corridos), papel gris | Collage de recortes en 12 columnas | Anton · Courier Prime |
| 2 | **Pantalla del Canal** ✔ | Carteles LED ámbar del mercado | Mosaicos (bento) | DotGothic16 · IBM Plex Sans Condensed |
| 3 | Muro de afiches | Engrudo, cinta, aerosol, bordes rotos | Mampostería (columnas) | Stardos Stencil · Alfa Slab One · Archivo Narrow |
| 4 | Libro del Filo | Libro de cuentas: hoja rayada, margen rojo, sellos violeta | Una columna + notas al margen | IM Fell English · Special Elite · Nothing You Could Do |
| 5 | Edición de gala | La cara de lujo de la corp: negro sangre y acero | Asimétrica de revista | Bodoni Moda · Hanken Grotesk |

## 4. Elección

**La 2 (Pantalla del Canal) con los afiches de la 3 para «Se busca».** Además se sumó a **Ruda**, la cobradora de Black Knives, como mosaico propio.

## 5. El sistema que quedó

**Idea:** el diario es la pantalla LED del mercado del Canal. Lo único que no es pantalla son los afiches de «Se busca», pegados en una pared dentro del panel. Ese contraste (luz contra papel) es la marca.

**Colores** (`sitio/estilos.css`, bloque `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--fondo` / `--chapa` | `#08090a` / `#111416` | Fondo y mosaicos |
| `--led` | `#ffb03a` | LED ámbar: títulos, cifras, rótulos |
| `--rojo` | `#ff4433` | Urgente, bajas, la Noche, la Trastienda |
| `--ok` | `#6dde8a` | «Calle abierta», subas, «en vivo» |
| `--frio` | `#8fd3ff` | Horas de las notas |
| `--papel` / `--amarillo` / `--pared` | `#ece5d3` / `#f1cf45` / `#36352f` | Afiches de «Se busca» |

**Letras** (todas locales en `sitio/fuentes/`, licencia OFL)

| Rol | Fuente |
|---|---|
| LED (títulos, cifras, rótulos, menú) | DotGothic16 → `hoja-led` |
| Titulares y texto de mosaicos | IBM Plex Sans Condensed → `hoja-cond` |
| Texto largo de las notas | IBM Plex Sans → `hoja-sans` |
| Datos chicos | IBM Plex Mono → `hoja-mono` |
| Afiches: «SE BUSCA» y recompensa | Alfa Slab One → `hoja-afiche` |
| Afiches: nombres | Stardos Stencil → `hoja-stencil` |

**Reglas**
- El efecto de puntos de LED (máscara de 4 px) va solo en textos grandes: el nombre del diario, la Noche, el filo, los títulos de sección, la Trastienda y el nombre de Ruda. En textos chicos no se lee.
- Las ilustraciones son SVG y se tiñen con un filtro CSS para que parezcan fotos en pantalla ámbar (rojo de noche), con líneas de barrido.
- **La Noche cambia el color de todo:** cuando el reloj entra en la Noche (02:33–03:53), `--led` pasa a rojo en toda la página. La Trastienda también es roja, siempre.
- **Portada en cuatro franjas:** arriba (titular + la Noche + filo), notas en grilla pareja, panel (cotizaciones + Ruda + rumores) y pie (Se busca + jerga + clasificados + recortes).
  - Las notas sin ilustración muestran su sección en una pantalla LED, así todas miden lo mismo.
  - Si la última fila de notas queda incompleta, la última nota se estira y pasa a formato horizontal.
- **Teléfono:** una columna, en el orden de las franjas. **Tablet:** dos columnas. **Desktop:** tres o seis columnas.
- **Ruda** tiene mosaico propio: retrato LED, su frase y «El consultorio de Ruda» (preguntas de vecinos y sus respuestas). Se edita en `noticias.js` → `cobradora`. Material para jugadores: no revela lo que Ruda sabe ni lo que le conviene.

## 6. Cómo repetir el proceso

1. Leer el vault y juntar los materiales del lugar (objetos, jerga, costumbres).
2. Armar una página de propuestas con 4–5 direcciones bien distintas entre sí (material + maquetación + tipografías) y el mismo contenido.
3. Revisar cada una en teléfono, tablet y desktop antes de mostrarla.
4. Elegir (se pueden mezclar piezas) y recién ahí rehacer el sitio real.
5. Anotar la decisión acá.
