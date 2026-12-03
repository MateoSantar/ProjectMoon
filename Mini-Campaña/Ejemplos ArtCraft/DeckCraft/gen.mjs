import fs from 'node:fs';

const BG = '#0d0b0c', HUESO = '#d6cbb6', CARM = '#d0262c', CARM2 = '#8e1b1b', ORO = '#9c7a35', ORO2 = '#c9a557';
const MUTED = '#8f8676', PANEL = '#191415', BORDE = '#3a3031';
const FT = 'Bahnschrift', FB = 'Segoe UI', FM = 'Cascadia Mono';
const TOTAL = 10;
const L = [];
const c = (id, p) => L.push(p === undefined ? id : `${id}=${JSON.stringify(p)}`);

function anim(a) {
  if (!a) return;
  for (const x of Array.isArray(a) ? a : [a]) c('animation.add', { start: 'afterPrevious', duration: 450, ...x });
}
function T(x, y, w, h, text, o = {}) {
  c('insert.textBox', { rect: [x, y, w, h], text });
  c('format.autofit', { mode: 'none' });
  c('format.wrap', { on: true });
  c('format.margins', { left: 0, top: 0, right: 0, bottom: 0 });
  c('format.font', { family: o.font || FB });
  c('format.size', { size: o.size || 14 });
  c('format.color', { color: o.color || HUESO });
  if (o.bold || o.font === FT) c('format.bold', { on: true });
  if (o.italic) c('format.italic', { on: true });
  if (o.align) c('format.align', { align: o.align });
  if (o.anchor) c('format.anchor', { anchor: o.anchor });
  if (o.spacing) c('format.spacing', { pt: o.spacing });
  if (o.ls) c('format.lineSpacing', { lines: o.ls });
  c('shape.setBounds', { x, y, w, h });
  if (o.name) c('shape.rename', { name: o.name });
  anim(o.anim);
}
function S(preset, x, y, w, h, o = {}) {
  c('shape.insert', { preset, rect: [x, y, w, h], ...(o.text !== undefined ? { text: o.text } : {}) });
  if (o.gradient) c('shape.fill', { gradient: o.gradient });
  else if (o.fill === null) c('shape.fill', { none: true });
  else c('shape.fill', { color: o.fill || PANEL });
  if (o.line) c('shape.line', { color: o.line, width: o.lw || 1, ...(o.dash ? { dash: o.dash } : {}) });
  else c('shape.line', { none: true });
  if (o.text !== undefined) {
    c('format.font', { family: o.font || FB });
    c('format.size', { size: o.size || 14 });
    c('format.color', { color: o.color || HUESO });
    if (o.bold || o.font === FT) c('format.bold', { on: true });
    if (o.align) c('format.align', { align: o.align });
    if (o.anchor) c('format.anchor', { anchor: o.anchor });
    if (o.spacing) c('format.spacing', { pt: o.spacing });
    if (o.margins) c('format.margins', o.margins);
  }
  if (o.rot) c('shape.rotate', { deg: o.rot });
  if (o.glow) c('shape.effects', { glow: o.glow });
  if (o.name) c('shape.rename', { name: o.name });
  anim(o.anim);
}

// d20: hexágono de punta + triángulo tenue + número. kind: 'a' atacante (carmesí) | 'b' defensor (oro)
function dado(id, cx, cy, r, valor, kind, o = {}) {
  const col = kind === 'a' ? CARM : ORO2;
  const grad = kind === 'a'
    ? { kind: 'linear', angle: 0, stops: [[0, '#5a1114'], [1, '#2a0b0d']] }
    : { kind: 'linear', angle: 0, stops: [[0, '#3b2f17'], [1, '#1c160c']] };
  const w = 2 * r, h = 1.732 * r;
  const sec = o.anim ? (Array.isArray(o.anim) ? o.anim : [o.anim]).map(a => ({ ...a, start: 'withPrevious' })) : undefined;
  S('hexagon', cx - w / 2, cy - h / 2, w, h, { gradient: grad, line: col, lw: Math.max(1.25, r / 28), rot: 90, name: `!!${id}`, glow: o.glow, anim: o.anim });
  const tr = 0.82 * r, tw = 1.732 * tr, th = 1.5 * tr;
  S('triangle', cx - tw / 2, cy - tr, tw, th, { fill: null, line: col + '55', lw: Math.max(0.75, r / 60), name: `!!${id}_tri`, anim: sec });
  const fs_ = Math.round(r * 0.74);
  T(cx - r, cy - fs_ * 0.66, 2 * r, fs_ * 1.32, String(valor), { font: FT, size: fs_, color: HUESO, align: 'center', anchor: 'middle', name: `!!${id}_n`, anim: sec });
}

function slide(n, titulo, sub, notas, o = {}) {
  c('slide.new', { layout: 'blank' });
  c('design.background', { gradient: { kind: 'linear', angle: 90, stops: [[0, '#0d0b0c'], [1, '#160e0f']] } });
  if (n > 1) c('transition.set', { kind: 'morph', duration: o.dur || 1300 });
  if (o.pre) o.pre();
  if (!o.portada) {
    T(40, 20, 600, 14, 'LA NUEVA CIUDAD  //  OFICINA LIGHT HOUSE · SECTOR 12', { font: FM, size: 8.5, color: ORO, spacing: 2 });
    T(720, 20, 200, 14, `${String(n).padStart(2, '0')} / ${TOTAL}`, { font: FM, size: 8.5, color: MUTED, spacing: 2, align: 'right' });
    S('rect', 40, 40, 880, 1, { fill: HUESO + '33' });
    S('rect', 40, 39, 56, 3, { fill: CARM, name: '!!acento' });
    T(40, 54, 700, 44, titulo, { font: FT, size: 32, color: HUESO, name: '!!titulo' });
    if (sub) T(40, 98, 760, 22, sub, { font: FB, size: 14, color: MUTED });
  }
  S('rect', 40, 512, 880, 2, { fill: HUESO + '22' });
  S('rect', 40, 511, Math.round(880 * n / TOTAL), 4, { fill: CARM, name: '!!progreso' });
  T(40, 520, 500, 12, 'EL CHOQUE EN 5 MINUTOS', { font: FM, size: 7.5, color: MUTED, spacing: 2 });
  T(520, 520, 400, 12, 'MECÁNICAS DE CASA · AÑO 7 d.F.', { font: FM, size: 7.5, color: MUTED, spacing: 2, align: 'right' });
  c('slide.notes', { text: notas });
}
const panel = (x, y, w, h, o = {}) => S('rect', x, y, w, h, { fill: PANEL, line: BORDE, lw: 1, ...o });

c('file.new', { blank: true });
c('design.colors', { colors: { accent1: CARM, accent2: ORO2, accent3: HUESO, accent4: '#5d5053' } });
c('file.properties', { title: 'El Choque en 5 minutos', subject: 'Mecánicas de casa de La Nueva Ciudad', author: 'Oficina Light House' });

// ───────────────────────── 1 · Portada
slide(1, '', '', 'Arranque. «Hoy les enseño la mecánica que más van a usar en combate: el Choque. Son cinco minutos y tres ideas: cómo se tira, qué pasa cuando se gana o se pierde, y qué es la Tensión.» Los dos dados de la esquina van a acompañar toda la explicación: el carmesí es el atacante, el dorado el defensor.', {
  portada: true,
  pre() {
    c('insert.picture', { path: 'C:/Users/Pc/craft/in/hp_choque-5.png', rect: [0, 0, 960, 369] });
    c('picture.adjust', { brightness: -0.12 });
    c('shape.rename', { name: 'ilustracion' });
    S('rect', 0, 0, 960, 372, { gradient: { kind: 'linear', angle: 90, stops: [[0, '#0d0b0c70'], [0.3, '#0d0b0c10'], [0.62, '#0d0b0c30'], [0.9, '#0d0b0cE8'], [1, '#0d0b0cFF']] } });
  },
});
S('rect', 40, 352, 56, 3, { fill: CARM, name: '!!acento', anim: { effect: 'wipe', option: 'l', start: 'afterPrevious', duration: 400 } });
T(40, 356, 640, 92, 'EL CHOQUE', { font: FT, size: 80, color: HUESO, spacing: 2, name: '!!titulo', anim: { effect: 'rise', start: 'withPrevious', duration: 700 } });
T(44, 446, 600, 34, 'en 5 minutos', { font: FT, size: 26, color: ORO2, anim: { effect: 'fade', duration: 500 } });
T(44, 484, 700, 16, 'Mecánicas de casa para fixers grado 9  ·  Oficina Light House, Sector 12', { font: FB, size: 12.5, color: MUTED, anim: { effect: 'fade', start: 'withPrevious', duration: 500 } });
dado('dadoA', 768, 432, 40, 14, 'a', { anim: [{ effect: 'zoom', option: 'in', duration: 500 }, { effect: 'teeter', class: 'emphasis', duration: 700 }] });
dado('dadoB', 868, 432, 40, 11, 'b', { anim: [{ effect: 'zoom', option: 'in', start: 'withPrevious', duration: 500, delay: 150 }, { effect: 'teeter', class: 'emphasis', start: 'withPrevious', duration: 700 }] });

// ───────────────────────── 2 · Cuándo se choca
slide(2, '¿Cuándo se choca?', 'El Choque es una reacción: en vez de esperar el golpe, contestás con el tuyo.',
  'El Choque es una REACCIÓN. Se usa cuando te atacan cuerpo a cuerpo: en lugar de que el enemigo tire contra tu CA, los dos tiran y se ve quién golpea mejor. Cuesta la reacción, así que es una por ronda. Lo que NO se puede chocar: ataques a distancia, conjuros y armas de fuego. Contra eso se usa la CA y las salvaciones de siempre.');
dado('dadoA', 818, 76, 22, 14, 'a');
dado('dadoB', 876, 76, 22, 11, 'b');
// SÍ
panel(40, 140, 430, 286, { anim: { effect: 'fade', duration: 400 } });
S('rect', 40, 140, 430, 4, { fill: ORO2 });
T(64, 160, 300, 16, 'SE PUEDE CHOCAR', { font: FM, size: 11, color: ORO2, spacing: 3, bold: true });
T(64, 184, 380, 44, 'Ataque cuerpo a cuerpo', { font: FT, size: 30, color: HUESO });
S('rect', 64, 238, 382, 1, { fill: BORDE });
const si = ['Te atacan con un arma o a mano limpia, al alcance.', 'Te queda la reacción de esta ronda.', 'Los dos tiran: gana el que golpea mejor.'];
si.forEach((t, i) => {
  S('diamond', 64, 258 + i * 52, 14, 14, { fill: ORO2, anim: { effect: 'zoom', option: 'in', duration: 250 } });
  T(92, 253 + i * 52, 356, 46, t, { size: 15.5, color: HUESO, anim: { effect: 'fade', start: 'withPrevious', duration: 300 } });
});
// NO
panel(490, 140, 430, 286, { anim: { effect: 'fade', duration: 400 } });
S('rect', 490, 140, 430, 4, { fill: CARM });
T(514, 160, 300, 16, 'NO SE PUEDE CHOCAR', { font: FM, size: 11, color: CARM, spacing: 3, bold: true });
T(514, 184, 380, 44, 'Todo lo demás', { font: FT, size: 30, color: HUESO });
S('rect', 514, 238, 382, 1, { fill: BORDE });
const no = ['Ataques a distancia.', 'Conjuros.', 'Armas de fuego.'];
no.forEach((t, i) => {
  S('mathMultiply', 510, 254 + i * 52, 22, 22, { fill: CARM, anim: { effect: 'zoom', option: 'in', duration: 250 } });
  T(542, 253 + i * 52, 356, 46, t, { size: 15.5, color: HUESO, anim: { effect: 'fade', start: 'withPrevious', duration: 300 } });
});
S('rect', 40, 444, 880, 46, { fill: '#221416', line: CARM2, lw: 1 });
T(60, 444, 840, 46, 'COSTO: tu reacción. Contra lo que no se puede chocar valen la CA y las salvaciones de siempre.', { size: 14.5, color: HUESO, anchor: 'middle' });

// ───────────────────────── 3 · Tirada enfrentada
slide(3, 'La tirada enfrentada', 'Cada uno tira d20 + su bono de ataque. No se mira la CA: gana el total más alto.',
  'Acá está el corazón de la mecánica. Atacante y defensor tiran cada uno un d20 y le suman SU bono de ataque (el del arma que tienen en la mano). No interviene la Clase de Armadura de nadie. En el ejemplo: el atacante saca 14 y suma +5, total 19; el defensor saca 11 y suma +6, total 17. Gana el atacante por 2. Hagan una tirada de prueba en la mesa antes de seguir.', { dur: 1500 });
T(100, 140, 300, 18, 'ATACANTE', { font: FM, size: 13, color: CARM, spacing: 5, bold: true, align: 'center' });
T(560, 140, 300, 18, 'DEFENSOR', { font: FM, size: 13, color: ORO2, spacing: 5, bold: true, align: 'center' });
dado('dadoA', 250, 262, 86, 14, 'a', { anim: { effect: 'teeter', class: 'emphasis', duration: 800 } });
dado('dadoB', 710, 262, 86, 11, 'b', { anim: { effect: 'teeter', class: 'emphasis', start: 'withPrevious', duration: 800 } });
S('diamond', 432, 214, 96, 96, { fill: BG, line: HUESO, lw: 1.5, text: 'VS', font: FT, size: 26, color: HUESO, align: 'center', anchor: 'middle', anim: [{ effect: 'zoom', option: 'in', duration: 350 }, { effect: 'pulse', class: 'emphasis', duration: 600 }] });
S('rect', 344, 261, 82, 2, { fill: CARM + 'AA' });
S('rect', 534, 261, 82, 2, { fill: ORO2 + 'AA' });
// totales
T(100, 364, 300, 20, 'd20 (14)  +  ataque (+5)', { font: FM, size: 12.5, color: MUTED, align: 'center', anim: { effect: 'fade', duration: 350 } });
T(100, 384, 300, 62, '19', { font: FT, size: 50, color: CARM, align: 'center', anim: { effect: 'zoom', option: 'in', duration: 350 } });
T(560, 364, 300, 20, 'd20 (11)  +  ataque (+6)', { font: FM, size: 12.5, color: MUTED, align: 'center', anim: { effect: 'fade', duration: 350 } });
T(560, 384, 300, 62, '17', { font: FT, size: 50, color: ORO2, align: 'center', anim: { effect: 'zoom', option: 'in', duration: 350 } });
S('rect', 410, 330, 140, 28, { fill: null, line: HUESO + '88', lw: 1, dash: 'dash', text: 'SIN CA', font: FM, size: 11.5, color: HUESO, spacing: 4, align: 'center', anchor: 'middle' });
S('rect', 280, 456, 400, 38, { fill: '#221416', line: CARM, lw: 1, text: '19 contra 17: gana el atacante', font: FB, size: 15.5, color: HUESO, bold: true, align: 'center', anchor: 'middle', anim: { effect: 'wipe', option: 'l', duration: 450 } });

// ───────────────────────── 4 · Resultados (tabla)
slide(4, 'Qué pasa después', 'Tres resultados posibles, y un premio si la diferencia es grande.',
  'Lean la tabla fila por fila. Si gana el atacante: daño normal, como un impacto común. Si gana el defensor: el ataque queda anulado y encima devuelve el daño de SU arma. Empate: no pasa nada, nadie hiere a nadie. La última fila es el Aplastante, que vemos en la próxima. Ojo con la columna de Tensión: siempre la suma el que pierde.');
dado('dadoA', 818, 76, 22, 19, 'a');
dado('dadoB', 876, 76, 22, 17, 'b');
const filas = [
  ['RESULTADO', 'EFECTO', 'TENSIÓN'],
  ['Gana el atacante', 'Daño normal al defensor.', 'Defensor +1'],
  ['Gana el defensor', 'Anula el ataque y devuelve el daño de su arma.', 'Atacante +1'],
  ['Empate', 'No pasa nada.', 'Nadie suma'],
  ['Aplastante', 'Ganar por 5 o más, o con 20 natural: +1 dado de daño.', 'El que pierde, +1 más'],
];
c('insert.table', { rows: 5, cols: 3, rect: [40, 140, 880, 300] });
c('table.style', { style: 'none' });
c('shape.rename', { name: 'tablaResultados' });
filas.forEach((f, r) => f.forEach((t, k) => c('text.set', { text: t, cell: [r, k] })));
c('table.columnWidth', { col: 0, width: 230 });
c('table.columnWidth', { col: 1, width: 440 });
c('table.columnWidth', { col: 2, width: 210 });
c('table.rowHeight', { row: 0, height: 40 });
for (let r = 1; r < 5; r++) c('table.rowHeight', { row: r, height: 65 });
c('format.font', { family: FB });
c('format.size', { size: 15.5 });
c('format.color', { color: HUESO });
c('table.cellFill', { color: PANEL });
c('table.cellFill', { color: '#2a1215', cells: [[0, 0], [0, 1], [0, 2]] });
c('table.cellFill', { color: '#231c12', cells: [[4, 0], [4, 1], [4, 2]] });
c('table.borders', { which: 'all', color: BORDE, width: 1 });
c('table.borders', { which: 'bottom', color: CARM, width: 2, cells: [[0, 0], [0, 1], [0, 2]] });
c('table.cellAlign', { anchor: 'middle' });
c('table.cellMargins', { left: 16, right: 12, top: 4, bottom: 4 });
c('animation.add', { effect: 'wipe', option: 't', start: 'afterPrevious', duration: 700 });
T(40, 456, 880, 24, 'La Tensión siempre la suma el que pierde el Choque. Qué es la Tensión: dos diapositivas más adelante.', { size: 13.5, color: MUTED, italic: true, anim: { effect: 'fade', duration: 400 } });

// ───────────────────────── 5 · Aplastante + gráfico
slide(5, 'Choque aplastante', 'Ganar por 5 o más, o ganar con un 20 natural.',
  'Aplastante: cuando el que gana lo hace por 5 o más de diferencia, o sacando 20 natural en el dado. Premio: +1 dado de daño del arma. Y el que pierde suma 1 de Tensión extra. El gráfico es un cálculo exacto sobre las 400 combinaciones de dos d20: muestra cómo termina un Choque según la diferencia entre tu bono de ataque y el del rival. Con bonos iguales, ganás el 47,5 % de las veces y casi dos de cada tres victorias son aplastantes. Moraleja para la mesa: chocar contra alguien con más bono que vos es caro.', { dur: 1500 });
dado('dadoA', 150, 240, 66, 20, 'a', { glow: { color: CARM, radius: 14 }, anim: { effect: 'pulse', class: 'emphasis', duration: 700 } });
dado('dadoB', 330, 250, 48, 13, 'b');
T(60, 136, 180, 16, '20 NATURAL', { font: FM, size: 10.5, color: CARM, spacing: 3, bold: true, align: 'center' });
T(250, 176, 160, 16, 'O POR 5 O MÁS', { font: FM, size: 10.5, color: ORO2, spacing: 3, bold: true, align: 'center' });
S('rect', 40, 330, 400, 70, { fill: '#221416', line: CARM, lw: 1.5, anim: { effect: 'wipe', option: 'l', duration: 450 } });
T(56, 332, 110, 66, '+1', { font: FT, size: 46, color: CARM, anchor: 'middle', anim: { effect: 'zoom', option: 'in', start: 'withPrevious', duration: 400 } });
T(160, 332, 270, 66, 'dado de daño del arma\npara el que ganó', { size: 16, color: HUESO, anchor: 'middle' });
S('rect', 40, 412, 400, 70, { fill: PANEL, line: BORDE, lw: 1, anim: { effect: 'wipe', option: 'l', duration: 450 } });
T(56, 414, 110, 66, '+1', { font: FT, size: 46, color: ORO2, anchor: 'middle', anim: { effect: 'zoom', option: 'in', start: 'withPrevious', duration: 400 } });
T(160, 414, 270, 66, 'de Tensión extra\npara el que perdió', { size: 16, color: HUESO, anchor: 'middle' });
// gráfico
panel(470, 132, 450, 350);
T(490, 144, 410, 18, '¿CÓMO TERMINA UN CHOQUE?', { font: FM, size: 10.5, color: HUESO, spacing: 3, bold: true });
T(490, 163, 410, 16, '% de resultados según tu bono de ataque menos el del rival', { size: 11, color: MUTED });
c('insert.chart', {
  type: 'percentColumn', rect: [482, 184, 428, 268],
  categories: ['−4', '−2', 'Iguales', '+2', '+4'],
  series: [
    { name: 'Ganás aplastante', values: [17.5, 23.7, 31, 39, 47.8] },
    { name: 'Ganás normal', values: [12.5, 14.5, 16.5, 18.2, 18.2] },
    { name: 'Empate', values: [4, 4.5, 5, 4.5, 4] },
    { name: 'Perdés', values: [66, 57.3, 47.5, 38.3, 30] },
  ],
});
c('chart.options', { title: null, legend: 'b', gridlines: true, dataLabels: false, textColor: HUESO });
c('shape.rename', { name: 'graficoChoque' });
c('animation.add', { effect: 'wipe', option: 'b', start: 'afterPrevious', duration: 800 });
T(490, 458, 410, 14, 'Cálculo exacto sobre las 400 combinaciones de dos d20.', { font: FM, size: 8, color: MUTED });

// ───────────────────────── Medidor de Tensión
const MX = 120, MY = 176, CW = 120, MH = 64, N = 6;
function medidor(lleno, o = {}) {
  S('rect', MX, MY, CW * N, MH, { fill: '#1f191a', line: null, name: '!!pista' });
  const col = o.quiebre ? CARM : (lleno >= 4 ? '#b0222a' : CARM2);
  S('rect', MX, MY, Math.max(3, CW * lleno), MH, {
    gradient: { kind: 'linear', angle: 0, stops: [[0, CARM2], [1, col]] }, name: '!!tensionFill',
    glow: o.quiebre ? { color: CARM, radius: 16 } : undefined, anim: o.animFill,
  });
  for (let i = 1; i < N; i++) S('rect', MX + CW * i - 3, MY - 1, 6, MH + 2, { fill: '#0d0b0c', name: `!!sep${i}` });
  S('rect', MX, MY, CW * N, MH, { fill: null, line: o.quiebre ? CARM : HUESO + 'AA', lw: 1.5, name: '!!marco' });
  for (let i = 1; i <= N; i++) T(MX + CW * (i - 1), MY + MH + 6, CW, 14, String(i), { font: FM, size: 10, color: i <= lleno ? HUESO : MUTED, align: 'center', name: `!!num${i}` });
  // umbral
  S('rect', MX + CW * N - 1, MY - 22, 2, MH + 30, { fill: ORO2, name: '!!umbralLinea' });
  T(MX + CW * N - 150, MY - 40, 150, 14, 'UMBRAL', { font: FM, size: 10, color: ORO2, spacing: 3, bold: true, align: 'right', name: '!!umbralTxt' });
  T(MX, MY - 44, 120, 16, 'TENSIÓN', { font: FM, size: 10, color: MUTED, spacing: 3, name: '!!tensionLbl' });
  T(MX + 112, MY - 54, 200, 32, `${lleno} / ${N}`, { font: FT, size: 26, color: o.quiebre ? CARM : HUESO, name: '!!tensionNum' });
}
function tarjeta(x, y, w, h, valor, texto, col, o = {}) {
  S('rect', x, y, w, h, { fill: PANEL, line: BORDE, lw: 1, anim: o.anim });
  S('rect', x, y, 4, h, { fill: col });
  T(x + 18, y + 8, w - 30, 44, valor, { font: FT, size: 34, color: col });
  T(x + 18, y + 56, w - 30, h - 62, texto, { size: 13.5, color: HUESO });
}

// ───────────────────────── 6 · Tensión 0/6
slide(6, 'Tensión: lo que se acumula', 'Cada golpe mal resuelto te carga el medidor. Umbral = 3 + tu bono de competencia.',
  'La Tensión es un medidor que se va llenando. Suma 1 cada vez que perdés un Choque o un golpe; suma 1 más si te ganaron por aplastante; y suma 1 por cada crítico que recibís. El tope es el umbral: 3 más tu bono de competencia. A nivel 5 el bono es +3, así que el medidor de ustedes tiene 6 casillas. Para bajarla existe la acción Recomponerse, que saca 2. Fíjense en el medidor: en la próxima diapositiva se empieza a llenar.', { dur: 1400 });
medidor(0);
T(MX, MY + MH + 28, CW * N, 16, 'Fixer de nivel 5: bono de competencia +3  →  umbral 3 + 3 = 6', { font: FM, size: 10.5, color: MUTED, align: 'center' });
const tw = 205, tg = 20, ty = 336, th = 118;
const a1 = { effect: 'fly', option: 'b', duration: 400 };
tarjeta(40, ty, tw, th, '+1', 'por cada Choque o golpe perdido', CARM, { anim: a1 });
tarjeta(40 + (tw + tg), ty, tw, th, '+1 más', 'si te lo ganaron por aplastante', CARM, { anim: a1 });
tarjeta(40 + 2 * (tw + tg), ty, tw, th, '+1', 'por cada crítico que recibís', CARM, { anim: a1 });
tarjeta(40 + 3 * (tw + tg), ty, tw, th, '–2', 'con la acción Recomponerse', ORO2, { anim: a1 });

// ───────────────────────── 7 · Tensión 4/6
slide(7, 'Una mala ronda', 'Tres tropiezos y ya estás a dos casillas del umbral.',
  'Ejemplo para contar en voz alta mientras el medidor se llena. Uno: perdés un Choque, +1. Dos: perdés otro, y esta vez por 6 de diferencia; es aplastante, así que +1 por perderlo y +1 más, van 3. Tres: te entra un crítico, +1, van 4 de 6. Acá hay una decisión: gastar la acción en Recomponerse y volver a 2, o seguir peleando y arriesgarse al Quiebre.', { dur: 1800 });
medidor(4);
const ey = 300, ew = 276, eg = 26;
const ev = [['1', 'Perdés un Choque', '+1', 'Tensión 1'], ['2', 'Perdés otro, por 6 de diferencia: aplastante', '+2', 'Tensión 3'], ['3', 'Te entra un crítico', '+1', 'Tensión 4']];
ev.forEach((e, i) => {
  const x = 40 + i * (ew + eg);
  S('rect', x, ey, ew, 92, { fill: PANEL, line: BORDE, lw: 1, anim: { effect: 'fly', option: 'l', duration: 400 } });
  S('ellipse', x + 14, ey + 14, 26, 26, { fill: CARM2, text: e[0], font: FT, size: 13, color: HUESO, align: 'center', anchor: 'middle', margins: { left: 0, right: 0, top: 0, bottom: 0 } });
  T(x + 52, ey + 12, ew - 122, 44, e[1], { size: 14, color: HUESO });
  T(x + ew - 70, ey + 8, 58, 40, e[2], { font: FT, size: 28, color: CARM, align: 'right' });
  T(x + 52, ey + 66, ew - 64, 16, e[3].toUpperCase(), { font: FM, size: 9.5, color: MUTED, spacing: 2 });
  if (i < 2) S('rightArrow', x + ew + 4, ey + 37, 18, 18, { fill: HUESO + '99' });
});
S('rect', 40, 412, 880, 70, { fill: '#231c12', line: ORO, lw: 1.5, anim: { effect: 'wipe', option: 'l', duration: 500 } });
T(60, 414, 96, 66, '–2', { font: FT, size: 44, color: ORO2, anchor: 'middle' });
T(160, 414, 740, 66, 'Recomponerse: gastás tu acción y la Tensión baja de 4 a 2.\nO seguís pegando y te la jugás.', { size: 15.5, color: HUESO, anchor: 'middle' });

// ───────────────────────── 8 · Quiebre
slide(8, 'Quiebre', 'La Tensión llegó al umbral.',
  'Cuando la Tensión llega al umbral hay Quiebre. El personaje queda aturdido (la condición de siempre) y Expuesto: cada impacto que recibe hace un dado de daño más. Dura hasta el final de SU próximo turno, o sea que pierde un turno entero. Después la Tensión vuelve a 0 y se empieza de nuevo. Importante: esto vale igual para los enemigos. Llenarle el medidor a un rival duro es la forma de abrirlo.', { dur: 1600 });
medidor(6, { quiebre: true, animFill: { effect: 'pulse', class: 'emphasis', duration: 700 } });
T(MX, MY + MH + 30, CW * N, 60, 'QUIEBRE', { font: FT, size: 46, color: CARM, spacing: 14, align: 'center', anim: [{ effect: 'zoom', option: 'in', duration: 350 }, { effect: 'teeter', class: 'emphasis', duration: 500 }] });
const qw = 280, qg = 20, qy = 340, qh = 126;
const q = [['ATURDIDO', 'No actúa ni reacciona: la condición de siempre.', CARM], ['EXPUESTO', '+1 dado de daño por cada impacto que recibe.', CARM], ['TENSIÓN A 0', 'El medidor se vacía y se empieza de nuevo.', ORO2]];
q.forEach((e, i) => {
  const x = 40 + i * (qw + qg);
  S('rect', x, qy, qw, qh, { fill: PANEL, line: BORDE, lw: 1, anim: { effect: 'fly', option: 'b', duration: 400 } });
  S('rect', x, qy, qw, 4, { fill: e[2] });
  T(x + 18, qy + 18, qw - 36, 30, e[0], { font: FT, size: 22, color: e[2], spacing: 2 });
  T(x + 18, qy + 54, qw - 36, 60, e[1], { size: 14, color: HUESO });
});
T(40, 480, 620, 18, 'Aturdido y Expuesto duran hasta el final de su próximo turno.', { size: 12.5, color: MUTED, italic: true });

// ───────────────────────── 9–10 · Técnicas
const GX = [300, 510, 720], GY = 330, GW = 180, GH = 120;
const golpes = [['GOLPE 1', 'ATQ', CARM], ['GOLPE 2', 'BLQ', ORO2], ['GOLPE 3', 'ATQ ◆', CARM]];
function tecnica(asignado) {
  // leyenda
  panel(40, 140, 220, 330);
  T(56, 152, 190, 14, 'TIPOS DE GOLPE', { font: FM, size: 9.5, color: MUTED, spacing: 3 });
  [['ATQ', 'ataque', CARM], ['BLQ', 'bloqueo', ORO2], ['ESQ', 'esquiva', HUESO], ['◆', 'irrompible', HUESO]].forEach((g, i) => {
    S('rect', 56, 178 + i * 44, 62, 30, { fill: null, line: g[2], lw: 1.25, text: g[0], font: FM, size: 12.5, color: g[2], bold: true, align: 'center', anchor: 'middle', margins: { left: 0, right: 0, top: 0, bottom: 0 } });
    T(130, 178 + i * 44, 120, 30, g[1], { size: 14.5, color: HUESO, anchor: 'middle' });
  });
  S('rect', 56, 362, 188, 1, { fill: BORDE });
  T(56, 374, 190, 90, 'Una Técnica tiene de 2 a 4 golpes, cada uno con su daño y su efecto.', { size: 13, color: MUTED });
  // carta de la técnica
  S('rect', GX[0] - 20, GY - 44, 640, GH + 64, { fill: '#141011', line: BORDE, lw: 1, name: '!!carta' });
  T(GX[0] - 4, GY - 34, 400, 16, 'TÉCNICA DE EJEMPLO · 3 GOLPES', { font: FM, size: 9.5, color: MUTED, spacing: 3, name: '!!cartaLbl' });
  golpes.forEach((g, i) => {
    S('rect', GX[i], GY, GW, GH, { fill: PANEL, line: g[2], lw: 1.5, name: `!!golpe${i}` });
    T(GX[i] + 12, GY + 10, 90, 14, g[0], { font: FM, size: 9, color: MUTED, spacing: 2, name: `!!golpeL${i}` });
    T(GX[i] + 12, GY + GH - 44, GW - 24, 36, g[1], { font: FT, size: 26, color: g[2], name: `!!golpeT${i}` });
  });
}
slide(9, 'Técnicas: un ataque en varios golpes', 'Primero tirás: un d20 por golpe, todos juntos.',
  'Una Técnica es un ataque partido en 2 a 4 golpes. Cada golpe tiene un tipo: ATQ ataca, BLQ bloquea, ESQ esquiva, y el rombo marca un golpe irrompible. La Técnica de ejemplo tiene tres golpes, así que se tiran tres d20 JUNTOS, de una sola vez. Todavía no se decide nada: primero se miran los tres resultados. Acá salieron 6, 17 y 12.', { dur: 1400 });
tecnica(false);
T(GX[0] - 20, 140, 640, 16, 'LA TIRADA: 3 GOLPES = 3 DADOS', { font: FM, size: 10.5, color: HUESO, spacing: 3, bold: true });
const tir = [6, 17, 12];
tir.forEach((v, i) => dado(`t${i}`, 390 + i * 210, 215, 44, v, i === 0 ? 'b' : 'a', { anim: [{ effect: 'bounce', start: i ? 'withPrevious' : 'afterPrevious', duration: 700, delay: i * 120 }] }));

slide(10, 'Técnicas: repartís los resultados', 'Después elegís qué dado va a cada golpe.',
  'Ahora la parte táctica: el jugador REPARTE los resultados entre los golpes como quiera. En el ejemplo, el 17 va al golpe irrompible, el 12 al otro ataque y el 6 se sacrifica en el bloqueo. Sin Choque, cada golpe se compara contra la CA. Con Choque, se enfrentan golpe contra golpe: reparte primero el defensor y después el atacante. Cierre: reacción contra cuerpo a cuerpo, d20 más ataque sin CA, aplastante por 5 o 20 natural, y cuidar la Tensión. Con eso ya pueden jugar; el resto se aprende tirando.', { dur: 1800 });
tecnica(true);
// golpe0 ← 12 (t2), golpe1 ← 6 (t0), golpe2 ← 17 (t1)
const dest = { t0: 1, t1: 2, t2: 0 };
tir.forEach((v, i) => dado(`t${i}`, GX[dest[`t${i}`]] + GW - 44, GY + 46, 34, v, i === 0 ? 'b' : 'a', { anim: i === 1 ? { effect: 'pulse', class: 'emphasis', duration: 600 } : undefined }));
T(GX[0] - 20, 140, 640, 16, 'EL REPARTO: VOS DECIDÍS', { font: FM, size: 10.5, color: HUESO, spacing: 3, bold: true });
const rs = [['17', 'al golpe irrompible', CARM], ['12', 'al otro ataque', CARM], ['6', 'se va al bloqueo', ORO2]];
rs.forEach((r, i) => {
  const x = GX[0] - 20 + i * 216;
  S('rect', x, 168, 208, 84, { fill: PANEL, line: BORDE, lw: 1, anim: { effect: 'fade', duration: 350 } });
  T(x + 14, 174, 70, 72, r[0], { font: FT, size: 40, color: r[2], anchor: 'middle' });
  T(x + 84, 174, 116, 72, r[1], { size: 14, color: HUESO, anchor: 'middle' });
});
S('rect', 40, 478, 880, 26, { fill: '#221416', line: CARM2, lw: 1, text: 'REACCIÓN CONTRA CUERPO A CUERPO  ·  d20 + ATAQUE, SIN CA  ·  POR 5+ O 20 NATURAL: APLASTANTE  ·  UMBRAL: 3 + COMPETENCIA', font: FM, size: 8.5, color: HUESO, spacing: 1, align: 'center', anchor: 'middle', anim: { effect: 'wipe', option: 'l', duration: 600 } });

c('slide.go', { index: 0 });
fs.writeFileSync(new URL('./cmds.txt', import.meta.url), L.join('\n'), 'utf8');
console.log(L.length, 'comandos');
