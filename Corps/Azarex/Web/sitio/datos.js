/*
  AZAREX · MESAS DE TRATO · contenido editable
  --------------------------------------------
  Todo lo que se lee en la página sale de acá. Material para jugadores:
  nada de lore oculto en este archivo (lo secreto va en ../secretos/).

  - mesas:     el tablero de mesas abiertas de la Sala.
  - pizarra:   avisos del Strip. «desde» es el origen del aviso.
  - modelos:   los tratos que se pueden jugar. Cada uno tiene 5 cláusulas;
               «cliente» es la redacción si gana el jugador y «casa» si gana
               la casa. Para agregar uno, copiá un bloque y cambiale el id.
  - extras:    cláusulas que agrega la casa cuando el cliente dobla y pierde.
  - libro:     tratos ya jugados hoy (el Libro de tratos público).
  - reglamento y costumbres: textos de la sección Reglamento.
  - salon y juegos: la sección Juegos (reglas reales de cada juego del salón).
*/

window.AZAREX = {
  casa: {
    nombre: "Azarex",
    piso: "Casino Central · Strip, km 31 · piso 40",
    lema: "Que la suerte esté de su lado.",
    anio: "Año 7 d.F.",
    entrada: "Para tratar con Azarex se juega. No hay otra ventanilla.",
  },

  mesas: [
    { n: "4", trato: "Suministro de cerveza para el Hotel Marea", cliente: "Cervecería Puerto Lento", mano: 2, estado: "en juego" },
    { n: "9", trato: "Préstamo de mesa · 80.000 ahn", cliente: "Particular", mano: 5, estado: "cerrando" },
    { n: "21", trato: "Concesión del Muelle Sur por 3 años", cliente: "Cooperativa de Pescadores del Muelle Sur", mano: 5, estado: "en juego" },
    { n: "Larga", trato: "Alumbrado del Strip, km 12 al 20", cliente: "41 oferentes · una banca", mano: 1, estado: "en juego" },
    { n: "33", trato: "—", cliente: "Reservada por el piso 40", mano: 0, estado: "reservada" },
    { n: "12", trato: "Pase de Strip", cliente: "Oficina Cuatro Esquinas (Sector 6)", mano: 0, estado: "esperando corte" },
  ],

  pizarra: [
    { desde: "Casino Central", texto: "La Mesa Larga abre la licitación del alumbrado del Strip, del km 12 al 20. Cuarenta y un asientos, una sola banca. Se juega hasta que quede un oferente." },
    { desde: "Área de Cambio", texto: "El Mostrador 3, en el Callejón de los Cambistas, cierra a las 02:00. Durante la Noche no se tasa suerte en los Callejones." },
    { desde: "Desde el Once", texto: "Black Knives pide a los comerciantes del Sector 11 que no traten con sindicatos sin registro. En las mesas de Azarex se sienta cualquiera que tenga con qué apostar." },
    { desde: "Espectáculos", texto: "Sorteo de entradas para Luana: día 14, 21:00, entre las cuentas Racha inscriptas. El show es el domingo 21 en el Estadio Luana, km 40." },
    { desde: "Concesiones", texto: "Las oficinas de fixers de otros sectores necesitan un Pase de Strip para tomar contratos en el 8. El pase se juega en cualquier Mesa de Trato." },
    { desde: "Barra del Hotel Marea", texto: "Dicen en la barra que El Índice vende «vaticinios» a quien tiene la racha en cero. Nadie lo confirma y nadie lo niega." },
    { desde: "Personal", texto: "Se buscan crupieres de manos firmes para el turno noche. Preferencia: medianos. Presentarse en el piso 2 del Casino Central con la baraja propia." },
  ],

  modelos: [
    {
      id: "averiguacion",
      nombre: "Averiguación",
      bajada: "Azarex vende lo que se dice en sus mesas. Se pregunta por una persona, un local o un sindicato de cualquier sector.",
      objeto: "Averiguación sobre una persona, un local o un sindicato, a pedido del cliente",
      clausulas: [
        { tema: "Qué se entrega", cliente: "La casa entrega nombres, direcciones y horarios de lo averiguado, por escrito.", casa: "La casa entrega lo que considere suficiente, de palabra." },
        { tema: "Plazo", cliente: "La entrega se hace dentro de las 24 horas de la firma.", casa: "La entrega se hace cuando la casa tenga la información." },
        { tema: "Discreción", cliente: "La casa no informa a nadie que se hizo esta pregunta.", casa: "La casa puede informar al averiguado quién preguntó y cuándo." },
        { tema: "Precio", cliente: "El cliente paga 15.000 ahn al recibir la información.", casa: "El cliente paga 40.000 ahn por adelantado. No se reembolsan." },
        { tema: "Exclusividad", cliente: "La casa no vende la misma información a otro cliente durante 30 días.", casa: "La casa vende la misma información a quien la pida." },
      ],
    },
    {
      id: "credito",
      nombre: "Préstamo de mesa",
      bajada: "200.000 ahn en el acto, en fichas o en efectivo. Las condiciones las decide la baraja.",
      objeto: "Préstamo de 200.000 ahn de la casa al cliente",
      clausulas: [
        { tema: "Plazo", cliente: "El cliente devuelve el préstamo en 90 días.", casa: "El cliente devuelve el préstamo en 21 días." },
        { tema: "Interés", cliente: "Interés del 6 % por todo el plazo.", casa: "Interés del 21 % por mes o fracción de mes." },
        { tema: "Garantía", cliente: "Sin otra garantía que la firma del cliente.", casa: "Garantía: la racha del cliente, medida el día de la firma." },
        { tema: "Atrasos", cliente: "Cada atraso suma un recargo del 5 %.", casa: "Los atrasos se cobran en tréboles, a la cotización del día del cobro." },
        { tema: "Cobranza", cliente: "Se cobra en el Mostrador 14, con tres días de aviso.", casa: "La casa elige quién cobra, dónde y a qué hora." },
      ],
    },
    {
      id: "pase",
      nombre: "Pase de Strip",
      bajada: "Permiso para que una oficina de fixers tome contratos dentro del Sector 8.",
      objeto: "Pase para que la oficina del cliente tome contratos en el Sector 8",
      clausulas: [
        { tema: "Vigencia", cliente: "El pase vale por un año desde la firma.", casa: "El pase vence el próximo día 21." },
        { tema: "Comisión", cliente: "La oficina paga a la casa el 5 % de cada contrato cobrado en el sector.", casa: "La oficina paga a la casa el 30 % de cada contrato cobrado en el sector." },
        { tema: "Contratos de la casa", cliente: "La oficina puede rechazar contratos de Azarex.", casa: "La oficina acepta sin cobrar el primer contrato que le ofrezca Azarex." },
        { tema: "Partidas", cliente: "Los integrantes de la oficina pueden negarse a jugar fuera de una Mesa de Trato.", casa: "Los integrantes de la oficina no pueden rechazar ninguna partida dentro del sector." },
        { tema: "Daños", cliente: "Azarex cubre los daños que causen terceros durante un contrato.", casa: "La oficina responde por cualquier daño en el Strip, aunque no lo haya causado." },
      ],
    },
    {
      id: "entradas",
      nombre: "Entradas para Luana",
      bajada: "Dos entradas fuera del sorteo. Es la única forma de conseguirlas sin salir sorteado.",
      objeto: "Dos entradas para el show de Luana en el Estadio Luana, fuera del sorteo",
      clausulas: [
        { tema: "Ubicación", cliente: "Dos entradas de campo delantero.", casa: "Dos entradas de tribuna alta, sin vista al escenario." },
        { tema: "Fecha", cliente: "Para el próximo día 21.", casa: "Para la fecha que asigne la casa." },
        { tema: "Precio", cliente: "60.000 ahn por las dos entradas.", casa: "La racha completa de una noche del cliente, medida en la puerta." },
        { tema: "Guardarropa", cliente: "Lo que se deja en el guardarropa se devuelve a la salida.", casa: "La casa conserva lo que quede en el guardarropa." },
        { tema: "Salida", cliente: "El cliente puede irse antes de que termine el show.", casa: "El cliente se queda hasta que el show termina." },
      ],
    },
  ],

  extras: [
    "El cliente no se sienta en otra Mesa de Trato durante 21 días.",
    "El cliente juega una mano sin trato cuando la casa lo llame.",
    "La casa mide la racha del cliente una vez por mes, en su domicilio.",
    "Si el cliente se queda sin tréboles, la casa le adelanta uno. A cuenta.",
    "El cliente no comenta los términos de este trato fuera del Sector 8.",
  ],

  cortesia: "El cliente devuelve el trébol de cortesía con un recargo del 40 % de suerte, que la casa extrae en la próxima medición.",

  libro: [
    { folio: "8-T-1187", cliente: "Cooperativa de Pescadores del Muelle Sur", objeto: "Concesión del muelle por 3 años", resultado: "Cliente 1 · Casa 2 · Suspenso 1", estado: "En juego · Mesa 21" },
    { folio: "8-T-1191", cliente: "Hotel Marea", objeto: "Exclusividad de bebidas en el km 31", resultado: "Casa 4 · Cliente 1", estado: "Firmado" },
    { folio: "8-T-1194", cliente: "Ramiro Cáceres, particular", objeto: "Préstamo de mesa · 80.000 ahn", resultado: "Casa 3 · Cliente 2", estado: "Firmado" },
    { folio: "8-T-1198", cliente: "Oficina Cuatro Esquinas", objeto: "Pase de Strip", resultado: "Cliente 3 · Casa 2", estado: "Firmado" },
    { folio: "8-T-1203", cliente: "Reservado · Sector 11", objeto: "Línea de crédito", resultado: "Cliente 4 · Casa 1", estado: "Firmado · Mesa 33", nota: "Resultado poco común. Auditoría: no corresponde." },
    { folio: "8-T-1206", cliente: "Taller Vidal e Hijas", objeto: "Mantenimiento de tragamonedas del Marea", resultado: "Casa 3 · Cliente 1 · Suspenso 1", estado: "Firmado" },
  ],

  reglamento: [
    "Para tratar con Azarex se juega. No hay otra ventanilla.",
    "Antes de repartir, el cliente corta la baraja: es el saludo. Se corta de izquierda a derecha. Al revés corta solo el jefe de mesa.",
    "Cada trato se juega a cinco manos. Cada mano redacta una cláusula: la escribe quien gana la mano.",
    "Empate: la cláusula queda en suspenso y la redacta la casa al cierre.",
    "La casa pide hasta 16 y se planta en 17.",
    "Blackjack del cliente: la mesa le devuelve un trébol.",
    "Doblar: el cliente recibe una sola carta más. Si gana, reescribe a su favor la última cláusula de la casa. Si pierde, la casa agrega una cláusula.",
    "Pegar un trébol: una vez por mano, el cliente cambia su última carta por la siguiente del mazo. Cuesta un trébol.",
    "Pasarse de 21 cuesta un trébol. La casa lo extrae en la mesa.",
    "La racha del cliente se mide al entrar al piso. La casa no se mide.",
    "Con cero tréboles la casa no sienta a nadie, salvo con un trébol de cortesía.",
    "Levantarse antes de la quinta mano es un insulto. Queda registrado.",
    "Lo que se gana en la mesa se firma en la mesa.",
  ],

  costumbres: [
    "Nunca se rechaza una partida. Rechazarla es insultar al que invita.",
    "Cortar la baraja es la forma de saludar en una reunión de negocios.",
    "El 21 es un número sagrado: bodas, contratos y funerales se fijan ese día del mes.",
    "A los recién nacidos se les regala una ficha de casino, para que empiecen con algo.",
    "No hay relojes ni ventanas en ningún edificio del Strip.",
  ],
  // Juegos del salón (sección «Juegos»). Reglas reales: en la partida se juegan
  // con naipes, dados y fichas de verdad. «paga» es [apuesta, pago];
  // «extra» es una tabla aparte con título; «trebol» dice si se pueden pegar.
  salon: {
    bajada: "Fuera de las Mesas de Trato, el salón del Casino Central juega por fichas. Las mismas reglas valen en todo casino del Strip con banca autorizada.",
    reglas: [
      "Las fichas se cambian en la caja del salón. Una ficha de Azarex vale en todo el Strip y en ningún otro sector.",
      "Mínimo del salón: 1.000 ahn por apuesta. Mesas altas: 50.000 ahn, con invitación.",
      "Pegar un trébol se puede donde el juego lo permite, uno por mano o por tirada, y siempre a la vista de la mesa.",
      "Lo que diga el crupier es la regla. Discutirle a un crupier es discutirle a la casa.",
      "La casa no denuncia a quien hace trampa en sus mesas. Le cobra.",
    ],
  },

  juegos: [
    {
      id: "blackjack",
      nombre: "Blackjack",
      mesa: "Salón y mesas altas · contra la casa · un mazo de 52",
      resumen: "Gana quien se acerca más a 21 sin pasarse. Se juega contra la casa, no contra los otros clientes de la mesa.",
      como: [
        "Cada cliente apuesta antes de repartir.",
        "El crupier da dos cartas a cada cliente, boca arriba, y dos a la casa: una a la vista y una tapada.",
        "Valores: el as vale 1 u 11, del 2 al 10 lo que dicen, J, Q y K valen 10.",
        "Por turno, cada cliente pide (una carta más, las que quiera) o se planta. Si pasa de 21 pierde en el acto, aunque la casa se pase después.",
        "Doblar: con las dos primeras cartas, duplica la apuesta y recibe una sola carta más.",
        "Separar: con dos cartas del mismo valor, las abre en dos manos y pone otra apuesta igual. Dos ases separados reciben una carta cada uno y nada más.",
        "Seguro: si la carta a la vista de la casa es un as, se puede apostar la mitad de lo apostado a que la casa tiene blackjack.",
        "Al final la casa da vuelta su tapada, pide hasta 16 y se planta en 17.",
        "Blackjack es un as y una carta de 10 en las dos primeras. Le gana a cualquier 21 armado con más cartas.",
      ],
      paga: [["Mano ganada", "1 a 1"], ["Blackjack", "3 a 2"], ["Seguro", "2 a 1"], ["Empate", "Se devuelve la apuesta"]],
      trebol: "Pegar un trébol: una vez por mano, el cliente cambia su última carta por la siguiente del mazo.",
      costumbre: "En el 8 nadie dice «veintiuno» en voz alta en la mesa: se tocan dos veces las cartas con el dedo.",
    },
    {
      id: "poker",
      nombre: "Póker",
      mesa: "Salón · entre clientes · de 2 a 9 por mesa",
      resumen: "El único juego del Strip donde la casa no juega: reparte y cobra. Se gana el pozo con la mejor mano de cinco cartas, o haciendo que los demás se tiren.",
      como: [
        "Una ficha marca el botón. Los dos asientos a su izquierda ponen las ciegas: la chica (la mitad del mínimo) y la grande (el mínimo).",
        "Cada cliente recibe dos cartas tapadas. Primera ronda de apuestas, empezando a la izquierda de la ciega grande.",
        "En cada ronda, por turno: pasar (si nadie apostó), apostar, igualar, subir o tirarse. La ronda termina cuando todos los que siguen pusieron lo mismo.",
        "El crupier pone tres cartas comunes a la vista. Ronda de apuestas.",
        "Una cuarta carta común. Ronda. Una quinta. Última ronda.",
        "Si queda más de uno, se muestran las cartas. Gana la mejor mano de cinco cartas, armada con las dos propias y las cinco comunes, en cualquier combinación.",
        "Manos iguales: decide la carta más alta que no forma parte de la jugada. Si siguen iguales, se reparte el pozo.",
        "El botón pasa a la izquierda después de cada mano.",
      ],
      paga: [["Pozo", "Para el ganador"], ["Diezmo de la casa", "5 % de cada pozo, hasta 10.000 ahn"]],
      extra: {
        titulo: "Las manos, de mayor a menor",
        filas: [
          ["Escalera real", "A, K, Q, J y 10 del mismo palo"],
          ["Escalera de color", "Cinco seguidas del mismo palo"],
          ["Póker", "Cuatro del mismo valor"],
          ["Full", "Un trío y un par"],
          ["Color", "Cinco del mismo palo"],
          ["Escalera", "Cinco seguidas (el as va arriba o abajo)"],
          ["Trío", "Tres del mismo valor"],
          ["Doble par", "Dos pares"],
          ["Par", "Dos del mismo valor"],
          ["Carta alta", "Ninguna de las anteriores"],
        ],
      },
      trebol: "Pegar un trébol: una vez por mano, antes de las tres cartas comunes, el cliente cambia una de sus cartas tapadas por la de arriba del mazo. La carta que suelta se muestra.",
      costumbre: "Mostrar las cartas sin que nadie haya pagado por verlas es de mala educación. Mirarle las manos al de al lado, también.",
    },
    {
      id: "ruleta",
      nombre: "Ruleta",
      mesa: "Salón · contra la casa · rueda de un cero",
      resumen: "Una rueda con 37 casillas: del 1 al 36, rojos y negros, y el 0, verde. Se apuesta a dónde va a caer la bola.",
      como: [
        "Se apuesta sobre el paño hasta que el crupier dice «no va más». Después nadie toca una ficha.",
        "El crupier gira la rueda y tira la bola en sentido contrario.",
        "La bola cae en un número. Pagan las apuestas que lo cubren; las demás se las lleva la casa.",
        "Cuando sale el 0, la casa se lleva todas las apuestas sencillas (color, par o impar, falta o pasa). En el 8 al cero le dicen «la casa».",
        "Rojos: 1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34 y 36. Los demás son negros.",
      ],
      paga: [
        ["Pleno · un número", "35 a 1"],
        ["Caballo · dos vecinos", "17 a 1"],
        ["Transversal · una fila de tres", "11 a 1"],
        ["Cuadro · cuatro", "8 a 1"],
        ["Seisena · dos filas", "5 a 1"],
        ["Docena · 1–12, 13–24, 25–36", "2 a 1"],
        ["Columna", "2 a 1"],
        ["Rojo o negro", "1 a 1"],
        ["Par o impar", "1 a 1"],
        ["Falta (1–18) o pasa (19–36)", "1 a 1"],
      ],
      trebol: "En la ruleta no se pegan tréboles. La rueda no se mide.",
      costumbre: "El día de un entierro, la familia apuesta un pleno a la edad del muerto. Si sale, la ronda la paga él.",
    },
    {
      id: "dados",
      nombre: "Dados del Muelle",
      mesa: "Salón · contra la casa · dos dados de seis caras",
      resumen: "Un cliente tira y la mesa apuesta con él o contra él. Viene de las cantinas del Muelle Sur y la casa lo subió al salón.",
      como: [
        "Tira uno solo, el tirador. Los dados pasan al de la izquierda cuando el tirador pierde.",
        "Primera tirada, la salida: con 7 u 11 gana la Línea. Con 2, 3 o 12 («ancla») pierde la Línea. Cualquier otro número (4, 5, 6, 8, 9 o 10) pasa a ser el punto.",
        "Con punto marcado se sigue tirando: si sale el punto otra vez, gana la Línea; si sale un 7, pierde la Línea y los dados pasan.",
        "Los dados tienen que tocar la baranda del fondo. Si no la tocan, la tirada no vale y se repite.",
      ],
      paga: [
        ["La Línea · con el tirador", "1 a 1"],
        ["Contra la Línea", "1 a 1 · con 12 en la salida, empate"],
        ["Campo · una tirada", "Gana con 3, 4, 9, 10 u 11 (1 a 1) y con 2 o 12 (2 a 1). Pierde con 5, 6, 7 u 8"],
        ["Siete seco · una tirada", "4 a 1"],
        ["Ancla · una tirada, 2, 3 o 12", "7 a 1"],
      ],
      trebol: "Pegar un trébol: una vez por tirada, el tirador vuelve a tirar uno de los dos dados. Solo el tirador.",
      costumbre: "Soplar los dados ajenos se paga: una ficha al tirador.",
    },
    {
      id: "baccarat",
      nombre: "Punto y Banca",
      mesa: "Mesas altas · contra la casa · un mazo de 52",
      resumen: "Se apuesta a una de dos manos, el Punto o la Banca, o a que empatan. Después nadie decide nada: las cartas se dan solas, por reglamento.",
      como: [
        "Valores: el as vale 1, del 2 al 9 lo que dicen, el 10 y las figuras valen 0. Se suma y vale solo la última cifra (7 + 8 = 15, vale 5).",
        "Se reparten dos cartas al Punto y dos a la Banca, a la vista.",
        "Si alguna suma 8 o 9 (natural), no se reparte más.",
        "El Punto pide una tercera carta con 0 a 5 y se planta con 6 o 7.",
        "Si el Punto se plantó, la Banca pide con 0 a 5 y se planta con 6 o 7.",
        "Si el Punto pidió, la Banca mira su suma y la tercera carta del Punto (ver la tabla).",
        "Gana la mano más cerca de 9.",
      ],
      paga: [["Punto", "1 a 1"], ["Banca", "1 a 1, menos el diezmo (5 %)"], ["Empate", "8 a 1 · Punto y Banca se devuelven"]],
      extra: {
        titulo: "La Banca, si el Punto pidió",
        filas: [
          ["Banca 0, 1 o 2", "Pide siempre"],
          ["Banca 3", "Pide, salvo que la tercera del Punto sea un 8"],
          ["Banca 4", "Pide si la tercera del Punto fue del 2 al 7"],
          ["Banca 5", "Pide si fue del 4 al 7"],
          ["Banca 6", "Pide si fue un 6 o un 7"],
          ["Banca 7", "Se planta"],
        ],
      },
      trebol: "En Punto y Banca no se pegan tréboles: las cartas no son de nadie.",
      costumbre: "Es el juego de las Familias. Se juega callado; el que comenta una mano ajena invita la ronda.",
    },
    {
      id: "maquinas",
      nombre: "Máquinas Luana",
      mesa: "Salón · contra la casa · tres rodillos",
      resumen: "Tres rodillos de seis símbolos con la cara de Luana en el frente. Una ficha por jugada.",
      como: [
        "Se pone la ficha y se baja la palanca. Los tres rodillos giran y se paran solos.",
        "Cada rodillo tiene seis símbolos, uno por cara: cereza, campana, herradura, siete, corona y trébol (ver la tabla).",
        "Se paga solo la mejor combinación de la jugada, en fichas por ficha jugada.",
      ],
      paga: [
        ["Tres tréboles", "60 fichas"],
        ["Tres coronas", "25 fichas"],
        ["Tres sietes", "15 fichas"],
        ["Tres iguales, otros", "8 fichas"],
        ["Dos tréboles", "3 fichas"],
        ["Cereza en el primer rodillo", "Devuelve la ficha"],
      ],
      extra: {
        titulo: "Los rodillos",
        filas: [["⚀", "Cereza"], ["⚁", "Campana"], ["⚂", "Herradura"], ["⚃", "Siete"], ["⚄", "Corona"], ["⚅", "Trébol"]],
      },
      trebol: "Pegar un trébol: una vez por jugada, se vuelve a girar un rodillo.",
      costumbre: "Las máquinas cantan cuando pagan. Si una canta sola, sin nadie adelante, se le deja una ficha.",
    },
  ],
};
