/* Los nombres y las fichas personales de Los Abogados («los Sinners»).
   Solo los carga /sinners/: el sitio principal los nombra por su cargo. Editable. */
(() => {
  const SINNERS = {
    1: { nombre: "Dante", gente: "«El que robó». Habla poco y mira las manos de todos.", condena: "Ladrón de contratos. Tenía 140.000 ahn de recompensa por su cabeza.", cuenta: 11 },
    2: { nombre: "Calem", gente: "Tiefling con laúd. Abre cada audiencia con una canción corta.", condena: "Robo y mendicidad en el Sector 11. Nunca negó nada.", cuenta: 8 },
    3: { nombre: "Varek", gente: "Sable negro y cicatriz en el ojo. Sentencia de pie.", condena: "Mató a su maestro en un duelo, dentro de la academia de Black Judge.", cuenta: 9 },
    4: { nombre: "Kimi", gente: "Joven, con un reloj de bolsillo que no se saca. Sus audiencias duran menos de lo que marca el reloj de la sala.", condena: "Saqueo de ruinas del Sector 1.", cuenta: 14 },
    5: { nombre: "Lilith", gente: "«La Santa». Le dejan flores en la puerta.", condena: "Una cadena de muertes firmadas con una rosa. Las confesó.", cuenta: 13 },
    6: { nombre: "Kael" },
    7: { nombre: "Nous", gente: "Forjado casi todo de metal. Es el único que no se sienta.", condena: "Soldado de alquiler. Las muertes nunca se contaron.", cuenta: 31 }
  };
  window.BJ.abogados.forEach((a) => Object.assign(a, SINNERS[a.norma], { sinner: true }));
})();
