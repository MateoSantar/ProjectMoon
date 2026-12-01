/* Biblia Azul · contenido editable.
   Cada artículo: { t: texto impreso, l: nota en lápiz (opcional), s: true si el lápiz subraya el artículo }.
   Los capítulos se numeran con romanos (n) y se enlazan por id (#/cap/<id>). */
window.BIBLIA = {
  ejemplar: "0412",
  edicion: "Edición del cadete · año 7 d.F.", tapa: "Reglamento del cadete · año 7 d.F.",
  dueno: { nombre: "Halvard Sen", promocion: "año 3 d.F.", pabellon: "pabellón 2, cama 31" },
  /* Ficha de asignación pegada en la contratapa: quién tuvo el ejemplar antes. */
  asignaciones: [
    ["año 3 d.F.", "Halvard Sen", "pab. 2 · cama 31", "baja · segunda hoja sin firma"],
    ["año 5 d.F.", "Ondina Raul", "pab. 4 · cama 8", "trasladada · sin destino"],
    ["año 7 d.F.", "", "", "en uso"],
  ],
  juramento: "Anuncio lo que hago. Hago lo que anuncio. Lo que no me corresponde saber, no lo busco.",

  capitulos: [
    {
      id: "1", n: "I", titulo: "Del ingreso",
      epi: "La Academia no elige a nadie. La Prueba del Ojo elige; la Academia recibe.",
      arts: [
        { t: "Todo habitante del Sector 6 rinde la Prueba del Ojo el año en que cumple diez. No hay segunda fecha." },
        { t: "El apto ingresa a la Academia dentro de los treinta días. Lo que traiga de su casa queda en depósito hasta la graduación." },
        { t: "El no apto pasa al servicio civil. Su nombre no vuelve a figurar en las listas de la Academia." },
        { t: "El cadete recibe un uniforme, un foco de práctica, una cama numerada y este ejemplar. Los cuatro son propiedad de Third Eye.", l: "cama 31. la de la ventana que no abre." },
        { t: "El ejemplar es personal. Las anotaciones quedan en él. Cuando cambia de dueño, se entrega como está.", l: "si leés esto, el ejemplar ya cambió de dueño.", s: true },
        { t: "En las aulas no se usan apellidos. El cadete se presenta con su nombre, su cuello y su promoción." },
      ],
    },
    {
      id: "2", n: "II", titulo: "Del uniforme y el cuello",
      epi: "El cuello dice quién sos antes de que abras la boca.",
      arts: [
        { t: "El uniforme es azul de tropa, sin adornos. El cadete lo usa en las aulas, en la calle y en su casa." },
        { t: "El rango se lleva en el cuello: una barra el cadete de segunda, dos el de primera, tres el aspirante." },
        { t: "El alférez arcano lleva el triángulo sobre una barra. El oficial instructor, el triángulo sobre dos." },
        { t: "Ocultar el cuello es falta. Mentir con el cuello es baja." },
        { t: "Un cuello sin barras no es un rango. Lo usan los dados de baja que todavía no entregaron el uniforme.", l: "el mío quedó así tres semanas." },
        { t: "Ante un cuello superior se baja la vista hasta que el superior hable o se vaya." },
      ],
    },
    {
      id: "3", n: "III", titulo: "De la formación",
      epi: "La formación es un conjuro que se lanza entre todos.",
      arts: [
        { t: "Formación a las 05:40 en el patio del primer anillo. Llegar a las 05:41 es llegar tarde." },
        { t: "La formación se ordena por cuello y, dentro de cada cuello, por puntaje de mérito." },
        { t: "El lugar de un compañero ausente no se cubre. Se forma alrededor.", l: "el lugar de Dorrel sigue vacío. nadie lo nombra." },
        { t: "En marcha, el cadete cuenta el paso en voz baja. En silencio, cuenta por dentro." },
        { t: "Las prácticas de agua se hacen en el Lago Espejo, muelle norte, en formación cerrada. Nadie se separa del grupo sobre el hielo.", l: "en el hielo había uno de mi promoción. con el uniforme viejo.", s: true },
        { t: "La formación termina cuando el oficial lo dice. Si el oficial no lo dice, no terminó." },
      ],
    },
    {
      id: "4", n: "IV", titulo: "Del silencio",
      epi: "El cadete habla cuando se lo piden, anuncia antes de actuar y no pregunta lo que no le corresponde saber.",
      lapiz: "leelo de arriba para abajo. no de izquierda a derecha.",
      arts: [
        { t: "Para hablar con un superior, el cadete espera a que le dirijan la palabra. Si nadie se la dirige, el cadete no habló." },
        { t: "Ingresar a un aula cerrada sin la llave del instructor es falta grave, aunque la puerta ceda.", l: "¿cuál cede?" },
        { t: "Se estudia en el horario asignado. Lo que se lee fuera de horario se lee sin permiso y se informa." },
        { t: "Ojos al frente durante la formación, incluso si alguien de la fila cae.", l: "Dorrel. martes.", s: true },
        { t: "Ningún conjuro se lanza sin anunciarlo antes en voz alta. El anuncio dice el nombre del conjuro, el alcance y quién lo lanza." },
        { t: "Un cadete que oye su nombre en un aula vacía lo informa al oficial de guardia antes de la cena.", l: "lo informé 3 veces." },
        { t: "El examen final no se comenta. Ni antes ni después." },
        { t: "Vuelve a su cuarto quien termina el examen. Quien no lo termina espera en el pasillo hasta que lo llamen.", l: "esperé. no me llamaron. me fui solo.", s: true },
        { t: "En la Academia no se pregunta por los compañeros que cambian de pabellón." },
      ],
    },
    {
      id: "5", n: "V", titulo: "Del anuncio",
      epi: "Lo que no se anunció no se puede perdonar.",
      arts: [
        { t: "Ningún conjuro se lanza en público sin anunciarlo antes en voz alta. Es protocolo de la Academia y es ley del Sector 6." },
        { t: "Es público todo lugar donde haya alguien que no sea quien lanza." },
        { t: "La fórmula es: nombre, cuello, «anuncio», conjuro, alcance en pies, objetivo y «ahora». Ejemplo: «Ilyra, alférez. Anuncio Proyectil mágico. Ciento veinte pies. Sobre el blanco tres. Ahora.»" },
        { t: "El anuncio cortado no vale. Quien lanza antes de terminar la fórmula lanzó sin anunciar." },
        { t: "Los conjuros de reacción se anuncian al tomar la guardia: «Ilyra, alférez. En guardia con Escudo.» La guardia dura hasta que se levanta en voz alta." },
        { t: "Quien oye un anuncio puede pedir que se repita. Mientras se repite, nadie lanza." },
        { t: "Fuera del Sector 6 el anuncio no es ley. El cadete lo hace igual.", l: "en el Once se te ríen. después dejan de reírse." },
      ],
    },
    {
      id: "6", n: "VI", titulo: "Del servicio",
      epi: "La Academia enseña primero y cobra después.",
      arts: [
        { t: "El graduado sirve cuatro años en el Cuerpo Arcano de Third Eye, en el destino que le asigne el Rectorado." },
        { t: "El graduado que no quiere servir devuelve el costo de su formación: 1.800.000 ahn por año de Academia." },
        { t: "El contrato de servicio puede venderse a un tercero. El graduado sirve al comprador en las mismas condiciones." },
        { t: "El comprador no está obligado a dar su nombre. Se registra un número de contrato.", l: "contrato 3-0118. nunca supe de quién era." },
        { t: "El graduado en servicio lleva el cuello de su último rango y una cinta azul en la manga." },
        { t: "Terminado el servicio, el graduado conserva la licencia de conjuros. El ejemplar vuelve a la Academia." },
      ],
    },
    {
      id: "7", n: "VII", titulo: "De la baja",
      epi: "Irse es posible. Se firma.",
      arts: [
        { t: "La baja la da el Rectorado. El cadete no la pide: la merece." },
        { t: "Son causas de baja: lanzar sin anunciar, mentir con el cuello, desertar del servicio y preguntar lo que el capítulo IV prohíbe preguntar." },
        { t: "Con la baja se entrega la carta de baja. Tiene dos hojas.", l: "no firmes la segunda hoja.", s: true },
        { t: "La primera hoja dice la causa. La segunda la firma el cadete y queda en la Academia." },
        { t: "El dado de baja devuelve el uniforme, el foco y la cama. El ejemplar se reasigna." },
        { t: "Quien falla el examen final no recibe la baja. Su caso lo resuelve el Rectorado.", l: "«lo resuelve». a Dorrel lo resolvieron un martes." },
      ],
    },
  ],

  /* Circulares del Rectorado (más nueva primero). */
  avisos: [
    { n: "Res. 7/130", fecha: "29/09", titulo: "Ejemplares reasignados", t: "Los ejemplares reasignados conservan las anotaciones del dueño anterior (Res. 3/112). No se borran. Quien encuentre anotaciones las informa y sigue leyendo." },
    { n: "Res. 7/127", fecha: "28/09", titulo: "Examen final de la promoción año 7", t: "30/09, 06:00, Aguja Mayor, piso 7. Los cadetes que terminan vuelven a su cuarto. Los demás esperan en el pasillo (art. 4:8). El resultado se publica el 01/10 a las 06:00." },
    { n: "Res. 7/126", fecha: "27/09", titulo: "Guardia de honor de la graduación", t: "La ceremonia del 02/10 se custodia con fixers contratados, grado 7 o superior. No se contratan oficinas con nivel de amenaza Plaga Urbana o más alto." },
    { n: "Res. 7/125", fecha: "26/09", titulo: "Subasta de focos dados de baja", t: "Los focos de práctica de los cadetes dados de baja se subastan en la galería del Anular, puerta 4, el sábado a las 12:00. La Academia no garantiza el estado del foco. Los cadetes en servicio no pujan." },
    { n: "Res. 7/124", fecha: "25/09", titulo: "Retiro de focos de práctica", t: "Se retiran tres lotes de focos comprados a un proveedor del Sector 11. Traían piezas de constructo soldadas adentro. Entregarlos en el depósito del piso 3 antes del viernes. El foco no se abre." },
    { n: "Res. 7/121", fecha: "22/09", titulo: "Licencias en el Sector 11", t: "Hasta nuevo aviso, ningún cadete de licencia viaja al Sector 11. Un cadete de primera fue herido en la calle de los repuestos por constructos sin registro. Black Knives no reconoce el protocolo de anuncio y no responde por los nuestros." },
    { n: "Res. 7/118", fecha: "18/09", titulo: "Ejercicio de agua", t: "Lago Espejo, muelle norte cerrado de 05:00 a 09:00. Formación cerrada. Los cadetes no rompen el hielo para sacar nada." },
  ],

  /* Para la práctica de anuncio (cap. V). alcance en pies; 0 = toque; r = reacción (se anuncia como guardia). */
  cuellos: ["cadete de segunda", "cadete de primera", "aspirante", "alférez", "oficial instructor"],
  conjuros: [
    { n: "Luz", a: 0 },
    { n: "Reparar", a: 0 },
    { n: "Mano de mago", a: 30 },
    { n: "Rayo de escarcha", a: 60 },
    { n: "Detectar magia", a: 30, yo: true },
    { n: "Curar heridas", a: 0 },
    { n: "Proyectil mágico", a: 120 },
    { n: "Dormir", a: 90 },
    { n: "Mensaje", a: 120 },
    { n: "Retirada expeditiva", a: 0, yo: true },
    { n: "Bola de fuego", a: 150 },
    { n: "Disipar magia", a: 120 },
    { n: "Escudo", r: true },
    { n: "Contraconjuro", r: true },
  ],
};
