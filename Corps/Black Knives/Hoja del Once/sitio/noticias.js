/*
  HOJA DEL ONCE · contenido editable
  ----------------------------------
  Todo lo que se lee en la página sale de acá. Para agregar una nota, copiá un
  bloque de NOTAS y cambiale el id (sin espacios ni tildes). Los párrafos van
  en «cuerpo», uno por renglón. «destacada: true» la pone como nota principal
  (solo una). Ilustraciones disponibles: persiana, tren, bateria, canal,
  torres, moneda, ninguna.

  Material para jugadores: nada de lore oculto acá adentro.
*/

window.HOJA = {
  edicion: {
    numero: 2204,
    dia: "Jueves",
    anio: "Año 7 d.F.",
    precio: "2 ahn · o lo que tengas",
    lema: "Oportunidades, para quien sepa buscarlas.",
    aviso: "Pagá tu filo a tiempo. Es la única honradez que se respeta en el Once.",
  },

  secciones: [
    { id: "todas", nombre: "Portada" },
    { id: "cuadras", nombre: "Cuadras" },
    { id: "filo", nombre: "Filo y cuentas" },
    { id: "mercados", nombre: "Mercados" },
    { id: "vecinos", nombre: "Vecinos" },
    { id: "afuera", nombre: "Otros sectores" },
  ],

  notas: [
    {
      id: "vidriera-de-orlando",
      seccion: "cuadras",
      destacada: true,
      ilustracion: "persiana",
      epigrafe: "La persiana de la tienda, a la mañana siguiente. Foto: archivo de la Hoja.",
      volanta: "Calle de los repuestos",
      titulo: "Rompen la vidriera de un comerciante y se llevan a su hija",
      bajada: "En la persiana apareció pintado el círculo con el rayo. El dueño no quiere hablar. La cuadra, tampoco.",
      firma: "Por la Redacción",
      hora: "06:40",
      cuerpo: [
        "Hace cuatro noches, la tienda de repuestos de Orlando amaneció sin vidriera. Los vecinos dicen que escucharon un motor de dos tiempos y una cadena que giraba en vacío, y que cuando se asomaron ya no había nadie. Faltaba la hija del dueño.",
        "Sobre la persiana alguien pintó, en plateado, un círculo cruzado por un rayo. En el Once ya se sabe de quién es esa firma: **Sangre de Silicio**, el sindicato llegado del Sector 9 que desde hace semanas «cobra protección» en las cuadras del sur y ofrece comprar locales que nadie puso en venta.",
        "Orlando no hizo la denuncia, no pidió ayuda y no atendió a esta Hoja. Barre los vidrios despacio, todos los días, como si todavía quedaran.",
        "Hay quien dice que la chica se fue sola, con un novio de la cuadra. Hay quien dice que el sindicato le dejó una nota con un plazo. Esta Hoja no publica rumores en la portada: los publica en «Lo que se dice», como corresponde.",
        "Consultado por esta redacción, un vocero de Black Knives recordó que el filo de esa cuadra estaba al día y que «toda cuadra tiene dueño, aunque algunos todavía no se hayan enterado». No agregó nada más. No hizo falta.",
      ],
    },
    {
      id: "oficina-de-afuera",
      seccion: "cuadras",
      ilustracion: "tren",
      epigrafe: "Andén del WARP, estación del Once.",
      volanta: "Estación del WARP",
      titulo: "Bajó del tren una oficina de fixers de afuera",
      bajada: "Credenciales de plástico, mirada de forasteros. Nadie sabe quién los contrató.",
      firma: "Por la Redacción",
      hora: "11:15",
      cuerpo: [
        "Esta mañana bajó del WARP Train un grupo de fixers que no son del sector. Se los reconoció enseguida: caminan mirando los carteles, preguntan cómo llegar y, cuando alguien les ofrece un reloj, dicen que no.",
        "No se sabe de qué oficina vienen ni para quién trabajan. Un chofer los esperó en la estación con la radio prendida y se fue sin despedirse. Un puesto de empanadas de la salida informa que pagaron con ahn de verdad, lo que ya es noticia.",
        "Black Knives les da la bienvenida al Once y les recuerda, como a todo el que llega, la única regla del sector: **discreción**. Nadie les prohíbe nada. Pero en el Once todo se cobra, y el ruido también.",
      ],
    },
    {
      id: "baterias-por-cajon",
      seccion: "mercados",
      ilustracion: "bateria",
      epigrafe: "Celda húmeda de segunda mano. Precio a convenir.",
      volanta: "Mercados",
      titulo: "Las baterías de celda húmeda suben un 40 % en una semana",
      bajada: "Alguien compra por cajón y paga sin regatear. En el Once, eso preocupa más que la suba.",
      firma: "Por la sección Mercados",
      hora: "09:05",
      cuerpo: [
        "Los puesteros de repuestos coinciden: desde hace tres semanas hay un comprador que se lleva las baterías de celda húmeda por cajón, sin preguntar el precio y sin regatear. El resultado es una suba del 40 % y un faltante que ya se nota en los talleres chicos.",
        "Los mismos puesteros señalan al sindicato nuevo de las cuadras del sur. Nadie quiso firmar con su nombre.",
        "Recomendación de esta Hoja al vecino: si tiene baterías guardadas, no las venda todavía. Si tiene que comprarlas, hágalo antes del viernes. Si alguien le pregunta para qué las quiere, no conteste.",
      ],
    },
    {
      id: "filo-medio-punto",
      seccion: "filo",
      ilustracion: "moneda",
      epigrafe: "La moneda partida: así se cierra un trato en el Once.",
      volanta: "Filo y cuentas",
      titulo: "El filo baja medio punto para quien pague antes del viernes",
      bajada: "Black Knives premia la puntualidad. El atraso, como siempre, tiene su precio.",
      firma: "Comunicado de Black Knives",
      hora: "07:00",
      cuerpo: [
        "Los comercios que paguen el filo de este período antes del viernes al cierre tendrán un descuento de medio punto. El beneficio no corre para quienes arrastren atrasos de períodos anteriores.",
        "Black Knives recuerda que el filo se paga en ahn, en cripto reconocida por el cobrador o en favores, a convenir. No se aceptan promesas.",
        "Ante cualquier duda, el vecino puede acercarse a cualquier cobrador de la zona. No hace falta buscarlo: lo va a encontrar él.",
      ],
    },
    {
      id: "mira-x",
      seccion: "mercados",
      ilustracion: "ninguna",
      volanta: "Cripto",
      titulo: "La MIRA-X cambió de nombre tres veces en una mañana",
      bajada: "Sus tenedores aseguran estar tranquilos. Nadie les cree, ni ellos.",
      firma: "Por la sección Mercados",
      hora: "10:30",
      cuerpo: [
        "A las ocho se llamaba MIRA-X. A las nueve y media, MIRA-Y. Al mediodía, FARO. El precio, en cambio, se mantuvo idéntico durante toda la mañana: el mismo número, con la misma cantidad de decimales, sin moverse ni un centavo.",
        "Un experto del Canal Negro consultado por esta Hoja explicó que «una moneda que no se mueve es una moneda que nadie está mirando», y se negó a decir si él tiene.",
      ],
    },
    {
      id: "bote-hundido",
      seccion: "vecinos",
      ilustracion: "canal",
      epigrafe: "Canal Negro, a la hora del mercado.",
      volanta: "Canal Negro",
      titulo: "Se hundió un bote cargado de lámparas y nadie se bajó a rescatarlo",
      bajada: "Fiel a la costumbre, el mercado flotante siguió funcionando. Las lámparas siguen abajo.",
      firma: "Por la sección Vecinos",
      hora: "08:20",
      cuerpo: [
        "Un bote cargado de lámparas viejas se dio vuelta ayer en la curva del Canal Negro. El dueño nadó hasta la orilla. La mercadería se fue al fondo.",
        "Ningún otro bote se detuvo. En el Canal Negro se compra desde el bote y nadie se baja, y ayer no fue la excepción. Al caer la tarde, dos chicos con imanes atados a una cuerda ya ofrecían «lámparas recuperadas» a mitad de precio.",
      ],
    },
    {
      id: "piso-que-no-existia",
      seccion: "vecinos",
      ilustracion: "torres",
      epigrafe: "Las Torres Apiladas vistas desde el puente de servicio.",
      volanta: "Torres Apiladas",
      titulo: "Los vecinos de un piso que no figura en ningún plano piden ser contados",
      bajada: "Dicen vivir entre el 38 y el 39. Los del 38 y los del 39 dicen que no hay nada en el medio.",
      firma: "Por la sección Vecinos",
      hora: "12:10",
      cuerpo: [
        "Una delegación de vecinos se presentó en la redacción con una carta firmada por «los del 38 y medio». Piden que se los incluya en el próximo censo, que se les asigne un cobrador del filo y, si no es mucho pedir, una escalera.",
        "Los vecinos del 38 y del 39 consultados por esta Hoja aseguran que entre sus pisos no hay nada, salvo un ruido de pasos que «siempre estuvo».",
        "Black Knives informó que evaluará el pedido. Si existen, pagan.",
      ],
    },
    {
      id: "vedalken-sin-documentos",
      seccion: "afuera",
      ilustracion: "ninguna",
      volanta: "Desde el Sector 1",
      titulo: "Otro funcionario vedalken encontrado en el Once sin documentos",
      bajada: "Fue devuelto al 1 esa misma noche. Es el tercero del año.",
      firma: "Por la sección Otros sectores",
      hora: "05:50",
      cuerpo: [
        "Un vedalken con ropa de funcionario fue encontrado en un bar de la zona del puerto sin ninguna documentación. Dijo estar «de vacaciones». Fue devuelto al Sector 1 antes del amanecer.",
        "Esta Hoja no especula. Pero recuerda a los vecinos que, en el Once, nadie pregunta de dónde venís. Salvo cuando venís del 1.",
      ],
    },
    {
      id: "polvo-azul",
      seccion: "afuera",
      ilustracion: "ninguna",
      volanta: "Desde el Sector 3",
      titulo: "Ola de sobredosis de polvo azul en los suburbios del 3",
      bajada: "The Mind no se pronuncia. En el Once, el polvo azul no se consigue. Oficialmente.",
      firma: "Por la sección Otros sectores",
      hora: "04:15",
      cuerpo: [
        "Llegan noticias de los suburbios del Sector 3: decenas de internados por polvo azul en una sola semana. La corporación del sector no hizo declaraciones.",
        "Black Knives recuerda que en el Once el polvo azul no se vende, no se compra y no se pregunta por él.",
      ],
    },
  ],

  // La cobradora de la zona (personaje: Ruda, de Black Knives)
  cobradora: {
    nombre: "Ruda",
    cargo: "Cobradora de Black Knives",
    zona: "Cuadras del sur y calle de los repuestos",
    horario: "Siempre",
    estado: "cobrando",
    frase: "Nadie les prohíbe nada. Solo les recuerdo que todo tiene un precio.",
    consultorio: [
      { p: "Mi vecino no paga el filo y yo sí. ¿Es justo?", r: "Para vos, sí. Lo de tu vecino lo arreglo yo." },
      { p: "Llegaron forasteros a la cuadra. ¿Qué hago?", r: "Nada. Ya los saludé." },
      { p: "¿Puedo pagar el filo en favores?", r: "Podés. Los favores también se cobran, y yo me acuerdo de todos." },
    ],
  },

  // Panel lateral
  filo: { tasa: "11,5 %", proximo: "Viernes al cierre", nota: "Medio punto menos si pagás antes." },

  noche: {
    // horario de los Callejones, en hora local del dispositivo
    trancar: "02:30",
    inicio: "02:33",
    oleadas: ["02:33", "03:00", "03:25"],
    fin: "03:53",
  },

  // nombre, símbolo, precio inicial en ahn. Cada tanto una cambia de nombre.
  criptos: [
    { nombre: "Moneda Partida", simbolo: "MPT", precio: 412.5 },
    { nombre: "Canal", simbolo: "CNL", precio: 88.1 },
    { nombre: "Rata", simbolo: "RTA", precio: 3.07 },
    { nombre: "Torre", simbolo: "TRR", precio: 1290 },
    { nombre: "Faro", simbolo: "FRO", precio: 50, quieta: true },
    { nombre: "Silicio", simbolo: "SLC", precio: 640.4 },
    { nombre: "Ficha Dorada", simbolo: "FDR", precio: 27.9 },
  ],
  nombresDeRepuesto: ["Brillo", "Nudo", "Sombra", "Atajo", "Chispa", "Cuchara", "Vuelto", "Eco", "Ganzúa", "Linterna"],

  jerga: [
    { palabra: "tener filo", sentido: "estar al día con Black Knives" },
    { palabra: "partir la moneda", sentido: "cerrar un trato" },
    { palabra: "bajarse del bote", sentido: "meterse donde no te llaman" },
    { palabra: "vidriera", sentido: "el que llama demasiado la atención" },
    { palabra: "dormir con la puerta", sentido: "estar a salvo, tener dónde volver" },
    { palabra: "plateado", sentido: "del sindicato nuevo (no lo digas en voz alta)" },
  ],
  jergaVieja: ["mango", "transa", "laburo de vidrio"],

  sebusca: [
    { nombre: "Teo «Dos Dedos»", motivo: "Debe tres períodos de filo.", premio: "8.000 ahn" },
    { nombre: "La Turca", motivo: "Vendió la misma cuadra dos veces.", premio: "15.000 ahn" },
    { nombre: "Ñato", motivo: "Inventó una cripto y desapareció.", premio: "A convenir" },
  ],

  rumores: [
    "Que el jefe del sindicato nuevo tiene la garganta de metal y habla como una radio.",
    "Que de noche, cerca del mercado de las antenas, se escucha gente caminando al mismo paso.",
    "Que Black Knives deja crecer a los sindicatos nuevos para cobrarles todo junto.",
    "Que los cobradores de las cuadras del 11 le pagan un diezmo a las Siete Casas, y que el diezmo sube cada vez que alguien pregunta.",
    "Que los cuchillos se reúnen una vez al año y que nadie sabe dónde.",
    "Que la mitad de las criptos del sector las inventó un solo estafador.",
  ],

  clasificados: [
    "**Prótesis usadas**, todas con historia. Manos, dedos sueltos, un codo casi nuevo. Puesto de Mosca, mercado viejo.",
    "**Alquilo** piso 40 en las Torres Apiladas. Vista al canal. El 39 no lo garantizo.",
    "**Busco socio** que no haga preguntas. Pago en cripto. Preguntar en La Moneda Partida.",
    "**Se perdió** un pájaro de jaula, plumas grises. Responde a ningún nombre. Recompensa simbólica.",
    "**Vendo** teléfono clonado, viene con contactos. No llamar a ninguno.",
  ],

  recortes: [
    { texto: "Azarex inaugura la mesa de blackjack más larga de la ciudad: 41 asientos y una sola banca.", fuente: "Desde el 8" },
    { texto: "Récord de causas resueltas en el Sector 2: dos millones en un trimestre.", fuente: "Boletín de La Cabeza" },
    { texto: "El Registro de Fixers suspende 340 licencias por incumplir contratos.", fuente: "Gaceta de Fixers" },
  ],
};
