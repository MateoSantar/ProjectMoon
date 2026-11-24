#Mini-Campaña #Web

# Hoja del Once · guía del máster

El diario «oficial» de Black Knives, servido desde tu PC a cualquier teléfono, tablet o compu que esté en el mismo wifi. Tiene dos secretos: **la Trastienda** (mercado negro, detrás de un acertijo) y **el canal de Sangre de Silicio** (chat cifrado, en otra dirección, con códigos que vas soltando en la partida).

> [!warning] Solo para el máster
> Esta nota tiene las soluciones. Las carpetas que ven los jugadores son `sitio/` y `silicio/`; esta nota y `servidor/` no se publican.

## Prender y apagar

1. **Una sola vez:** clic derecho en `servidor/permitir-firewall.ps1` → *Ejecutar con PowerShell* (pide administrador). Abre los puertos solo para la red local.
2. **Cada partida:** `servidor/iniciar.ps1` (clic derecho → *Ejecutar con PowerShell*). Muestra las direcciones y deja los QR en `servidor/qr/`.
3. **Al terminar:** `servidor/detener.ps1`.

| Qué | Dirección | Alternativa |
|---|---|---|
| Diario | `http://hojadelonce.local` | `http://<IP de tu PC>` (QR `hoja-ip.svg`) |
| Canal de Sangre de Silicio | `http://hojadelonce.local/silicio/` | `http://<IP>/silicio/` (QR `silicio-ip.svg`), o de respaldo `http://<IP>:8011` |

- Los nombres `.local` funcionan en iPhone, iPad, Mac y Windows. En **Android** depende de la versión: si no abre, usá la IP o el QR.
- El canal vive en una **ruta escondida del diario** (`/silicio/`). Se cambia con `rutaChat` en `config.json`. El subdominio `silicio.hojadelonce.local` y el puerto 8011 siguen andando como respaldo.
- La IP cambia según la red: `iniciar.ps1` la detecta sola y regenera los QR.
- **Redes públicas** (coworking, bares, facultad) suelen aislar a los dispositivos entre sí: ahí no hay forma de que los teléfonos vean tu PC. Para jugar, usá el wifi de una casa o compartí internet desde tu teléfono y conectá todo a esa red.

### config.json (`servidor/`)

| Campo | Qué hace |
|---|---|
| `nombre` | El nombre del diario: `hojadelonce` → `hojadelonce.local` |
| `rutaChat` | La ruta escondida del canal: `silicio` → `hojadelonce.local/silicio/` |
| `subdominioChat` | Respaldo: `silicio` → `silicio.hojadelonce.local` |
| `puerto` | Puerto del diario (80 = sin número en la dirección) |
| `puertoChat` | Puerto alternativo del canal |
| `interfaz` | `auto`, el nombre del adaptador (`Wi-Fi`) o una IP fija |
| `mdns` | `true` para anunciar los nombres `.local` |
| `nginx` | Carpeta donde está nginx (`C:/Users/elgey/nginx-1.30.8`) |

Si cambiás algo, volvé a correr `iniciar.ps1` (recarga sin cortar).

## La Trastienda (mercado negro)

**Cómo se entra:**
1. Al pie del diario hay una moneda con un «11», que parece un adorno. Tocarla solo la hace tintinear.
2. Hay que **cortarla en dos**: arrastrar el dedo (o el mouse) de un borde al otro de la moneda. Pista en la misma página: «Un trato se cierra cortando la misma moneda en dos» (costumbres del pie) y «partir la moneda: cerrar un trato» (jerga).
3. Se abre una puerta que pregunta **«¿De dónde venís?»**. La respuesta correcta es **no contestar**: dejar el campo vacío y golpear. También acepta «nadie», «de ningún lado», «ninguna parte», «eso no se pregunta». Pista: «Nadie pregunta de dónde venís. Todos preguntan cuánto tenés.»
4. Una vez adentro, la sección «Trastienda» queda en el menú **de ese dispositivo**.

Para cerrarla en un dispositivo: abrir `http://hojadelonce.local/?cerrar`.

Precios y artículos: `sitio/trastienda.js`. Si un jugador curioso abre ese archivo a mano, lo ve: es el precio de la curiosidad.

## El canal de Sangre de Silicio

Chat de solo lectura con estilo de app de mensajes («Pulso»). Cada código descifra una parte; las partes se intercalan por día y hora, como si se recuperara el historial. Lo descifrado queda guardado en el dispositivo.

| Código | Parte | Qué revela |
|---|---|---|
| `SIERRA7` | La semana (lun–jue) | Quiénes son (Dínamo, Arco, Garra, Tornillo), las baterías por cajón, Mosca, **la puerta de carga del mercado viejo**, la nota a Orlando, la deuda de Garra |
| `CELDA44` | El taller | **Ubicación** (mensaje de ubicación + croquis): mercado viejo de las antenas, nivel −1, puerta de carga, señal «3 golpes, pausa, 1», taller, escalera, depósito, los hermanos apagados, «el fondo». Mensaje fijado con los roles. H-3, el Prototipo que escribe «mamá ya llegué». La chica está viva |
| `DINAMO11` | Jueves | La llegada de los fixers, la patrulla que no vuelve, la orden de Dínamo: puerta cerrada, dos hermanos despiertos, el Ariete al pie de la escalera, «la carne al fondo del fondo». Termina con Dínamo escribiendo… |

- Los códigos no distinguen mayúsculas, guiones ni espacios: `sierra-7`, `Celda 44` y `dínamo11` sirven.
- **Ideas para soltarlos:** `SIERRA7` en el teléfono de Tornillo o de un Remachado; `CELDA44` a cambio de que Mosca hable (o grabado en un cajón de baterías); `DINAMO11` después de la patrulla, en el bolsillo de Garra.
- El código es el nombre del archivo en `silicio/hilos/` (`sierra7.json`, …). Para cambiarlo, renombrá el archivo (minúsculas, sin espacios ni tildes). Nadie puede listar esa carpeta.
- Para agregar una parte: copiá un `.json`, cambiale `orden`, nombre y mensajes, y subí `partes` en `silicio/canal.json`.
- Para borrar lo descifrado en un dispositivo: `http://hojadelonce.local/silicio/?cerrar`.

> [!note] Continuidad
> La parte «Jueves» da por hecho que la patrulla de Garra no vuelve («Garra, contestá», el mensaje a Tornillo sin entregar). Si en tu mesa la patrulla vuelve, editá esos mensajes en `dinamo11.json`. El destino de la hija de Orlando queda abierto: el chat solo dice que está viva y en el fondo.

### Tipos de mensaje (para editar los `.json`)

```json
{ "dia": "Jueves" }
{ "de": "arco", "hora": "14:22", "texto": "Mensaje común." }
{ "de": "dinamo", "hora": "18:01", "voz": "0:14", "texto": "Transcripción de la nota de voz." }
{ "de": "arco", "hora": "14:20", "ubicacion": "Lugar", "detalle": "Subtítulo" }
{ "de": "arco", "hora": "14:21", "croquis": true }
{ "de": "arco", "hora": "17:52", "texto": "…", "fallo": true }
{ "sistema": "Texto gris centrado." }
{ "escribiendo": "dinamo" }
```

Los miembros se declaran en `"miembros"` (id, nombre, rol, estado, color) y aparecen al descifrar la parte que los trae.

## Editar el diario

Todo el texto está en `sitio/noticias.js`: notas, cotizaciones, filo, horario de la Noche, jerga, «Se busca», rumores, clasificados y recortes. Guardás, recargás el navegador y listo (no hace falta reiniciar nada).

- Ilustraciones disponibles para las notas: `persiana`, `tren`, `bateria`, `canal`, `torres`, `moneda`, `ninguna` (sin ilustración, la nota muestra su sección en una pantalla LED).
- **Ruda, la cobradora:** mosaico «Tu cobradora de zona» con su frase y «El consultorio de Ruda». Se edita en `cobradora` (nombre, zona, estado, frase, preguntas y respuestas). Ojo: su respuesta «Llegaron forasteros… — Nada. Ya los saludé.» da a entender que ya sabe de los jugadores, como en la escena 3.
- **El aspecto** (estilo «Pantalla del Canal») y cómo se eligió: `Diseño - Bitácora de estilos.md`. Las 5 propuestas originales siguen en `propuestas/`.
- **La Noche en vivo:** el recuadro de la Noche usa la hora del dispositivo. Para mostrarla en la mesa a cualquier hora: `http://hojadelonce.local/?hora=02:41`.
- Las criptos se mueven solas y cada tanto una cambia de nombre (FARO no se mueve nunca, como dice la nota).

## Estructura

```
Hoja del Once/
├─ sitio/            diario (lo que se publica en hojadelonce.local)
│  ├─ index.html, estilos.css, app.js
│  ├─ noticias.js    ← contenido editable
│  ├─ trastienda.js  ← mercado negro
│  ├─ img/, fuentes/ (fuentes libres, licencia OFL)
├─ silicio/          canal de Sangre de Silicio (silicio.hojadelonce.local)
│  ├─ index.html, chat.css, chat.js, canal.json
│  └─ hilos/         ← una parte por código
└─ servidor/         config.json, iniciar/detener/permitir-firewall.ps1, mdns.py, qr.py, plantillas de nginx
```

Requisitos ya instalados en esta PC: nginx 1.30.8 (en `C:/Users/elgey/nginx-1.30.8`) y Python con `zeroconf` y `qrcode`.
