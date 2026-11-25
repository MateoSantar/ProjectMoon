#Mini-Campaña #Web

# El Yunque · guía del máster

La hoja semanal de la Catedral del Clavo (Sector 10), tal como la cuelga Nails & Hammer en su web: cada número es una hoja de papel clavada en una viga de acero. Doblez, tinta corrida, minio fuera de registro, sello violeta del Censor y avisos tachados.

> [!warning] Solo para el máster
> Esta nota y la carpeta `secretos/` no se publican. Los jugadores ven `sitio/`.
> El secreto no se puede leer en el código fuente: el ritmo se comprueba por huella y el dorso viaja en un archivo con nombre al azar.

## Vistas

| Ruta | Qué es |
|---|---|
| `#/` | La hoja de esta semana (n.º 361): sermón, orden de la misa de forja, golpes de la semana, actos de fe, clavos entregados, avisos de los fieles |
| `#/hoja/357` … `#/hoja/361` | Números anteriores. Cada hoja enlaza a la anterior y a la siguiente |
| `#/archivo` | Las cinco hojas y un **buscador** que busca en sermones, avisos, actos de fe y clavos. `?q=liebre` lo abre con una búsqueda hecha |
| `#/misa` | Cuadernillo de la misa: la semana de misas (marca el día de hoy), cómo se golpea, la oración del martillo y el cantoral |
| `#/yunque` | **La interacción:** golpear el yunque desde el teléfono. Suena (se puede apagar), vibra y suma al contador de la semana. Los golpes quedan guardados en el dispositivo y aparecen en la hoja («N son tuyos») |
| `#/dorso` | El secreto. Solo abre con la llave |

Sirve para la mesa así: los jugadores que entran al Sector 10 aprenden la oración que pide el Control de Hierro, a qué hora es la misa y qué se espera de un fiel. Los avisos son ganchos: Tomé Arrieta desaparecido, la huelga de la Fundición 3, los Vidal de la Calle Seis, la comisión de Black Judge.

## El secreto: el dorso de la hoja (la red de la Liebre)

**Cómo se llega:**
1. La liebre aparece en dos avisos. Hoja 361: «Se perdió un clavo de nacimiento grabado con una liebre… que lo lleve a la Calle Seis». Hoja 360: «Se encontró en el atrio una liebre de trapo… golpeá la puerta tres veces, después dos, después seis». La hoja 358 publica la sastrería de capuchas de la Calle Seis. Buscar «liebre» en el archivo junta las pistas.
2. En `#/yunque` dice: «El yunque cuenta como cuenta una puerta: por tandas. Entre tanda y tanda, una pausa.»
3. Hay que golpear el yunque **3 veces, pausa, 2 veces, pausa, 6 veces** y esperar. La pausa entre tandas es de más de un segundo; la tanda termina a los dos segundos y medio sin golpes.
4. La hoja contesta «La hoja se da vuelta sola. Del otro lado alguien escribió en lápiz.» y aparece «↻ dar vuelta la hoja». Desde entonces, en ese dispositivo la hoja de la semana muestra una marca en lápiz que lleva al dorso.

Un ritmo equivocado solo suma golpes: no hay mensaje de error, así nadie sabe que existe un secreto.

**Qué revela** (escrito a mano, firmado «la Liebre», con el dibujo de una liebre):
- Contacto: martes y viernes, después de la misa, Calle Seis, puerta sin cartel; pedir una capucha «de talle largo».
- Ruta de salida: tren de carga de las 04:10 al Once, último vagón de chatarra; se sube en la curva del Riel.
- **Andén 0:** de ahí salen los derivados del Control de Hierro. Nadie sabe adónde. «Volvieron dos clavos. Ninguna persona.»
- Una línea tachada: los clavos sin dibujo los forja «O.» en la Fundición 3 (el maestro Bruno Ocampo, que la hoja 358 nombra como herrero de turno).
- Tomé Arrieta está con la red.
- A los Vidal los señaló alguien de adentro de la Catedral.
- En el Once: no pedirle nada a Black Knives; preguntar en el Canal por «la sastrera».
- Desde que el «sindicato del rayo» (Sangre de Silicio) se instaló al sur del Once, dos de los suyos no llegaron. Uno tenía una mano de metal.
- **Contrato:** escoltar a una familia de cuatro, un martes, del Callejón Sur a la curva del Riel antes de las 04:10. Pagan 60.000 ahn. Para aceptarlo hay que dejar un clavo sin grabar en el atrio.

**Darlo sin el ritmo:** abrí `http://nailshammer.localhost/?llave=<contenido de secretos/llave.txt>` en el dispositivo. Para cerrarlo (y borrar los golpes guardados): `?cerrar`.

### Editar y volver a sellar

- `secretos/golpe.json`: los ritmos que abren el dorso, como números separados por espacios (`"3 2 6"`), y lo que dice la hoja al abrirse.
- `secretos/dorso.json`: el texto del dorso. Cada bloque admite `"tachado": true` o `"fuerte": true`. El dibujo es un SVG en `"dibujo"`.

Después de editar, desde la carpeta `Web/`: `python secretos/sellar.py`. Genera:
- `sitio/g/<huella>.json`, uno por ritmo (SHA-256 de `el-yunque|golpe|` + ritmo);
- `sitio/d/<llave>.json`, el dorso con un nombre al azar.

Las dos carpetas llevan un `index.html` vacío, así no se listan aunque el servidor liste carpetas. La llave está en `secretos/llave.txt` y se reusa. Para que todos tengan que volver a golpear: borrá `llave.txt` y volvé a sellar.

## Editar la hoja

Todo el texto está en `sitio/datos.js`:
- **Número nuevo:** copiá el primer bloque de `ediciones`, subile `numero` y `semana` y ponelo arriba de todo. El primero es la hoja actual.
- `golpes`: la cuenta de la semana (en la hoja actual se le suman los golpes del dispositivo).
- `avisos`: `{ titulo, texto }`, o `{ retirado: true }` para un aviso tachado por el Censor.
- `orden`, `semana`, `golpe`, `cantos`, `oracion`: la página de la misa y el orden que se imprime en cada hoja.

No pongas en `datos.js` nada del dorso: ese archivo lo descarga cualquiera.

## Archivos

- `sitio/`: lo que se publica (`index.html`, `estilos.css`, `app.js`, `datos.js`, `img/emblema.png`, `fuentes/`, `g/`, `d/`).
- `sitio/fuentes/`: Pirata One, Libre Caslon Text y Reenie Beanie, locales, con `LICENCIA-OFL.txt`. El sitio no pide nada a internet.
- `secretos/`: fuentes del secreto y `sellar.py`. No se publica.
- `capturas/`: pruebas a 390, 820 y 1280 px (`sitio-hoja`, `sitio-hoja359`, `sitio-archivo`, `sitio-misa`, `sitio-yunque`, `sitio-dorso`).
- `Propuestas - Nails & Hammer.html`: las tres propuestas de diseño (se eligió «El Yunque»).

## Lore nuevo para confirmar

Inventado para este sitio. Confirmalo o cambialo:
- **Personas:** Censor Ulrico Brand; Predicador Anselmo Cuña (Púlpito Norte); Hermana Odila Ferrán (Púlpito Sur); Predicador Mayor Gaspar Lenz; aprendiz Tomé Arrieta (desaparecido el día 312, está con la red); maestro herrero Bruno Ocampo (Fundición 3, forja clavos limpios para la red); la familia Vidal de la Calle Seis (allanada en la semana 44).
- **La red de la Liebre:** es el nombre de la red que saca a los descubiertos del sector. Seña: la liebre. Contacto: la sastrería sin cartel de la Calle Seis. Salida: tren de carga de las 04:10 al Sector 11. Contacto en el Once: «la sastrera», en el Canal.
- **El Andén 0:** andén del Control de Hierro que no figura en los horarios del WARP; por ahí salen los derivados.
- **La misa de forja:** el Martillo Mayor pesa veinte toneladas y lo mueven ocho hombres; da tantos golpes como días pasaron de la semana. El domingo se golpea una vez por cada persona que falta en el sector. El jueves hay misa de inspectores y el sábado, de los turnos de noche.
- **La comisión de Black Judge** pidió la lista de los derivados de tres meses (212 nombres). La Catedral la entregó sin direcciones.
- **Relación con la mini-campaña:** el sermón de la hoja 361 nombra el ataque a la tienda de Orlando (sin nombrarlo). La hoja 360 avisa que una oficina de fixers del 12, Plaga Urbana, pasó en tren hacia el Once (Light House, sin nombrarla). El dorso dice que Sangre de Silicio se queda con no humanos que huyen del 10 (dos no llegaron, uno con una mano de metal). Si no querés ese cruce, borrá ese bloque de `secretos/dorso.json` y volvé a sellar.
- **Clavo de nacimiento:** se forja al tercer día delante del padre, mide lo que un dedo del recién nacido, lleva el número del Registro y una señal de familia (herradura, espiga, llave).
