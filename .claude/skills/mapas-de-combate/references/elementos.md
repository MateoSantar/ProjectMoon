# Formato del mapa y catálogo de elementos

Todas las medidas van en **casillas** (1 casilla = 5 pies). Origen arriba a la izquierda: `x` crece hacia la derecha, `y` hacia abajo. Se admiten decimales (`2.6`), y conviene usarlos: así un muro queda pegado al borde de la casilla y los objetos no se ven calcados a la grilla.

## Encabezado

Los comentarios `//` son solo para explicar: el JSON real no los lleva.

```json
{
  "titulo": "Plaza de los Callejones",   // va en el pie, junto a la escala
  "ancho": 24, "alto": 24,               // casillas
  "celda": 40,                           // px por casilla (40 para pantalla; con --escala 2 sale para imprimir)
  "grilla": "cuadrada",                  // cuadrada | hex | no
  "coordenadas": true,                   // letras arriba y números al costado (solo en grilla cuadrada)
  "semilla": 4242,                       // fija la forma de los escombros
  "leyenda": true,                       // la leyenda se arma sola con los tipos que se usaron
  "leyenda_extra": { "zona_peligro": "Cables sueltos (1d6 rayo)" },  // cambia el texto de un ítem de la leyenda
  "pie": "1 casilla = 5 pies",
  "elementos": [ ... ]                   // se dibujan en orden: lo último queda arriba
}
```

Coordenadas en la mesa: la columna `A` va de x=0 a x=1 y la fila `1` de y=0 a y=1. La casilla «M12» es x 12–13, y 11–12.

## Estructura

| tipo | campos | qué dibuja |
|---|---|---|
| `muro` | `puntos` [[x,y],…], `cerrado` (bool), `grosor` (px, 6) | Pared exterior gruesa. Bloquea visión y movimiento |
| `tabique` | `puntos` | Pared interior, más fina |
| `puerta` | `desde` [x,y], `hasta` [x,y] (sobre la línea del muro), `abre` (1 o −1: de qué lado), `abierta` (bool, true) | Hueco con la hoja y el arco de apertura. Con `abierta: false` es una puerta cerrada o persiana (trazo doble con listones). Se dibuja **después** del muro, porque lo «corta». Si la hoja sale para el lado equivocado, invertí `abre` |
| `ventana` | `desde`, `hasta` | Hueco con vidrio. También después del muro |
| `escalera` | `x y w h`, `sube` (n, s, e, o) | Escalones con flecha hacia donde sube |
| `baranda` | `puntos` | Reja o baranda baja: se cruza trepando (cuesta movimiento extra) |
| `calle` | `x y w h`, `central` (bool) | Dos cordones y, opcional, la línea del medio |
| `senda` | `x y w h`, `franjas` | Senda peatonal |

## Cobertura y obstáculos

| tipo | campos | qué dibuja |
|---|---|---|
| `barrera` | `x y w h` | Rayado diagonal = **cobertura media** (+2 CA) |
| `cobertura_total` | `x y w h` | Rayado cruzado denso = **cobertura total** |
| `columna` | `x y` (centro), `r` (0.35), `forma` (redonda o cuadrada) | Columna o pilar: cobertura total |
| `caja` | `x y w h`, `doble` (bool: dos diagonales) | Cajón de madera |
| `contenedor` | `x y w h`, `vertical` (auto) | Contenedor de carga con nervaduras |
| `volquete` | `x y w h` | Contenedor de basura con tapa |
| `mesa` | `x y w h`, `sillas` (n), `redonda` (bool) | Mesa con sillas |
| `vehiculo` | `x y w h`, `frente` (e, o, n, s) | Auto o camión visto desde arriba |
| `objeto` | `x y w h`, `etiqueta`, `redondeo` | Rectángulo genérico (máquina, mostrador, cama…). La etiqueta va adentro |
| `poligono` | `puntos`, `cerrado` (true), `estilo` (obj, fino, barrera, total, agua…) | Forma libre |
| `circulo` | `x y r`, `estilo` | Círculo libre |

**Opción de cualquier elemento con `x y w h`: `"tapar": true`** lo pinta de blanco por dentro, para que tape la grilla o el rayado de una zona (un tren sobre las vías, un puente sobre el agua).

## Terreno y ambiente

| tipo | campos | qué dibuja |
|---|---|---|
| `escombro` | `x y` (centro), `rx ry` (radios), `n` (piedras, 22) | Piedras sueltas. Si cuentan como terreno difícil, poné además una `zona` `dificil` debajo |
| `zona` | `x y w h` **o** `puntos`, `estilo` (dificil, oscuridad, peligro, borde), `etiqueta` | Área marcada: puntos = terreno difícil, cruzado suave = oscuridad, rayado = peligro |
| `agua` | `x y w h` o `puntos` | Olas |
| `arbol` | `x y r` | Copa festoneada |
| `farola` | `x y`, `luz` (radio en casillas, 1.6; 0 = sin círculo) | Poste y radio de luz punteado |
| `antena` | `x y`, `r` (0.3) | Mástil de antena o torre de celosía: estorba pero no da cobertura |
| `tambor` | `x y`, `r` (0.3) | Tambor o barril: cobertura media; si es de combustible, se puede prender |
| `fuente` | `x y r` | Fuente o sumidero circular |
| `alcantarilla` | `x y r` | Tapa |
| `grieta` | `puntos` | Línea de puntos fina |
| `pintura` | `x y w h` o `puntos` | Línea pintada discontinua (cancha, estacionamiento, límite) |

## Para el máster

| tipo | campos | qué dibuja |
|---|---|---|
| `marca` | `x y`, `n` (número o letra) | Círculo numerado para tus notas («1: la trampilla») |
| `entrada` | `desde`, `hasta`, `etiqueta` | Flecha punteada gruesa: por dónde entran enemigos o refuerzos |
| `texto` | `x y`, `texto`, `grande` (bool), `rotar` (grados) | Rótulo con contorno blanco, legible encima de la grilla |

## Errores comunes

- **Puertas y ventanas antes que el muro**: el muro las tapa. Van después.
- **Objetos que se pisan**: revisá el PNG. Un objeto sobre una barrera o dos cajones superpuestos confunden la cobertura.
- **Etiquetas sobre marcas**: si un `objeto` tiene `etiqueta`, no pongas una `marca` en su centro.
- **Rótulos fuera del mapa**: un `texto` a menos de 1 casilla del borde puede salirse; movelo hacia adentro.
