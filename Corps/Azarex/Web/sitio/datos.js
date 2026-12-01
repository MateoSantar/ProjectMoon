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
};
