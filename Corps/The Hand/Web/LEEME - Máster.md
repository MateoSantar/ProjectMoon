#Mini-Campaña #Web

# Tablero de Cumplimiento · guía del máster

Sitio de [[The Hand]] para los teléfonos de la mesa. Es el panel público donde la Secretaría de Cumplimiento publica cómo se porta cada corporación en cada **corte** (auditoría trimestral). Lo va a servir el servidor de la campaña en `http://thehand.localhost/`.

> [!warning] Solo para el máster
> Esta nota y `secretos/` no se publican. Los jugadores ven solo `sitio/`.
> El número del acta archivada no aparece en el código fuente: se comprueba por huella y el acta viaja en un archivo con nombre al azar.

## Qué tiene

| Vista | Ruta | Qué muestra |
|---|---|---|
| Tablero | `#/` | Mapa de hexágonos de los 12 sectores (espiral fija, S1 al centro, Las Afueras fuera de jurisdicción), resumen del corte, detalle por corp con su medidor y la línea del 70 %, últimas resoluciones |
| Ficha de sector | `#/sector/N` | Cumplimiento, historia de 4 cortes, indicadores, actas del corte, turno en la sala de espera del perímetro. S1–3: «La Cabeza, no aplica» |
| Resoluciones | `#/resoluciones` | 12 resoluciones numeradas, con filtro por sector |
| Presupuestos | `#/presupuestos` | Presupuesto aprobado de cada corp y su aporte a La Cabeza (15 %) |
| Normas | `#/normas` | Las 7 Normas de La Cabeza |
| Consulta y reclamos | `#/consulta` | Buscador por número de resolución o acta, y formulario de reclamo |

**Interacción propia: el reclamo.** El jugador elige corp y Norma, cuenta qué pasó y firma con nombre o número de Registro. Recibe un número (`RC-7-xxxxx-d`, con dígito verificador) y una fecha estimada de lectura a 90 días o más. Si no firma, el reclamo sale **«Archivado sin lectura»**. Los reclamos quedan guardados en el teléfono. No se puede reclamar contra La Cabeza. Sirve para que Light House denuncie a Sangre de Silicio «por la vía legal» y vea qué tan lejos llega eso.

El buscador encuentra resoluciones (`7-0419`) y actas públicas (`AC-05-0307`). Si alguien escribe un número que empieza con `AR`, contesta «Las actas archivadas (AR) no se consultan en esta sección». Es la primera pista.

## Cómo se edita

- **Contenido:** `sitio/datos.js`. Corte, sectores (estado, %, historia, indicadores, actas, turno), resoluciones, presupuestos, Normas y avisos de reclamos. Estados: `regla`, `obs`, `int`, `sd`, `cab`.
- **Para un corte nuevo:** cambiá `corte`, corré la historia de cada sector un lugar a la izquierda (agregá el % nuevo al final) y cambiá las etiquetas de `CORTES` en `sitio/app.js`.
- Estilos en `sitio/estilos.css`. Fuentes locales en `sitio/fuentes/` (Michroma, Geist y Geist Mono, OFL; ver `LICENCIA-OFL.txt`). No usa internet.
- `?cerrar` borra del teléfono el acta abierta y los reclamos.
- `?ya` apaga las animaciones (para capturas) y, en `#/sector/11`, muestra la caja del archivo sin hacer el gesto.

## El secreto: el acta archivada del Sector 11

**Cómo se llega:**
1. En el tablero, Black Knives es el único sector con **100 % en los cuatro cortes**. Su ficha dice «Inspecciones: 1 · archivada» y «Actas del corte: 0».
2. Hay que **tocar 5 veces seguidas el hexágono 11** (en menos de 4 segundos entre toques). Aparece una caja roja: «Actas archivadas · 1».
3. Pide el número completo del acta: **`AR-11-0162`**. También acepta `11-0162`. No importan mayúsculas, guiones ni espacios.
4. Con el número correcto se abre `#/archivo` con el acta. Con uno incorrecto contesta «Número inexistente.»

**Cómo consiguen el número** (elegí uno): una calcomanía de inspección pegada del lado de adentro de la puerta de carga del mercado viejo («INSPECCIONADO · ACTA AR-11-0162»); la libreta del funcionario de The Hand que apareció en el Once sin documentos (ver la Hoja del Once); o un cajón de baterías del taller con el sello.

**Qué revela:** que The Hand inspeccionó el taller de Sangre de Silicio el **día 181**, antes del ataque a Orlando, y no hizo nada:
- Lugar: mercado viejo de las antenas, nivel −1, puerta de carga (coincide con `CELDA44` del canal de Sangre de Silicio).
- Taller sin registro, 6 constructos de serie apagados (4 con número de baja de T&U, Res. 7-0408), 12 cajones de baterías, 3 personas, 2 con la garganta reemplazada, el círculo con el rayo pintado.
- Resolución: se notificó a Black Knives y se archivó con la Norma 3 («asunto interno del Sector 11»). El Sector 11 conserva el 100 %.
- Nota a mano: «Que siga. Que el 9 explique primero sus bajas.» The Hand deja crecer al sindicato para presionar a Transhumanism & Upgrade.
- Un hallazgo queda tapado en negro («contenido retenido»): podés decidir qué era.

Es un segundo camino a la ubicación del taller: si los jugadores ya tienen `CELDA44`, el acta les agrega el porqué político.

**Editar y volver a sellar:**
- `secretos/archivo.json`: números válidos y lo que contesta el tablero.
- `secretos/acta.json`: el contenido del acta. Texto entre `▇` y `▇` sale tapado.
- Después corré `python secretos/sellar.py`. Genera `sitio/a/<huella>.json` (uno por número) y `sitio/x/<llave>.json` (el acta).
- La llave está en `secretos/llave.txt`. Para que todos tengan que volver a escribir el número, borrala y sellá de nuevo.
- Atajo del máster: `http://thehand.localhost/?acta=AR-11-0162` abre el acta directo en ese dispositivo.

## Lore nuevo para confirmar

- **Secretaría de Cumplimiento** de The Hand, con **cortes** trimestrales (año 7: corte 7-2 cerrado el día 182, publicado el 197; próximo el 273) y la regla «por debajo del 70 % se abre intervención».
- Las corps aportan el **15 %** de su presupuesto a La Cabeza. Montos de presupuesto inventados.
- **Nails & Hammer intervenida** (2 purificaciones sin orden; el interventor lo designa Black Judge). The Body con apercibimiento; The Soul no deja entrar inspectores con prótesis; Green sin datos del 41 % de sus distritos; T&U dio de baja 14 prototipos sin declarar destino (plazo hasta el día 242).
- **Res. 7-0427:** La Cabeza mantiene a Light House como «Plaga Urbana», sede única en el Sector 12.
- Res. 7-0405: 3.112 objetos de las ruinas de E Corp declarados en el corte, 9 retenidos.
- Turnos de la **sala de espera del perímetro** por sector (los de la propuesta «Sala de Espera»).
- **Acta AR-11-0162** y el inspector «Funcionario de Cumplimiento 4471-C». The Hand sabe del taller y lo deja seguir. Distritos citados: 4-9, 5-22, 10-14, 10-2, 8-3.
- La **Cámara de Talleres** se nombra en el acta; no se lista ningún taller por nombre.
