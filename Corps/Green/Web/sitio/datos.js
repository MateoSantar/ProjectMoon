/*
  PORTAL DE LA SEDE · contenido editable
  --------------------------------------
  Todo lo que se lee en el sitio de Green sale de acá.

  Correcciones a fibrón, dentro de cualquier texto:
    {{texto oficial|corrección}}  tacha el texto oficial y escribe la corrección encima
    {{|nota}}                     solo una nota a mano, sin tachar nada
  Las correcciones aparecen de a una cuando se abre la página.

  Organigrama: cada «ritmo» segundos alguien pierde un cargo y otro lo agarra.
  Todos los teléfonos ven lo mismo a la misma hora (sale del reloj, no del azar).

  Material para jugadores: nada de lore oculto acá adentro.
*/

window.GREEN = {
  sede: {
    lema: "Donde todo vuelve a crecer.",
    reestructuracion: 364,          // número de la reestructuración vigente
    desde: "martes 16:40",
    sesion: 2551,                   // sesión de directorio en curso
    sesionDesde: "lunes 06:00",     // para calcular «hora N de sesión»
    ritmo: 240,                     // segundos entre cambios de cargo (?ritmo=20 para probar)
    aviso: "Lo que diga este sitio sobre cargos puede haber cambiado mientras lo leés.",
  },

  secciones: [
    { id: "", nombre: "Inicio" },
    { id: "directorio", nombre: "Directorio" },
    { id: "contratos", nombre: "Contratos" },
    { id: "cargos", nombre: "Cargos" },
    { id: "ruinas", nombre: "Ruinas y cuevas" },
  ],

  hero: {
    titulo: "Una corporación {{seria.|casi.}}",
    bajada: "Green administra el Sector 12 desde el año 0 d.F.: 41 aldeas, campo hasta donde da la vista y más ruinas de las que nadie contó.",
  },

  cifras: [
    { n: "11.208", texto: "cargos vigentes", corr: "11.209 si pedís uno" },
    { n: "63", texto: "directores (a las 9:00)" },
    { n: "212", texto: "ruinas abiertas a exploración", corr: "211, se cayó una" },
    { n: "auto", texto: "contratos con otras corps · cumplidos" },
  ],

  /* ---------- directorio ---------- */
  // Cargos del organigrama. «fijo: true» = nunca cambia de mano. «nota» = siempre; «notaVacante» = solo mientras está vacante.
  // «tapado» = parte del nombre que se muestra tachada con cinta negra.
  puestos: [
    { cargo: "Presidencia", titular: "Tobo", presi: true },
    { cargo: "Vicegerencia de Zanahorias", titular: "Pila Raspa" },
    { cargo: "Dirección de Ruinas del Norte", titular: "Ñaco", nota: "no hay ruinas en el norte" },
    { cargo: "Secretaría del Secretario", titular: "Mopi" },
    { cargo: "Seguridad de una puerta", titular: "Grell", nota: "la del galpón 4" },
    { cargo: "Encargado de Memos", titular: "", notaVacante: "vacante desde el jueves" },
    { cargo: "Cosecha y Fiestas", titular: "Durga" },
    { cargo: "Relaciones con otras corps", titular: "Bruga Tresdientes" },
    { cargo: "Tractores (con y sin cañón)", titular: "Zub" },
    { cargo: "Alquileres de la Ruta Vieja", titular: "Tía Nerra" },
    { cargo: "Sogas y Escaleras", titular: "Kipo" },
    { cargo: "Gerencia del", tapado: "▓▓▓▓▓▓", cola: "Giro", titular: "", fijo: true, nota: "no se reparte" },
  ],
  // Gente que anda por La Sede esperando un cargo.
  aspirantes: ["Bruga Tresdientes", "Tobo", "Durga", "Pip", "Zub", "Mopi", "Grell", "Kipo", "Tía Nerra", "Ñaco", "Pila Raspa", "Ruda Dosmuelas", "Fenk", "Olla", "Garrapata", "Chicho", "Sombrerito", "Lula Mediana"],
  // Por qué cambió un cargo. Se elige uno por cambio.
  motivos: [
    "lo ganó a los gritos",
    "el anterior se calló en una moción",
    "el anterior se fue a dormir",
    "lo ganó en una apuesta",
    "nadie se acuerda por qué",
    "se lo cambió por una bolsa de papa",
    "el anterior se lo regaló a su primo",
    "votación a mano alzada (había pocos)",
    "lo pidió por escrito y nadie supo qué contestar",
    "el anterior salió a buscar el tractor",
  ],

  comunicados: [
    { cuando: "Jueves 06:15", texto: "Tres jóvenes entraron ayer a las Cuevas de Brote. Salieron dos. Hay contrato para traer al tercero, hasta el segundo giro." },
    { cuando: "Miércoles", texto: "Green informa a The Body que el puente de Las Tres Vacas sigue a la venta. Precio a convenir. {{A los gritos, si hace falta.|}}" },
    { cuando: "Martes 09:30", texto: "El tractor del galpón 2 {{fue robado|no fue robado}}. Está prestado a alguien que no lo devuelve. Tiene un cañón." },
    { cuando: "Martes 07:00", texto: "La oficina Light House, de la Ruta Vieja, salió en el WARP con destino al Sector 11. Green les desea suerte y les recuerda que el alquiler se paga {{igual|igual, eh}}." },
    { cuando: "Lunes 14:00", texto: "Se suspende la fiesta de la cosecha hasta que vuelva la comida. {{La comida se perdió.|Se la comieron.}}" },
    { cuando: "Lunes 06:00", texto: "Arranca la Sesión de Directorio 2.551. Se ruega traer agua, voz y algo para sentarse." },
  ],

  /* ---------- contratos ---------- */
  // Bolsa de trabajo para fixers. grado = grado mínimo que pide Green (casi nunca lo revisa).
  bolsa: [
    { id: "tractor", titulo: "Recuperar el tractor del galpón 2", lugar: "Llanura del Molino", paga: "180.000 ahn", grado: 8, estado: "abierto",
      texto: "Lo tiene alguien que no lo devuelve. El tractor tiene un cañón y el que lo tiene lo sabe usar. Acercarse por la izquierda: el cañón no gira para ese lado." },
    { id: "joven", titulo: "Traer al tercer joven de las Cuevas de Brote", lugar: "Cuevas de Brote", paga: "120.000 ahn", grado: 9, estado: "abierto",
      texto: "Entró ayer con dos amigos. Los amigos salieron. Buscar hasta el segundo giro {{y no más|y NO MÁS}}. Green presta soga." },
    { id: "r212", titulo: "Explorar la ruina R-212", lugar: "Colinas de Pasto Alto", paga: "250.000 ahn + 10 % de lo que haya", grado: 7, estado: "abierto",
      texto: "Se hundió el piso con el granizo del lunes. Abajo hay pasillos. Si encuentran una puerta de metal, no la abran hasta que llegue alguien del directorio. Cualquiera." },
    { id: "cosecha", titulo: "Cuidar la cosecha de Aldea Raspa", lugar: "Aldea Raspa", paga: "90.000 ahn + comida", grado: 9, estado: "abierto",
      texto: "Una banda de saqueadores pasa todos los años la semana de la cosecha. Son once. El año pasado eran ocho." },
    { id: "reunion", titulo: "Representar a Green en una reunión con The Body", lugar: "La Sede", paga: "60.000 ahn", grado: 9, estado: "abierto",
      texto: "Hay que venderles el puente de Las Tres Vacas. Requisito: no reírse. El último representante se rió." },
    { id: "firmamos", titulo: "Averiguar qué firmó Green en su último contrato", lugar: "La Sede", paga: "Lo que diga el contrato", grado: 9, estado: "abierto",
      texto: "El papel se mojó. La plata, no. {{|alguien sabe y no lo dice}}" },
    { id: "molino", titulo: "Escoltar la papa del Molino hasta La Sede", lugar: "Ruta Vieja", paga: "40.000 ahn", grado: 9, estado: "tomado",
      texto: "Sin la papa no empieza la fiesta. Tomado por Ruda Dosmuelas y sus primos." },
  ],

  // Contratos de Green con otras corps. estado: cumplido · cobrado · perdido · en eso
  conCorps: [
    { con: "The Body", prometimos: "800 toneladas de papa", estado: "en eso", nota: "van 140" },
    { con: "Lobotomy Corp", prometimos: "Pagar la luz de La Sede", estado: "en eso", nota: "atrasado 4 años" },
    { con: "Azarex", prometimos: "Un torneo de blackjack en La Sede", estado: "perdido", nota: "perdimos el torneo y la mesa" },
    { con: "Nails & Hammer", prometimos: "No dejar pasar a nadie raro", estado: "perdido", nota: "imposible" },
    { con: "Black Knives", prometimos: "Dejar pasar sus camiones por la Ruta Vieja sin mirar adentro", estado: "cumplido", nota: "no miramos" },
    { con: "Third Eye", prometimos: "Prestar una ruina para prácticas de sus alumnos", estado: "cumplido", nota: "la devolvieron con menos paredes" },
    { con: "Transhumanism & Upgrade", prometimos: "Chatarra de prótesis, por kilo", estado: "cobrado", nota: "no entregamos" },
    { con: "The Soul", prometimos: "No usar tractores el día de su culto", estado: "perdido", nota: "el tractor de cañón no pidió permiso" },
    { con: "Black Judge", prometimos: "Llevar al día el padrón de oficinas de la Ruta Vieja", estado: "en eso", nota: "desde el año 3" },
    { con: "Azarex", prometimos: "Devolver la mesa", estado: "cobrado", nota: "la mesa sigue acá" },
    { con: "", prometimos: "", estado: "cobrado", mojado: true, nota: "" },
  ],

  /* ---------- cargos ---------- */
  // El generador arma «inicio + objeto (+ remate)» con el nombre que escriben.
  generador: {
    inicios: ["Vicegerente de", "Subdirector de", "Secretario de", "Jefe de Seguridad de", "Encargado de", "Director de", "Inspector de", "Delegado de", "Coordinador de", "Gerente de", "Asesor de", "Supervisor de"],
    objetos: ["Zanahorias", "una puerta", "Puertas Laterales", "Ruinas del Norte", "Sogas", "Escaleras que no llegan", "Tractores con Cañón", "Papa Temprana", "Tornillos Sueltos", "Fiestas", "Gritos", "Silencios", "Inversores", "Forasteros", "Llaves que no abren nada", "el Galpón 4", "Visitas de otras corps", "el Molino", "Memos Mojados", "Goteras de La Sede", "Bolsas Vacías", "Sillas", "la Ruta Vieja", "Ruinas Ya Saqueadas"],
    remates: ["", "", "", "adjunto", "interino", "durante una tarde", "en disputa", "(segundo turno)", "honorario", "a prueba"],
  },
  // Padrón público para «Consultá un cargo». Se busca por cualquier palabra.
  padron: [
    { cargo: "Vicegerente de Zanahorias", titular: "Pila Raspa", desde: "año 5" },
    { cargo: "Director de Ruinas del Norte", titular: "Ñaco", desde: "cada tanto", nota: "No hay ruinas en el norte." },
    { cargo: "Secretario del Secretario", titular: "Mopi", desde: "ayer" },
    { cargo: "Secretario del Secretario del Secretario", titular: "Mopi", desde: "hoy", nota: "Se lo dio él mismo." },
    { cargo: "Jefe de Seguridad de una puerta", titular: "Grell", desde: "año 2", nota: "La del galpón 4. Las otras puertas no son su problema." },
    { cargo: "Encargado de Memos", titular: "", desde: "", nota: "Vacante. Se paga en papa." },
    { cargo: "Presidente", titular: "Tobo", desde: "miércoles 14:10", nota: "Antes: Bruga Tresdientes, 3 días." },
    { cargo: "Presidente durante una tarde", titular: "", desde: "", nota: "Se reparte una vez por mes. Lo reclaman igual." },
    { cargo: "Subdirector de Puertas Laterales", titular: "Fenk", desde: "11:52" },
    { cargo: "Gerente de Sogas", titular: "Kipo", desde: "año 6", nota: "Presta soga para las Cuevas de Brote. Hasta el segundo giro alcanza." },
    { cargo: "Encargado de Alquileres de la Ruta Vieja", titular: "Tía Nerra", desde: "año 1", nota: "Cobra en persona. Llega igual aunque cierres." },
    { cargo: "Director de Tractores", titular: "Zub", desde: "año 4", nota: "Le falta un tractor." },
    { cargo: "Delegado ante Black Judge", titular: "", desde: "", nota: "Vacante desde que vinieron a preguntar." },
    { cargo: "Gerencia del ▓▓▓▓▓▓ Giro", titular: "", desde: "año 0", nota: "No se reparte. Consultas sobre este cargo: no se atienden." },
  ],

  /* ---------- ruinas y cuevas ---------- */
  ruinas: [
    { cod: "R-071", nombre: "El Silo Torcido", estado: "saqueada", nota: "Quedan palomas." },
    { cod: "R-188", nombre: "Galpones del Molino", estado: "abierta", nota: "2 grupos adentro desde el martes." },
    { cod: "R-212", nombre: "Sin nombre todavía", estado: "nueva", nota: "Se hundió el piso con el granizo del lunes. Hay pasillos abajo. Contrato en La Sede." },
    { cod: "R-044", nombre: "La Escuela Partida", estado: "cerrada", nota: "Derrumbe en la entrada este." },
    { cod: "R-130", nombre: "El Estacionamiento de Siete Pisos", estado: "abierta", nota: "Bajan seis. El séptimo, {{nadie|nadie lo encontró}}." },
    { cod: "R-009", nombre: "La Torre de Agua", estado: "saqueada", nota: "Es la primera ruina de todo joven del 12. Ya no hay nada; se va igual." },
  ],
  precios: [
    { que: "Cobre de ruina, kg", ahn: "6.400", tendencia: -1 },
    { que: "Batería de antes, si prende", ahn: "45.000", tendencia: 1, nota: "{{|un comprador del 11 paga 60.000 por cajón}}" },
    { que: "Cable entero, metro", ahn: "900", tendencia: 0 },
    { que: "Placa de máquina, sin quemar", ahn: "12.000", tendencia: 1 },
    { que: "Tornillos, frasco", ahn: "300", tendencia: 0 },
    { que: "Papa, bolsa de 25 kg", ahn: "1.800", tendencia: 1 },
  ],
  cuevas: [
    { giro: "1.er giro", estado: "abierto", texto: "Bien iluminado por los que bajan con antorchas. Hay agua." },
    { giro: "2.º giro", estado: "abierto", texto: "Llevar soga. Hacia el fondo el aire se pone tibio." },
    { giro: "3.er giro", estado: "no se entra", texto: "Los goblins no pasan de acá. Nadie lo votó en contra desde el año 0." },
  ],
  consejos: [
    "Ir a las ruinas es trabajo: avisá en La Sede a cuál vas y cuándo volvés.",
    "Lo que encontrás es tuyo. Green cobra el 10 % {{si se entera|cuando se entera}}.",
    "Si algo de antes de la Fuga prende solo, dejalo prendido y salí.",
    "En las Cuevas de Brote se cuentan los giros en voz alta. El que no cuenta, se pasa.",
  ],

  pie: [
    "Green Corp. · La Sede, Sector 12 · Abierto mientras dure la sesión.",
    "Este sitio lo actualiza el Encargado de Memos (vacante).",
  ],
};
