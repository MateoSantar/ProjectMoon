#Mini-Campaña #Web

# Biblia Azul · guía del máster

El sitio de [[Third Eye]] para los teléfonos de la mesa: el reglamento del cadete de la [[Blue Bible Academy]] en versión digital, **ejemplar 0412**, reasignado. El ejemplar es usado: trae notas en lápiz de un dueño anterior que no se pueden borrar. Funciona sin internet (fuentes locales en `sitio/fuentes/`, licencia OFL).

> [!warning] Solo para el máster
> Esta nota y `secretos/` no se publican. Los jugadores ven solo `sitio/`.
> El secreto no está en el código fuente: la búsqueda se comprueba por huella SHA-256 y el capítulo escondido viaja en un archivo con nombre al azar que se pide solo después de acertar.

## Dirección

El coordinador lo suma al servidor de la campaña (`Mini-Campaña/Sesión 1/Servidor/`) como `http://thirdeye.localhost/`. Para probarlo suelto, desde `Corps/Third Eye/Web/`:

```
python -m http.server 8105 --bind 127.0.0.1 --directory sitio
```

y abrí `http://127.0.0.1:8105/`. Apagalo al terminar.

## Vistas

| Ruta | Qué es |
|---|---|
| `#/` | Tapa de tela azul, ex libris tachado, **ficha de asignación** (quién tuvo el ejemplar antes), juramento, marcador «seguir leyendo» |
| `#/indice` | Índice impreso, capítulos I a VII. Si el ejemplar ya encontró el secreto, aparece **IV bis** agregado a mano entre IV y V |
| `#/cap/<n>` · `#/cap/<n>/<art>` | Capítulo con sus artículos (`4:6`) y el lápiz en el margen. «Ocultar lápiz» lo esconde; «Borrar anotaciones» no borra nada (Res. 3/112) |
| `#/buscar` · `#/buscar/<texto>` | Buscador de artículos y de notas en lápiz. Acepta referencias («4:6») |
| `#/anuncio` | **Práctica de anuncio** (la interacción propia, ver abajo) |
| `#/avisos` | Hojas sueltas: circulares del Rectorado, año 7 |

`?cerrar` en la dirección borra lo guardado en ese teléfono (llave del secreto, marcador, bitácora, lápiz oculto).

## La interacción: práctica de anuncio

Ley del Sector 6: ningún conjuro en público sin anunciarlo antes en voz alta (cap. V). La página arma la fórmula reglamentaria con nombre, cuello, conjuro, alcance y objetivo («Ilyra, alférez. Anuncio Proyectil mágico. Ciento veinte pies. Sobre el blanco tres. Ahora.»). Los conjuros de reacción salen como guardia («En guardia con Escudo»).

El jugador mantiene apretado el botón **mientras lee la fórmula en voz alta**. La barra marca el ritmo (0,33 s por palabra, mínimo 2,2 s) y las palabras se van marcando. Si suelta antes: «Anuncio cortado… No vale (art. 5:4)». Queda una bitácora con los últimos 6 anuncios del teléfono.

Uso en la mesa: en el Sector 6, si un PJ lanza un conjuro donde lo ven, pedile que lo anuncie con la app. Anuncio cortado o salteado = conjuro sin anunciar (multa, patrulla, o lo que decidas). El anuncio también avisa a todos los que oyen.

## El secreto: capítulo IV bis

**Cómo se llega.**
1. El capítulo IV («Del silencio») tiene nueve artículos. Sus iniciales forman **PISO NUEVE** (4:1 *P*ara, 4:2 *I*ngresar, 4:3 *S*e, 4:4 *O*jos, 4:5 *N*ingún, 4:6 *U*n, 4:7 *E*l, 4:8 *V*uelve, 4:9 *E*n).
2. La pista está en el lápiz junto al título del capítulo: «leelo de arriba para abajo. no de izquierda a derecha.»
3. Escriben en el buscador `piso nueve`. También valen `pisonueve`, `piso 9`, `noveno piso` y `piso noveno` (sin importar mayúsculas ni tildes).

**Qué pasa.** El buscador muestra «Resultado fuera del índice impreso. Capítulo IV bis.» con un botón. El índice suma la línea IV bis escrita a mano. Una búsqueda que no es la respuesta solo busca texto normal; si no encuentra nada, dice «Sin resultados en este ejemplar.»

**Qué revela** (capítulo mecanografiado, sello «Reservado · Rectorado · no se imprime»):
- Los cadetes que no terminan el examen final pasan al **piso 9 de la Aguja Mayor**, que no figura en planos ni listas. En el registro figuran como «trasladado, sin destino».
- Se los alimenta a las 06:00 y a las 18:00. No se les habla.
- **La guardia del piso 9 cambia a las 04:10.** Durante el cambio, la puerta de la escalera de servicio del piso 8 queda sin custodia **cuatro minutos**. Es la entrada utilizable.
- Nota final en lápiz de Halvard Sen: Dorrel y Ondina siguen ahí; él salió por esa escalera un 30 de septiembre; dejó una **lista con catorce nombres** en el pabellón 2, cama 31, debajo del listón flojo.

**Archivos.**
- `secretos/respuestas.json`: búsquedas válidas y lo que contesta el buscador.
- `secretos/cap4bis.json`: el capítulo escondido.
- `secretos/llave.txt`: la llave (nombre del archivo del capítulo).
- `secretos/sellar.py`: genera `sitio/sello/<huella>.json` (uno por respuesta) y `sitio/t/<llave>.json`.

**Volver a sellar** después de editar las respuestas o el capítulo:

```
python secretos/sellar.py
```

Para echar a los teléfonos que ya entraron, borrá `secretos/llave.txt` y volvé a sellar. La sal de la huella (`biblia-azul|ejemplar-0412|`) está en `sellar.py` y en `sitio/app.js`; si la cambiás, cambiala en los dos.

## Cómo se edita

Todo el contenido público está en `sitio/biblia.js`:
- `capitulos`: cada artículo es `{ t: texto, l: lápiz, s: true si el lápiz lo subraya }`. **No cambies las iniciales del capítulo IV** o se rompe el acróstico.
- `avisos`: circulares del Rectorado (más nueva primero).
- `asignaciones`: la ficha de quién tuvo el ejemplar.
- `conjuros` y `cuellos`: opciones de la práctica de anuncio (alcance en pies; `r: true` = reacción; `yo: true` = sobre uno mismo).

## Continuidad con la mini-campaña

- **Res. 7/121**: un cadete de licencia fue herido en la calle de los repuestos (Sector 11) por «constructos sin registro»: es Sangre de Silicio, la misma cuadra que la tienda de Orlando.
- **Res. 7/124**: Third Eye retira focos de práctica comprados a un proveedor del Sector 11 con piezas de constructo adentro. Gancho: Sangre de Silicio vende o trafica focos arcanos; un foco de esos puede aparecer en el taller del sindicato.
- **Res. 7/126**: la guardia de honor de la graduación (02/10) no acepta oficinas Plaga Urbana. Light House queda afuera por clasificación, no por grado.
- Las fechas siguen el trimestre del Cuadro de Mérito de las propuestas: examen final 30/09, graduación 02/10.

## Lore nuevo para confirmar

- **Aguja Mayor**: torre central de la Academia, pisos 1 a 11. Primer anillo (pisos 1–2) abierto a visitas; 3 a 8 cadetes; 10–11 docentes. **Piso 9 oculto**: los que no terminan el examen final («los que esperan»).
- **Rectorado**: autoridad de la Academia; numera sus resoluciones `Res. <año>/<n>`. **Res. 3/112**: las anotaciones de un ejemplar reasignado no se borran.
- **Biblia Azul**: el reglamento del cadete, 7 capítulos. Cada ejemplar es personal y se reasigna al dar de baja a su dueño.
- **Rangos de cuello**: cadete de segunda (1 barra), de primera (2), aspirante (3), alférez arcano (triángulo + 1), oficial instructor (triángulo + 2). Cuello sin barras = dado de baja con uniforme sin entregar.
- **Fórmula del anuncio** (art. 5:3) y **guardia** para conjuros de reacción (art. 5:5).
- **Servicio**: 4 años en el Cuerpo Arcano o 1.800.000 ahn por año de Academia. Contratos vendibles a compradores anónimos (número de contrato).
- **Carta de baja de dos hojas**: la segunda la firma el cadete y queda en la Academia. No se dice qué firma; Halvard no la firmó.
- **Personajes**: Halvard Sen (promoción año 3, pab. 2 cama 31, escapó del piso 9 el 30/09 del año 3, paradero desconocido); Dorrel (compañero suyo, «resuelto un martes», sigue en el piso 9); Ondina Raul (promoción año 5, tuvo el ejemplar después, «trasladada sin destino»); Ilyra (alférez del ejemplo del reglamento).
- **Lago Espejo**: en el hielo se vio a un cadete de la promoción año 3 «con el uniforme viejo» (nota del 3:5), atado al rumor de las figuras congeladas.

## Referencias de fondo (sindicatos)

- **El Anular**: circular nueva **Res. 7/125** (26/09), «Subasta de focos dados de baja» en la galería del Anular, puerta 4. Va entre las Res. 7/126 y 7/124 en `#/avisos`. Editado en `sitio/biblia.js` → `avisos`. No se usó `sellar.py`.
