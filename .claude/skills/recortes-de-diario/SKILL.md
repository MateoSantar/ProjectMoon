---
name: recortes-de-diario
description: Hacer recortes de diario de La Nueva Ciudad para entregar a los jugadores — una nota de un periódico de la Ciudad (La Hoja del Once u otro) maquetada con DesignCraft y con acabado de papel real con PIL: recortado con tijera o rasgado, amarillento, con pliegue, manchas, cinta y la nota de al lado cortada a medias. Salen en PNG transparente y sobre una mesa oscura, listos para mostrar en el teléfono, en un tablero virtual o en un PDF. Usala siempre que el usuario pida «un recorte de diario», «una noticia», «un artículo del diario», «un handout de periódico», «lo que salió en La Hoja», «un recorte para los jugadores», «una pista en un diario» o una prop de prensa, aunque no diga «recorte».
---

# Recortes de diario

Una nota de un periódico de La Nueva Ciudad, como si alguien la hubiera recortado y guardado: sirve de pista, de rumor o de ambientación. El texto lo compone **DesignCraft** (tipografía de diario de verdad: columnas balanceadas, capitular, guiones, intertítulos, cita destacada) y el papel lo hace **PIL** (papel de diario envejecido, tinta un poco corrida, el reverso que se transparenta, corte, pliegue, manchas, cinta, giro y sombra).

Todo sale de un **JSON** y de `scripts/recorte.py`. Hay dos ejemplos en `assets/` (con su PNG al lado): leelos antes del primer recorte de la conversación.
- `ejemplo-farola.json`: La Hoja del Once, estilo pasquín, con foto, cita y firma, cortado con tijera y pegado con cinta.
- `ejemplo-bremen.json`: estilo oficial, sin foto, rasgado, con la nota vecina cortada, mancha de café y el texto partido abajo.

## Flujo

1. **Qué cuenta la nota y para qué.** Una pista tiene que estar *en* la nota, pero como la contaría un diario: de costado, con la explicación oficial adelante y el detalle raro escondido en una cita o en el último párrafo. Buscá en el vault lo que ya existe (lugar, PNJ, incidente) y respetalo.
2. **Elegir diario y tono** (ver «Diarios» abajo). El diario del sector donde pasó.
3. **Escribir el JSON** en `Mini-Campaña/<sesión>/Imagenes/recortes/<nombre>.json` (o `Mini-Campaña/Imagenes/recortes/` si no es de una sesión puntual).
4. **Generar:**
   ```
   python .claude/skills/recortes-de-diario/scripts/recorte.py "Mini-Campaña/Sesión 1/Imagenes/recortes/<nombre>.json"
   ```
   Hace dos pasadas de DesignCraft más el acabado. Deja al lado del JSON:
   - `<nombre>.png`: el recorte con fondo transparente, para pegar en un tablero o un PDF.
   - `<nombre> - mesa.jpg`: sobre una mesa oscura, para mandar al teléfono.
   - `<nombre>.designcraft`: la maqueta, por si hay que tocar algo a mano.
   Opciones: `--escala 3` (resolución; 3 ≈ 216 ppp), `--semilla N` (otro corte, otras manchas), `--salida DIR`, `--nombre X`.
   Si imprime `AVISO: texto que no entra`, sobra texto: acortá o subí `ancho_columna`.
5. **Mirar siempre `- mesa.jpg`** con Read y corregir: un titular de 5 renglones (bajá `tamano_titular` o subí el ancho), una foto que tapa todo (`alto_max`), el borde rasgado comiéndose el nombre del diario (otra `--semilla`), una viuda en una columna.
6. **Entregar** con la ruta y, si esconde una pista, una línea para el máster con qué detalle es la pista.

## El JSON

```json
{
  "estilo": "pasquin",               // pasquin | oficial | amarillo
  "diario": "La Hoja del Once",
  "fecha": "Año 7 d.F. · N.º 314",
  "pagina": 3,
  "cabecera": false,                 // true: la franja grande con el nombre (recorte de tapa)
  "folio": true,                     // la línea de arriba con diario, fecha y página
  "columnas": 2,                     // 1 a 4
  "ancho_columna": 128,              // pt; 110–140 es lo normal
  "tamano_titular": 30,              // opcional; por defecto 30 (24 si las columnas son angostas)
  "regla": true,                     // filete entre columnas
  "vecino": false,                   // true: la nota de al lado queda cortada a la derecha
  "volanta": "Calle Buje · Alumbrado",
  "titular": "…",
  "bajada": "…",                     // opcional
  "foto": {                          // opcional
    "ruta": "C:\\…\\imagen.png",     // absoluta o relativa al JSON
    "columnas": 2,                   // si es menos que "columnas", el texto la rodea
    "alto_max": 150,
    "epigrafe": "[[Negrita|La esquina.]] …"
  },
  "cuerpo": [
    "Primer párrafo (lleva capitular).",
    "Otro párrafo.",
    "## Intertítulo",
    "> «Cita destacada»",
    "-- Firma"
  ],
  "acabado": {
    "corte": "tijera",               // tijera | rasgado
    "edad": 0.55,                    // 0 nuevo … 1 muy viejo (color, óxido, bordes tostados)
    "pliegue": true,
    "pliegue_vertical": null,        // true/false; null = al azar
    "cafe": false,                   // aro de taza
    "cinta": false,                  // dos tiras de cinta arriba
    "giro": -1.8,                    // grados; si falta, al azar entre −2,5 y 2,5
    "cortar_abajo": 0.93,            // opcional: corta el recorte a esa fracción del alto, partiendo renglones
    "lados_cortados": ["arriba", "derecha", "abajo", "izquierda"]  // dónde se nota el corte o el rasgado
  }
}
```

Marcado dentro de los textos: `[[Negrita|…]]`, `[[Rojo|…]]` (color del acento), `[[Cursiva|…]]`.

## Estilos

- **pasquin**: diario de barrio. Titulares en Bahnschrift condensada, cuerpo en serif, acento carmesí. Es el de La Hoja del Once.
- **oficial**: diario serio o boletín. Titulares en Georgia, acento oro oxidado. Sirve para diarios de los Nidos o comunicados reproducidos.
- **amarillo**: sensacionalista. Titulares en Impact y cuerpo sans. Para crímenes, rumores y escándalos.

## Diarios

- **La Hoja del Once** (Sector 11): el pasquín del sector. «Sale cuando puede», se imprime de día y se reparte antes de las 2:33. Tono socarrón, de barrio, con doña Ilda, la calle Tuerca, Remache y Buje, los Garfio, el sereno de la pensión. Black Knives «no hace comentarios».
- **El Correo del Doce** (Sector 12): diario de los ejemplos (*sugerencia*, inventado acá). Más sobrio, de ruta y caseríos.
- Para otros sectores inventá el nombre (marcalo como *sugerencia* al entregar) con el carácter del sector: un diario del 8 habla de suerte y casinos, uno del 5 de fuerza y combates, uno del 10 desconfía de lo no humano.

## Reglas de contenido

- Los recortes son **material de jugadores**: valen todas las restricciones de `CLAUDE.md`. Nada de COGITO, clases de Anormalidades, WhiteNight, Bruja Gris, ni el objetivo de The Hand; Angela-IA y la Biblioteca, jamás. Nunca la palabra «Distorsión»: un diario habla de «un incidente», «una fuga de gas», «un laboratorio ilegal», «una criatura de Las Afueras». **Patrón oculto**: en las notas sobre incidentes, siempre falta alguien (no figura entre muertos ni detenidos; quizás alguien lo vio «hablando solo»).
- En el material de la mini-campaña Kai no se nombra con lo de Bremen: «volvió una sola, caminando».
- Nunca nombrar las inspiraciones del mundo.
- Fechas en años d.F. Precios en ahn. Respetar la Séptima Norma (armas de fuego caras y raras), los Sweepers (2:33–3:53, solo en Callejones) y la Ordenanza 4-17.
- Escribí como periodista de la Ciudad, en rioplatense, con humor seco: frases cortas, fuentes que «pidieron no ser nombradas», la explicación oficial adelante. El horror se insinúa, nunca se nombra.

## Fotos

Para la foto se puede usar una imagen del vault o de `C:\Users\Pc\craft\in\`, o generar una con Z-Image (`python C:\Users\Pc\ComfyUI-claude\zimage.py`, opciones en `.claude/referencias/produccion.md`) con la proporción del hueco (por ejemplo 1216×640). Una foto de diario funciona mejor medio oscura y algo borrosa, como «tomada a la pasada». El acabado ya la imprime sobre papel: no hace falta envejecerla antes.

## Cómo funciona por dentro

- Pasada 1: DesignCraft arma la cabeza (volanta + titular + bajada) y el epígrafe en marcos con `autoSize: heightOnly`, y `document.inspect` devuelve cuánto ocupan.
- Pasada 2: acomoda todo con esas medidas, guarda el `.designcraft` y lo exporta con `designcraft-cli run --scale`.
- El acabado recorta al contenido; con `vecino`, mide solo la nota principal y corta la vecina a un tercio de columna. Después aplica papel → manchas → tinta (multiplicar, corrida, gastada, reverso) → pliegue → máscara de corte → giro, sombra y cinta.
- Si se quiere otro diario con estilo propio, se agrega una entrada en `ESTILOS` dentro de `recorte.py`.
