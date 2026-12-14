#Mini-Campaña #Web

# Hoja del Once · guía del máster

El diario de Black Knives para los teléfonos de la mesa. Lo sirve el servidor de la campaña (`Mini-Campaña/Sesión 1/Servidor/`). Tiene tres secretos:
- **La Trastienda:** mercado negro, detrás de un acertijo.
- **El canal de Sangre de Silicio:** chat de solo lectura, en `/silicio/`, con códigos que soltás en la partida.
- **La terminal de Entropy Corp:** un log enterrado, en `/e762/`.

> [!warning] Solo para el máster
> Esta nota tiene las soluciones. Los jugadores ven `sitio/` y `silicio/`. Esta nota y `secretos/` no se publican.
>
> Ningún secreto está en el código fuente de las páginas:
> - La respuesta de la puerta se comprueba por huella.
> - Los códigos del chat son nombres de archivo que no se pueden listar; el croquis viaja dentro de `celda44.json`.
> - La ruta `/e762/` está codificada en `app.js`.

## Prender y apagar

Se maneja con el servidor de la campaña. Abrí una terminal en `Mini-Campaña/Sesión 1/Servidor/` y escribí:

| Comando | Qué hace |
|---|---|
| `servidor iniciar` | Prende todo, o recarga si ya estaba prendido. Muestra las direcciones y deja los QR en `Servidor/qr/` |
| `servidor detener` | Apaga todo |
| `servidor estado` | Muestra si está prendido y prueba cada dirección |

El servidor está en **modo local**: solo se abre en esta PC, en `http://hojadelonce.localhost/`. Para la mesa, cambiá `"red"` a `"wifi"` en `Servidor/config.json`, corré `servidor reiniciar` y, la primera vez, `permitir-firewall.ps1` (clic derecho → *Ejecutar con PowerShell*; pide administrador). El detalle está en `Mini-Campaña/Sesión 1/Servidor/Curso - La web de la campaña.html`.

| Qué | Dirección | Por IP (QR en `Servidor/qr/`) |
|---|---|---|
| Diario | `http://hojadelonce.local` | `http://<IP de tu PC>` (`hojadelonce-ip.svg`) |
| Canal de Sangre de Silicio | `http://hojadelonce.local/silicio/` | `http://<IP>/silicio/` (`hojadelonce-silicio-ip.svg`) |
| Terminal de Entropy Corp | `http://hojadelonce.local/e762/` | `http://<IP>/e762/` (sin QR: la tienen que encontrar) |

- Los nombres `.local` andan en iPhone, iPad, Mac y Windows. En **Android** depende de la versión; si no abre, usá la IP o el QR.
- La IP cambia según la red. `servidor iniciar` la detecta y rehace los QR.
- **Redes públicas** (coworking, bares, facultad) suelen aislar a los dispositivos entre sí, y los teléfonos no ven tu PC. Para jugar, usá el wifi de una casa o el hotspot de tu teléfono.
- La ruta del canal se cambia en `Servidor/config.json`, en `"rutas"` del sitio `hojadelonce`.

## La Trastienda (mercado negro)

**Cómo se entra:**
1. Al pie del diario hay una moneda con un «11» que parece un adorno. Si la tocan, solo tintinea.
2. Hay que **cortarla en dos**: arrastrar el dedo (o el mouse) de un borde al otro. Las pistas están en la misma página: «Un trato se cierra cortando la misma moneda en dos» (costumbres del pie) y «partir la moneda: cerrar un trato» (jerga).
3. Se abre una puerta que pregunta **«¿De dónde venís?»**. La respuesta correcta es **no contestar**: dejar el campo vacío y golpear. También acepta «nadie», «de ningún lado», «ninguna parte» y «eso no se pregunta». Pista: «Nadie pregunta de dónde venís. Todos preguntan cuánto tenés.»
4. Desde ahí, la sección «Trastienda» queda en el menú **de ese dispositivo**.

Para cerrarla en un dispositivo: `http://hojadelonce.local/?cerrar`.

### Editar la Trastienda o la puerta

Las fuentes están en `secretos/`, una carpeta que el servidor no publica:
- `secretos/trastienda.js`: artículos y precios.
- `secretos/puerta.json`: las respuestas que abren la puerta y lo que contesta el portero a cada una.

Después de editar cualquiera de los dos, corré `python secretos/sellar.py` desde la carpeta de la Hoja. El script genera lo que ven los teléfonos:
- `sitio/puerta/`: un archivo por respuesta, con la huella (SHA-256) como nombre.
- `sitio/t/<llave>.js`: la Trastienda, con un nombre al azar.

Así, ni la respuesta ni la Trastienda se pueden leer en el código fuente. La página calcula la huella de lo que escribe el jugador y prueba si existe ese archivo.

La llave queda en `secretos/llave.txt`, y los teléfonos que ya entraron siguen entrando. Para que todos tengan que resolver la puerta de nuevo, borrá `llave.txt` y volvé a sellar.

## El canal de Sangre de Silicio

Chat de solo lectura con aspecto de app de mensajes («Pulso»). Cada código descifra una parte del historial, y las partes se intercalan por día y hora. Lo descifrado queda guardado en el dispositivo.

| Código | Parte | Qué revela |
|---|---|---|
| `SIERRA7` | La semana (lun–jue) | Quiénes son (Dínamo, Arco, Garra, Tornillo), las baterías por cajón, Mosca, **la puerta de carga del mercado viejo**, la nota a Orlando, la deuda de Garra |
| `CELDA44` | El taller | **Ubicación** (mensaje de ubicación + croquis): mercado viejo de las antenas, nivel −1, puerta de carga, señal «3 golpes, pausa, 1», taller, escalera, depósito, los hermanos apagados, «el fondo». Mensaje fijado con los roles. H-3, el Prototipo que escribe «mamá ya llegué». La chica está viva |
| `DINAMO11` | Jueves | La llegada de los fixers, la patrulla que no vuelve, la orden de Dínamo: puerta cerrada, dos hermanos despiertos, el Ariete al pie de la escalera, «la carne al fondo del fondo». Termina con Dínamo escribiendo… |

- Los códigos no distinguen mayúsculas, guiones ni espacios: `sierra-7`, `Celda 44` y `dínamo11` sirven.
- **Ideas para soltarlos:** `SIERRA7` en el teléfono de Tornillo o de un Remachado; `CELDA44` a cambio de que Mosca hable, o grabado en un cajón de baterías; `DINAMO11` después de la patrulla, en el bolsillo de Garra.
- El código es el nombre del archivo en `silicio/hilos/` (`sierra7.json`, …). Para cambiarlo, renombrá el archivo (minúsculas, sin espacios ni tildes). Esa carpeta no se puede listar.
- Para agregar una parte: copiá un `.json`, cambiale `orden`, nombre y mensajes, y subí `partes` en `silicio/canal.json`.
- Todo lo que revela una parte va dentro de su `.json`, incluso los dibujos: el croquis es el campo `"croquis"` de `celda44.json` (un SVG). Nunca pongas contenido de un hilo en `chat.js`.
- Para borrar lo descifrado en un dispositivo: `http://hojadelonce.local/silicio/?cerrar`.

> [!note] Continuidad
> La parte «Jueves» da por hecho que la patrulla de Garra no vuelve («Garra, contestá», el mensaje a Tornillo sin entregar). Si en tu mesa vuelve, editá esos mensajes en `dinamo11.json`. El destino de la hija de Orlando queda abierto: el chat solo dice que está viva y en el fondo.

### Tipos de mensaje (para editar los `.json`)

```json
{ "dia": "Jueves" }
{ "de": "arco", "hora": "14:22", "texto": "Mensaje común." }
{ "de": "dinamo", "hora": "18:01", "voz": "0:14", "texto": "Transcripción de la nota de voz." }
{ "de": "arco", "hora": "14:20", "ubicacion": "Lugar", "detalle": "Subtítulo" }
{ "de": "arco", "hora": "14:21", "croquis": "<svg …>…</svg>" }
{ "de": "arco", "hora": "17:52", "texto": "…", "fallo": true }
{ "sistema": "Texto gris centrado." }
{ "escribiendo": "dinamo" }
```

Los miembros se declaran en `"miembros"` (id, nombre, rol, estado, color) y aparecen al descifrar la parte que los trae.

## La terminal de Entropy Corp (`/e762/`)

Log de la Subestación 11-B de Entropy Corp, que está debajo del taller de Sangre de Silicio. Es el secreto con menos pistas.

- **Cómo se llega:** a veces (≈1 de cada 7 actualizaciones) se cuela en la marquesina de criptos una señal celeste que tiembla: `▓ E·762 ▓ NIVEL −4 ▓`. Quien escriba `/e762/` después de la dirección del diario entra. No hay otra pista.
- **Qué revela:**
  - Detrás de los estantes del depósito del fondo (nivel −1 del mercado viejo de las antenas) hay una escalera de servicio. Baja 3 tramos hasta la **puerta sur del nivel −4**, que tiene el emblema raspado.
  - La puerta se abrió desde afuera hace 31 días, y hubo movimiento en el −4 hace 3 días.
  - Del −5 «sale un ruido como de radio mal sintonizada».
- **Para mostrarla completa en la mesa:** `http://hojadelonce.local/e762/?ya` (sin la animación).
- El texto está en `sitio/e762/index.html` (array `LOG`). Para otra terminal igual, usá la skill `paginas-nueva-ciudad`.

## Editar el diario

Todo el texto está en `sitio/noticias.js`: notas, cotizaciones, filo, horario de la Noche, jerga, «Se busca», rumores, clasificados y recortes. Después de guardar alcanza con recargar el navegador; no hace falta reiniciar el servidor.

- Ilustraciones para las notas: `persiana`, `tren`, `bateria`, `canal`, `torres`, `moneda` y `ninguna` (la nota muestra su sección en una pantalla LED).
- **Ruda, la cobradora:** mosaico «Tu cobradora de zona» con su frase y «El consultorio de Ruda». Se edita en `cobradora` (nombre, zona, estado, frase, preguntas y respuestas). Su respuesta «Llegaron forasteros… — Nada. Ya los saludé.» da a entender que ya sabe de los jugadores, como en la escena 3.
- **El aspecto** (estilo «Pantalla del Canal») y cómo se eligió: `Diseño - Bitácora de estilos.md`. Las 5 propuestas originales están en `propuestas/`.
- **La Noche:** el recuadro usa la hora del dispositivo. Para mostrarla a cualquier hora: `http://hojadelonce.local/?hora=02:41`.
- Las criptos se mueven solas y cada tanto una cambia de nombre. FARO no se mueve nunca, como dice la nota.

## Estructura

```
Hoja del Once/
├─ sitio/            diario (hojadelonce.local)
│  ├─ index.html, estilos.css, app.js
│  ├─ noticias.js    ← contenido editable
│  ├─ puerta/, t/    ← generados por secretos/sellar.py (no editar)
│  ├─ e762/          ← terminal de Entropy Corp
│  └─ img/, fuentes/ (fuentes libres, licencia OFL)
├─ silicio/          canal de Sangre de Silicio (/silicio/)
│  ├─ index.html, chat.css, chat.js, canal.json
│  └─ hilos/         ← una parte por código
├─ secretos/        no se publica: trastienda.js, puerta.json, sellar.py, llave.txt
└─ propuestas/       las 5 propuestas de diseño
```

El servidor está aparte, en `Mini-Campaña/Sesión 1/Servidor/`, y sirve todas las webs de la campaña. Necesita nginx 1.30.8 (en `C:/Users/elgey/nginx-1.30.8`) y Python con `zeroconf` y `qrcode`; los dos ya están instalados en esta PC.

## Referencias de fondo (sindicatos)

- **El Pulgar**: rumor nuevo en «Lo que se dice» (`sitio/noticias.js` → `rumores`): los cobradores de las cuadras del 11 pagan un diezmo a las Siete Casas, que sube cada vez que alguien pregunta. No nombra jefes.
