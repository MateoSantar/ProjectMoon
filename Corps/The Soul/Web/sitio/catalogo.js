/*
  THE SOUL · CATÁLOGO DE PRESERVADORES · contenido editable
  ---------------------------------------------------------
  Todo lo que se lee en el sitio sale de acá. Precios en ahn, plazos en días.
  «hoy» es el día del año 7 d.F. que muestra el sitio (cambialo entre sesiones).
  Material para jugadores: nada de lore oculto acá adentro. Lo secreto vive en
  ../secretos/ y se sella con sellar.py.
*/

window.SOUL = {
  hoy: 233,
  temporada: "Temporada 7 d.F.",
  oficina: "Oficina de Envíos · Catedral del Último Aliento · Nido del Sector 7",
  registro: "Registro de Comercio de La Cabeza · 7-0003",
  lema: "El alma es un mero recurso.",

  // Ventanilla de apoderados. Cierra de noche y durante la Procesión del Silencio (jueves).
  ventanilla: { abre: "06:00", cierra: "22:00", procesion: { dia: 4, desde: "22:00", hasta: "01:30" }, fila: 31 },

  modelos: [
    {
      id: "votivo", nombre: "Votivo", codigo: "V-1", precio: 38000, sellado: 3,
      tapa: "#9aa39f", niebla: 0.35, sello: "#e8e4da", empana: false,
      bajada: "El Preservador de todos. Se sella por lote, sin familia presente, y se despacha en tres días.",
      ficha: [["Vidrio", "simple, 2 mm"], ["Tapa", "estaño"], ["Cierre", "cera blanca prensada"], ["Sellado", "por lote, sin familia"], ["Identificación", "número de lote en la base"], ["Plazo de sellado", "3 días"]],
      incluye: ["Funda de papel", "Tarjeta con el nombre, escrita a mano"],
      nota: "Los Votivos no llevan asiento en el Libro de la Catedral. Se identifican por el número de lote grabado en la base.",
      familiaPresente: false,
    },
    {
      id: "familiar", nombre: "Familiar", codigo: "F-2", precio: 140000, sellado: 9,
      tapa: "#c7ccd0", niebla: 0.6, sello: "#ffffff", empana: true,
      bajada: "El que se ve en los estantes del Nido. La familia está presente cuando el oficiante toma el aliento.",
      ficha: [["Vidrio", "doble, 4 mm"], ["Tapa", "plata"], ["Cierre", "cera blanca con el nombre"], ["Sellado", "con la familia presente"], ["Identificación", "asiento en el Libro de la Catedral"], ["Plazo de sellado", "9 días"]],
      incluye: ["Estante de nogal para la entrada de la casa", "Funda de lana", "Copia del asiento, firmada por el oficiante"],
      nota: "El número de asiento va grabado en la base. Con ese número se consulta el Libro.",
      familiaPresente: true,
    },
    {
      id: "catedral", nombre: "Catedral", codigo: "C-3", precio: 1200000, sellado: 40,
      tapa: "#2f4a42", niebla: 0.82, sello: "#ffffff", empana: true,
      bajada: "Vidrio de la Catedral y un lugar en el Atrio de los Nombres por cincuenta años. Hay lista de espera.",
      ficha: [["Vidrio", "de la Catedral, 6 mm"], ["Tapa", "plata oscurecida"], ["Anillo", "plata, nombre grabado"], ["Sellado", "con la familia y dos oficiantes"], ["Lugar", "Atrio de los Nombres, 50 años"], ["Plazo de sellado", "lista de espera, unos 40 días"]],
      incluye: ["Lugar en el Atrio de los Nombres", "Lectura del nombre en la Procesión del Silencio", "Copia del asiento con sello de la Catedral"],
      nota: "A los cincuenta años la familia renueva el lugar o retira el Preservador. Lo que no se retira pasa a la Catedral.",
      familiaPresente: true,
    },
  ],

  extras: [
    { id: "lana", nombre: "Funda de lana para el viaje", precio: 6000, gratisCon: ["familiar", "catedral"] },
    { id: "nogal", nombre: "Estante de nogal", precio: 22000, gratisCon: ["familiar"] },
    { id: "cera2", nombre: "Segunda capa de cera", precio: 3500 },
    { id: "fecha", nombre: "Fecha grabada junto al nombre", precio: 2000 },
  ],
  apoderado: 18000,       // recargo por sellar sin la familia presente (Familiar y Catedral)
  retiroProtesis: 15000,  // las prótesis de combate se retiran antes del sellado

  // WARP Train desde la estación del Sector 7. Sin "dias" = sin envío.
  destinos: [
    { sector: 7, dias: 0, costo: 0, punto: "Retiro en la Catedral, ventanilla 2" },
    { sector: 4, dias: 2, costo: 4000, punto: "Estación del Nido 4, depósito 12" },
    { sector: 5, dias: 2, costo: 4000, punto: "Estación del Nido 5, andén de carga" },
    { sector: 6, dias: 1, costo: 3000, punto: "Estación del Nido 6, guardaequipajes" },
    { sector: 8, dias: 3, costo: 6500, punto: "Estación del Nido 8, casilla de apoderados" },
    { sector: 9, motivo: "No despachamos vidrio a un sector que reemplaza a su gente por máquinas." },
    { sector: 10, dias: 3, costo: 7000, punto: "Estación del Nido 10. Se abre frente al inspector de Nails & Hammer." },
    { sector: 11, dias: 4, costo: 9000, punto: "Mercado del Canal, puesto 31. Va con custodia desde el día 230." },
    { sector: 12, dias: 6, costo: 12000, punto: "Estación de la Ruta 9, casilla 4" },
    { sector: 0, nombre: "Las Afueras", motivo: "Fuera de La Cabeza no hay quien firme la entrega." },
  ],
  // Sectores 1 a 3: despacho solo por la ventanilla de La Cabeza; el sitio no da detalles.

  avisos: [
    { dia: 231, titulo: "Retiro de Votivos de la serie de otoño", texto: "Los Votivos de los lotes 7-03xx y 7-04xx se cambian sin cargo por un Familiar en la ventanilla 3. Traiga el vidrio sin abrir. No hace falta explicar el motivo." },
    { dia: 230, titulo: "Custodia para el Sector 11", texto: "Desde hoy los envíos al Mercado del Canal viajan con un guardia de la Catedral. El recargo no cambia. Se registraron dos cajas abiertas en el puesto 31." },
    { dia: 228, titulo: "Talleres de artífices", texto: "La Oficina no despacha a nombre de talleres de artífices de ningún sector. Tampoco a personas que compren para ellos." },
    { dia: 224, titulo: "Procesión del Silencio", texto: "Los jueves la ventanilla cierra a las 22:00 y vuelve a atender a las 01:30, cuando suena la última campana." },
  ],

  pasos: [
    "Pida turno en la ventanilla de apoderados o desde esta página. La fila de las familias del Nido empieza antes del amanecer.",
    "El difunto llega a la Catedral antes de las 72 horas. Pasado ese plazo no hay aliento que tomar.",
    "Un oficiante toma el último aliento. La familia espera en silencio en la nave lateral.",
    "Se lacra el vidrio y se anota en el Libro de la Catedral. El número de asiento se graba en la base.",
  ],

  // Asientos públicos del Libro de la Catedral (se consultan en #/libro).
  libro: [
    { asiento: "7-112-0583", nombre: "Aurelio Brandt", modelo: "Familiar", dia: 201, nota: "Vidriero. Estante en la casa de la calle de los Sopladores." },
    { asiento: "7-112-0584", nombre: "Mirta Saenz", modelo: "Familiar", dia: 201, nota: "Partera. Sellado con siete familiares presentes." },
    { asiento: "7-109-0311", nombre: "Rosa Etcheverry", modelo: "Catedral", dia: 174, nota: "Maestra. Atrio de los Nombres, nicho 88." },
    { asiento: "7-115-0027", nombre: "Hanne Volk", modelo: "Familiar", dia: 219, nota: "Cerera. Despachado al Sector 6." },
    { asiento: "6-098-1140", nombre: "Teodoro Lucas", modelo: "Familiar", dia: 340, nota: "Guardia de muralla. Retirado por la familia." },
    { asiento: "7-116-0102", nombre: "Leda Ost", modelo: "Catedral", dia: 226, nota: "Copista. En lista para el Atrio." },
    { asiento: "7-114-0450", nombre: "Ivo Marchand", modelo: "Familiar", dia: 212, nota: "Comerciante del Sector 11. Despachado al Mercado del Canal, puesto 31." },
  ],

  recompra: {
    sello: [["nido", "Sello del Nido, con asiento", 0.6], ["otro", "Sello de otro sector", 0.25], ["sin", "Sin sello o cera rota", 0.05]],
    estado: [["intacto", "Intacto", 1], ["rayado", "Rayado", 0.8], ["fisura", "Con fisura", 0.3]],
    // Alientos que la Catedral paga aparte, además de la tasación del vidrio.
    interes: [
      ["Fixer con licencia del Registro, cualquier grado", "+ 40.000 ahn por grado por encima del 9"],
      ["Persona que sobrevivió a un incidente del Registro de La Cabeza", "a convenir, en persona"],
      ["Persona que nunca tuvo prótesis", "+ 15 %"],
      ["Menor de doce años", "no se recompra"],
    ],
  },

  preguntas: [
    ["¿Por qué se empaña el vidrio?", "Un Preservador sellado guarda calor. Si se lo sostiene un rato, se empaña desde adentro. Es la forma más simple de saber que no está vacío."],
    ["¿Dónde está el número de asiento?", "Grabado en la base. Los Votivos llevan número de lote en lugar de asiento."],
    ["¿Puedo abrir el Preservador?", "No. Un vidrio abierto pierde lo que guarda y no se recompra."],
    ["¿Venden a constructos?", "No. Tampoco a sus apoderados ni a talleres que los fabrican o los reparan."],
    ["Tengo prótesis. ¿Puedo retirar en la Catedral?", "Sí, cubierta con tela blanca. Las de combate no entran al salón de entrega: espere en la galería y se lo alcanzamos."],
  ],

  testimonios: [
    ["Lo tengo en el estante de la entrada. Cuando llego, lo saludo. El vidrio se empaña un poco.", "Irma Castell · Distrito 4-9 · cliente desde el año 3"],
    ["Mandé a mi padre en Familiar por WARP. Llegó con la cera entera. El guardia del andén se sacó el sombrero.", "Benno Faraldo · Sector 5"],
  ],

  normas: [
    "No vendemos a constructos ni a sus apoderados.",
    "Las prótesis de combate no entran al salón de entrega.",
    "En la Catedral se habla en voz baja.",
    "Un Preservador abierto no se cambia ni se recompra.",
  ],
};
