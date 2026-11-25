/*
  RED DE SUMINISTRO · contenido editable
  --------------------------------------
  Todo lo que se lee en el tablero sale de acá. Después de guardar, alcanza
  con recargar el navegador.

  - sectores: carga base (%) de cada sector; la página la mueve ±4 sola.
    «reservado: true» = no muestra datos (Sectores 1 a 3).
  - apagones: Callejones cortados por mora. «cuadras» = cuántas cuadras tiene;
    «al_dia» = cuántas pagaron (se encienden). «aviso: true» = todavía no cortado.
  - eventos: los primeros salen al abrir; «pool» entra solo, uno cada tanto.
  - cuentas: cuentas conocidas para «Consultá tu cuenta». Cualquier otro
    número válido inventa una cuenta común (siempre la misma para ese número).

  Material para jugadores: nada de lore oculto acá adentro.
*/

window.RED = {
  hoy: "25/11 · año 7 d.F.",
  operador: "legajo 4-01977",

  sectores: [
    { n: 1, corp: "The Hand", corto: "The Hand", reservado: true },
    { n: 2, corp: "Black Judge", corto: "Black Judge", reservado: true },
    { n: 3, corp: "The Mind", corto: "The Mind", reservado: true },
    {
      n: 4, corp: "Lobotomy Corp", corto: "Lobotomy", carga: 88, tarifa: "Nido A · Callejón C",
      partes: [
        "Nido 4 sin cortes desde el año 1 d.F.",
        "Distrito 4-17: anoche se registraron 3 ventanas encendidas. Las familias fueron visitadas. Ordenanza 4-17.",
        "Torre 6 en mantenimiento hasta el 27/11. La reserva la cubre la Torre 3.",
        "Torre 9 (Distrito 4-17): fuera de servicio desde la Segunda Noche, año 4 d.F. Sin tensión. No requiere cuadrilla.",
        "Mercado de Baterías: el túnel de servicio 4-B volvió a tener tomas clandestinas. Se cortó el tramo entero.",
      ],
    },
    {
      n: 5, corp: "The Body", corto: "The Body", carga: 76, tarifa: "Nido B · Callejón C",
      partes: [
        "Los cuarteles del Nido 5 pidieron prioridad de suministro. Concedida hasta el 30/11.",
        "Pico diario de 05:00 a 07:00, con el cambio de guardia.",
      ],
    },
    {
      n: 6, corp: "Third Eye", corto: "Third Eye", carga: 63, tarifa: "Nido B · Callejón B",
      partes: [
        "Consumo estable. La Blue Bible Academy pide aviso con 48 h antes de cualquier corte.",
        "Los exámenes prácticos de 14 a 18 no figuran en la red. Sus luces no las pagamos nosotros.",
      ],
    },
    {
      n: 7, corp: "The Soul", corto: "The Soul", carga: 21, tarifa: "Callejón A",
      partes: [
        "Menor consumo por habitante de la ciudad.",
        "Once distritos rechazaron la conexión este año. Se respetó la decisión. Se levantaron los postes.",
      ],
    },
    {
      n: 8, corp: "Azarex", corto: "Azarex", carga: 96, tarifa: "Nido A+ · Callejón C",
      partes: [
        "Casinos abiertos las 24 h. Pico a las 23:00.",
        "Prioridad comercial vigente: ante falta de reserva, el Sector 8 es el último en cortarse.",
      ],
    },
    {
      n: 9, corp: "Transhumanism & Upgrade", corto: "T&U", carga: 70, tarifa: "Nido B · Callejón C",
      partes: [
        "Barracas Viejas (9-31) en apagón por mora desde el 22/11.",
        "El consumo de los talleres de prótesis bajó un 12 % en dos meses. Motivo no informado.",
      ],
    },
    {
      n: 10, corp: "Nails & Hammer", corto: "Nails & H.", carga: 57, tarifa: "Nido B · Callejón C",
      partes: [
        "El sector no acepta medidores con chip. Lectura a mano, una vez por mes, con escolta.",
        "Las capillas del Nido 10 pagan por adelantado. Nunca tuvieron mora.",
      ],
    },
    {
      n: 11, corp: "Black Knives", corto: "Black Knives", carga: 82, tarifa: "Nido B · Callejón C",
      partes: [
        "Pasaje Cobre (11-08) en apagón por mora desde el 21/11.",
        "Pérdida no técnica en la zona de las Antenas (mercado viejo): solo de noche, +38 % en tres semanas. Cuadrilla en espera del permiso de Black Knives.",
        "14 denuncias por venta de baterías cargadas fuera de red. La compra por cajón subió.",
      ],
    },
    {
      n: 12, corp: "Green", corto: "Green", carga: 33, tarifa: "Rural · Callejón C",
      partes: [
        "Red rural: el 40 % de las cuadras no tiene medidor.",
        "Ruta 9, cuadra 4.100: aviso de corte de cuadra para el 28/11 a las 06:00.",
        "Parador «Bremen», Ruta 9: suministro dado de baja en el año 6 d.F. No reconectar.",
      ],
    },
  ],

  torres: [
    { n: 1, estado: "ok" }, { n: 2, estado: "ok" }, { n: 3, estado: "ok", nota: "cubre a la 6" },
    { n: 4, estado: "ok" }, { n: 5, estado: "ok" }, { n: 6, estado: "mant", nota: "hasta 27/11" },
    { n: 7, estado: "ok" }, { n: 8, estado: "ok" }, { n: 9, estado: "fuera", nota: "4-17" },
  ],

  apagones: [
    { sector: 4, codigo: "4-22", nombre: "Callejón de los Bornes", desde: "19/11 06:15", mora: 1240000, cuadras: 14, al_dia: 9 },
    { sector: 11, codigo: "11-08", nombre: "Pasaje Cobre", desde: "21/11 06:15", mora: 612500, cuadras: 9, al_dia: 4 },
    { sector: 9, codigo: "9-31", nombre: "Barracas Viejas", desde: "22/11 06:15", mora: 2008000, cuadras: 18, al_dia: 6 },
    { sector: 12, codigo: "12-RN9", nombre: "Ruta 9, cuadra 4.100", desde: "28/11 06:00", mora: 47960, cuadras: 11, al_dia: 7, aviso: true },
  ],

  cortes: [
    { sector: 4, cuando: "27/11 · 10:00–14:00", donde: "Distrito 4-03", motivo: "Cambio de transformador" },
    { sector: 6, cuando: "29/11 · 09:00–11:00", donde: "Academia, ala norte", motivo: "Revisión pedida por la Academia" },
    { sector: 8, cuando: "—", donde: "—", motivo: "Sin cortes: prioridad comercial" },
    { sector: 11, cuando: "30/11 · 13:00–17:00", donde: "Calle de los repuestos", motivo: "Reemplazo de medidores dañados" },
    { sector: 12, cuando: "28/11 · 06:00", donde: "Ruta 9, cuadra 4.100", motivo: "Corte de cuadra por mora" },
  ],

  eventos: {
    inicio: [
      ["05:41", "Sector 8 supera el 95 %. Se deriva reserva de la Torre 3."],
      ["04:58", "Robo de línea en el túnel de servicio 4-B. Cuadrilla enviada."],
      ["03:53", "Callejones de los 12 sectores: fin de la restricción nocturna. Alumbrado repuesto."],
      ["02:33", "Callejones: corte de alumbrado público por la Noche. Nidos sin cambios."],
      ["01:12", "Sector 11, zona Antenas: pérdida no técnica, tercera noche seguida."],
    ],
    pool: [
      "Sector 5: cambio de guardia. Carga +6 % en diez minutos.",
      "Callejón de los Bornes: una cuadra pagó. Reconectada.",
      "Sector 7: un distrito pide desconexión. Trámite iniciado.",
      "Torre 3: temperatura de enfriamiento en el límite. Sin acción.",
      "Sector 12: medidor 12-0447 sin lectura remota. Se toma la estimada.",
      "Sector 8: reclamo de un casino por microcorte de 0,4 s.",
      "Sector 10: la escolta de lectura llegó sin el lector. Se reprograma.",
      "Pasaje Cobre: intento de conexión directa al poste. Cortado.",
      "Sector 4, Distrito 4-17: control de ventanas sin novedad.",
      "Sector 9: las Barracas Viejas piden plan de pago. Rechazado.",
      "Sector 11: cajón de baterías decomisado en la estación del WARP. Sin dueño.",
      "Despacho: frecuencia fuera de banda 2 s. Corregida.",
    ],
    senal: "Altoparlantes S4 · emisión fuera de horario · origen: Torre 9 · 00:41 · contenido ████ ███ ██████",
  },

  informe: {
    hoy: {
      fecha: "25/11",
      lineas: [
        "Buenos días, Sector 4. Son las seis.",
        "La red trabajó anoche al 71 % de su capacidad. Ningún Nido tuvo cortes.",
        "Siguen tres Callejones en apagón por mora: los Bornes, Pasaje Cobre y Barracas Viejas. Las cuadras al día no tienen nada que temer.",
        "En el Distrito 4-17 hubo tres ventanas encendidas. Las familias ya fueron visitadas. Les recordamos la Ordenanza 4-17.",
        "La Torre 6 vuelve al servicio el jueves.",
        "Hoy cumplen dieciocho 214 vecinos del sector. Que enciendan la luz que les regalaron al nacer. La Oficina de Ingreso Familiar los espera desde las 06:15.",
        "Entran al turno de las seis 41.200 agentes. Gracias por su turno.",
        "Buenos días.",
      ],
    },
    archivo: [
      { fecha: "24/11", resumen: "Carga 74 %. Robo de línea en el túnel 4-B. 198 luces de nacimiento encendidas. Aviso de corte para Ruta 9, cuadra 4.100 (Sector 12)." },
      { fecha: "23/11", resumen: "Carga 69 %. Barracas Viejas pasa a apagón. Se felicita al Distrito 4-02: un año sin mora." },
      { fecha: "22/11", resumen: "Carga 72 %. La Torre 6 entra en mantenimiento. 231 luces de nacimiento encendidas." },
    ],
  },

  cuentas: {
    "12-0447-319": {
      titular: "Oficina Light House", sector: 12, domicilio: "Ruta 9, cuadra 4.100, lado par",
      estado: "aviso", deuda: 25716, vence: "28/11 · 06:00",
      nota: "Su cuadra figura en la lista de apagones selectivos. Si dos domicilios más no pagan antes del vencimiento, el corte alcanza a los once.",
      consumo: [11,12,10,13,12,14,13,11,12,15,14,13,12,13,14,12,11,13,14,12,13,15,14,13,12,13,26,29,31,30],
      cuadra: { total: 11, al_dia: 7, propia: 3 },
    },
    "11-0812-044": {
      titular: "Repuestos Orlando", sector: 11, domicilio: "Calle de los repuestos",
      estado: "al_dia", deuda: 0, vence: "—",
      nota: "Deuda saldada el 19/11 en ventanilla, estación del WARP 11-Sur. Pagador: no informado. El consumo cayó casi a cero hace cinco días: local sin actividad.",
      consumo: [18,19,17,18,20,19,18,17,19,20,18,19,18,17,19,20,19,18,17,19,18,20,19,18,19,3,2,2,1,2],
      cuadra: { total: 12, al_dia: 12, propia: 5 },
    },
  },
};
