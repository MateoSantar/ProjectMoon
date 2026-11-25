/*
  REGISTRO DE LA TAPADA · Mesas de Trato de Azarex
  ------------------------------------------------
  Fuente (no se publica). Después de editar, corré: python secretos/sellar.py
  «marca: true» resalta una línea del registro.
*/

window.TAPADA = {
  rotulo: "Registro de la tapada · uso exclusivo del jefe de mesa",
  titulo: "Lo que la casa tenía abajo",
  bajada: "Cada vez que el crupier cambia la carta tapada, la mesa lo anota con la hora al segundo. Este registro no se imprime y no sale del piso 40.",

  log: [
    { hora: "20:31:02", texto: "Mesa 21 abierta. Crupier 0-8812. Parche de mesa colocado en la muñeca izquierda, bajo la manga." },
    { hora: "20:44:19", texto: "Trato 8-T-1187. Cooperativa de Pescadores del Muelle Sur. Medición del cliente: 48. Casa: no se mide." },
    { hora: "20:51:40", texto: "Mano 1. Sin cambios. Cliente 19, casa 18. La casa deja ganar la primera: el cliente se confía." },
    { hora: "21:09:12", texto: "Mano 2. Tapada original: 4♦ (casa 14). Reasignada: A♥ (casa 21). Consumo del parche: 1 trébol.", marca: true },
    { hora: "21:26:55", texto: "Mano 3. Sin cambios. El cliente pidió con 15 y se pasó con 23." },
    { hora: "21:58:30", texto: "Mano 4. Tapada original: 7♣. Reasignada: A♠ (blackjack de la casa contra blackjack del cliente). Empate buscado: la cláusula queda en suspenso y la redacta la casa.", marca: true },
    { hora: "22:14:07", texto: "Mano 5. El cliente se planta en 16. Tapada original: 6♦ (casa 16). Reasignada: Q♥ (casa 20). Consumo del parche: 1 trébol.", marca: true },
    { hora: "22:14:09", texto: "Parche de mesa agotado. Recambio desde el Mostrador 3, lote 8C-0417." },
  ],

  trato: {
    titulo: "Trato 8-T-1203 · Mesa 33 · reservada",
    datos: [
      ["Cliente", "Sangre de Silicio. Sindicato sin registro, Sector 11."],
      ["Representante", "Habla por un parlante en la garganta. No dio nombre."],
      ["Medición", "No se pudo medir. El aparato no marca nada en el representante."],
      ["Objeto", "Línea de crédito por 2.000.000 ahn en baterías de celda húmeda y piezas del Sector 9."],
      ["Orden", "Piso 40: la casa cede cuatro manos."],
    ],
    manos: [
      { n: "1", texto: "Tapada reasignada a favor del cliente. La casa se pasa con 24.", gana: "Cliente" },
      { n: "2", texto: "Tapada reasignada a favor del cliente. La casa se pasa con 22.", gana: "Cliente" },
      { n: "3", texto: "Sin cambios. Cliente 18, casa 20.", gana: "Casa" },
      { n: "4", texto: "Tapada reasignada. La casa se planta en 17 contra 19.", gana: "Cliente" },
      { n: "5", texto: "Tapada reasignada. La casa se pasa con 25.", gana: "Cliente" },
    ],
    clausulas: [
      "PRIMERA. La casa entrega 2.000.000 ahn en baterías y piezas, en cajones, en el Canal del Sector 11.",
      "SEGUNDA. El cliente devuelve el crédito en 60 días, sin interés.",
      "TERCERA (de la casa). Garantía: el local de la calle de los repuestos, Sector 11, una vez desocupado. Pasa a la casa con su contenido.",
      "CUARTA. La casa no informa este trato a Black Knives.",
      "QUINTA. El cliente puede pedir una segunda entrega antes del día 21.",
    ],
    nota: "Nota del jefe de mesa: la única mano que importaba era la tercera. Que ganen las otras.",
  },

  parches: [
    "Crupier 0-8812: un parche de mesa por cada tres manos. Lo pega antes de sentarse y lo cubre con la manga.",
    "Cada parche viene de un trébol tasado en el Mostrador 3, en el Callejón de los Cambistas.",
    "Mesa Larga, licitación del alumbrado: doce parches consumidos en una noche.",
    "La medición del cliente se usa para calcular cuántos parches hacen falta. Por eso la casa no se mide.",
  ],

  cierre: "Si estás leyendo esto, alguien te enseñó a cortar al revés. Que nadie te vea saliendo del piso 40.",
};
