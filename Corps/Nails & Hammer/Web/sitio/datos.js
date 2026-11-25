/*
  EL YUNQUE · contenido editable
  ------------------------------
  Hoja semanal de la Catedral del Clavo (Sector 10). Todo lo que se lee sale de acá.

  Para sacar un número nuevo: copiá el primer bloque de «ediciones», subile el
  «numero» y la «semana», y ponelo ARRIBA de todo (el primero es la hoja actual).
  Los párrafos van uno por renglón. **texto** = negrita.
  Un aviso con «retirado: true» sale tachado por el Censor (su texto no se muestra).

  Material para jugadores: nada de lore oculto acá adentro.
*/

window.YUNQUE = {
  imprenta: "Imprenta de la Catedral del Clavo",
  lema: "Pureza y fe, para la humanidad.",
  censor: "Ulrico Brand",
  precio: "Gratis. Se devuelve doblada al salir.",

  ediciones: [
    {
      numero: 361,
      semana: 46,
      fecha: "Semana 46 · Año 7 d.F.",
      golpes: 1412,
      sermon: {
        titulo: "Del clavo que sobresale",
        firma: "Predicador Anselmo Cuña, Púlpito Norte",
        parrafos: [
          "El herrero no odia al clavo torcido. Lo mira, lo mide y lo vuelve a poner en la viga. Si no entra, lo saca. Así se sostiene un techo.",
          "Esta semana la Inspección del Control de Hierro registró 9 certificados falsos. Nueve familias vivían entre nosotros con un papel prestado. No las nombramos acá: ya están en manos de quien corresponde.",
          "En el Sector 11 un sindicato de máquinas que se hacen llamar hombres rompió la vidriera de un comerciante y se llevó a su hija. Allá no hay Control de Hierro. Allá se paga para que no se mire. Así termina lo que no se purifica a tiempo.",
          "A los que señalaron, gracias. A los que dudaron antes de hacerlo, también: la duda es humana. Lo que no se perdona es callar.",
          "El domingo vamos a golpear por el aprendiz **Tomé Arrieta**, de la Fundición 3, que salió del turno de la noche del día 312 y no llegó a su casa.",
        ],
      },
      canto: "Canto 12, «La viga y el peso»",
      clavos: ["Ilda Ferro", "Bautista Ocampo", "Nerea Salcedo", "Juan Tomé Vidal"],
      actos: [
        "Una vecina de la Calle Fundición, por su atención.",
        "Dos hermanos del Callejón Norte, que no dudaron.",
        "El capataz de la Fundición 5, por revisar a su cuadrilla.",
      ],
      avisos: [
        { titulo: "Se perdió", texto: "un clavo de nacimiento grabado con una liebre. Quien lo encuentre, que lo lleve a la Calle Seis después de la misa. Se agradece sin preguntas." },
        { titulo: "Fundición 3.", texto: "El turno de la noche sigue parado. Los capataces piden a los fieles que no lleven comida a la puerta." },
        { titulo: "Se busca", texto: "herrero con certificado vigente para el taller de la Calle del Riel. Paga semanal: 30.000 ahn." },
        { retirado: true },
        { titulo: "Coro.", texto: "Faltan voces graves para el canto 12. Ensayo el jueves a las 19:00, en la nave lateral." },
      ],
      nota: "Esta semana se entregaron 4 clavos de nacimiento y se registraron 9 certificados falsos.",
    },
    {
      numero: 360,
      semana: 45,
      fecha: "Semana 45 · Año 7 d.F.",
      golpes: 1377,
      sermon: {
        titulo: "La capucha",
        firma: "Hermana Odila Ferrán, Púlpito Sur",
        parrafos: [
          "Nos preguntan por qué cubrimos la cabeza si no tenemos nada que esconder. Por eso mismo. La capucha no esconde: iguala. Bajo la lana gris todos tenemos la misma cara ante el Martillo.",
          "En el control se retira y se vuelve a poner después del sello. El que se resiste a sacarla nos dice algo. El que se apura a ponérsela, también.",
          "La capucha de un hijo la teje la madre. La de un difunto se quema el día que se entierra su clavo. Una capucha sin dueño en el atrio es una pregunta, y la Catedral pregunta.",
        ],
      },
      canto: "Canto 3, «Capucha gris»",
      clavos: ["Mirta Ocaña", "Leandro Fusco"],
      actos: [
        "Un aprendiz de la Fundición 1, por avisar a tiempo.",
        "La portera del bloque 14 de la Calle del Riel.",
      ],
      avisos: [
        { titulo: "Inspección del Control de Hierro.", texto: "El tren del jueves llevó al Once a una oficina de fixers del 12, clasificada Plaga Urbana. No bajaron en el sector. Si los ven, avisen: la licencia de fixer no reemplaza al certificado." },
        { titulo: "Se encontró", texto: "en el atrio una liebre de trapo, con una capucha cosida a mano. La guardamos en la sacristía. Para retirarla, golpeá la puerta tres veces, después dos, después seis." },
        { titulo: "Fundición 3.", texto: "El turno de la noche paró el martes. La Catedral reza por la fundición y por los que vuelvan a trabajar." },
        { titulo: "Se vende", texto: "martillo de mano con mango de fresno, poco uso. Era de mi marido. Preguntar en la Calle Fundición 220." },
      ],
      nota: "Se entregaron 2 clavos de nacimiento. La misa del sábado se hizo sin Martillo Mayor por reparación del cabezal.",
    },
    {
      numero: 359,
      semana: 44,
      fecha: "Semana 44 · Año 7 d.F.",
      golpes: 1198,
      sermon: {
        titulo: "Sobre la Cabeza",
        firma: "Predicador Mayor Gaspar Lenz",
        parrafos: [
          "Una comisión de Black Judge llegó el martes con un pedido firmado: la lista de los derivados del Control de Hierro de los últimos tres meses. La Catedral entregó la lista. Tiene 212 nombres.",
          "Nos dicen que rompemos las Normas. Las Normas protegen a la Ciudad de lo que la Ciudad no puede mirar. Nosotros lo miramos todos los días, en la fila del control, a las cinco de la mañana.",
          "La Cabeza manda en los doce sectores. En el Diez, además, se reza. Cumplimos con la Cabeza y con el Martillo, en ese orden cuando se puede y en el otro cuando no.",
        ],
      },
      canto: "Canto 9, «Hierro sobre hierro»",
      clavos: ["Abril Salcedo", "Teo Brand", "Ramiro Ocampo"],
      actos: [
        "Un inspector del carril 2, por su firmeza.",
        "Un vecino del Callejón Sur, que reconoció una voz.",
        "La familia Vidal, de la Calle Seis, por abrir su casa a la Inspección.",
      ],
      avisos: [
        { titulo: "Comisión.", texto: "Los fieles no tienen que contestar preguntas de la comisión de Black Judge sin un predicador presente. Si los citan, avisen en la sacristía." },
        { retirado: true },
        { titulo: "Se busca", texto: "a Tomé Arrieta, aprendiz de la Fundición 3, 17 años, capucha gris con el ruedo descosido. Salió del turno de la noche del día 312." },
        { titulo: "Coro.", texto: "Se suspende el ensayo del jueves. La nave lateral está ocupada por la comisión." },
      ],
      nota: "Se entregaron 3 clavos de nacimiento. La comisión de Black Judge se fue el viernes.",
    },
    {
      numero: 358,
      semana: 43,
      fecha: "Semana 43 · Año 7 d.F.",
      golpes: 1305,
      sermon: {
        titulo: "El primer clavo",
        firma: "Hermana Odila Ferrán, Púlpito Sur",
        parrafos: [
          "Al tercer día de nacido, el padre lleva al hijo a la Catedral y el herrero de turno forja su clavo delante de los dos. Mide lo que mide un dedo del recién nacido. Se lleva colgado toda la vida.",
          "El clavo se graba con el número del Registro y una señal de la familia: una herradura, una espiga, una llave. Nada más. Un clavo con un dibujo que no es de familia no es un clavo de nacimiento.",
          "Quien pierde su clavo lo dice en el atrio. Quien encuentra uno lo devuelve. Un clavo no se vende ni se presta.",
        ],
      },
      canto: "Canto 7, «Primer clavo»",
      clavos: ["Lucía Fusco", "Martín Ferro", "Eloy Cuña", "Dalia Vidal", "Simón Arrieta"],
      actos: [
        "Una madre del Callejón Norte, que trajo a su vecina.",
      ],
      avisos: [
        { titulo: "Capuchas de humildad", texto: "a medida, de lana o de lona. Calle Seis, puerta sin cartel. Se toman medidas martes y viernes, después de la misa." },
        { titulo: "Herrería de turno.", texto: "Esta semana forja los clavos el maestro Bruno Ocampo, de la Fundición 3." },
        { titulo: "Se perdió", texto: "un clavo con una espiga, del Registro 10-1188. A su dueña le hace falta para el control del jueves." },
      ],
      nota: "Se entregaron 5 clavos de nacimiento.",
    },
    {
      numero: 357,
      semana: 42,
      fecha: "Semana 42 · Año 7 d.F.",
      golpes: 1240,
      sermon: {
        titulo: "Las máquinas que piden nombre",
        firma: "Predicador Anselmo Cuña, Púlpito Norte",
        parrafos: [
          "Del Sector 9 baja gente que se cambió los brazos, los ojos y la voz. Algunos tienen certificado de su corporación. En el Control de Hierro se les pide el nuestro, como a todos.",
          "Esta semana pasaron por el carril 3 seis viajeros del Nueve que iban al Once. No pidieron quedarse. Dijeron que en el Once hay lugar para ellos. Puede ser: en el Once hay lugar para cualquier cosa que pague.",
          "Un hombre puede perder un brazo en la fundición y seguir siendo un hombre. Una máquina que aprende a decir «yo» no se vuelve un hombre. La diferencia la conoce el Martillo.",
        ],
      },
      canto: "Canto 12, «La viga y el peso»",
      clavos: ["Ana Brand", "Ciro Salcedo"],
      actos: [
        "Un guarda del tren de carga, por revisar los vagones de chatarra.",
        "Dos hermanas de la Calle del Riel.",
      ],
      avisos: [
        { titulo: "Inspección.", texto: "Desde el lunes se revisan también los vagones de chatarra del tren de carga de las 04:10." },
        { titulo: "Se busca", texto: "costurera con certificado para la Sastrería de la Catedral. Turno de mañana." },
        { titulo: "Coro.", texto: "Entra al coro la voz de Nerea Salcedo, 12 años. Primera fila, a la izquierda del Martillo Mayor." },
      ],
      nota: "Se entregaron 2 clavos de nacimiento.",
    },
  ],

  /* Orden de la misa de forja (se imprime en cada hoja) */
  orden: [
    ["05:40", "Se cierran las puertas", "Quien llegue tarde escucha desde el atrio."],
    ["05:45", "Primer golpe del Martillo Mayor", "Un golpe por cada día que pasó de la semana."],
    ["05:50", "Canto de la semana", ""],
    ["06:05", "Sermón", ""],
    ["06:20", "Entrega de clavos de nacimiento", ""],
    ["06:30", "Golpe de cierre", "Los fieles responden con su martillo de mano. Capuchas puestas."],
  ],

  /* Página «La misa» */
  semana: [
    ["Lunes", "Púlpito Norte", "Predicador Anselmo Cuña"],
    ["Martes", "Púlpito Sur", "Hermana Odila Ferrán"],
    ["Miércoles", "Púlpito Norte", "Predicador Anselmo Cuña"],
    ["Jueves", "Nave lateral", "Misa de los inspectores, antes del primer tren"],
    ["Viernes", "Púlpito Sur", "Hermana Odila Ferrán"],
    ["Sábado", "Atrio", "Misa de los turnos de noche, a las 06:40"],
    ["Domingo", "Nave mayor", "Predicador Mayor Gaspar Lenz · golpe por los que faltan"],
  ],

  golpe: [
    "El Martillo Mayor pesa veinte toneladas y cuelga sobre la nave. Lo mueven ocho hombres con cadenas.",
    "El lunes da un golpe; el domingo, siete. Así se sabe qué día es sin mirar el calendario.",
    "Los fieles traen su martillo de mano. Al cierre se golpea tres veces sobre el banco de hierro, todos juntos.",
    "El domingo se da un golpe más por cada persona que falta en el sector esa semana. Se dice el nombre antes de golpear.",
  ],

  cantos: [
    {
      numero: 12, titulo: "La viga y el peso",
      versos: [
        "La viga no pregunta por el peso,",
        "lo carga y se queda en su lugar.",
        "El clavo que no entra se endereza,",
        "y el que no se endereza, se va.",
        "",
        "Golpe al alba, golpe al cierre,",
        "hierro limpio, cabeza gris.",
        "Lo que es nuestro no se tuerce,",
        "lo que se tuerce no es de aquí.",
      ],
    },
    {
      numero: 7, titulo: "Primer clavo",
      versos: [
        "Dormí, que ya tenés tu clavo,",
        "con tu número y tu señal.",
        "Si alguien pregunta quién te cuida,",
        "mostrale el hierro y nada más.",
      ],
    },
    {
      numero: 3, titulo: "Capucha gris",
      versos: [
        "Capucha gris, capucha de todos,",
        "nadie es más alto bajo la lana.",
        "Me la saco en la puerta del Martillo,",
        "me la pongo al salir, y es mañana.",
      ],
    },
  ],

  oracion: [
    "Soy hierro de este hierro.",
    "Nací bajo la viga y bajo la viga muero.",
    "Lo que sobresale, que el Martillo lo baje.",
    "Lo que no es nuestro, que vuelva al fuego.",
  ],
};
