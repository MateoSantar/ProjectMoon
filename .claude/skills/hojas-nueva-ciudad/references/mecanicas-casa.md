# Mecánicas propias de la campaña (resumen)

La fuente de verdad son las notas del vault: `Conceptos/Choque.md`, `Conceptos/Escena Simultánea.md`, `Conceptos/Commander.md`, `Conceptos/E.G.O.md`, `Conceptos/Sobrecarga de E.G.O.md`. Leelas antes de escribir; este resumen es para no olvidar cómo interactúan.

## Choque
- Reacción contra un ataque **cuerpo a cuerpo**. No contra distancia, conjuros ni ataques de Orden de un Commander.
- Tirada enfrentada d20 + ataque. Atacante gana: daño normal. Defensor gana: anula y devuelve el daño de su arma. Empate: nada.
- Aplastante (gana por 5+ o 20 natural): +1 dado de daño.
- Con E.G.O: +2 y 1 punto de Sobrecarga. Gastar la reacción = sin ataque de oportunidad.
- **No usar Aturdimiento/Stagger**: el usuario lo descartó.

## Escena Simultánea
- Herramienta libre del máster. Puntos: 1 normal, 2 jefe, 3 final. Se gasta al final del turno de cualquier criatura.
- Congelar, declaración secreta, revelar, resolver en paralelo, narrar. Acciones: atacar, moverse ½, proteger, acción simple.
- Ataque mutuo cuerpo a cuerpo = Choque. No gasta acciones ni reacciones normales.

## Commander (clase de enemigo)
- d10, CD de Mando = 8 + comp. + CAR. Órdenes por ronda 1/2/3 (niveles 1/10/17). Alcance 30/45/60/90/120 pies.
- Orden Exaltada: al impactar, un aliado ataca con su reacción, sin oposición (no se puede chocar).
- Doctrinas: Señor de la Guerra, Estratega, Cabecilla, Mariscal Corporativo.
- Un jefe de facción con aliados casi siempre debería ser Commander.
- Construcción rápida: CAR primero, después FUE o DES, después CON. VD uno o dos puntos por debajo del nivel del grupo. Valores de referencia:

| Nivel | VD | CA | PG | Ataque | CD Mando | Aliados sugeridos |
|---|---|---|---|---|---|---|
| 3 | 2 | 16 | 28 | +5 | 13 | 2–3 de VD 1/4 |
| 5 | 4 | 18 | 44 | +6 | 15 | 3–4 de VD 1/2 |
| 9 | 7 | 18 | 76 | +8 | 16 | 3–4 de VD 2 |
| 13 | 10 | 19 | 108 | +9 | 18 | 4 de VD 4 |
| 17 | 14 | 20 | 140 | +11 | 19 | 4–6 de VD 6 |
| 20 | 17 | 20 | 184 | +11 | 19 | 6 de VD 8 |

  Jefe de arco: +50 % de PG, no subir la CA. Dados de Tormenta: 2×d6 (nv 2), 3×d6 (4), 3×d8 (5), 4×d8 (7), 4×d10 (9), 5×d10 (11), 5×d12 (14), 6×d12 (15), 7×d12 (18), 8×d12 (20). Ataque extra a nivel 5 (dos) y 11 (tres).

## E.G.O y Sobrecarga
- 1 uso por ronda; efectos duraderos no se repiten hasta que terminan.
- Puntos de Sobrecarga 1/2/3 → dificultad 10/15/20, tirada 1d20 sin modificadores (menos que la dificultad = Sobrecarga, interpretación aprobada para las fichas).
- En Sobrecarga, el máster ordena una acción. Al terminar, puntos a 1 (o a 0 si tenía 1).

## Ataque en Conjunto
- Nota: `Conceptos/Ataque en Conjunto.md`. Etiqueta en ataques: **Conjunto (X)** + un **Efecto de Conjunto** propio.
- Compañero válido: consciente, no incapacitado ni apresado, ve al objetivo y lo tiene a su alcance sin moverse, reacción libre, sin Sobrecarga ni Distorsión. Hasta 2 compañeros, gastan reacción.
- Con Choque: +2 por compañero (máx. +4), los compañeros no tiran; gana el atacante = daño + Efecto. Sin Choque: cada compañero ataca después (no se puede chocar); principal + 1 compañero impactan = Efecto.
- 1 vez por ronda por grupo; uno por Multiataque; las Órdenes no lo activan; en Escena Simultánea no gasta reacciones. Opcional: Sincronía (3 pilas → crítico 19–20).

## Estática (estado de Sangre de Silicio)
- Hasta 3 cargas; −1 por carga a ataque y Choque; pierde 1 al final de cada turno; acción para descargarse.
- Reutilizable para cualquier enemigo eléctrico. Si inventás otro estado, que interactúe con el Choque o las Órdenes: es lo que hace que se sienta de este mundo.

## Documentos ya hechos (en `Mini-Campaña/1/Documentos/`)
- `Commander - Clase de enemigo.pdf` (fuente: `C:\Users\Pc\craft\docs\commander\commander.html`, formato anterior, no usa este build).
- `Enciclopedia de La Nueva Ciudad.pdf` (jugadores): la generan `C:\Users\Pc\craft\docs\enciclopedia\gen.py` a partir de `datos.py` + `extra.py` (`--vault` también reescribe `Sectores/Sector N.md`). `{{texto}}` = restringido: franja sin texto en el PDF, completo en el vault. Sectores 1–3 censurados. Define: 1 po = 1.000 ahn, año 7 d.F., Normas de La Cabeza, Registro de Fixers en Black Judge, Nido/Callejones, mapa en espiral de hexágonos igual al video (1 centro; 2–7 alrededor; 8–12 segunda vuelta al norte), Sexta Norma (prohibido crear mentes artificiales), La Noche de los Callejones. Tachado siempre en material de jugadores: que Angela es una IA y toda mención de la Biblioteca/Librería.
- `Ataque en Conjunto.pdf` (fuente: `C:\Users\Pc\craft\docs\conjunto\cuerpo.html`; ilustraciones compuestas con `componer.py`). Incluye técnicas en Conjunto para Sangre de Silicio.
- `Mecánicas de La Nueva Ciudad.pdf` (fuente: `C:\Users\Pc\craft\docs\mecanicas\cuerpo.html`).
- `Bestiario - Sweepers.pdf` (fuente: `C:\Users\Pc\craft\docs\sweepers\cuerpo_body.html` → `python armar.py` → build). Noche de 2:33 a 3:53, solo Callejones, tres oleadas, puerta cerrada = a salvo. Estado **Enganchado** y rasgo **Implacable** (pierde el Choque y aun así hiere a la mitad).
- `Bestiario - Sangre de Silicio.pdf` (fuente: `C:\Users\Pc\craft\docs\bestiario\cuerpo.html`). Buen ejemplo completo de bestiario.
- `Equipamiento E.G.O.pdf` (fuente: `C:\Users\Pc\craft\docs\ego\cuerpo.html`). El E.G.O se encuentra normalmente en las ruinas de E Corp (Hallado); el Manifestado es rarísimo.
- `Registros de E Corp (jugadores).pdf` (fuente: `C:\Users\Pc\craft\docs\registros-ecorp\cuerpo.html`): entregas A5, una por página, estilo papel recuperado. Buen ejemplo de "handout".
- `Archivo especial de E Corp (jugadores).pdf` + `Archivo de E Corp - Guía del máster.pdf`: los genera `C:\Users\Pc\craft\docs\anormalidades\gen.py` a partir de `datos.py`. **Nada de cifrado** (el usuario lo descartó): lo sensible sale levemente corrupto, con algunas letras reemplazadas por █. Si se agrega una Anormalidad al vault, sumarla a `datos.py` y volver a correr gen.py + build.py.

## Entregas de documentos viejos (handouts)
- Todo documento de antes de La Fuga (hace 7 años) tiene que verse **muy deteriorado**: el usuario pidió que estén bien rotos.
- `C:\Users\Pc\craft\docs\registros-ecorp\danar.py entrada.html salida.html --base 0.07` envejece cada `.papel`: letras perdidas (█▓▒░), tramos borrados, palabras con tinta corrida, bordes rotos con esquinas arrancadas, manchas, pliegues y quemado. Es determinístico.
- Registros de E Corp: editar `fuente.html` y correr danar → `cuerpo.html` → build. Archivo especial: `gen.py` y después danar sobre `jugadores/cuerpo.html` (base 0.06).
- El emblema de E Corp (`img/ecorp.png`, copia de `Corps/Entropy Corp/Entropy Corp.png`) va **de fondo** en cada papel, como marca de agua tenue (`.papel::before`), no como logo en el membrete. En la portada va grande en el centro.
