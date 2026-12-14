#Mini-Campaña #Web

# Catálogo de Preservadores · guía del máster

El catálogo con el que [[The Soul]] vende Preservadores de Alma a los otros sectores. Lo publica la Oficina de Envíos de la Catedral del Último Aliento (Nido del [[Sector 7]]). Es la cara comercial de la corp: vende vidrio, plazos y envíos, y nunca dice «muerte». La corp les habla a los clientes de usted.

> [!warning] Solo para el máster
> Esta nota y `secretos/` tienen la solución y no se publican. Los jugadores ven solo `sitio/`.
> El número que abre el secreto no está en el código: el Libro calcula una huella SHA-256 de lo que se escribe y pregunta si existe ese archivo.

## Dónde está

- Dirección: `http://thesoul.localhost/` (la suma el coordinador al servidor de la campaña, `Mini-Campaña/Sesión 1/Servidor/`).
- `sitio/`: lo que ven los teléfonos. `index.html`, `estilos.css`, `app.js`, `catalogo.js` (contenido) y `fuentes/` (locales, OFL, sin internet).
- `sitio/libro/` y `sitio/c/`: lo sellado. Los genera `secretos/sellar.py`; no los edites a mano.
- `secretos/`: fuentes del secreto y la llave.
- `capturas/`: pruebas a 390, 820 y 1280 px.

## Vistas

| Ruta | Qué es |
|---|---|
| `#/` | Catálogo: los tres modelos, cómo se sella, avisos de la Oficina, preguntas de la ventanilla, testimonios |
| `#/modelo/votivo`, `/familiar`, `/catedral` | Ficha técnica con el vidrio dibujado a escala. **Mantener apretado el vidrio** lo «sostiene»: Familiar y Catedral se empañan desde adentro; el Votivo queda frío («El vidrio sigue frío. No se empaña.») |
| `#/encargo` | Simulador de encargo: modelo, nombre para la cera, sellado (familia o apoderado), destino por WARP Train, agregados, declaración de prótesis y de constructos. Arma un comprobante con número, días de turno, sellado y entrega, total en ahn y condiciones. «Presentar en ventanilla» le pone el lacre |
| `#/envios` | Mapa de sectores (espiral de hexágonos fija: S1 al centro, S2–S7 alrededor, S8–S12 al norte) con las rutas desde el S7, y la tabla de recargos. Sin envío al S9 ni a Las Afueras; S1–S3 rayados, sin detalles |
| `#/recompra` | Tasación de un Preservador usado. Si contestan que **no se empaña**, no hay oferta: «Llévelo a la ventanilla 3». Debajo, «Alientos de interés», lo que la Catedral paga aparte (fixers con licencia, sobrevivientes de incidentes) |
| `#/libro` | Consulta del Libro de la Catedral por número de asiento o de lote. Los asientos públicos están en `catalogo.js`. Acá se abre el secreto |
| `#/lote` | Hoja de control (secreta). Solo con la llave; sin ella vuelve al Libro |

**Parámetros:** `?hora=23:00&dia=4` fuerza la hora y el día (0 = domingo) para mostrar la ventanilla cerrada o la Procesión del Silencio (jueves de 22:00 a 01:30). `?ya` no anima nada (para capturas). `?vaho=1` muestra el vidrio ya empañado. `?lote=<número>` abre el Libro y consulta ese número. `?cerrar` borra en el dispositivo la llave y lo guardado.

## Cómo se edita

Todo el texto está en `sitio/catalogo.js`: precios, plazos, destinos, avisos, asientos del Libro, recompra, preguntas y normas. `hoy` es el día del año 7 que usa el simulador para calcular las fechas: subilo entre sesiones. No pongas nada secreto en ese archivo.

## El secreto: el Votivo vacío

**Qué revela.** Los Votivos baratos de la serie de otoño no se sellan en la Catedral. Los envasa una envasadora fuera de muralla, sin oficiante, y salen **vacíos**. La hoja de control del lote 7-0412 dice:
- Envasado en la Envasadora del Pasaje Albo, **Pasaje Albo 40, Barrio de los Remiendos**. Capataz: R. Duval. Día 188.
- Muestra de 30 sobre 300: **0,0 ml de aliento** en los 30. «Resultado esperado para la serie de otoño.»
- Despacho: 120 al **Mercado del Canal, puesto 31 (Sector 11)**, 90 a la Ruta 9 (Sector 12), 60 al Sector 4, y **30 «sin destino declarado»**.
- Notas: no sostener el vidrio delante del cliente; si reclaman, cambio por un Familiar y **anotar nombre y sector de quien reclama**; los 30 sin destino se entregan cerrados y sin asiento en la **puerta de servicio del Museo Guertena, día 236**, después de la última campana.
- A mano: «Que nadie del Canal vuelva a abrir una caja. — R. D.»

**Cómo se llega.**
1. Las pistas a la vista: el Votivo no se empaña cuando se lo sostiene en su ficha; la recompra rechaza un vidrio que no se empaña; el aviso del día 231 retira «los lotes 7-03xx y 7-04xx»; el aviso del día 230 habla de «dos cajas abiertas en el puesto 31».
2. El número exacto sale de la mesa: está grabado en la base de un Votivo. Ideas: el Preservador vacío del trasfondo *Novicio del Aliento* (d6 = 1, «Lo compraste vacío»); una caja abierta en el Mercado del Canal; un Votivo en la casa de Orlando o en el depósito de Sangre de Silicio.
3. En `#/libro` escriben **7-0412**. También sirven `L 7-0412`, `lote 7-0412` y `70412` (no importan mayúsculas, guiones ni espacios).
4. Aparece «Control» en el menú de ese dispositivo y la hoja queda en `#/lote`.

Cualquier otro 7-03xx o 7-04xx responde «Lote de la serie de otoño. Retirado de venta.», así que no alcanza con probar la serie: hace falta el número.

**Engancha con:** el contrato 6 del Sector 7 («averiguar si los Preservadores baratos de una fábrica están vacíos»), el 3 (el Museo Guertena) y el rumor «los Preservadores baratos están vacíos». También con el Sector 11, donde están los jugadores.

### Volver a sellar

- `secretos/lote.json`: los números que abren la hoja y el texto que se muestra al abrir.
- `secretos/control.json`: la hoja de control.

Después de editar, corré `python secretos/sellar.py` desde `Corps/The Soul/Web`. Genera `sitio/libro/<huella>.json` (uno por número, con la llave) y `sitio/c/<llave>.json` (la hoja). Las dos carpetas llevan un `index.html` vacío para que no se listen.

La llave queda en `secretos/llave.txt`. Para que todos los teléfonos tengan que volver a resolverlo, borrá `llave.txt` y volvé a sellar.

## Lore nuevo para confirmar

Lo inventé para el sitio. Si algo no te sirve, se cambia en `catalogo.js` o en `secretos/`.

- **Modelos y precios:** Votivo (V-1, 38.000 ahn, sellado por lote, sin asiento, número de lote en la base), Familiar (F-2, 140.000, con la familia, asiento en el Libro, estante de nogal) y Catedral (C-3, 1.200.000, lugar en el **Atrio de los Nombres** por 50 años; lo que no se retira pasa a la Catedral).
- **Medidas** 23,5 × 10,6 cm, 640 g vacío, cierre de cera blanca con el nombre. No menciono de qué está hecho el vidrio por dentro.
- **Un Preservador sellado guarda calor y se empaña desde adentro al sostenerlo.** Es la prueba casera de que no está vacío.
- **Libro de la Catedral:** asientos con formato `año-libro-folio` (ej. 7-112-0583), copiado a mano cada noche.
- **Oficina de Envíos** con ventanillas (2: retiro; 3: cambios y recompra; ventanilla de apoderados para otros sectores), de 06:00 a 22:00, cerrada los jueves durante la **Procesión del Silencio** (22:00–01:30).
- **Envíos por WARP Train** con plazos y recargos por sector. **No despachan al Sector 9** («reemplaza a su gente por máquinas») ni a Las Afueras. En el Sector 10 se abre frente a un inspector de Nails & Hammer. **Punto de entrega en el Sector 11: Mercado del Canal, puesto 31**, con custodia de la Catedral desde el día 230.
- **No venden a talleres de artífices** desde el día 228 (guiño a Sangre de Silicio).
- **Recompra de alientos** en la ventanilla 3, con «alientos de interés»: fixers con licencia (40.000 ahn por grado arriba del 9), sobrevivientes de incidentes registrados (a convenir), personas que nunca tuvieron prótesis (+15 %).
- **Barrio de los Remiendos → Envasadora del Pasaje Albo** (Pasaje Albo 40), capataz **R. Duval**, y la entrega de 30 vidrios vacíos al Museo Guertena el día 236. Para qué los quiere el Museo lo decidís vos.
- Nombres de fondo: Irma Castell (Distrito 4-9), Benno Faraldo, Ivo Marchand (comerciante del Sector 11 con un Familiar despachado al puesto 31).
