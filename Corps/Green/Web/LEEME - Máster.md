#Mini-Campaña #Web

# Portal de La Sede · guía del máster

El sitio oficial de [[Green]] para los teléfonos de la mesa. Quiere parecer el de una corporación seria y no le sale: el organigrama cambia solo cada pocos minutos, alguien corrige los textos a fibrón y la tabla de contratos muestra lo que Green cobró y no cumplió. Tiene un secreto: el **archivo de memos**.

> [!warning] Solo para el máster
> Esta nota tiene la solución. Los jugadores ven `sitio/`. Esta nota y `secretos/` no se publican.
> El cargo que abre el archivo no está en el código de la página: se comprueba por huella (SHA-256), y los memos viajan en un archivo con nombre al azar.

## Dónde está

- Dirección: `http://green.localhost/` (la suma el coordinador al servidor de la campaña, `Mini-Campaña/Sesión 1/Servidor/`).
- `sitio/`: lo que se publica. `index.html`, `estilos.css`, `app.js`, `datos.js`, `img/`, `fuentes/` (Bricolage Grotesque, Familjen Grotesk y Caveat Brush, todas OFL, sin internet).
- `secretos/`: fuentes del secreto y `sellar.py`. **No se publica.**
- `capturas/`: capturas de prueba a 390, 820 y 1280 px.
- `Propuestas - Green.html`: las tres propuestas de diseño. Esta es la «Portal de La Sede».

## Vistas

| Ruta | Qué muestra |
|---|---|
| `#/` | Portada: «Una corporación ~~seria~~ casi», cifras, comunicados del directorio, últimos cambios de cargo |
| `#/directorio` | Organigrama vivo, cambios de hoy, reglas para ganar un cargo |
| `#/contratos` | Bolsa de contratos para fixers (botón «Me anoto») y contratos con otras corps, con filtro cumplido / cobrado / perdido / en eso |
| `#/cargos` | **Pedí tu cargo** (generador con tarjeta) y **Consultá un cargo** (acá está el secreto) |
| `#/ruinas` | Ruinas con su estado, Cuevas de Brote por giro, precios de chatarra, consejos |
| `#/inversores` | «Green Corp. agradece a sus inversores.» → «No hay.» |
| `#/memos` | El archivo de memos. Solo aparece en el menú del teléfono que lo abrió |

## Lo que se usa en la mesa

- **Organigrama vivo.** Cada 4 minutos un cargo cambia de mano: el titular queda tachado, el nuevo aparece escrito a fibrón y sale un memo flotante («Garrapata pierde Cosecha y Fiestas. La agarra Tía Nerra.»). Sale del reloj, no del azar: **todos los teléfonos ven lo mismo a la misma hora**. La franja naranja muestra cuánto falta para el próximo cambio. Sirve para improvisar NPC: el que tenga el cargo cuando los jugadores llegan a La Sede es con quien hablan.
- **Pedí tu cargo.** Cada jugador escribe su nombre y recibe un cargo absurdo con tarjeta de presentación («Jefe de Seguridad de Gritos adjunto»). «Pedir otro» tacha el anterior. «Me lo quedo» lo deja en la franja del teléfono. Encaja con el trasfondo *Chatarrero de las ruinas* (rasgo *Gerente de algo*).
- **Me anoto**: marca un contrato de la bolsa en ese teléfono. No avisa a nadie: es para que el grupo recuerde qué quiere tomar.

## El secreto: el archivo de memos

**Cómo se llega.** En **Cargos → Consultá un cargo** hay que escribir **Gerente del Tercer Giro**. También valen «Gerenta del Tercer Giro», «Gerencia del Tercer Giro» y las versiones con «3er» o «3.er». Mayúsculas, tildes y espacios no importan. «tercer giro» solo **no** abre.

Pistas en el sitio:
1. En el organigrama hay un cargo tapado con cinta: «Gerencia del ▓▓▓▓▓▓ Giro». Seis letras. Nunca cambia de mano: «no se reparte».
2. En Ruinas y cuevas, el giro prohibido de las Cuevas de Brote es el «3.er giro».
3. Si consultan «giro» o cualquier cargo con «giro», el padrón devuelve «Gerencia del ▓▓▓▓▓▓ Giro · Consultas sobre este cargo: no se atienden».
4. En Contratos, la última fila está mojada: no se lee con quién ni qué, pero dice **COBRADO** y «¿quién firmó esto?». En la bolsa hay un contrato: «Averiguar qué firmó Green en su último contrato».
5. En la mesa, un NPC de Green puede decir el cargo entero («eso es cosa del Gerente del Tercer Giro, y ese cargo no existe»).

Al acertar, la consulta contesta «Ese cargo no se reparte. Pero ya que preguntás: el último Encargado de Memos dejó esto antes de irse a dormir.» y abre `#/memos`. Desde ahí, «Memos» queda en el menú **de ese teléfono**.

**Qué revela** (seis memos escritos en lo que había: una chapa, la tapa de un cajón de baterías, la heladera, una bolsa de papa, la espalda de un mameluco y la tapa de una lata):
- Green **ya cobró** por entregar algo que está en el **tercer giro de las Cuevas de Brote**, antes de la cosecha.
- Pagaron con **40 cajones de baterías de celda húmeda**. Los que fueron a pagar «eran de metal» y uno «hablaba como una radio». Coincide con la *Hoja del Once*: alguien del Once compra baterías de celda húmeda por cajón, y el jefe del sindicato nuevo tiene «la garganta de metal y habla como una radio». Es decir, **Sangre de Silicio**.
- Desde la Sesión 1 está votado que **nadie baja al tercer giro**, así que Green piensa contratar **fixers de afuera** «que no sean del 12, que no pregunten». Tobo anotó: «¿Los de la Ruta Vieja? Se fueron al 11.» (Light House.)
- La entrega es **la noche de la fiesta de la cosecha, en la boca de las Cuevas de Brote**. «Ellos traen el carro.»
- Nadie en Green sabe qué hay en el tercer giro: «(no contestar por memo)».

### Abrir o cerrar en un teléfono

- Para abrirlo sin resolverlo (por ejemplo, si lo encuentran en papel): `http://green.localhost/?pase=<llave>#/memos`, con la llave de `secretos/llave.txt`.
- Para cerrarlo en un teléfono: `http://green.localhost/?cerrar`.

### Editar y volver a sellar

Las fuentes están en `secretos/`:
- `secretos/puerta.json`: los cargos que abren el archivo y lo que contesta la consulta.
- `secretos/memos.js`: los memos. `superficie` puede ser `chapa`, `carton`, `heladera`, `papa`, `mameluco` o `lata`.

Después de editar cualquiera de los dos, corré desde `Corps/Green/Web/`:

```
python secretos/sellar.py
```

El script escribe:
- `sitio/puerta/<huella>.json`: un archivo por cargo válido, con la llave.
- `sitio/m/<llave>.js`: los memos, con un nombre al azar.

La llave se guarda en `secretos/llave.txt` y se reusa. Para echar a todos los teléfonos que ya entraron: borrá `llave.txt` y volvé a sellar.

No pongas el cargo secreto en `datos.js`, `app.js` ni `index.html`: se leería en el código fuente.

## Editar el contenido

Todo el texto público está en `sitio/datos.js`: comunicados, organigrama, aspirantes a cargos, motivos de cambio, bolsa de contratos, contratos con otras corps, padrón, ruinas, precios, cuevas y consejos.

- **Correcciones a fibrón** dentro de cualquier texto: `{{texto oficial|corrección}}` tacha y escribe encima; `{{|nota}}` deja solo una nota a mano.
- **Ritmo del organigrama:** `sede.ritmo` en segundos (240 = 4 minutos). Para probar: `?ritmo=20`.
- `fijo: true` deja un cargo sin cambiar nunca. `nota` se muestra siempre; `notaVacante`, solo mientras el cargo está vacante.
- La cifra de contratos (`11 / 2`) se calcula sola con la tabla `conCorps`.

Parámetros útiles: `?ya` muestra todo sin animaciones (capturas), `?ritmo=N`, `?pase=<llave>`, `?cerrar`.

## Lore nuevo para confirmar

Todo esto lo inventé para el sitio. Si algo no te sirve, cambialo en `datos.js` o en `secretos/memos.js` y volvé a sellar.

- **Secreto:** Green le vendió a Sangre de Silicio algo del tercer giro de las Cuevas de Brote, cobró en baterías y la entrega es en la fiesta de la cosecha. No dije qué hay en el tercer giro.
- **Sesión 1 (año 0):** se votó que nadie baja al tercer giro. Existe el cargo «Gerencia del Tercer Giro», que no se reparte.
- **Light House** alquila en la Ruta Vieja y le debe alquiler a Green. El comunicado del martes dice que salió en el WARP al Sector 11 (sin nombrar a nadie de la oficina).
- **Directorio de Green:** Tobo (presidente desde el miércoles), Bruga Tresdientes (ex presidenta), Pila Raspa (Vicegerente de Zanahorias), Ñaco (Ruinas del Norte), Mopi (Secretario del Secretario), Grell (seguridad de la puerta del galpón 4), Durga (Cosecha y Fiestas), Zub (Tractores), Tía Nerra (alquileres de la Ruta Vieja), Kipo (Sogas y Escaleras), Fenk, Ruda Dosmuelas y otros aspirantes. La sesión en curso es la 2.551 y la reestructuración vigente, la 364.
- **Lugares:** Llanura del Molino, Colinas de Pasto Alto, Aldea Raspa, puente de Las Tres Vacas, galpones 2 y 4. Ruinas R-071 (El Silo Torcido), R-188 (Galpones del Molino), R-212 (nueva, con una puerta de metal abajo), R-044 (La Escuela Partida), R-130 (El Estacionamiento de Siete Pisos, con un séptimo que nadie encontró) y R-009 (La Torre de Agua, la primera ruina de todo joven del 12).
- **Contratos con otras corps:** papa para The Body, la luz atrasada con Lobotomy Corp, un torneo perdido con Azarex, el paso libre a los camiones de Black Knives, una ruina prestada a Third Eye, chatarra de prótesis cobrada a Transhumanism & Upgrade y nunca entregada, el padrón de oficinas de la Ruta Vieja para Black Judge.
- **Ganchos:** el tractor del galpón 2 con cañón, un joven perdido en las Cuevas de Brote, saqueadores en Aldea Raspa (once este año).

## Pruebas hechas

- Servidor de prueba solo local (`python -m http.server 8101 --bind 127.0.0.1`), apagado al terminar.
- Cargo correcto: abre y guarda la llave. Cargos incorrectos («Gerente del Cuarto Giro», «tercer giro»): no abren y muestran el padrón. `#/memos` sin llave vuelve a la portada. `m/<otra llave>.js` y `puerta/<huella falsa>.json` dan 404.
- Sin scroll horizontal a 390, 820 y 1280 en todas las vistas.
- `grep` de la llave, de los cargos válidos y de frases de los memos sobre `sitio/` (sin `puerta/` ni `m/`): vacío.
- Ojo: `python -m http.server` lista carpetas; nginx (el servidor de la campaña) no. No publiques el sitio con `http.server`.
