/* Black Judge · Torre Tribunal del Sector 2
   Archivo de datos del sitio. Todo lo que se lee en pantalla sale de acá.
   Se edita a mano: respetá comillas y comas. Después recargá la página. */

window.BJ = {

  anio: 7,                      // año d.F. que muestra el sitio
  torre: "Torre Tribunal 9",    // la torre que «emite» el sitio
  doctrina: "Solo litiga quien fue juzgado.",

  /* ---------- Las 7 Normas de La Cabeza ---------- */
  normas: {
    1: { corta: "Singularidades sin patente", texto: "Toda Singularidad pertenece a quien tenga su patente. Usar una sin licencia se juzga en el Sector 2." },
    2: { corta: "Entrada al Sector 1 sin pase", texto: "Nadie entra al Sector 1 sin un pase de The Hand." },
    3: { corta: "Guerra entre corps · contratos y fixers", texto: "Las corps no se hacen la guerra abierta. Los conflictos entre sectores se resuelven con contratos, abogados y fixers." },
    4: { corta: "Ruinas de Entropy Corp", texto: "Las ruinas de Entropy Corp pertenecen a La Cabeza. Lo que se saca de ellas se declara." },
    5: { corta: "Versión de La Fuga", texto: "Sobre La Fuga circula una sola versión: la oficial." },
    6: { corta: "Mentes artificiales", texto: "Nadie crea una mente artificial." },
    7: { corta: "Armas de fuego sin licencia", texto: "Ningún arma de fuego se fabrica, se vende ni se porta sin licencia de La Cabeza." }
  },

  /* ---------- Umbrales de la cuenta de pecados ---------- */
  umbrales: [
    { desde: 0, hasta: 0, nombre: "Limpio", quien: "juez", texto: "Sin causas. Solo a quien tiene la cuenta en cero El Juez le ofrece encargos." },
    { desde: 1, hasta: 4, nombre: "Causa abierta", quien: "abogado", texto: "La causa la toma el Abogado de la Norma rota. Te pueden citar." },
    { desde: 5, hasta: 7, nombre: "Alguacil", quien: "alguacil", texto: "Te busca el Alguacil. No avisa." },
    { desde: 8, hasta: 99, nombre: "Fiscal", quien: "fiscal", texto: "Va el Fiscal en persona." }
  ],

  /* ---------- Organigrama ----------
     tipo: juez | abogado | cargo.  Las fichas que se abren al tocar cada caja. */
  juez: {
    id: "juez", cargo: "El Juez", nombre: "El Juez",
    linea: "Firma con un sello negro.",
    hace: "Preside Black Judge. Sus órdenes son absolutas. Nadie le vio la cara.",
    persigue: "A nadie en persona. Cuando un Pecador llega frente a él, decide si lo sentencia o lo toma.",
    extra: "Ofrece encargos solo a quien tiene la cuenta en cero. Los paga bien."
  },

  abogados: [
    { id: "n1", nombre: "Abogado de la 1.ª Norma", norma: 1 },
    { id: "n2", nombre: "Abogado de la 2.ª Norma", norma: 2 },
    { id: "n3", nombre: "Abogado de la 3.ª Norma", norma: 3 },
    { id: "n4", nombre: "Abogado de la 4.ª Norma", norma: 4 },
    { id: "n5", nombre: "Abogado de la 5.ª Norma", norma: 5 },
    { id: "n6", nombre: "Abogado de la 6.ª Norma", norma: 6, vacia: true },
    { id: "n7", nombre: "Abogado de la 7.ª Norma", norma: 7 }
  ],

  cargos: [
    { id: "fiscal", cargo: "Fiscal", nombre: "Hein", umbral: "8 o más",
      hace: "Acusa en las causas graves.",
      persigue: "A quien llega a 8 pecados. Va en persona." },
    { id: "oficial", cargo: "Oficial de Justicia", nombre: "Miranda", umbral: "sentencia firme",
      hace: "Cumple las sentencias que dictan El Juez y los Abogados.",
      persigue: "A quien tiene una sentencia sin cumplir, cualquiera sea su cuenta." },
    { id: "alguacil", cargo: "Alguacil", nombre: "Landamea", umbral: "5 o más",
      hace: "Caza para cualquiera de los siete Abogados.",
      persigue: "A quien llega a 5 pecados. No avisa." },
    { id: "secretario", cargo: "Secretario", nombre: "Nornerius", umbral: "cada Norma rota",
      hace: "Lleva la cuenta de pecados. Anota 1 por cada Norma rota.",
      persigue: "A nadie. Escribe. La cuenta no prescribe y no se borra cambiando de sector." },
    { id: "mediador", cargo: "Mediador", nombre: null, umbral: "—",
      hace: "Conmutaba pecados a cambio de ahn.",
      persigue: "Cargo vacante. El último se fue sin avisar.",
      vacante: true }
  ],

  /* ---------- Registro de Fixers: licencias de consulta ----------
     estado: vigente | suspendida | baja
     pecados: uno por Norma rota → { norma, fecha, hecho }
     historial: lo que muestra la ficha, del más nuevo al más viejo.
     Las licencias de Light House están al final: cambiá titular, grado y pecados entre sesiones. */
  licencias: [
    { numero: "FX-12-0093-417", titular: "Brisa Ocampo", grado: 7, oficina: "Tres Puentes", sector: 12, estado: "vigente",
      portacion: "No habilitada", contratos: 212,
      pecados: [ { norma: 3, fecha: "año 6 · d.290", hecho: "Entregó un contrato entre el Sector 12 y el 10 tres días fuera de plazo." } ],
      historial: [
        ["año 7 · d.112", "Ascenso a grado 7. Resolución R-2-77810."],
        ["año 6 · d.290", "Multa de 40.000 ahn, pagada."],
        ["año 5 · d.019", "Ascenso a grado 8."],
        ["año 3 · d.041", "Alta como fixer grado 9 en la sede del Sector 12."] ] },

    { numero: "FX-05-2210-006", titular: "Ida Merchán", grado: 5, oficina: "Independiente", sector: 5, estado: "vigente",
      portacion: "Habilitada · permiso P-2-0418", contratos: 640, pecados: [],
      historial: [
        ["año 7 · d.201", "Renovación del permiso de portación."],
        ["año 6 · d.077", "Ascenso a grado 5. Resolución R-2-60122."],
        ["año 2 · d.300", "Alta como fixer grado 9 en la sede del Sector 5."] ] },

    { numero: "FX-11-0451-390", titular: "Ramiro Tesei", grado: 8, oficina: "Canal Seco", sector: 11, estado: "vigente",
      portacion: "No habilitada", contratos: 38,
      pecados: [
        { norma: 7, fecha: "año 7 · d.188", hecho: "Portación de arma de fuego sin permiso en el Sector 11." },
        { norma: 7, fecha: "año 7 · d.240", hecho: "Compra de 6 balas sin licencia." },
        { norma: 4, fecha: "año 7 · d.301", hecho: "No declaró piezas sacadas de una subestación sellada." } ],
      historial: [
        ["año 7 · d.301", "Citado por la 4.ª Norma. No se presentó."],
        ["año 6 · d.150", "Ascenso a grado 8."],
        ["año 5 · d.333", "Alta como fixer grado 9 en la sede del Sector 11."] ] },

    { numero: "FX-08-7702-118", titular: "Benjamín Sauce", grado: 6, oficina: "Doble Fondo", sector: 8, estado: "suspendida",
      portacion: "Revocada", contratos: 301,
      pecados: [
        { norma: 3, fecha: "año 6 · d.014", hecho: "Contrato roto entre el Sector 8 y el 5." },
        { norma: 3, fecha: "año 6 · d.090", hecho: "Contrato roto entre el Sector 8 y el 11." },
        { norma: 7, fecha: "año 6 · d.091", hecho: "Disparo en zona habitada." },
        { norma: 5, fecha: "año 7 · d.020", hecho: "Repitió en público una versión no oficial de La Fuga." },
        { norma: 7, fecha: "año 7 · d.155", hecho: "Portación con permiso vencido." },
        { norma: 3, fecha: "año 7 · d.290", hecho: "Firmó con una licencia suspendida." } ],
      historial: [
        ["año 7 · d.290", "Licencia suspendida. Pasa al Alguacil."],
        ["año 6 · d.091", "Permiso de portación revocado."],
        ["año 4 · d.210", "Ascenso a grado 6."] ] },

    { numero: "FX-02-0071-090", titular: "Hugo Lerner", grado: 4, oficina: "—", sector: 2, estado: "suspendida",
      portacion: "Revocada", contratos: 1120,
      pecados: [
        { norma: 7, fecha: "año 5 · d.008", hecho: "Fabricación de munición sin licencia." },
        { norma: 7, fecha: "año 5 · d.008", hecho: "Venta de munición sin licencia." },
        { norma: 3, fecha: "año 5 · d.130", hecho: "Contrato entre dos corps del Sector 2 sin registrar." },
        { norma: 4, fecha: "año 5 · d.212", hecho: "Venta de piezas de ruina sin declarar." },
        { norma: 3, fecha: "año 6 · d.040", hecho: "Contrato roto." },
        { norma: 7, fecha: "año 6 · d.041", hecho: "Portación sin permiso." },
        { norma: 1, fecha: "año 6 · d.300", hecho: "Uso de una Singularidad sin patente." },
        { norma: 2, fecha: "año 7 · d.012", hecho: "Intento de entrada al Sector 1 sin pase." },
        { norma: 3, fecha: "año 7 · d.013", hecho: "Evasión de prisión de máxima seguridad." } ],
      historial: [
        ["año 7 · d.013", "Prófugo. Requisitoria 2-0071-90."],
        ["año 6 · d.300", "Detenido en el Sector 2."],
        ["año 4 · d.002", "Ascenso a grado 4."] ] },

    { numero: "FX-11-0034-871", titular: "Teo Galván", grado: 9, oficina: "—", sector: 11, estado: "baja",
      baja: "Baja por fallecimiento · año 7 · d.105", portacion: "No habilitada", contratos: 4, pecados: [],
      historial: [
        ["año 7 · d.105", "Baja por fallecimiento. Acta 11-3390."],
        ["año 6 · d.288", "Alta como fixer grado 9 en la sede del Sector 11."] ] },

    /* --- Light House (Sector 12). Editá a gusto. --- */
    { numero: "OF-12-0031-000", oficina: "Light House", tipoOficina: true, sector: 12, estado: "vigente",
      clasificacion: "Plaga Urbana", integrantes: "1 representante grado 6 · 4 fixers grado 9",
      portacion: "Sin permisos de oficina", contratos: 57, pecados: [],
      historial: [
        ["año 7", "Sede del Sector 12: única sede activa."],
        ["año 6", "Cierre de las demás sedes."],
        ["año 6", "Clasificación de amenaza: Plaga Urbana."] ] },

    { numero: "FX-12-4410-201", titular: null, grado: 9, oficina: "Light House", sector: 12, estado: "vigente",
      portacion: "No habilitada", contratos: 1, pecados: [],
      historial: [ ["año 7", "Alta como fixer grado 9 en la sede del Sector 12."] ] },
    { numero: "FX-12-4410-202", titular: null, grado: 9, oficina: "Light House", sector: 12, estado: "vigente",
      portacion: "No habilitada", contratos: 1, pecados: [],
      historial: [ ["año 7", "Alta como fixer grado 9 en la sede del Sector 12."] ] },
    { numero: "FX-12-4410-203", titular: null, grado: 9, oficina: "Light House", sector: 12, estado: "vigente",
      portacion: "No habilitada", contratos: 1, pecados: [],
      historial: [ ["año 7", "Alta como fixer grado 9 en la sede del Sector 12."] ] },
    { numero: "FX-12-4410-204", titular: null, grado: 9, oficina: "Light House", sector: 12, estado: "vigente",
      portacion: "No habilitada", contratos: 1, pecados: [],
      historial: [ ["año 7", "Alta como fixer grado 9 en la sede del Sector 12."] ] }
  ],

  /* ---------- Tablero de audiencias ----------
     El tablero arma el día solo: cada causa entra a sala a una hora fija del día
     (según la fecha), dura 11 minutos y sale con una sentencia.
     «imputados» y «cargos» se combinan al azar, pero con la misma semilla cada día. */
  tablero: {
    salas: 38,
    minutos: 11,
    abre: "08:00",
    cierra: "22:00",
    imputados: [
      "Ivo Saldaña", "Mara Quintero", "Oficina Fin de Mano", "Celia Ortúzar", "Paulo Ristic", "Nahuel Ferrán",
      "Oficina Cuarto Menguante", "Leda Arrúa", "Tomás Ibarlucía", "Rosa Garmendia", "Fermín Achával", "Inés Bocca",
      "Oficina Puente Roto", "Darío Kessler", "Abril Sosa Mena", "Gael Urtubey", "Oficina Hilo Rojo", "Viviana Tolosa",
      "Lucio Barrenechea", "Ema Rinaldi", "Benicio Paz", "Oficina Sal y Cal", "Ofelia Duarte", "Joaquín Lemos"
    ],
    cargos: {
      1: ["Uso de una Singularidad sin patente.", "Venta de un objeto patentado sin licencia."],
      2: ["Intento de entrada al Sector 1 sin pase.", "Pase de The Hand adulterado."],
      3: ["Contrato roto entre el Sector 5 y el 8.", "Contrato sin registrar.", "Firma con licencia suspendida.", "Contrato entregado fuera de plazo."],
      4: ["Piezas de ruina sin declarar.", "Excavación en zona sellada.", "Venta de material de ruina."],
      5: ["Repitió una versión no oficial de La Fuga.", "Impresión de hojas sobre La Fuga.", "Canción con letra no autorizada sobre La Fuga."],
      7: ["Portación sin permiso.", "Compra de balas sin licencia.", "Disparo en zona habitada.", "Taller sin licencia de fabricación."]
    },
    sentencias: [
      "Multa de 20.000 ahn", "Multa de 60.000 ahn", "Multa de 150.000 ahn", "Suspensión de licencia 30 días",
      "Suspensión de licencia 90 días", "Decomiso", "1 año", "2 años", "Absuelto", "Pecado anotado"
    ],
    testigos: "Presentarse en planta 2 con la citación y documento. El testigo que no llega en 4 minutos se registra como ausente. Faltar a una citación suma un pecado.",
    familiares: "Las sentencias se retiran en ventanilla 6, impresas. No se informa por teléfono. Visitas a detenidos: martes y viernes, con turno del Registro.",
    marquesina: [
      "CADA NORMA ROTA ES UN PECADO", "CON 5 PECADOS TE BUSCA EL ALGUACIL", "CON 8 VA EL FISCAL",
      "EL DEPÓSITO DE ARMAS DE PLANTA 0 NO GUARDA MUNICIÓN", "LA CUENTA NO PRESCRIBE",
      "FALTAR A UNA CITACIÓN SUMA UN PECADO", "SOLO LITIGA QUIEN FUE JUZGADO", "NO TODO TESTIGO ES EL QUE DICE SER"
    ]
  },

  /* ---------- Requisitorias ----------
     pecados decide quién caza: 1–4 el Abogado, 5+ el Alguacil, 8+ el Fiscal.
     silueta: gorra | pelo | calvo | grupo  (dibujo genérico, sin cara) */
  edicion: 47,
  requisitorias: [
    { causa: "11-0089-02", nombre: "«Tornillo»", sub: "Nombre real sin registrar.", norma: 7, firma: "n7", pecados: 6,
      principal: true, silueta: "gorra",
      hecho: "Visto con constructos sin registro y con armas de fuego sin licencia. Se lo vincula con un grupo llegado del Sector 9.",
      senias: "1,70 m. Brazo de metal sin piel sintética. Quemaduras de soldadura en el cuello. Habla poco con desconocidos.",
      visto: "Sector 11, zona del Canal. Hace 9 días.",
      recompensa: 1800000, condicion: "con vida" },
    { causa: "2-5530-17", nombre: "Nadia Ferro", sub: "«La Contadora»", norma: 3, firma: "n3", pecados: 5, silueta: "pelo",
      hecho: "Licencias de fixer falsas para contratos entre sectores. 31 placas secuestradas.",
      visto: "Sector 8, casino Doble As.", recompensa: 900000 },
    { causa: "2-0071-90", nombre: "Hugo Lerner", sub: "Prófugo del Sector 2", norma: 3, firma: "n3", pecados: 9, silueta: "calvo",
      hecho: "Evasión de prisión de máxima seguridad. Ex fixer grado 4.",
      visto: "Ruta 9, rumbo al Sector 12.", recompensa: 350000 },
    { causa: "10-4418-03", nombre: "Oficina Lámpara Fría", sub: "3 fixers, licencias suspendidas", norma: 7, firma: "n7", pecados: 5, silueta: "grupo",
      hecho: "Portación sin permiso. Disparos en zona habitada.",
      visto: "Sector 10, frontera con el 12.", recompensa: 600000, porCabeza: true },
    { causa: "4-2207-11", nombre: "Ernesto Vial", sub: "Imprentero", norma: 5, firma: "n5", pecados: 3, silueta: "pelo",
      hecho: "Imprime y reparte hojas con otra versión de La Fuga. Citado dos veces; no se presentó.",
      visto: "Sector 4, mercado de los lunes.", recompensa: 120000 },
    { causa: "11-3012-44", nombre: "Grupo del Pozo", sub: "Excavadores", norma: 4, firma: "n4", pecados: 4, silueta: "grupo",
      hecho: "Sacan piezas de una subestación sellada y las venden sin declarar.",
      visto: "Sector 11, de noche, con carros de mano.", recompensa: 200000, porCabeza: true },
    { causa: "12-1180-45", nombre: "Tadeo Brun", sub: "Capturado", norma: 3, firma: "n3", pecados: 8, silueta: "calvo",
      hecho: "Evasión de condena.", capturado: "Capturado · oficina local del S12" }
  ],
  denuncia: {
    linea: "2-000-2",
    aviso: "Las recompensas se pagan en la oficina del Registro de cualquier sector, contra entrega o contra datos que lleven a la captura.",
    regla: "Quien rompe una Norma para cobrarla suma un pecado.",
    muerto: "Entregado sin vida, la recompensa baja a la mitad."
  }
};
