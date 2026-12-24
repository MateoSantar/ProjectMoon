# Mecánicas propias de la campaña (resumen)

La fuente de verdad son las notas de `Conceptos/`. Leelas antes de escribir reglas; este resumen es para no olvidar cómo interactúan. Los documentos ya hechos y cómo regenerarlos están en `documentos.md`.

## Choque (`Conceptos/Choque.md`)

- Reacción contra un ataque **cuerpo a cuerpo** (no distancia, conjuros, armas de fuego ni ataques de Orden).
- Tirada enfrentada d20 + ataque, sin CA. Gana el atacante: daño normal. Gana el defensor: anula y devuelve el daño de su arma. Empate: nada.
- **Aplastante** (gana por 5+ o 20 natural): +1 dado de daño. Con E.G.O: +2 y 1 punto de Sobrecarga.
- Gastar la reacción en un Choque deja sin ataque de oportunidad.

## Aturdimiento (`Conceptos/Aturdimiento.md`)

- Tensión: +1 por Choque o golpe perdido (+1 si es aplastante), por crítico o por Efecto de Conjunto recibido; Bloqueo ganado +1 al rival; Esquiva ganada −1; Recomponerse (acción) −2.
- Umbral: PJ y enemigos 3 + comp.; tropa 3; jefe 5 + comp. y **umbrales de vida que decide el máster** (no fijarlos por defecto).
- Quiebre: aturdido (5e) + Expuesto (+1 dado por impacto) hasta el final de su próximo turno; sin Choque, Órdenes ni Conjunto; Tensión a 0. Portador de E.G.O: +1 Sobrecarga. Primer quiebre de un jefe = Escena Simultánea gratis.
- En bloques de enemigos, poner el **Umbral** en la cabecera y efectos que den Tensión.

## Técnicas (`Conceptos/Técnicas.md`)

- Ataque dividido en 2–4 **golpes** (no «monedas»): ATQ, BLQ, ESQ, ◆ irrompible; cada uno con daño y efecto propio. Reemplaza la acción de Atacar.
- Se tira **un d20 por golpe, todos juntos**, y el jugador **reparte los resultados** entre los golpes. Sin Choque: cada golpe contra la CA. Con Choque: reparte primero el defensor y después el atacante; par contra par; golpe perdido = 1 Tensión; los golpes sin rival impactan solos.
- Recarga 5–6 o 1 por descanso corto.
- En los bloques usar los chips `<span class="m atq">ATQ</span>` (CSS en `C:\Users\Pc\craft\docs\mecanicas\cuerpo.html`).

## Escena Simultánea (`Conceptos/Escena Simultánea.md`)

- **Puntos de Escena** del máster por combate: 1 normal, 2 jefe, 3 final. Se gasta 1 al final del turno de cualquier criatura (¡Respondan! del Commander inicia una gratis).
- Se congela la ronda, cada uno declara en secreto una acción (atacar, mover ½, proteger, acción simple), se revela y se resuelve en paralelo. Ataque mutuo cuerpo a cuerpo = Choque. No gasta acciones ni reacciones normales.

## Ataque en Conjunto (`Conceptos/Ataque en Conjunto.md`)

- Etiqueta **Conjunto (X)** + un **Efecto de Conjunto** propio. Hasta 2 compañeros válidos gastan su reacción.
- Con Choque: +2 por compañero (máx. +4); gana el atacante = daño + Efecto. Sin Choque: cada compañero ataca después (no se puede chocar); principal + 1 compañero impactan = Efecto.
- 1 vez por ronda por grupo; uno por Multiataque; las Órdenes no lo activan; en Escena Simultánea no gasta reacciones. Opcional: Sincronía (3 pilas → crítico 19–20).
- Compañero válido: consciente, no incapacitado ni apresado, ve al objetivo y lo tiene a su alcance sin moverse, reacción libre, sin Sobrecarga ni Distorsión.

## Commander (`Conceptos/Commander.md`): clase de enemigo/jefe

- d10, CD de Mando = 8 + comp. + CAR. Órdenes por ronda 1/2/3 (niveles 1/10/17). Alcance 30/45/60/90/120 pies.
- **Orden Exaltada**: al impactar, un aliado ataca con su reacción sin oposición (no se puede chocar).
- Doctrinas: Señor de la Guerra, Estratega, Cabecilla, Mariscal Corporativo. Dados de Tormenta. Un jefe de facción con aliados casi siempre es Commander.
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

## E.G.O y Sobrecarga (`Conceptos/E.G.O.md`, `Conceptos/Sobrecarga de E.G.O.md`)

- 1 uso por ronda; efectos duraderos no se repiten hasta que terminan.
- **Cómo se consigue** (decidido 2026-12-03): solo dos vías. **Hallado**: ruinas de E Corp (cercadas, propiedad de La Cabeza, entrar es ilegal) o mercado negro (I 3–8 M ahn, II 10–30 M, III 40 M+, IV no se vende; a veces se paga con favores). Se declara ante Black Judge; sin registrar es Contrabando (casi nadie lo registra). **Sintonizar**: descanso corto + salvación de CAR CD 10/13/16/19 (Resonancia I–IV), ventaja si comparte el sentimiento; fallo +1 Sobrecarga y reintento en otro descanso; fallo por 5+ también +1 Eco (solo máster). **E.G.O Florecido** (no es equipo): negar a La Voz en un momento clave superando la salvación por 5+ hace **florecer** a la persona (aspecto, aura, arma o armadura propia que no se pierde); el espejo de la Distorsión. Máximo uno por personaje; se arma en los 5 pasos de «E.G.O Florecido» (Equipamiento E.G.O). **Cómo funciona en la mesa lo decide el máster para cada uno.** El equipamiento E.G.O es solo el Hallado; el «Manifestado» ya no existe (se fundió en el Florecido).
- Puntos de Sobrecarga 1/2/3 → dificultad 10/15/20, 1d20 sin modificadores. En Sobrecarga el máster ordena una acción.
- Menos que la dificultad = Sobrecarga (interpretación aprobada para las fichas). Al terminar, puntos a 1 (o a 0 si tenía 1).

## Shin y Mang (capítulo del Manual, `cap_shin.py`)

- **Cada persona tiene un Shin y un Mang distintos en mecánica** (decidido 2026-12-03): no hay efecto fijo; se arman con el jugador desde la emoción ancla y el recuerdo (guía de potencia y ejemplos en la copia del máster: Shin = 2 efectos tipo +10 pies / ventaja en un atributo / umbral +2 / resistencia / +1 CA / +1 Choque / inmunidad / reacción propia, uno tocando Choque, Tensión, Órdenes o Escena; Mang = efecto chico por anillo que se acumula, fuerte con 3+).
- Shin (心): emoción y voluntad en el cuerpo; aura dorada como fuego. Acción adicional + nombrar la emoción; **dura toda la pelea** (sin concentración); se apaga al terminar el combate, a 0 PG, Quebrado o con el Peso al máximo.
- Mang (望): anillos de luz cálida en el arma, solo con el Shin encendido. Máx. 1/2/3 anillos (niv. 5/11/17). Peso 1, 2, 4 por anillo; máximo 5 + SAB. **El Peso es solo de los jugadores: los PNJ no llevan Peso** (su Shin/Mang se apaga por lo que diga su ficha).
- Cómo se consigue **solo en la copia del máster**. **Shin** = los recuerdos y su fuerza en el cuerpo (vaciar la mente y llenarla con el recuerdo más pesado): maestro 4 semanas + SAB CD 15, o despertar en una escena límite aferrándose al recuerdo (misma tirada). **Negar a La Voz NO da Shin** (da el E.G.O Florecido). **Mang** no viene con el Shin: se consigue con **calma y aceptación** de esa emoción, en una escena (no en una tirada); después, anillos por nivel. Kai tiene Shin («Faro»: umbral 8, aliados a 10 pies +1 al Choque, Cubrir reduce 1d8) sin Mang (no aceptó lo de Bremen). Para jugadores: «El Registro no tiene información».

## Al borde (`Conceptos/Al borde.md`; Ficha 06 de Mecánicas y `cap_borde.py` del Manual: cambiar las tres juntas)

- Solo PJ, al caer a 0 PG: **Aguantar** (salvaciones de muerte; al fallar la tercera, paga el precio solo si no tiene Marcas) o **Jugársela** (1 por descanso largo): 2d12, **Pulso** contra **Vacío** (+1 por Marca).
- Gana Pulso: se levanta con el dado + CON. Empate: máximo de 2 Dados de Golpe e inspiración. Vacío por 1–5: paga el precio o muere. Vacío por 6+: muere.
- **Pagar el precio**: estable, 2 niveles de agotamiento y una **Marca** (pierde brazo, pierna u ojo, o baja el máximo de PG en su nivel); se va con *restauración mayor* o en la historia. La prótesis cubre la pérdida, no la Marca.
- **Solo máster**: si gana el Vacío, La Voz puede hablar antes. Darle la razón: se levanta sin Marca, +1 Eco. Negarla: salvación de siempre y después paga o muere; por 5+ en un momento clave, puede florecer.

## La Voz (solo máster)

- Mecánica (copia del máster del Manual del Fixer): habla al entrar en Sobrecarga, en un Quiebre bajo la mitad de PG o ante un golpe narrativo (máx. 1 vez por sesión y PJ); cuesta 1 Punto de Escena y congela la ronda; medidor oculto **Eco 0–3**. Darle la razón: +1 Eco, ventaja en el Choque hasta el final del combate, Tensión a 0. Negarla: salvación de CAR CD 10/15/20 (éxito −1 Eco y Sobrecarga a 0; fallo: desventaja en salvaciones de SAB hasta descanso largo). Eco 3 + darle la razón = Distorsión (1 ronda intocable; un Quiebre provocado por aliados antes de su próximo turno la corta y deja Eco 2).

## Estados propios

- **Estática** (Sangre de Silicio): hasta 3 cargas, −1 por carga a ataque y Choque, pierde 1 por turno, acción para descargarse.
- **Enganchado** (Sweepers): por un impacto que supera la CA por 5+ o por perder un Choque contra un Sweeper. Apresado, −2 al Choque contra Sweepers, objetivo de Extraer combustible.
- **Implacable** (rasgo de Sweeper): pierde el Choque y aun así hiere a la mitad.
- Regla de diseño: todo estado o rasgo nuevo debería tocar el **Choque**, las **Órdenes** o la **Escena Simultánea**.
- La Estática pierde la carga al final de cada turno y sirve para cualquier enemigo eléctrico.

## Manual del Fixer (creación de personajes, reglas propias)

- 18 razas con linajes de sector, 17 trasfondos, 14 subclases (al menos una por clase: Protesista, Senda del Coliseo, Colegio de la Ficha, El Contrato, Dominio del Aliento, Círculo de las Ruinas, Guía de Las Afueras, Fixer de Oficina y **Estilo Palermitano** (los dos de Guerrero; el segundo es la duelista de las Familias del 8: La Presa y Escalada, Contragolpe o ataque unilateral cuando esquiva, la Técnica Disección), Los 762 Días, Doctrina del Cuerpo Arcano, Camino del Clavo, Juramento de la Toga Negra, Cuchillo).
- **Armas de fuego**: no permiten Choque; cada bala cuesta 5.000 ahn; permiso de portación 300.000 ahn/año; nunca ignoran cobertura completa; sin silenciadores (Séptima Norma). La licencia de fixer no alcanza para portarlas.
- **Armas de Workshop**: arma base + mecanismo con cargas (se recuperan en descanso largo o en un taller).
- **Prótesis**: de grado civil (sin límite) o de combate (máximo 1 + mod. CON).
- Nivel ↔ grado de referencia: 1–2 grado 9 … 17–18 grado 1, 19–20 Color (el grado lo otorga el Registro).
