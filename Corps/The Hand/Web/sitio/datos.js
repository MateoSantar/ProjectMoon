/* Tablero de Cumplimiento · datos editables.
   Todo lo que ven los jugadores sale de acá. Montos en millones de ahn (M).
   Estados: "regla", "obs" (observado), "int" (intervenido), "sd" (sin datos), "cab" (La Cabeza). */
window.TABLERO = {
  corte: {
    nombre: "Corte 7-2",
    detalle: "2.º corte del año 7 d.F.",
    cerrado: "día 182",
    publicado: "día 197 · 05:00",
    proximo: "día 273",
    folio: "0197-A",
  },

  // n, posición en la espiral (q, r), corp, estado, % de cumplimiento, cortes anteriores (6-3, 6-4, 7-1, 7-2)
  sectores: [
    {
      n: 1, q: 0, r: 0, corp: "The Hand", corto: "La Cabeza", estado: "cab",
      resumen: "Sede de La Cabeza. Asiento de la Secretaría de Cumplimiento.",
      nota: "Los miembros de La Cabeza se rigen por sus propias actas. No figuran en este tablero.",
    },
    {
      n: 2, q: -1, r: 0, corp: "Black Judge", corto: "La Cabeza", estado: "cab",
      resumen: "Miembro de La Cabeza. Juzga a quien rompe las Normas.",
      nota: "Las intervenciones que ordena este tablero las ejecuta un interventor designado por Black Judge.",
    },
    {
      n: 3, q: 0, r: -1, corp: "The Mind", corto: "La Cabeza", estado: "cab",
      resumen: "Miembro de La Cabeza.",
      nota: "Los datos de este sector son reservados.",
    },
    {
      n: 4, q: 1, r: -1, corp: "Lobotomy Corp", corto: "Lobotomy", estado: "regla", pct: 98, historia: [96, 97, 99, 98],
      resumen: "Cuota de energía entregada: 98,2 % de lo pactado.",
      indicadores: [["Cuota de energía", "98,2 %"], ["Cortes de suministro", "11 · todos informados"], ["Actas del corte", "2"], ["Inspecciones", "4 · sin observaciones"]],
      actas: [
        ["AC-04-0288", "Informe de un corte de suministro en el Distrito 4-9 presentado con 3 días de demora."],
        ["AC-04-0291", "Subestación de reserva sin cartel de riesgo en la entrada norte. Corregido en el acto."],
      ],
      sala: "Turno 4-0388 · atendido día 196",
    },
    {
      n: 5, q: 1, r: 0, corp: "The Body", corto: "The Body", estado: "obs", pct: 81, historia: [88, 85, 84, 81],
      resumen: "3 actas por uso de fuerza fuera de contrato.",
      indicadores: [["Contratos de seguridad declarados", "1.904"], ["Uso de fuerza sin contrato", "3 actas"], ["Heridos de terceros", "17"], ["Inspecciones", "2 · 1 observada"]],
      actas: [
        ["AC-05-0307", "Desalojo de un mercado en el Distrito 5-22 sin contrato firmado. 9 puesteros heridos."],
        ["AC-05-0311", "Personal contratado de El Puño actuó fuera del sector contratado (Sector 6, día 140)."],
        ["AC-05-0314", "Descargo del acta 0307 presentado fuera de plazo."],
      ],
      sala: "Turno 5-0907 · en espera desde hace 17 días",
    },
    {
      n: 6, q: 0, r: 1, corp: "Third Eye", corto: "Third Eye", estado: "regla", pct: 95, historia: [93, 94, 95, 95],
      resumen: "Padrón de alumnos presentado en fecha.",
      indicadores: [["Alumnos en padrón", "38.210"], ["Bajas sin destino", "0"], ["Actas del corte", "1"], ["Inspecciones", "3 · sin observaciones"]],
      actas: [["AC-06-0122", "Práctica de tiro arcano a menos de 200 m de una vivienda. Multa abonada."]],
      sala: "Sin turnos pendientes",
    },
    {
      n: 7, q: -1, r: 1, corp: "The Soul", corto: "The Soul", estado: "obs", pct: 74, historia: [80, 79, 77, 74],
      resumen: "Rechazó 2 inspecciones. No deja entrar a inspectores con prótesis.",
      indicadores: [["Inspecciones pedidas", "3"], ["Inspecciones rechazadas", "2"], ["Constructos destruidos declarados", "61"], ["Actas del corte", "4"]],
      actas: [
        ["AC-07-0450", "Inspección rechazada en la puerta: el inspector lleva un brazo de serie."],
        ["AC-07-0451", "Segunda inspección rechazada por el mismo motivo."],
        ["AC-07-0456", "61 constructos destruidos en vía pública. Declarados, sin dueño registrado."],
        ["AC-07-0460", "Se acepta reprogramar con inspectores sin prótesis. Fecha a definir."],
      ],
      sala: "Turno 7-1250 · en espera desde hace 31 días",
    },
    {
      n: 8, q: -1, r: -1, corp: "Azarex", corto: "Azarex", estado: "regla", pct: 97, historia: [95, 96, 96, 97],
      resumen: "Libros de las mesas auditados sin faltantes.",
      indicadores: [["Mesas habilitadas", "2.776"], ["Contratos cerrados en mesa", "14.090"], ["Faltantes en libros", "0"], ["Actas del corte", "1"]],
      actas: [["AC-08-0090", "Una mesa del Distrito 8-3 operó 6 noches con licencia vencida. Cerrada y vuelta a habilitar."]],
      sala: "Turno 8-0112 · en espera desde hace 6 días",
    },
    {
      n: 9, q: 0, r: -2, corp: "Transhumanism & Upgrade", corto: "T&U", estado: "obs", pct: 69, historia: [84, 80, 75, 69],
      resumen: "Baja de 14 prototipos sin declarar destino.",
      indicadores: [["Prototipos dados de baja", "14"], ["Con destino declarado", "0"], ["Plazo para declarar", "vence día 242"], ["Actas del corte", "3"]],
      actas: [
        ["AC-09-0203", "Baja de 14 prototipos de una misma serie. El formulario de destino llegó en blanco."],
        ["AC-09-0204", "Consultada, la corp responde que «el material dado de baja no tiene destino»."],
        ["AC-09-0209", "Se intima a declarar el destino en 60 días (Res. 7-0408)."],
      ],
      sala: "Turno 9-0034 · en espera desde hace 23 días",
    },
    {
      n: 10, q: 1, r: -2, corp: "Nails & Hammer", corto: "N&H", estado: "int", pct: 41, historia: [62, 55, 50, 41],
      resumen: "Intervenida por 2 purificaciones sin orden de La Cabeza.",
      indicadores: [["Purificaciones con orden", "6"], ["Purificaciones sin orden", "2"], ["Interventor", "designado por Black Judge"], ["Actas del corte", "7"]],
      actas: [
        ["AC-10-0611", "Purificación en el Distrito 10-14 sin orden. 22 personas no figuran en ningún registro posterior."],
        ["AC-10-0612", "Segunda purificación sin orden, Distrito 10-2."],
        ["AC-10-0619", "La corp no entregó la lista de su personal vendado."],
      ],
      sala: "Turno 10-0441 · apelación en espera desde hace 58 días",
    },
    {
      n: 11, q: 2, r: -2, corp: "Black Knives", corto: "Black Knives", estado: "regla", pct: 100, historia: [100, 100, 100, 100],
      resumen: "Presupuesto aprobado sin objeciones.",
      indicadores: [["Presupuesto", "aprobado sin objeciones"], ["Tasa de filo declarada", "11,5 %"], ["Actas del corte", "0"], ["Inspecciones", "1 · archivada"]],
      actas: [],
      sala: "Sin turnos pendientes",
    },
    {
      n: 12, q: 2, r: -1, corp: "Green", corto: "Green", estado: "sd", pct: 59, historia: [64, null, 61, 59],
      resumen: "El 41 % de los distritos no presentó informe.",
      indicadores: [["Distritos que informaron", "59 %"], ["Oficinas de fixers con sede", "4"], ["Rutas cortadas", "Ruta 9, km 212–260"], ["Actas del corte", "2"]],
      actas: [
        ["AC-12-0040", "Informe de 31 distritos sin presentar. Se prorroga 1 corte."],
        ["AC-12-0043", "Parador de la Ruta 9 sigue clausurado. Sin pedido de reapertura."],
      ],
      sala: "Turno 12-0006 · en espera desde hace 44 días",
    },
  ],

  // número, sector (0 = general), tipo, título, texto
  resoluciones: [
    ["7-0433", 0, "Presupuestos", "Presupuestos de las corporaciones menores", "Aprobados sin objeciones."],
    ["7-0430", 0, "Séptima Norma", "Se revoca la licencia de fabricación de un taller", "Fabricó fuera de los Lineamientos de fuego. El taller queda cerrado. Sus titulares ya no figuran en el Registro."],
    ["7-0427", 12, "Registro", "La oficina Light House conserva la clasificación «Plaga Urbana»", "Sede única en el Sector 12. Las demás sedes siguen dadas de baja."],
    ["7-0424", 7, "Inspección", "Se reprograma la inspección de The Soul", "Con inspectores sin prótesis. Fecha a definir por la Secretaría."],
    ["7-0419", 10, "Intervención", "Nails & Hammer queda bajo intervención", "Dos purificaciones sin orden de La Cabeza. Black Judge designa interventor. La corp puede apelar con turno en el perímetro."],
    ["7-0416", 4, "Cuotas", "Cuota de energía del próximo corte: +3 %", "Lobotomy Corp entrega 3 % más a la red. El precio para los sectores no cambia."],
    ["7-0412", 0, "Perímetro", "Se extiende el perímetro de las ruinas centrales 40 km", "Los vecinos alcanzados fueron reubicados. Los reclamos se reciben en la Oficina de Pases."],
    ["7-0408", 9, "Intimación", "Transhumanism & Upgrade debe declarar el destino de 14 prototipos", "Plazo: 60 días desde la notificación. Vence el día 242."],
    ["7-0405", 0, "Cuarta Norma", "Objetos extraídos de las ruinas de E Corp", "Se declararon 3.112 objetos en el corte. La Cabeza retiene 9. Los demás se devuelven a quien los declaró."],
    ["7-0401", 8, "Licencias", "Se renuevan las licencias de mesas de Azarex", "2.776 mesas por 4 cortes."],
    ["7-0398", 12, "Prórroga", "Green presenta sus informes con un corte de atraso", "Si en el corte 7-3 falta más del 30 %, el sector pasa a intervención."],
    ["7-0391", 5, "Apercibimiento", "The Body recibe apercibimiento por uso de fuerza", "Tres actas en un corte. La cuarta abre intervención."],
  ],

  // corp, presupuesto aprobado año 7 (M ahn), aporte a La Cabeza (M ahn), estado del presupuesto
  presupuestos: [
    ["Lobotomy Corp", 4, 912000, 136800, "Aprobado"],
    ["The Body", 5, 388000, 58200, "Aprobado con observaciones"],
    ["Third Eye", 6, 241000, 36150, "Aprobado"],
    ["The Soul", 7, 176000, 26400, "Aprobado con observaciones"],
    ["Azarex", 8, 530000, 79500, "Aprobado"],
    ["Transhumanism & Upgrade", 9, 467000, 70050, "Retenido 20 % hasta día 242"],
    ["Nails & Hammer", 10, 203000, 0, "En manos del interventor"],
    ["Black Knives", 11, 318000, 47700, "Aprobado sin objeciones"],
    ["Green", 12, 64000, 9600, "Aprobado a cuenta"],
  ],

  normas: [
    "Toda Singularidad pertenece a quien tenga su patente. Usar una sin licencia se juzga en el Sector 2.",
    "Nadie entra al Sector 1 sin un pase de The Hand.",
    "Las corps no se hacen la guerra abierta. Los conflictos entre sectores se resuelven con contratos, abogados y fixers.",
    "Las ruinas de E Corp pertenecen a La Cabeza. Lo que se saca de ellas se declara.",
    "Sobre La Fuga circula una sola versión: la oficial.",
    "Nadie crea una mente artificial.",
    "Ningún arma de fuego se fabrica, se vende ni se porta sin licencia de La Cabeza.",
  ],

  // Lo que se puede reclamar (la consulta)
  reclamos: {
    plazoDias: 90,
    avisos: [
      "Los reclamos sin nombre ni número de Registro se archivan sin lectura.",
      "No se admiten reclamos contra miembros de La Cabeza.",
      "Un reclamo no suspende ninguna resolución.",
    ],
  },
};
