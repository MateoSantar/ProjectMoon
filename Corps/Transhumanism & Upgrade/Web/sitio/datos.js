/*
  PROGRAMA DE MEJORA · Transhumanism & Upgrade · contenido editable
  -----------------------------------------------------------------
  Todo el texto del sitio sale de acá. Se puede editar sin tocar app.js.
  - Montos en ahn por mes. Carne en puntos de 100 (lo que la pieza retira).
  - «requiere» usa los códigos de otras series (o «tres» = tres series cualquiera).
  - Material para jugadores: nada de lore oculto acá adentro. Lo secreto va en
    ../secretos/ y se sella con secretos/sellar.py.
*/

window.TYU = {
  portal: {
    ciclo: 7,
    anio: "Año 7 d.F.",
    lema: "La carne humana es debilidad.",
    cadencia: 112,              // pasos por minuto de la marcha (el pulso del encabezado)
    salarioBase: 38000,
    plazasM5: { total: 40, quedan: 31 },
    horario: "06:00 a 22:00",
    direccion: "Distrito 9-1 · Cuartel Central de Mejora · entrada por la puerta sur, salida por la puerta norte",
  },

  cifras: [
    { valor: "+38 %", texto: "salario promedio por mejora" },
    { valor: "11 días", texto: "recuperación media en el cuartel" },
    { valor: "0,8 %", texto: "rechazos en el ciclo 6" },
    { valor: "14", texto: "boxes de instalación, de a una persona" },
  ],

  marquesina: [
    "Alistamiento abierto · ciclo 7",
    "Plazas M-5 restantes: {quedan} de {total}",
    "Desfile del día 112 · Avenida del Cuartel · 07:00",
    "Puerta norte: salida de 06:00 a 23:00",
    "Las piezas del Programa no se venden. Se devuelven.",
  ],

  /* ---------- la escalera ---------- */
  series: [
    {
      cod: "V-1", nombre: "Vigía", zona: ["ojo"], carne: 1, salario: 9000, dias: 4,
      requiere: [], servicio: "6 meses de servicio",
      reemplaza: "El ojo derecho.",
      ficha: [
        "Óptica de campo con visión en penumbra a 60 metros.",
        "Lee códigos de serie a 12 metros. Sirve para pasar lista sin hablar.",
        "Se calibra con la marcha: el foco se ajusta al paso 112.",
      ],
      contra: ["Migrañas las dos primeras semanas.", "No llorar durante la recuperación: empaña la óptica."],
      original: "El ojo retirado se incinera en el cuartel.",
      panol: 8000,
    },
    {
      cod: "B-2", nombre: "Brazo de Carga", zona: ["brazoD", "brazoI"], carne: 6, salario: 14000, dias: 9,
      requiere: ["V-1"], servicio: "Se instala de a un brazo",
      reemplaza: "El antebrazo y la mano, desde el codo. Se puede pedir uno o los dos.",
      ficha: [
        "Hidráulico. Levanta 180 kg con un brazo.",
        "Agarre regulable en cinco posiciones. La quinta no suelta.",
        "Se acopla al hombro original con tres anclajes.",
      ],
      contra: ["Sin tacto fino: el Programa no recomienda instrumentos musicales.", "Dolor fantasma en la mano durante 40 días."],
      original: "El antebrazo retirado se incinera en el cuartel.",
      panol: 25000,
    },
    {
      cod: "L-2", nombre: "Larguero", zona: ["piernas"], carne: 22, salario: 16000, dias: 14,
      requiere: ["B-2"], servicio: "Las dos piernas juntas",
      reemplaza: "Las dos piernas, desde la cadera.",
      ficha: [
        "Marcha de 60 km sin descanso, a paso 112.",
        "Amortiguación para saltos de 4 metros.",
        "Talla única: la altura de la unidad pasa a 1,84 m.",
      ],
      contra: ["La unidad se tiene que volver a medir el uniforme.", "Las primeras noches se siguen sintiendo los pies."],
      original: "Las piernas retiradas se incineran en el cuartel.",
      panol: 30000,
    },
    {
      cod: "C-3", nombre: "Columna", zona: ["columna"], carne: 7, salario: 18000, dias: 16,
      requiere: ["B-2"], servicio: "B-2 previa",
      reemplaza: "Las vértebras, de la nuca a la cintura.",
      ficha: [
        "Marchas de 40 km con equipo completo.",
        "Carga en la espalda: 90 kg sin pérdida de paso.",
        "La unidad ya no se agacha: se arrodilla.",
      ],
      contra: ["No se duerme boca arriba.", "Rechazo en el 2 % de los casos (ver reglamento 9-R)."],
      original: "Las vértebras retiradas se incineran en el cuartel.",
      panol: 22000,
    },
    {
      cod: "T-3", nombre: "Fuelle", zona: ["torax"], carne: 12, salario: 20000, dias: 18,
      requiere: ["C-3"], servicio: "C-3 previa",
      reemplaza: "Los pulmones y la caja torácica.",
      ficha: [
        "Filtro de humo y gas para 9 horas.",
        "Respira bajo el agua durante 20 minutos.",
        "La voz baja medio tono. No se nota al marchar.",
      ],
      contra: ["No se canta en los desfiles: se marca el paso.", "El corazón queda. Se revisa cada 90 días."],
      original: "El tejido retirado se incinera en el cuartel.",
      panol: 40000,
    },
    {
      cod: "N-4", nombre: "Nuca", zona: ["nuca"], carne: 2, salario: 26000, dias: 12,
      requiere: ["tres"], servicio: "Tres series previas",
      reemplaza: "Nada. Se agrega un receptor bajo el código de barras.",
      ficha: [
        "Recibe órdenes en Binario de Guerra directo al oído interno.",
        "La unidad oye la marcha aunque no suene.",
        "Las órdenes llegan antes que la duda.",
      ],
      contra: ["Algunas unidades dejan de reconocer a su familia durante 30 días.", "El receptor no se apaga. No se pide."],
      original: "No se retira tejido.",
      panol: 12000,
    },
    {
      cod: "M-5", nombre: "Conversión", zona: ["todo"], carne: 100, salario: 60000, dias: null,
      requiere: ["N-4"], servicio: "Aprobación del comando",
      reemplaza: "Todo lo que queda.",
      ficha: [
        "Pasaje completo a forjado. Registro ante Black Judge incluido.",
        "Se conserva el código de barras: pasa a la placa del pecho.",
        "Plazas del ciclo 7: {quedan} de {total}.",
      ],
      contra: ["Sin fecha de alta: la unidad sale cuando el comando la necesita.", "La familia recibe la placa civil y un aviso."],
      original: "Lo retirado se incinera en el cuartel. El nombre civil queda en el archivo.",
      panol: 0,
    },
  ],

  discontinuadas: [
    { cod: "P", nombre: "Serie P", nota: "Discontinuada en el año 6. Consulta restringida." },
  ],

  /* ---------- portada ---------- */
  comunicados: [
    {
      fecha: "Día 318", tipo: "Alistamiento", titulo: "Quedan 31 plazas de Conversión en el ciclo 7",
      cuerpo: "Las plazas M-5 se asignan por orden del comando, no por orden de llegada. Las unidades con N-4 instalado pueden pedir evaluación en el box 14, los martes de 06:00 a 09:00.",
    },
    {
      fecha: "Día 316", tipo: "Comunicado", titulo: "Sobre los hechos en el Sector 11",
      cuerpo: "Un grupo con piezas del Programa cobra protección en las cuadras del sur del Sector 11. Ese grupo no pertenece a Transhumanism & Upgrade ni actúa en su nombre. Las piezas sí son del Programa. Quien las recupere cobra la devolución (ver Reglamento).",
    },
    {
      fecha: "Día 315", tipo: "Contrato abierto", titulo: "Recuperación de equipo de unidades dadas de baja",
      cuerpo: "Unidades dadas de baja que no ingresaron al Depósito 9-D. Se paga desde 400.000 ahn por equipo completo. Oficinas de grado 7 o superior. Oficinas clasificadas como Plaga Urbana: abstenerse.",
    },
    {
      fecha: "Día 312", tipo: "Mercado de Repuestos", titulo: "Decomiso de piezas con número del Programa",
      cuerpo: "Toda pieza con número de serie del Programa que se venda fuera del cuartel se decomisa. El vendedor paga la pieza al precio de lista. El comprador la entrega en la puerta sur.",
    },
    {
      fecha: "Día 309", tipo: "Ceremonial", titulo: "Desfile del día de alistamiento",
      cuerpo: "Día 112 del año 8, Avenida del Cuartel, 07:00. Paso 112. Las familias miran desde la vereda norte. Las unidades en recuperación desfilan en camilla.",
    },
  ],

  testimonios: [
    { texto: "Entré con diecinueve años y dos brazos de carne. Hoy cobro el triple y no me canso.", firma: "T9-2210-004 · sargento · V-1, B-2, C-3" },
    { texto: "Mi vieja me pregunta si me duele. Le digo que no. Es verdad.", firma: "T9-1873-310 · cabo · V-1, B-2, L-2, C-3, N-4" },
    { texto: "La marcha la oigo hasta dormido. Ayuda.", firma: "T9-0912-066 · soldado · V-1, N-4" },
  ],

  /* ---------- reglamento ---------- */
  reglamento: {
    "9-A": {
      titulo: "Reglamento 9-A · Alistamiento",
      items: [
        "Dieciséis años cumplidos. La fecha de alistamiento pasa a ser tu cumpleaños.",
        "El primer día se tatúa el código de barras en la nuca. El número es tuyo hasta la baja.",
        "El apellido civil queda en el archivo. En el cuartel se usa el número.",
        "Las mejoras son propiedad del Programa durante el servicio y después.",
        "Se entra al box de a uno. Se sale por la puerta norte.",
        "Armería con licencia de La Cabeza Nº 9-004. Ningún enlistado porta fuego sin permiso de Black Judge.",
      ],
    },
    "9-R": {
      titulo: "Reglamento 9-R · Reasignación",
      items: [
        "La unidad que deja de servir pasa al Depósito de Bajas 9-D para su reasignación.",
        "Las mejoras vuelven al pañol. La unidad conserva la placa.",
        "La unidad en reasignación no recibe visitas ni correspondencia.",
        "La reasignación no tiene plazo.",
        "La unidad que deja el depósito sin orden figura como material extraviado.",
        "En los documentos del Programa no se escribe «morir». Se escribe «dado de baja».",
      ],
    },
  },

  costumbres: [
    "El cumpleaños que se festeja es el día de alistamiento.",
    "Los desfiles se marchan a paso 112. Todo chico del sector sabe tararear la marcha.",
    "Al cruzarse, dos enlistados se dicen el número, no el nombre.",
    "Nadie dice «morir». Se dice «dado de baja».",
  ],

  devoluciones: [
    { pieza: "Ojo V-1", monto: 8000 },
    { pieza: "Brazo B-2 (cada uno)", monto: 25000 },
    { pieza: "Piernas L-2 (el par)", monto: 30000 },
    { pieza: "Columna C-3", monto: 22000 },
    { pieza: "Fuelle T-3", monto: 40000 },
    { pieza: "Receptor N-4", monto: 12000 },
    { pieza: "Unidad M-5 entera", monto: null },
  ],
  devolucionNota: "Se paga en la puerta sur del Cuartel Central, en efectivo. Hay que declarar dónde se obtuvo la pieza. Las piezas de unidades en servicio se consideran robadas.",

  /* ---------- familias ---------- */
  familias: [
    { p: "¿Cómo sé dónde está mi hijo?", r: "Con su número, en la consulta de esta página. El nombre civil no se usa en el cuartel." },
    { p: "¿Puedo visitarlo en el Depósito 9-D?", r: "No. Las unidades en reasignación no reciben visitas." },
    { p: "¿Me devuelven sus cosas?", r: "La placa civil, si la baja es definitiva. El uniforme y las mejoras quedan en el pañol." },
    { p: "¿Puedo pedir que no lo conviertan?", r: "La Conversión la aprueba el comando. La familia no es parte del trámite." },
    { p: "Volvió de licencia y no me reconoce.", r: "Es un efecto conocido del N-4. Pasa en 30 días. Si no pasa, pedí turno de revisión en el box 1." },
    { p: "Se escapó del depósito y vino a casa.", r: "Avisá en la puerta sur. Esconder material del Programa se paga con salario de la familia." },
  ],

  // Unidades con respuesta fija en la consulta (el resto se calcula por número).
  unidades: {
    "T9-2210-004": { estado: "En servicio", detalle: "Unidad 9 · Llanura 9-C · sargento", mejoras: "V-1, B-2, C-3" },
    "T9-1873-310": { estado: "En servicio", detalle: "Unidad 31 · Llanura 9-C · cabo", mejoras: "V-1, B-2, L-2, C-3, N-4" },
    "T9-0447-221": { estado: "En reasignación", detalle: "Depósito de Bajas 9-D · ingresó por fuga, recapturado en el 9-14", mejoras: "V-1, B-2, C-3, N-4 (en el pañol)" },
  },

  /* ---------- simulador «¿Cuánto cobrarías?» ---------- */
  // Frases según la carne que queda (se usa la primera cuyo «hasta» sea mayor o igual).
  simulador: {
    frases: [
      { hasta: 0, texto: "Conversión completa. El nombre civil queda en el archivo. Ya no hace falta." },
      { hasta: 45, texto: "Cobrás más que un capataz de fábrica del Sector 9. Tu familia te va a ver en el desfile." },
      { hasta: 70, texto: "Ya pasaste la mitad del Programa. La marcha se oye mejor desde acá." },
      { hasta: 95, texto: "Buen comienzo. Las unidades con dos mejoras ascienden el doble de rápido." },
      { hasta: 100, texto: "Carne entera. Salario base. Tocá una parte del cuerpo para ver cuánto vale." },
    ],
    comparacion: "Un estibador de los Callejones del 9 cobra 22.000 ahn por mes.",
  },

  /* ---------- turnos ---------- */
  turnos: {
    dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
    desde: "06:00", hasta: "21:20", cadaMinutos: 40,
    boxes: 14,
    instrucciones: [
      "Ayuno desde las 22:00 del día anterior.",
      "Traé la placa. Sin placa no se entra.",
      "Se entra de a uno por la puerta sur. Los acompañantes esperan en el patio 2 hasta las 22:00.",
      "Al terminar se sale por la puerta norte. No se vuelve a la sala de espera.",
    ],
  },
};
