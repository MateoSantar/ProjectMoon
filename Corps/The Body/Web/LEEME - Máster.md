#Mini-Campaña #Web

# Gran Coliseo · guía del máster

El sitio público del Gran Coliseo, en el Nido del Sector 5. Lo publica la Secretaría de Arena de [[The Body]]. Es la cartelera de los Juicios de Carne, con boletería, fichas de luchadores, bolsa de campeones y reglamento. Tiene un secreto: el **Archivo de incomparecencias**.

> [!warning] Solo para el máster
> Esta nota y `secretos/` no se publican. Los jugadores ven solo `sitio/`.
> La frase del secreto no está en el código: se comprueba por huella y el archivo tiene un nombre al azar.

## Dirección

El coordinador lo suma al servidor de la campaña como `http://thebody.localhost/` (carpeta `Corps/The Body/Web/sitio`). No necesita internet: las fuentes están en `sitio/fuentes/`.

## Vistas

| Ruta | Qué muestra |
|---|---|
| `#/` | **Hoy.** El próximo Juicio de Carne con cuenta regresiva al mediodía, las partes, cuánto se vendió, la semana en corto, la campeona y las sentencias de la semana pasada |
| `#/cartelera/<día>` | La semana (`lun` a `dom`). Los Juicios que ya pasaron muestran el resultado |
| `#/luchadores` y `#/luchador/<id>` | Fichas con récord, racha, cicatrices, arma, tarifa de campeón y próximos combates |
| `#/tribunas` | **Boletería.** Plano del estadio, ocupación en vivo y venta de entradas |
| `#/campeones` | **Bolsa de campeones.** Partes que buscan campeón y el Formulario B para ofrecerse |
| `#/reglamento` | Los diez artículos del Coliseo |
| `#/archivo` | El secreto (404 sin la llave) |

**La hora manda.** La semana de la cartelera se repite: el sitio toma la fecha real, pone cada día en su lugar y cuenta hasta el próximo Juicio (siempre a las 12:00). Las tribunas se llenan a medida que se acerca el mediodía y se agotan a las 12:00. La boletería cierra a las 11:45 («El que llega tarde mira desde la calle»). Para forzar una hora: `?ahora=2026-11-24T11:50`.

## Lo que los jugadores pueden hacer

- **Sacar entradas** (`#/tribunas`). Eligen tribuna en el plano o en la lista, cantidad y nombre. El forastero paga el doble, salvo que tilde «Voy a mostrar una cicatriz» (art. X). La entrada queda guardada en el teléfono y descuenta lugares. Sirve para meterlos al Coliseo el día del Juicio.
- **Ofrecerse como campeón** (`#/campeones`). Elijen una parte, completan el Formulario B y reciben una constancia para presentarse en la Ventanilla 3. El formulario rechaza la categoría equivocada y al forastero sin licencia. Si ponen **Light House** como oficina, la constancia avisa que figura como Plaga Urbana y que necesitan el aval de una cuadrilla del sector (art. IX). Ese aval es un gancho: alguien del Sector 5 tiene que dar la cara por ellos.
- `?cerrar` borra las entradas, las constancias y la llave del archivo guardadas en ese teléfono.

## El secreto: Archivo de incomparecencias

**Cómo se llega:**
1. La letra chica bajo el récord de Bruna Ossek dice «Juicios resueltos por incomparecencia: 41». Aparece en la portada y en su ficha. En su racha hay una **I** punteada, la única del sitio.
2. Si **tocan la letra chica tres veces seguidas**, se abre «Archivo de incomparecencias · Frase del contratista de seguridad».
3. El contratista de seguridad figura al pie de todas las páginas: «Seguridad de tribunas: El Puño, por contrato». La frase es la que se dice de El Puño en los Callejones: **«El Puño nunca olvida»** (también vale «Puño nunca olvida»; mayúsculas, tildes, ñ y signos no importan).

**Qué revela:**
- Los 41 rivales de la campeona que no se presentaron. 38 tuvieron su última entrada registrada en el **Foso de Cobre** la noche anterior, 2 en el Hospital de Arena 5-2 y 1 en el andén del WARP Train hacia el Sector 11. Ninguno volvió a pelear.
- El libro: 41 pagos extraordinarios de 250.000 ahn a El Puño por «seguridad de tribunas», autorizados por el Despacho de Imagen de la corporación. The Body paga para que su campeona no pierda.
- Lo próximo: el sorteo del sábado ya está arreglado (rival: **Hask Muro-de-Sal**) y hay una «visita» programada el **viernes a las 23:00 en el Foso de Cobre, mesa del fondo**. Es un lugar y una hora para que los jugadores intervengan, avisen a Hask o se queden con el dato.
- El asiento 33, **Ilsa Brand**, es una artífice llegada del Sector 9, demandada por las Forjas de Varn por planos de placas de choque, que huyó en el WARP Train al Sector 11. Sirve para atar a [[Sangre de Silicio]] con el Sector 5, o se ignora.

**Cómo está sellado:**
- `secretos/puerta.json`: las frases válidas y lo que contesta cada una.
- `secretos/archivo.json`: el contenido del archivo.
- `secretos/sellar.py` escribe `sitio/puerta/<huella>.json` (una por frase) y `sitio/a/<llave>.json` (el archivo). La llave está en `secretos/llave.txt`.
- Después de cambiar cualquiera de los dos JSON, corré desde `Corps/The Body/Web/`:
  `python secretos/sellar.py`
- Para echar a todos los que ya entraron: borrá `secretos/llave.txt` y volvé a sellar.
- Para probarlo sin tocar la letra chica: `?frase=el puño nunca olvida#/archivo`.

## Cómo se edita

Todo el texto está en `sitio/datos.js`, con instrucciones arriba:
- `cartelera`: eventos por día (0 = lunes). `tipo: "juicio"` cuenta para la cuenta regresiva. `resultado` se ve recién una hora después del comienzo.
- `luchadores`: récord `[ganados, perdidos, empates]`, racha (`G`, `P`, `E`, `I`), tarifa. La letra chica del secreto es el campo `letrachica` de Bruna Ossek: si la borrás, desaparece la entrada al archivo.
- `tribunas`: capacidad, precio, `base` (lo vendido días antes) y `ritmo` (horas; más alto, se llena antes).
- `bolsa`, `sentencias`, `avisos` (la banda naranja) y `reglamento`.

## Lore nuevo para confirmar

Todo inventado para este sitio:
- **Secretaría de Arena**: la oficina de The Body que organiza los Juicios. Ventanillas 1 (demandas) y 3 (campeones); escribanos que firman los resultados (H. Dovre, P. Salk).
- **Categorías Carne y Ajustada** (con prótesis de combate). Sale de «el que usa prótesis pelea en otra categoría».
- **Reglamento de diez artículos**, entre ellos: la muerte en la arena se registra como «resultado definitivo»; la incomparecencia cuenta como victoria «y no se pregunta por qué»; los forasteros pagan el doble salvo que muestren una cicatriz; las oficinas Plaga Urbana o más necesitan aval de una cuadrilla del sector.
- **Bruna Ossek, «La Cantera»**: orca, Distrito 5-3, 312–0 en siete años. Es el campeón invicto del rumor del Sector 5.
- Luchadores: Hask Muro-de-Sal, Dagra Tunn, Orla Brann (presidenta de la Cooperativa de Canteras 5-9), Iver Molk, Teo Albar, Tobi Malva (mediano invicto en Ajustada), Rask el Viejo (instructor del Ritual de los doce).
- Lugares: Hospital de Arena 5-2, arena menor, puertas numeradas del Coliseo, Tribuna de las Partes, palcos de cuadrilla.
- **The Body paga a El Puño** para que los rivales de su campeona no se presenten (el secreto).
- Ilsa Brand y el despacho de las Forjas de Varn al Sector 11 que «no llegó» (aviso de la banda): posible vínculo con Sangre de Silicio.
- Tres constructos intentaron inscribirse en la Exhibición Ajustada con papeles del Sector 9 (aviso de la banda).

## Referencias de fondo (sindicatos)

- **El Puño**: aviso de la banda de la portada, «Gimnasio de la Cantera 5-3»: la cuota incluye la protección del foso; sin cuota, se negocia en la puerta. No revela nada de la familia Dadinho. Editado en `sitio/datos.js` → `avisos`. No se usó `sellar.py`.
