/*
  LA TRASTIENDA · mercado negro de la Hoja del Once
  ------------------------------------------------
  Fuente (no se publica). Después de editar, corré: python secretos/sellar.py
  Precios con su moneda escrita (1 po = 1.000 ahn). «agotado: true» lo tacha.
*/

window.TRASTIENDA = {
  bienvenida: "No viniste. No viste nada. Pero ya que estás…",
  senias: [
    "Andá a La Moneda Partida y pedí algo que no esté en la carta.",
    "Decí el número del artículo. Nunca el nombre.",
    "Pagá antes de preguntar. Después no se pregunta.",
    "Si te sirven sin pedir, alguien quiere hablar con vos.",
  ],
  articulos: [
    { n: "07", nombre: "Balas sin numerar", precio: "9.000 ahn c/u", rubro: "Fuego",
      texto: "No figuran en ningún registro. Se oyen igual: todo disparo se oye." },
    { n: "12", nombre: "Licencia de fixer «prestada»", precio: "60.000 ahn", rubro: "Papeles",
      texto: "Grado 7. La foto se cambia en el momento. Válida hasta que alguien la mire de cerca." },
    { n: "13", nombre: "Permiso de portación", precio: "120.000 ahn", rubro: "Papeles",
      texto: "Sello de Black Judge casi perfecto. No lo muestres en el Sector 2." },
    { n: "21", nombre: "Brazo de pistón, de remiendo", precio: "35.000 ahn", rubro: "Prótesis",
      texto: "Su dueño anterior ya no lo necesita. No pregunte por qué ni dónde está." },
    { n: "22", nombre: "Ganzúas de taller", precio: "2.500 ahn", rubro: "Herramientas",
      texto: "Juego de nueve. Abren todo menos la puerta de un Callejón a las 2:30." },
    { n: "30", nombre: "Envoltura de cuero de canal", precio: "8.000 ahn", rubro: "Armadura",
      texto: "Se pone sobre la armadura. Huele a Canal Negro para siempre." },
    { n: "34", nombre: "Teléfono clonado de un cobrador", precio: "12.000 ahn", rubro: "Información",
      texto: "Con agenda completa. Si suena, no atiendas." },
    { n: "41", nombre: "Suerte embotellada", precio: "25.000 ahn", rubro: "Rarezas",
      texto: "Viene del 8. Sin garantía: si funcionara, no la venderíamos." },
    { n: "44", nombre: "Cajón de baterías de celda húmeda", precio: "18.000 ahn", rubro: "Repuestos",
      texto: "Quedan tres. Hay un comprador que se lleva todas.", agotado: false },
    { n: "52", nombre: "Plano de las Torres Apiladas", precio: "4.000 ahn", rubro: "Información",
      texto: "El único que incluye el piso 38 y medio. No incluye la escalera." },
    { n: "60", nombre: "Averiguaciones a pedido", precio: "desde 1.000 ahn", rubro: "Información",
      texto: "Se averigua cualquier cosa del Once. Lo que no se averigua, se inventa." },
    { n: "99", nombre: "Un período de filo perdonado", precio: "—", rubro: "No se vende",
      texto: "Eso no se vende. Que nadie te diga lo contrario.", agotado: true },
  ],
  despedida: "Esta página no existe. Vos tampoco estuviste acá.",
};
