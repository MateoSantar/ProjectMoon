#Mini-Campaña #Web

# Azarex · Mesas de Trato · guía del máster

La pantalla de las Mesas de Trato del Casino Central (Strip, km 31, piso 40). Para tratar con Azarex se juega: el jugador elige un trato, corta la baraja y juega cinco manos de blackjack contra la casa. Cada mano redacta una cláusula de un contrato que se arma en pantalla. Al final se firma y queda en el Libro de tratos de ese teléfono.

Lo que ven los jugadores está en `sitio/`. Esta nota y `secretos/` no se publican.

> [!warning] Solo para el máster
> Esta nota tiene la clave del secreto. Ningún secreto está en el código de `sitio/`: la clave se comprueba por huella y el registro secreto tiene un nombre de archivo al azar.

## Vistas

| Ruta | Qué muestra |
|---|---|
| `#/` Sala | Medición de la racha al entrar, tablero de mesas abiertas, Pizarra del Strip y costumbres del 8 |
| `#/mesa` Mesa | El juego: elegir trato → cortar la baraja → 5 manos → firmar |
| `#/libro` Libro de tratos | Los tratos jugados hoy en el Casino Central y los del jugador (arriba, en rojo; se abren para leer las cláusulas) |
| `#/reglamento` Reglamento | Las reglas de la mesa, el dibujo del corte y los valores de las cartas |
| `#/juegos` Juegos | Reglas reales de los juegos del salón: blackjack, póker, ruleta, Dados del Muelle, Punto y Banca y Máquinas Luana, con lo que paga cada apuesta, si se puede pegar un trébol y una costumbre del 8. En la partida se juegan con cartas y dados de verdad (cómo meterlos y cómo hace trampa la casa: guion del Capítulo 2, sección 05) |
| `#/tapada` Tapada | El secreto. Aparece en el menú solo en el teléfono que lo abrió |

## Cómo se juega (la interacción)

- **Racha:** al entrar por primera vez, la página mide entre 2 y 5 tréboles y los guarda en el teléfono. Se ven arriba a la derecha.
- **Elegir trato:** Averiguación, Préstamo de mesa, Pase de Strip o Entradas para Luana. Se escribe a nombre de quién (por ejemplo, «Light House»).
- **Cortar la baraja:** arrastrar el dedo a través del mazo de izquierda a derecha. Sin pantalla táctil: seleccionar el mazo y Enter.
- **Cada mano:** blackjack con reglas reales. La casa pide hasta 16 y se planta en 17. Ganar la mano = la cláusula sale con la redacción del cliente. Perderla = con la de la casa. Empate = queda en suspenso y la redacta la casa al cierre.
- **Doblar:** una carta más. Si gana, reescribe a favor del cliente la última cláusula de la casa (queda tachada la vieja). Si pierde, la casa agrega una cláusula adicional.
- **Pegar un trébol:** una vez por mano, cambia la última carta por la siguiente. Cuesta un trébol.
- **Pasarse de 21:** la casa extrae un trébol. **Blackjack del cliente:** la mesa devuelve uno.
- **Racha en cero:** la casa no sienta a nadie, salvo con un trébol de cortesía, que agrega una cláusula de la casa.
- **Levantarse:** antes de la quinta mano queda en el Libro como «Insulto registrado».

**En la mesa:** si los jugadores tratan con Azarex, que lo jueguen en el teléfono. El contrato que firman vale en la partida tal como quedó. El trato «Averiguación» sirve para el contrato de Orlando: si sale bien la cláusula primera, dales lo que sepas de Sangre de Silicio por escrito; si la gana la casa, dales poco y de palabra. Si la tercera la gana la casa, Sangre de Silicio se entera de quién preguntó.

## El secreto: el registro de la tapada

**Cómo se llega:**
1. El reglamento dice: «Se corta de izquierda a derecha. Al revés corta solo el jefe de mesa.»
2. Hay que cortar el mazo **al revés**, de derecha a izquierda. Sirve el mazo grande antes de repartir o el chico al pie del paño durante el juego.
3. Se abre «Clave de turno». La clave es **cuatro hojas** (también acepta «de cuatro hojas», «trébol de cuatro hojas» y «un trébol de cuatro hojas»; sin importar mayúsculas ni tildes).
4. La clave no está en la página. Dásela en la partida: un crupier sobornado o asustado la dice, o está escrita en el dorso de un parche de mesa que encuentren (los parches tienen forma de trébol).

**Qué revela:**
- Que la casa hace trampa: el crupier 0-8812 lleva un parche de mesa bajo la manga y reasigna la carta tapada después de que el cliente decide. Cada cambio gasta suerte extraída a un seco (lote 8C-0417, del Mostrador 3). Por eso «la casa no se mide».
- El **Trato 8-T-1203** de la Mesa 33: Sangre de Silicio consiguió un crédito de 2.000.000 ahn en baterías de celda húmeda y piezas del Sector 9. La casa les cedió cuatro manos a propósito para ganar la única que le importaba: la garantía es **el local de la calle de los repuestos (la tienda de Orlando), una vez desocupado, con su contenido**. Azarex no le avisó a Black Knives.
- El representante del sindicato no tiene racha: el aparato no marca nada.

En el Libro público, el 8-T-1203 figura como «Reservado · Sector 11 · Cliente 4 · Casa 1 · Auditoría: no corresponde». Es la pista para quien mira con atención.

**Para cerrarlo en un teléfono:** abrí la página con `?cerrar`. Con `?olvidar` se borra todo lo guardado (racha, tratos y la tapada).

### Editar y volver a sellar

- `secretos/puerta.json`: claves que abren y lo que contesta la mesa a cada una.
- `secretos/tapada.js`: el contenido del registro.

Después de editar, corré desde `Corps/Azarex/Web`:

```
python secretos/sellar.py
```

Genera `sitio/puerta/<huella>.json` (uno por clave) y `sitio/t/<llave>.js` (el registro). La llave está en `secretos/llave.txt` y se reusa: los teléfonos que ya entraron siguen entrando. Para echar a todos, borrá `llave.txt` y volvé a sellar.

## Editar el contenido público

Todo el texto sale de `sitio/datos.js`: mesas abiertas, Pizarra del Strip, los cuatro modelos de trato (cada uno con 5 cláusulas en versión «cliente» y «casa»), cláusulas extra, Libro de tratos, reglamento y costumbres, y los juegos del salón (`salon` y `juegos`). Para un trato nuevo, copiá un bloque de `modelos` y cambiale el `id`.

## Para probar

- `?semilla=21` hace repetible el azar.
- `?ya` apaga las animaciones.
- `?demo=cortar`, `?demo=juego`, `?demo=cierre` o `?demo=firmado` dejan una partida de ejemplo armada (para capturas).
- `?clave=…` prueba una clave sin pasar por el corte.
- Fuentes locales en `sitio/fuentes/` (Big Shoulders Display, Red Hat Mono, IBM Plex Serif; licencia OFL en `LICENCIA-OFL.txt`). No usa internet.
- Capturas en `capturas/sitio-*.png`.

## Lore nuevo para confirmar

- Las **Mesas de Trato** funcionan en el piso 40 del Casino Central (Strip, km 31). Mesa 21 (la de la propuesta), Mesa 33 reservada para el piso 40 y la **Mesa Larga** de 41 asientos (ya mencionada en la Hoja del Once).
- **Crupier 0-8812**, del turno noche.
- **Parches de mesa:** los crupieres usan tréboles de suerte extraída para cambiar la carta tapada. Vienen del Mostrador 3 (Callejón de los Cambistas). «La casa no se mide» porque no necesita suerte propia.
- La **racha** se mide en tréboles al entrar al piso. Blackjack devuelve un trébol; pasarse de 21 lo extrae.
- El **Pase de Strip**: permiso que necesita una oficina de fixers de otro sector para tomar contratos en el 8.
- Lugares y nombres: Hotel y Casino Marea (km 31), Mostradores 3, 6 y 14, Muelle Sur y su Cooperativa de Pescadores, Cervecería Puerto Lento, Oficina Cuatro Esquinas (Sector 6), Taller Vidal e Hijas, Ramiro Cáceres.
- **Sangre de Silicio tiene un trato con Azarex** (8-T-1203): las baterías que compran «por cajón» (Hoja del Once) son un crédito de Azarex, y la garantía es la tienda de Orlando con su contenido. Esto explica por qué el sindicato quiere el local. Si no te sirve, cambiá la cláusula tercera en `secretos/tapada.js` y volvé a sellar.
- Los constructos de Sangre de Silicio no marcan racha en los medidores de Azarex.

## Referencias de fondo (sindicatos)

- **El Índice**: en la Sala (`#/`), pizarra del Strip, origen «Barra del Hotel Marea»: dicen que El Índice vende «vaticinios» a quien tiene la racha en cero. Rumor, sin nombres. Editado en `sitio/datos.js` → `pizarra`. No se regeneró con `sellar.py` (solo rehace `puerta/` y `t/`).
