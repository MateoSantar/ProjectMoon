#Mini-Campaña #Web

# Black Judge · Torre Tribunal 9 — guía del máster

Corp = [[Black Judge]]
Lore = [[Black Judge - Los Sinners]]
Normas = [[La Cabeza]]

Sitio de Black Judge para el teléfono de los jugadores. Se presenta como la pantalla pública de la **Torre Tribunal 9**, en el Nido del Sector 2. Cada sección es una planta de la torre y el menú es el tablero del ascensor.

| Planta | Ruta | Qué es | Material |
|---|---|---|---|
| H | `#/` | Vestíbulo: umbrales de pecados, accesos a las plantas y organigrama chico | Chapa negra y latón |
| PA | `#/organigrama` | Organigrama interactivo con fichas | Latón y placas |
| P2 | `#/audiencias` | Tablero de audiencias en vivo | Chapa esmaltada verde |
| P1 | `#/registro` | Consulta pública del Registro de Fixers | Papel blanco, sello azul |
| P0 | `#/requisitorias` | Pliego de requisitorias, edición 47 | Papel salmón |
| — | `/sinners/` | Los Abogados: las siete puertas, una por Norma | Puertas de chapa con luz |

La dirección final la pone el servidor de la campaña (`http://black-judge/`). Prueba local sin servidor:

```
python -m http.server 8110 --bind 127.0.0.1 --directory "Corps/Black Judge/Web/sitio"
```

## Cómo se edita

Todo el texto sale de `sitio/datos.js`. Editalo a mano, respetando comillas y comas, y recargá.

- **Licencias** (`licencias`): número, titular, grado, oficina, estado (`vigente`, `suspendida`, `baja`), portación, contratos y `pecados` (uno por Norma rota: `{ norma, fecha, hecho }`). La cuenta, el umbral y quién te busca se calculan solos.
- **Light House**: al final de `licencias`. La oficina es `OF-12-0031-000` y los cuatro fixers son `FX-12-4410-201` a `204`, con `titular: null`. Poné el nombre de cada personaje y sumá pecados entre sesiones (por ejemplo, `{ norma: 7, fecha: "año 7 · d.330", hecho: "Compra de balas sin licencia." }`). Kai no figura con nombre: la oficina dice «1 representante grado 6».
- **Organigrama** (`juez`, `abogados`, `cargos`): textos de cada ficha. Kael tiene `vacia: true`; no le agregues texto.
- **Audiencias** (`tablero`): imputados, cargos por Norma y sentencias. El día se arma solo con la fecha como semilla: cada causa entra a sala a una hora fija, dura 11 minutos y sale con sentencia. Las causas de 5+ pecados aparecen como «Lo busca el Alguacil»; las de 8+, «Va el Fiscal».
- **Requisitorias** (`requisitorias`, `denuncia`): recompensa en ahn, Norma, quién firma (id del Abogado), pecados, silueta (`gorra`, `pelo`, `calvo`, `grupo`). `principal: true` es la de tapa (Tornillo). `capturado: "…"` la tacha con un sello.
- **Año y torre**: `anio` y `torre`.

Parámetros útiles en la dirección:
- `?hora=14:37` fuerza la hora (tablero y reloj). Sirve para mostrar el tablero lleno fuera de horario.
- `?cerrar` borra la ventanilla abierta en ese teléfono.
- `?ya` dibuja todo sin animaciones (capturas).
- `?mediador` hace que la placa del Mediador titile siempre.

## Interacciones

1. **Consultá tu cuenta** (P1). Se escribe el número de licencia (con o sin guiones). Muestra estado, grado, portación, la cuenta de pecados en palotes, la barra de umbrales (0 / 1–4 / 5–7 / 8+), quién te busca, cada pecado con su Norma y el Abogado que lo lleva, y el historial. Un número inexistente avisa que presentar una licencia falsa es un pecado de la 3.ª.
   - Licencias de prueba: `FX-12-0093-417` (1 pecado), `FX-05-2210-006` (0, limpia), `FX-11-0451-390` (3), `FX-08-7702-118` (6, Alguacil), `FX-02-0071-090` (9, Fiscal), `FX-11-0034-871` (baja por fallecimiento), `OF-12-0031-000` (Light House).
2. **Tablero de audiencias** (P2). Se repinta cada 4 segundos: hora, salas ocupadas, sentencias del día, causas por Abogado (Kael siempre «—»), y cada causa con sala, imputado, cargo, Abogado de la Norma y pecados. Abajo: testigos, familiares, plantas y una marquesina.
3. **Requisitorias** (P0). «Denunciar avistaje» pide lugar y hora; «Reclamar recompensa» pide licencia y forma de entrega. Las dos arman un comprobante numerado con sello azul que se puede imprimir. Si el reclamante tiene pecados, el comprobante lo dice: 1–4 «el pago puede quedar retenido»; 5+ «el Alguacil fue notificado». Entregado sin vida, la recompensa baja a la mitad.

## El organigrama

Arriba El Juez (disco negro, sin cara). Debajo, los siete Abogados en placas con su Norma; abajo, los rangos de la torre: Fiscal Hein, Oficial de Justicia Miranda, Alguacil Landamea, Secretario Nornerius y el Mediador vacante. En escritorio es un árbol horizontal; en el teléfono pasa a una columna con línea de latón.

Tocar una placa abre la ficha pública (en el teléfono sube desde abajo). Cada ficha tiene `#/organigrama/<id>` propio, así que se puede mandar un enlace directo.
- **Abogados**: texto de su Norma, qué hace, a quién persigue según la cuenta, cómo lo conocen, condena pública y cuenta al ser tomado en palotes. Cierra con «Sentencia conmutada en cargo por El Juez».
- **Kael**: ficha vacía. El texto de la Norma, los campos en blanco y «Causas: 0».
- **Rangos**: qué hace, a quién persigue, umbral, a quién responde.
- **Mediador**: «Vacante. El último se fue sin avisar». Tiene un botón chico, «Última ventanilla: 13».

## El secreto: la Ventanilla 13

Lore: el Mediador no se fue. Sigue conmutando pecados por ahn desde una puerta sin número en los Callejones, debajo de la torre.

**Cómo se llega.**
1. En el organigrama, la placa del Mediador a veces se enciende un instante con «En funciones · V.13».
2. En su ficha, el botón «13» abre una ventanilla: «Ventanilla 13. ¿Qué traés?».
3. La respuesta es el santo y seña. Dalo en la mesa como rumor de los Callejones o de un fixer con deudas: **«Todo pecado tiene precio»**. Valen también «todo pecado tiene su precio», «cada pecado tiene precio» y «cada pecado tiene su precio» (sin importar mayúsculas, tildes ni signos).
4. Respuesta incorrecta: «—Acá no atiende nadie.», «—Ventanilla cerrada.», etc.

**Qué revela.** La ficha del Mediador cambia a «Sin nombre en el Registro · En funciones · Ventanilla 13», todo el organigrama se enciende y aparece el tarifario:
- Un pecado por visita, en efectivo, sin recibo.
- Callejón 2-31, debajo de la Torre Tribunal 9, la puerta sin número. Atiende de 02:00 a 02:30; a las 02:33 está cerrada (los Sweepers).
- Tarifas por Norma: 1.ª 400.000 · 2.ª 250.000 · 3.ª 90.000 · 4.ª 300.000 · 5.ª 150.000 · 6.ª «No.» · 7.ª 200.000 y el arma.
- Con 5 o más pecados no atiende: «Landamea sabe dónde queda la puerta».
- «Lo que se conmuta no se borra. El Secretario lo tacha con una línea. El Juez lee las tachadas.» Gancho: conmutar baja la cuenta, pero El Juez lo sabe. Si un PJ conmuta, anotalo como pecado tachado en su licencia (`hecho: "… (tachado)"`).

El teléfono que entró queda abierto (se guarda la llave). `?cerrar` lo vuelve a cerrar. Para abrirlo en un teléfono sin la clave: `?llave=<contenido de secretos/llave.txt>#/organigrama/mediador`.

**Cómo está sellado.** La página calcula SHA-256 de `black-judge|v13|` + la respuesta normalizada y pide `puerta/<huella>.json`. Solo existen los archivos de las respuestas válidas; traen la llave, que da el nombre del archivo del contenido `v/<llave>.json`. Ni la respuesta ni la dirección ni el tarifario están en el HTML, CSS o JS.

**Cómo resellar.** Editá `secretos/ventanilla.json` (respuestas y contenido) y corré:

```
python "Corps/Black Judge/Web/secretos/sellar.py"
```

Rehace `sitio/puerta/` y `sitio/v/`. Reusa la llave de `secretos/llave.txt`, así los teléfonos que ya entraron siguen entrando. Para echar a todos: borrá `llave.txt` y resellá. `secretos/` no se publica.

## Lore nuevo para confirmar

Esto lo inventé para el sitio. Confirmalo o cambialo en `datos.js` / `ventanilla.json`.
- **Torre Tribunal 9** en el Nido del Sector 2, con plantas: P0 ingreso y depósito de armas (no guarda munición), P1 Registro, P2 38 salas, PA Los Abogados (solo con citación).
- Juicio menor de 11 minutos; el testigo que no llega en 4 minutos queda ausente; **faltar a una citación suma un pecado**.
- Presentar una licencia que no existe es pecado de la 3.ª; quien rompe una Norma para cobrar una recompensa suma un pecado; entregado sin vida, la recompensa baja a la mitad.
- **Permiso de portación**: grado 6+, 0 pecados, arma inscripta por taller autorizado, arancel 300.000 ahn/año, entrevista en la torre.
- Línea de denuncias 2-000-2; sentencias impresas en ventanilla 6; visitas a detenidos martes y viernes.
- Varek dicta sentencia de pie (en el tablero, sus sentencias dicen «De pie»); Calem abre con una canción; Kimi cierra antes de lo que marca el reloj.
- Fixers inventados: Brisa Ocampo, Ida Merchán, Ramiro Tesei, Benjamín Sauce, Hugo Lerner (prófugo, 9 pecados), Teo Galván (baja). Requisitorias: Tornillo (1.800.000 ahn, con vida, firma Nous), Nadia Ferro «La Contadora», Oficina Lámpara Fría, Ernesto Vial (imprentero, 5.ª), Grupo del Pozo, Tadeo Brun (capturado en el S12).
- Licencia de Light House: oficina `OF-12-0031-000`, 57 contratos, «única sede activa».
- **El Mediador sigue en funciones** en el Callejón 2-31, de 02:00 a 02:30, con las tarifas de arriba, y los pecados conmutados quedan tachados, no borrados.

## Pruebas hechas

- Servidor local en `127.0.0.1:8110`: `/`, `/sinners/` 200; `/sinners` 301; claves válidas 200 en `puerta/`, inválidas 404; `v/` con nombre inventado 404; `secretos/` no se sirve.
- Recorrido en Edge headless: consulta de 5 licencias, tablero, comprobante de reclamo, clave correcta (abre) e incorrecta (no abre).
- Sin scroll horizontal a 390 px en ninguna vista.
- `grep` de respuestas, llave, dirección y frases del tarifario sobre `sitio/` sin `puerta/` ni `v/`: vacío. Palabras prohibidas: solo «Singularidad», en el texto de la 1.ª Norma. URLs: solo en la licencia OFL.
- Ojo: `python -m http.server` lista carpetas (deja ver el nombre de `v/`); nginx no. Para la mesa usá siempre el servidor de la campaña.
- Capturas en `capturas/sitio-*.png` (390, 820, 1280).

## Los nombres de los Sinners

El sitio principal nombra a Los Abogados **solo por su cargo** («Abogado de la 3.ª Norma»): en el organigrama, las audiencias, el registro y las requisitorias. Los nombres, cómo los conoce la gente, su condena y la cuenta con que los tomaron viven **solo en `/sinners/`**, en `sitio/sinners/abogados.js`. El sitio principal no carga ese archivo, así que los nombres tampoco aparecen en su código fuente. Para cambiar un nombre o una ficha, editá ese archivo.

## Referencias de fondo (sindicatos)

- **El Meñique**: línea nueva en la marquesina del tablero de audiencias (`#/audiencias`, `sitio/datos.js` → `tablero.marquesina`): «NO TODO TESTIGO ES EL QUE DICE SER». No toca el Registro de Fixers ni las licencias. No se usó `sellar.py`.
