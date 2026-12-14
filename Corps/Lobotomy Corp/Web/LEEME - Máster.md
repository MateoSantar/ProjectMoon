#Mini-Campaña #Web

# Red de Suministro · guía del máster

El tablero del Despacho Central de Lobotomy Corp, en el Nido 4. Es la pantalla que muestra la carga de la red de toda la ciudad: el mapa de sectores, los apagones por mora, los eventos del turno y el Informe de las seis. Una copia corre en la Plaza del Informe y en las estaciones del WARP, así que cualquiera la puede abrir.

Lo sirve el servidor de la campaña (`Mini-Campaña/Sesión 1/Servidor/`) en `http://lobotomy.localhost/`. La carpeta publicada es `sitio/`.

> [!warning] Solo para el máster
> Esta nota y la carpeta `secretos/` no se publican. Tienen la clave de la Torre 9 y el registro de la emisión.
> Ningún secreto está en el código fuente: la clave se comprueba por huella y el registro está en un archivo con nombre al azar.

## Vistas

| Ruta | Qué muestra |
|---|---|
| `#/` Tablero | Mapa vivo de la espiral de sectores (S1 al centro) con la carga de cada uno, frecuencia de red con aguja, carga total, reserva, torres de enfriamiento, apagones selectivos con sus cuadras y eventos del turno que entran solos |
| `#/sector/N` | Parte de un sector: carga en vivo, curva de 24 h con la Noche marcada, partes del despacho, apagones y cortes del sector. Los Sectores 1–3 salen «RESERVADO» |
| `#/cortes` | **Consultá tu cuenta** (la interacción), apagones vigentes y cortes programados |
| `#/informe` | Transcripción del Informe de las seis de hoy, cuenta regresiva al próximo y archivo de días anteriores |
| `#/emision` | El secreto (solo después de habilitar la Torre 9) |

**Lo que se mueve solo:** la carga de cada sector oscila ±4 % alrededor de su valor base (baja de noche), la aguja de frecuencia tiembla entre 49,93 y 50,07 Hz, cada 9 s entra un evento nuevo, y en los Callejones cortados de vez en cuando una cuadra paga y se enciende (y aparece en eventos). La línea amarilla de la espiral corre como corriente.

**La Noche:** entre las 02:33 y las 03:53 aparece la franja roja «Restricción nocturna» y la emisión de las 03:07 figura siempre en los eventos.

## Consultá tu cuenta (la interacción)

En `#/cortes` se escribe un número de cuenta (`NN-NNNN-NNN`; las dos primeras cifras son el sector). Muestra titular, estado, deuda, vencimiento, consumo de 30 días y la cuadra (la propia recuadrada). Con deuda, el botón **Pedir plan de pago** da un número de plan y las cuotas.

| Cuenta | Qué muestra |
|---|---|
| `12-0447-319` | **Oficina Light House**: 25.716 ahn de deuda, aviso de corte de cuadra el 28/11 a las 06:00, consumo que se duplica los últimos cuatro días |
| `11-0812-044` | **Repuestos Orlando**: al día. La deuda la pagó alguien el 19/11 en la ventanilla de la estación WARP 11-Sur, sin dar nombre. El consumo cayó casi a cero hace cinco días |
| Cualquier otra del 4 al 12 | Una cuenta común, siempre la misma para ese número (al día, vencida o cortada si el sector tiene un Callejón en apagón) |
| Sectores 1–3 | «Reservada. Consultala en tu Nido.» |

Dales el número de su oficina en la mesa (viene en la boleta). Link directo: `http://lobotomy.localhost/?cuenta=12-0447-319#/cortes`.

## El secreto: la emisión de las 03:07

**Cómo se llega:**
1. En los eventos del turno, a veces (≈15 % al abrir, siempre de noche) aparece una línea celeste que tiembla: «Altoparlantes S4 · emisión fuera de horario · origen: Torre 9 · 00:41 · contenido ████». Si la tocan, la lámpara de la Torre 9 parpadea en rojo.
2. En «Torres de enfriamiento» (tablero y parte del Sector 4), la **Torre 9** es la única apagada. Tocarla abre la chapa: «Fuera de servicio desde la Segunda Noche. Clave de cuadrilla. Grabado en la chapa: «Lo que se enciende a los dieciocho.»»
3. La clave es **bombilla** (la costumbre del Sector 4: se regala al nacer y se enciende a los dieciocho; está en la Enciclopedia). También acepta «la bombilla», «una bombilla», «bombita», «lamparita», «foco» y variantes. Pista en el sitio: el Informe de hoy dice «Que enciendan la luz que les regalaron al nacer».
4. Contesta «Tensión restablecida. Hay un registro sin leer.» y aparece el botón **Torre 9** en el menú de ese dispositivo.

**Qué revela:**
- La transcripción de la emisión de anoche (03:07, 41 s, desde la Torre 9 sin tensión): una voz serena lee cinco nombres, «Gracias por su turno», cuatro segundos de silencio y la línea corrida «A█GEL█: Yo lo recuerdo bien.»
- La nota del operador: pidió cuadrilla y le dijeron que no lo anote.
- **Renuncias recibidas** después de la emisión anterior (18/11): los cuatro nombres leídos esa noche firmaron la renuncia el 19/11 a las 06:15.
- **Emisiones anteriores**: cinco, todas a las 03:07, y en todas hubo tantas renuncias como nombres.
- Lectura para la mesa: los nombres de esta noche van a renunciar mañana a las 06:15. Los cinco de hoy todavía son agentes. Si querés meter a un PJ ex-agente o a alguien que los jugadores conocen, poné su nombre en la lista.

**Para la mesa:** `http://lobotomy.localhost/?abrir=<llave>#/emision` habilita el registro de una (la llave está en `secretos/llave.txt`). `?cerrar` lo olvida en ese dispositivo. `?hora=03:07` muestra el tablero de noche y `?senal` fuerza la línea celeste.

### Editar y volver a sellar

- `secretos/acceso.json`: claves válidas y lo que contesta la chapa.
- `secretos/emision.json`: el registro (datos, transcripción, nota, renuncias, emisiones anteriores).

Después de editar, corré desde `Corps/Lobotomy Corp/Web/`:

```
python secretos/sellar.py
```

Genera `sitio/acceso/<huella>.json` (uno por clave) y `sitio/e/<llave>.json` (el registro). No edites esas carpetas a mano. La llave se reusa: los teléfonos que ya entraron siguen entrando. Para que todos tengan que resolverlo de nuevo, borrá `secretos/llave.txt` y volvé a sellar.

## Editar el tablero

Todo el texto está en `sitio/red.js`: carga base y partes de cada sector, torres, apagones (cuadras y cuántas pagaron), cortes programados, eventos (los del inicio y el pool que entra solo), el Informe de hoy y su archivo, y las cuentas conocidas. Guardá y recargá; no hace falta reiniciar el servidor.

## Lore nuevo para confirmar

- **Torre 9**, Distrito 4-17: fuera de servicio desde la Segunda Noche (año 4 d.F.). Las emisiones fuera de horario salen de ahí. Su chapa tiene grabada la clave de cuadrilla.
- **Emisiones de las 03:07**: una voz igual a la del Informe lee nombres de agentes; al día siguiente, a las 06:15, todos firman la renuncia. Lleva por lo menos cinco emisiones desde fines de septiembre. Encaja con «Angela a veces dice nombres fuera de horario» y con los ex-agentes que no recuerdan por qué renunciaron.
- **Renuncias a las 06:15**, en la Oficina de Ingreso Familiar (la misma que recibe a los chicos de dieciocho).
- **Corte de alumbrado en los Callejones** durante la Noche (02:33–03:53), en los 12 sectores. Los Nidos no se tocan.
- **Sector 11, zona de las Antenas (mercado viejo)**: pérdida no técnica solo de noche, +38 % en tres semanas, y suba de la compra de baterías por cajón. Apunta al taller de Sangre de Silicio sin decir dónde está. La cuadrilla espera permiso de Black Knives.
- **Cuenta de Orlando** pagada el 19/11 por un tercero sin nombre (¿el mismo que contrató a Light House?).
- **Oficina Light House**: dirección en Ruta 9, cuadra 4.100, Sector 12; deuda de 25.716 ahn y corte de cuadra el 28/11. Cambiá la dirección en `red.js` si tu sede está en otro lado.
- **Parador «Bremen»**: suministro dado de baja en el año 6 d.F., «No reconectar».
- Datos sueltos: Lobotomy da prioridad comercial al Sector 8; el Sector 7 rechaza conexiones; Nails & Hammer no acepta medidores con chip; tarifas «Nido A/B, Callejón A/B/C»; ventanilla 4 de reclamos en cada estación del WARP; operador de turno legajo 4-01977.

## Estructura

```
Corps/Lobotomy Corp/Web/
├─ sitio/                  lo que ven los jugadores (lobotomy.localhost)
│  ├─ index.html, estilos.css, app.js
│  ├─ red.js               ← contenido editable
│  ├─ acceso/, e/          ← generados por secretos/sellar.py (no editar)
│  └─ img/emblema.png, fuentes/ (Barlow Condensed y Share Tech Mono, licencia OFL)
├─ secretos/               no se publica: acceso.json, emision.json, sellar.py, llave.txt
├─ capturas/               capturas de prueba (390, 820 y 1280 px)
└─ Propuestas - Lobotomy Corp.html   las 3 propuestas de diseño (se eligió «Tablero de la Red»)
```

El sitio no usa internet: las fuentes están en `sitio/fuentes/`. El servidor tiene que devolver 403 en las carpetas (`/acceso/`, `/e/`) para que no se listen.
