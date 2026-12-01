/*
  GRAN COLISEO · contenido editable
  ---------------------------------
  Todo lo que se lee en el sitio sale de acá.

  - CARTELERA: una semana, de lunes (0) a domingo (6). Se repite todas las
    semanas: el sitio toma la fecha real y pone cada día en su lugar.
    tipo: "juicio" (cuenta para la cuenta regresiva), "titulo", "ritual",
    "exhibicion", "acto". «resultado» se muestra recién cuando pasó la hora.
  - LUCHADORES: el id va sin espacios ni tildes; se usa en #/luchador/<id>.
    ultimos: G (ganó), P (perdió), E (empate), I (ganó por incomparecencia).
  - TRIBUNAS: capacidad y precio en ahn. «base» es la parte vendida días antes;
    «ritmo» son horas: cuanto más alto, antes se llena. Al mediodía, todo agotado.
  - BOLSA: partes que buscan campeón.

  Material para jugadores: nada de lore oculto acá adentro.
*/

window.COLISEO = {
  secretaria: "Secretaría de Arena · Nido del Sector 5",
  lema: "Los Juicios son al mediodía para que nadie tenga excusa de no verlos.",
  seguridad: "Seguridad de tribunas: El Puño, por contrato.",

  avisos: [
    "Juicios al mediodía. Las puertas cierran 11:45. El que llega tarde mira desde la calle.",
    "Exhibición Ajustada: no se inscriben constructos sin registro de Black Judge. Tres intentos esta temporada, todos con papeles del Sector 9.",
    "Faltan mazas de práctica. Un despacho de las Forjas de Varn al Sector 11 no llegó. Se entrena con las viejas.",
    "Fixers de otros sectores: para ofrecerse como campeón hace falta licencia vigente del Registro.",
    "Objetos perdidos: un diente de oro, Cantera Sur, fila 40. Se entrega a quien lo describa.",
    "Gimnasio de la Cantera 5-3: abre de madrugada. La cuota incluye la protección del foso; sin cuota, la protección se negocia en la puerta.",
    "El Ritual de los doce no se filma. El que filma, sale por la puerta 9.",
  ],

  cartelera: [
    { dia: 0, eventos: [
      { tipo: "juicio", hora: "12:00", causa: "5-0771", titulo: "Tesk c/ Cooperativa de Canteras 5-9",
        reclamo: "310.000 ahn por herramientas entregadas y no pagadas.",
        actora: { nombre: "Brenn Tesk", detalle: "proveedor de herramientas", como: "por campeona", campeon: "dagra-tunn" },
        demandada: { nombre: "Cooperativa de Canteras 5-9", detalle: "pelea su presidenta", como: "en persona", campeon: "orla-brann" },
        siPierde: "Si pierde la Cooperativa, paga el doble y entrega dos carros de piedra por mes durante un año.",
        escribano: "Escribano H. Dovre",
        resultado: "Ganó la Cooperativa. Orla Brann tiró a Dagra Tunn en el minuto 6. La deuda quedó saldada." },
      { tipo: "acto", hora: "19:00", titulo: "Entrenamiento abierto de la Cuadrilla 12",
        texto: "Arena menor. Entrada libre. Se presta vendaje." },
    ] },
    { dia: 1, eventos: [
      { tipo: "juicio", hora: "12:00", causa: "5-0773", titulo: "Forja Dren c/ Molk",
        reclamo: "2.400.000 ahn por incumplimiento de un contrato de colada.",
        actora: { nombre: "Forja Dren", detalle: "Forjas de Varn, nave 3", como: "por campeón", campeon: "hask" },
        demandada: { nombre: "Iver Molk", detalle: "capataz de cuadrilla", como: "en persona", campeon: "iver-molk" },
        siPierde: "Si gana la parte actora, la cuadrilla de Molk trabaja 90 días en la Forja Dren sin paga.",
        escribano: "Escribana P. Salk",
        resultado: "Ganó Forja Dren. Molk se levantó dos veces. La tercera no. La cuadrilla entra a la nave 3 el lunes." },
    ] },
    { dia: 2, eventos: [
      { tipo: "ritual", hora: "09:00", titulo: "Ritual de los doce",
        texto: "Primer combate de los chicos que cumplieron doce. Distritos 5-1 a 5-14. Sin armas, frente a la familia. Instructor: Rask el Viejo. La tribuna está cerrada al público." },
      { tipo: "acto", hora: "17:00", titulo: "Revisión de armería",
        texto: "La armería del Coliseo cambia los mangos rajados. Los campeones a sueldo pueden pedir su maza de siempre." },
    ] },
    { dia: 3, eventos: [
      { tipo: "juicio", hora: "12:00", causa: "5-0776", titulo: "Oruk c/ Oruk",
        reclamo: "La casa y el taller de la familia, por herencia.",
        actora: { nombre: "Tavik Oruk", detalle: "hermano mayor", como: "en persona", campeon: "" },
        demandada: { nombre: "Sena Oruk", detalle: "hermana menor", como: "en persona", campeon: "" },
        siPierde: "Quien pierde conserva el apellido y nada más.",
        escribano: "Escribano H. Dovre",
        resultado: "Ganó Sena Oruk. Su hermano le levantó el brazo." },
      { tipo: "exhibicion", hora: "20:00", titulo: "Exhibición de categoría Ajustada",
        texto: "Seis combates con prótesis de combate. Revisión técnica a las 18:00 en la puerta 4. Teo Albar contra Tobi Malva cierra la noche." },
    ] },
    { dia: 4, eventos: [
      { tipo: "juicio", hora: "12:00", causa: "5-0778", titulo: "Ammet c/ Aseguradora Pétrea",
        reclamo: "95.000 ahn de un seguro por una mano perdida en la Nave 7.",
        actora: { nombre: "Kord Ammet", detalle: "peón de colada", como: "busca campeón", campeon: "" },
        demandada: { nombre: "Aseguradora Pétrea", detalle: "seguros de planta", como: "por campeón", campeon: "hask" },
        siPierde: "Si pierde Ammet, devuelve lo que la aseguradora gastó en el médico.",
        escribano: "Escribana P. Salk",
        resultado: "Ganó la Aseguradora Pétrea. El campeón de Ammet no se presentó." },
      { tipo: "acto", hora: "23:59", titulo: "Sorteo del rival de la campeona",
        texto: "Se sortea en la Secretaría, a puertas cerradas. El nombre se pega en la puerta 1 a medianoche." },
    ] },
    { dia: 5, eventos: [
      { tipo: "titulo", hora: "12:00", causa: "5-0780", titulo: "Bruna Ossek defiende el título",
        reclamo: "Cinturón del Gran Coliseo. Sin dinero en juego.",
        actora: { nombre: "Rival por sorteo", detalle: "se anuncia el viernes a medianoche", como: "en persona", campeon: "" },
        demandada: { nombre: "Bruna Ossek", detalle: "campeona vigente", como: "en persona", campeon: "bruna-ossek" },
        siPierde: "Si la campeona pierde, el cinturón cambia de dueña ahí mismo.",
        escribano: "Secretario de Arena",
        resultado: "Bruna Ossek retuvo el título." },
    ] },
    { dia: 6, eventos: [
      { tipo: "acto", hora: "10:00", titulo: "Lectura de sentencias",
        texto: "Se leen en la explanada todas las sentencias de la semana. Las partes que perdieron se paran adelante." },
      { tipo: "acto", hora: "14:00", titulo: "Limpieza de arena",
        texto: "Sin combates. Se cambia la arena de la pista. La vieja se vende por bolsa en la puerta 2." },
    ] },
  ],

  sentencias: [
    { causa: "5-0764", partes: "Cuadrilla Tarr c/ Familia Grann", fallo: "Ganó la Cuadrilla Tarr. El pozo de agua del 5-22 pasa a la cuadrilla." },
    { causa: "5-0766", partes: "Herrería Vol c/ Doss", fallo: "Ganó Doss en persona. La herrería le paga 40.000 ahn." },
    { causa: "5-0767", partes: "Kalm c/ Kalm", fallo: "Empate. Se repite en treinta días." },
    { causa: "5-0769", partes: "Distrito 5-31 c/ Taberna El Yunque", fallo: "La parte demandada no se levantó. Resultado definitivo. La taberna cierra a las 2:00." },
  ],

  luchadores: [
    { id: "bruna-ossek", nombre: "Bruna Ossek", apodo: "La Cantera", raza: "Orca", distrito: "5-3", categoria: "Carne",
      record: [312, 0, 0], cicatrices: 57, arma: "Maza de cantero, 9 kg", tarifa: "", campeona: true,
      ultimos: "GGIGG",
      bio: "Peleó su primer Juicio a los diecinueve, por la casa de su padre. No volvió a perder. Entrena en la cantera 5-3, de madrugada, con piedra suelta.",
      letrachica: "Récord homologado por la Secretaría de Arena. Juicios resueltos por incomparecencia: 41. Las incomparecencias cuentan como victoria a todo efecto." },
    { id: "hask", nombre: "Hask Muro-de-Sal", apodo: "El Muro", raza: "Semiorco", distrito: "5-12", categoria: "Carne",
      record: [41, 3, 1], cicatrices: 22, arma: "Escudo de placa y martillo corto", tarifa: "180.000 ahn por Juicio",
      ultimos: "GGPGG",
      bio: "Campeón a sueldo. Trabaja para quien pague primero. Perdió tres veces y las tres pidió la revancha." },
    { id: "dagra-tunn", nombre: "Dagra Tunn", apodo: "", raza: "Dracónida", distrito: "5-20", categoria: "Carne",
      record: [27, 7, 0], cicatrices: 19, arma: "Mangual de dos cabezas", tarifa: "90.000 ahn por Juicio",
      ultimos: "PGGPG",
      bio: "Campeona a sueldo desde el año 3. Cobra la mitad por adelantado. No pelea contra dracónidos." },
    { id: "orla-brann", nombre: "Orla Brann", apodo: "La Presidenta", raza: "Orca", distrito: "5-9", categoria: "Carne",
      record: [12, 2, 0], cicatrices: 14, arma: "Pico de cantera sin filo", tarifa: "",
      ultimos: "GGGPG",
      bio: "Presidenta de la Cooperativa de Canteras 5-9. Pelea los Juicios de la cooperativa en persona. Dice que pagar campeón es admitir que la causa es mala." },
    { id: "iver-molk", nombre: "Iver Molk", apodo: "", raza: "Humano", distrito: "5-7", categoria: "Carne",
      record: [2, 1, 0], cicatrices: 6, arma: "Barra de colada", tarifa: "",
      ultimos: "GGP",
      bio: "Capataz de cuadrilla. Peleó su propio Juicio porque su cuadrilla no juntó para un campeón." },
    { id: "teo-albar", nombre: "Teo Albar", apodo: "Brazo Prestado", raza: "Humano", distrito: "5-31", categoria: "Ajustada",
      record: [14, 5, 2], cicatrices: 11, arma: "Prótesis de combate de serie, brazo izquierdo", tarifa: "30.000 ahn por exhibición",
      ultimos: "GEGPG",
      bio: "Perdió el brazo en la Nave 7. La prótesis la paga en cuotas a la Forja. Cada exhibición es una cuota." },
    { id: "tobi-malva", nombre: "Tobi Malva", apodo: "", raza: "Mediano", distrito: "5-9", categoria: "Ajustada",
      record: [9, 0, 0], cicatrices: 4, arma: "Piernas de resorte, de taller", tarifa: "",
      ultimos: "GGGGG",
      bio: "Invicto en Ajustada. La tribuna lo silba igual. Mide un metro y diez y no pide que lo miren desde abajo." },
    { id: "rask", nombre: "Rask el Viejo", apodo: "", raza: "Semiorco", distrito: "5-1", categoria: "Retirado",
      record: [140, 38, 4], cicatrices: 96, arma: "Ninguna", tarifa: "",
      ultimos: "PGPPG",
      bio: "Cincuenta y ocho años. Instructor del Ritual de los doce. A casi todos los cargos altos de la corp les enseñó a caer." },
  ],

  tribunas: [
    { id: "cantera-n", nombre: "Cantera Norte", tipo: "De pie", precio: 200, cap: 28000, base: 0.55, ritmo: 6 },
    { id: "cantera-s", nombre: "Cantera Sur", tipo: "De pie", precio: 200, cap: 28000, base: 0.6, ritmo: 14 },
    { id: "forja-e", nombre: "Forja Este", tipo: "Sentado", precio: 1500, cap: 16000, base: 0.35, ritmo: 3 },
    { id: "forja-o", nombre: "Forja Oeste", tipo: "Sentado", precio: 1500, cap: 16000, base: 0.3, ritmo: 2.2 },
    { id: "palcos", nombre: "Palcos de cuadrilla", tipo: "Palco, 12 lugares", precio: 40000, cap: 180, base: 0.5, ritmo: 1.5 },
    { id: "partes", nombre: "Tribuna de las Partes", tipo: "Partes y familia", precio: 0, cap: 2000, base: 0, ritmo: 1, cerrada: "Se retira con la libreta de parte, en la puerta 1." },
  ],

  bolsa: [
    { id: "ammet", parte: "Kord Ammet", causa: "5-0778 · c/ Aseguradora Pétrea", categoria: "Carne o Ajustada",
      paga: "60.000 ahn y el 10 % de lo que se cobre", vence: "Jueves, 18:00",
      texto: "Peón de colada. Perdió la mano derecha en la Nave 7 y la aseguradora no paga. Enfrente está Hask Muro-de-Sal." },
    { id: "grann", parte: "Familia Grann", causa: "5-0784 · c/ Cuadrilla Tarr", categoria: "Carne",
      paga: "25.000 ahn y comida para un mes", vence: "Lunes próximo, 12:00",
      texto: "Perdieron el pozo de agua del 5-22 la semana pasada. Piden la revancha con otro campeón." },
    { id: "yunque", parte: "Taberna El Yunque (nueva dueña)", causa: "5-0786 · c/ Distrito 5-31", categoria: "Carne",
      paga: "8.000 ahn y bebida libre un año", vence: "Domingo, 20:00",
      texto: "Quiere volver a abrir hasta las 4:00. El dueño anterior ya peleó esta causa." },
    { id: "dren", parte: "Forja Dren", causa: "5-0773 · c/ Molk", categoria: "Carne",
      paga: "Cubierta", vence: "Cerrada", cerrada: true,
      texto: "Ya tiene campeón: Hask Muro-de-Sal." },
  ],

  reglamento: [
    { n: "I", titulo: "La demanda", texto: "Toda causa entre habitantes del Sector 5, o contra alguien que esté en él, se puede llevar a la arena. La demanda se presenta en la Ventanilla 1. La Secretaría pone fecha en el primer mediodía libre." },
    { n: "II", titulo: "Las partes", texto: "Cada parte pelea en persona o nombra un campeón. El campeón no hereda la culpa ni la deuda: solo pelea. Lo que gana o pierde es de la parte." },
    { n: "III", titulo: "El mediodía", texto: "Los Juicios de Carne empiezan a las 12:00 en punto. Las puertas cierran 11:45. Nadie puede decir que no lo vio." },
    { n: "IV", titulo: "Las armas", texto: "Se pelea con armas de la armería del Coliseo: de impacto o de filo romo. Las armas propias se dejan en la puerta. Armas de fuego, nunca: Séptima Norma." },
    { n: "V", titulo: "Las categorías", texto: "Carne: el cuerpo como vino. Ajustada: con prótesis de combate, declaradas en la revisión técnica. Una prótesis de grado civil no cambia la categoría." },
    { n: "VI", titulo: "El final", texto: "Termina cuando una parte no se levanta, se rinde o sale de la arena. La muerte en la arena no es delito. La Secretaría la registra como resultado definitivo." },
    { n: "VII", titulo: "La incomparecencia", texto: "Quien no se presenta, pierde. La incomparecencia cuenta como victoria de la otra parte a todo efecto. No se pregunta por qué." },
    { n: "VIII", titulo: "La sentencia", texto: "El escribano de turno firma el resultado. Las sentencias se leen el domingo en la explanada y se cumplen el lunes." },
    { n: "IX", titulo: "Los forasteros", texto: "Un forastero puede ser parte o campeón. Los fixers necesitan licencia vigente del Registro. Las oficinas clasificadas como Plaga Urbana o más arriba necesitan, además, el aval de una cuadrilla del sector." },
    { n: "X", titulo: "Las tribunas", texto: "Las cicatrices no se tapan dentro del Coliseo. El forastero paga el doble, salvo que muestre una en la boletería." },
  ],
};
