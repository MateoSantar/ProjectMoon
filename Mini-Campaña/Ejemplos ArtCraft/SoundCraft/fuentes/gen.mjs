// Tema de Choque — generador de comandos para SoundCraft (soundcraft-cli script)
// 140 BPM, Mi menor, 41 compases (70,3 s). Uso: node gen.mjs cmds.txt
import { writeFileSync } from "node:fs";

const BPM = 140, SR = 48000, TPQ = 960, BAR_T = TPQ * 4;
const BEAT_S = (60 / BPM) * SR, BAR_S = BEAT_S * 4, BARS = 41;
const MS_T = TPQ / (60000 / BPM); // ticks por milisegundo
const lineas = []; let id = 1;
const cmd = (c, p = {}) => lineas.push(`${c} ${JSON.stringify(p)}`);
const pos = (bar, beat = 0) => Math.round(bar * BAR_S + beat * BEAT_S);

// azar con semilla (determinístico)
let semilla = 762;
const azar = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const entre = (a, b) => a + (b - a) * azar();

// ---- Secciones (compás base 0) ----
const S = { tension: 0, cuerpo: 8, quiebre: 24, vuelta: 25, enlace: 37, fin: 41 };

// ---- Pistas ----
const pistas = {};
// humano: [ms de corrimiento fijo (negativo = adelantado), ± ms al azar, ± velocidad al azar]
function pista(nombre, instrumento, params, humano, vol, pan) {
  id++; cmd("track.new", { kind: "instrument", name: nombre, instrument: instrumento, format: "stereo" });
  pistas[nombre] = { notas: [], humano, vol, pan };
  for (const [param, value] of Object.entries(params)) cmd("mix.instrument_param", { track: nombre, param, value });
}
function nota(p, bar, beat, pitch, beats, vel) {
  const [fijo, jit, vjit] = pistas[p].humano;
  const corr = (fijo + entre(-jit, jit)) * MS_T;
  pistas[p].notas.push({
    pitch,
    start_ticks: Math.max(0, Math.round(bar * BAR_T + beat * TPQ + corr)),
    length_ticks: Math.max(30, Math.round(beats * TPQ)),
    velocity: Math.max(1, Math.min(127, Math.round(vel + entre(-vjit, vjit)))),
  });
}

cmd("session.new", { name: "Tema de Choque", sample_rate: SR, bit_depth: 24 });
cmd("event.tempo", { bpm: BPM });

pista("Bombo y Caja", "drum_synth",
  { level: -4, kick_tune: -2, kick_decay: 380, snare_tune: -1, snare_snappy: 70, snare_decay: 200 },
  [0, 2, 5], 0, 0);
pista("Platos y Toms", "drum_synth",
  { level: -6, hat_decay: 60, open_hat_decay: 320, tom_tune: -5, tom_decay: 420, cymbal_decay: 1500 },
  [0, 5, 8], -6, 0);
pista("Pedal Grave", "subtractive_synth",
  { osc1_wave: 2, osc2_wave: 3, osc2_semitones: 12, osc2_detune: 0, osc_mix: 22, cutoff: 420, resonance: 5,
    filter_env_amount: 0, amp_attack: 40, amp_decay: 400, amp_sustain: 92, amp_release: 350, velocity: 30, level: -6 },
  [0, 3, 3], -5, 0);
pista("Bajo", "subtractive_synth",
  { osc1_wave: 0, osc2_wave: 1, osc2_semitones: 12, osc2_detune: 4, osc_mix: 35, cutoff: 750, resonance: 25,
    filter_env_amount: 45, amp_attack: 2, amp_decay: 160, amp_sustain: 55, amp_release: 60,
    filter_decay: 140, filter_sustain: 20, velocity: 75, level: -4 },
  [-4, 3, 6], -2, 0);
pista("Secuencia", "subtractive_synth",
  { osc1_wave: 1, osc2_wave: 0, osc2_detune: 6, osc_mix: 45, cutoff: 2600, resonance: 35, filter_env_amount: 50,
    amp_attack: 1, amp_decay: 140, amp_sustain: 10, amp_release: 120, filter_decay: 130, filter_sustain: 10,
    velocity: 85, level: -6 },
  [0, 4, 6], -4, -0.25);
pista("Motivo", "subtractive_synth",
  { osc1_wave: 0, osc2_wave: 1, osc2_semitones: 12, osc2_detune: 9, osc_mix: 40, cutoff: 4800, resonance: 22,
    filter_env_amount: 25, amp_attack: 3, amp_decay: 300, amp_sustain: 68, amp_release: 180, glide: 22,
    velocity: 70, level: -6 },
  [3, 6, 5], -3, 0.1);
pista("Metales", "subtractive_synth",
  { osc1_wave: 0, osc2_wave: 1, osc2_detune: 5, osc_mix: 40, cutoff: 1100, resonance: 12, filter_env_amount: 55,
    filter_attack: 70, filter_decay: 400, filter_sustain: 45, amp_attack: 22, amp_decay: 300, amp_sustain: 80,
    amp_release: 220, velocity: 75, level: -6 },
  [2, 7, 6], -5, 0.3);
pista("Colchón", "subtractive_synth",
  { osc1_wave: 0, osc2_wave: 3, osc2_detune: 14, osc_mix: 50, cutoff: 1500, resonance: 10, filter_env_amount: 20,
    amp_attack: 600, amp_decay: 800, amp_sustain: 90, amp_release: 500, filter_attack: 900, velocity: 40, level: -6 },
  [0, 8, 4], -10, 0);

id++; cmd("track.new", { kind: "master", name: "Master", format: "stereo" }); // queda "Master 1"
id++; cmd("mix.new_bus", { name: "Bus Percusión" });
id++; cmd("track.new", { kind: "aux", name: "Percusión (bus)", format: "stereo" });
id++; cmd("mix.new_bus", { name: "Envío Reverb" });
id++; cmd("track.new", { kind: "aux", name: "Reverb", format: "stereo" });
id++; cmd("mix.new_bus", { name: "Envío Eco" });
id++; cmd("track.new", { kind: "aux", name: "Eco", format: "stereo" });

// ---- Armonía ----
const PROG = ["Em", "Em", "C", "C", "Am", "Am", "B", "B"];
const acordeDe = (bar) => {
  if (bar < S.cuerpo) return "Em";
  if (bar < S.quiebre) return PROG[(bar - S.cuerpo) % 8];
  if (bar === S.quiebre) return "Em";
  if (bar < S.vuelta + 8) return PROG[bar - S.vuelta];
  if (bar < S.enlace) return ["Em", "Em", "C", "B"][bar - S.vuelta - 8];
  return "Em";
};
const RAIZ = { Em: 40, C: 36, Am: 33, B: 35 };               // bajo (E2, C2, A1, B1)
const TRIADA = { Em: [52, 55, 59], C: [52, 55, 60], Am: [52, 57, 60], B: [51, 54, 59] };
const ARP = {
  Em: [52, 59, 64, 59, 67, 59, 64, 59], C: [48, 55, 60, 55, 64, 55, 60, 55],
  Am: [45, 52, 57, 52, 60, 52, 57, 52], B: [47, 54, 59, 54, 63, 54, 59, 54],
};

// ---- Motivo (8 compases): [tiempo, duración, nota] ----
const MOT = [
  [[0, .75, 71], [.75, .75, 76], [1.5, .5, 79], [2, 1, 78], [3, 1, 76]],           // Em
  [[0, .75, 71], [.75, .75, 76], [1.5, .5, 79], [2, 2, 83]],                       // Em (nota larga: si)
  [[0, .75, 79], [.75, .75, 76], [1.5, .5, 72], [2, 1, 76], [3, 1, 79]],           // C
  [[0, .75, 81], [.75, .75, 79], [1.5, .5, 76], [2, 2, 72]],                       // C  (nota larga: do)
  [[0, .75, 69], [.75, .75, 72], [1.5, .5, 76], [2, 1, 74], [3, 1, 72]],           // Am
  [[0, .75, 69], [.75, .75, 72], [1.5, .5, 76], [2, 2, 81]],                       // Am (nota larga: la)
  [[0, 1.5, 83], [1.5, .5, 81], [2, 1, 78], [3, 1, 75]],                           // B
  [[0, .75, 78], [.75, .75, 75], [1.5, .5, 71], [2, 1.5, 71], [3.5, .5, 75]],      // B  (anacrusa)
];
const MOT_FINAL = [[0, .75, 78], [.75, .75, 75], [1.5, .5, 71], [2, 1, 75], [3, 1, 78]]; // B -> resuelve a mi
// respuestas de los metales en las notas largas (compases 2, 4 y 6 de la frase)
const RESP = { 1: [64, 59, 55], 3: [64, 60, 55], 5: [64, 60, 57] };

function frase(barBase, compases, velBase, doblar, resp) {
  compases.forEach((m, i) => {
    const bar = barBase + i;
    m.forEach(([t, d, p], k) => {
      const arco = 6 * Math.sin(Math.PI * (k + .5) / m.length);          // la frase crece y decrece
      const acento = t === 0 ? 6 : (t % 1 === 0 ? 2 : -3);
      const leg = d >= 1 ? d - .04 : d * .9;
      nota("Motivo", bar, t, p, leg, velBase + arco + acento);
      if (doblar) nota("Metales", bar, t, p - 12, d * .85, velBase - 8 + acento);
    });
  });
  if (resp) compases.forEach((_, i) => {
    const r = RESP[i]; if (!r) return;
    r.forEach((p, k) => nota("Metales", barBase + i, 2.5 + k * .5, p, .42, 92 - k * 5));
  });
}

// ---- Batería ----
const BD = "Bombo y Caja", PL = "Platos y Toms";
function groove(bar, nivel) {           // nivel 1 = cuerpo, 2 = vuelta
  const v = nivel === 2 ? 6 : 0;
  for (const t of nivel === 2 ? [0, .75, 1.5, 2, 2.75, 3.5] : [0, 1.5, 2, 3.75])
    nota(BD, bar, t, 36, .25, (t === 0 ? 122 : t === 2 ? 116 : 104) + v * .5);
  nota(BD, bar, 1, 38, .25, 112 + v); nota(BD, bar, 3, 38, .25, 116 + v);
  if (nivel === 2) { nota(BD, bar, 1, 39, .25, 84); nota(BD, bar, 3, 39, .25, 88); nota(BD, bar, 2.25, 38, .12, 46); }
  const paso = nivel === 2 ? .25 : .5;
  for (let t = 0; t < 4; t += paso) {
    if (t === 3.5) { nota(PL, bar, t, 46, .4, 86 + v); continue; }
    if (nivel === 2 && t === 3.75) continue;
    const ac = t % 1 === 0 ? 92 : (t % .5 === 0 ? 70 : 52);
    nota(PL, bar, t, 42, .2, ac + v);
  }
}
function redoble(bar, desde, notasTom, v0, v1) {     // semicorcheas hasta el final del compás
  const n = Math.round((4 - desde) * 4);
  for (let k = 0; k < n; k++) {
    const p = notasTom[Math.floor(k * notasTom.length / n)];
    const v = v0 + (v1 - v0) * k / (n - 1);
    nota(p === 38 ? BD : PL, bar, desde + k * .25, p, .2, v);
  }
}

// =================== TENSIÓN (c. 1-8) ===================
for (let bar = 0; bar < 8; bar += 2) nota("Pedal Grave", bar, 0, 28, 7.9, 96);
for (let bar = 0; bar < 4; bar++)                                // pulso en corcheas, filtro cerrado
  for (let t = 0; t < 4; t += .5) nota("Secuencia", bar, t, t === 3.5 && bar % 2 ? 55 : 52, .3, t % 1 === 0 ? 96 : 72);
for (let bar = 4; bar < 8; bar++)
  for (let k = 0; k < 16; k++) nota("Secuencia", bar, k * .25, ARP.Em[k % 8], .2, k % 4 === 0 ? 100 : (k % 2 === 0 ? 82 : 68));
for (let bar = 2; bar < 8; bar++)                                // charles suave
  for (let t = 0; t < 4; t += .5) nota(PL, bar, t, 42, .2, (t % 1 === 0 ? 50 : 34) + bar * 4);
for (let bar = 4; bar < 8; bar++)                                // latido
  for (const t of bar < 6 ? [0, 2] : [0, 1, 2, 3]) nota(BD, bar, t, 36, .25, 88 + (bar - 4) * 8);
nota("Colchón", 2, 0, 52, 23.8, 80); nota("Colchón", 2, 0, 59, 23.8, 76); nota("Colchón", 4, 0, 66, 15.8, 70);
nota("Bajo", 4, 0, 40, 3.8, 84); nota("Bajo", 5, 0, 40, 3.8, 88);
for (let bar = 6; bar < 8; bar++)
  for (let b = 0; b < 4; b++) for (const s of [0, .5, .75]) nota("Bajo", bar, b + s, 40, .2, (s === 0 ? 92 : 76) + (bar - 6) * 8);
nota("Metales", 6, 0, 47, 7.6, 70); nota("Metales", 6, 0, 52, 7.6, 74); nota("Metales", 7, 0, 59, 3.6, 84);
for (let k = 0; k < 4; k++) nota(BD, 7, k * .5, 38, .2, 50 + k * 10);
redoble(7, 2, [48, 48, 45, 45, 41, 41, 38, 38], 78, 122);

// =================== CUERPO (c. 9-24) y VUELTA (c. 26-37) ===================
function seccionRitmica(desde, hasta, nivel) {
  for (let bar = desde; bar < hasta; bar++) {
    const ac = acordeDe(bar), r = RAIZ[ac], v = nivel === 2 ? 6 : 0;
    groove(bar, nivel);
    // bajo galopante x.xx, con salto de octava en el 4.º tiempo
    for (let b = 0; b < 4; b++) for (const s of [0, .5, .75]) {
      const p = b === 3 && s > 0 ? r + 12 : r;
      nota("Bajo", bar, b + s, p, s === 0 ? .32 : .2, (s === 0 ? (b % 2 === 0 ? 112 : 102) : 86) + v);
    }
    // secuencia en semicorcheas (en la vuelta, la 2.ª mitad sube una octava)
    for (let k = 0; k < 16; k++) {
      const oct = nivel === 2 && k >= 8 ? 12 : 0;
      nota("Secuencia", bar, k * .25, ARP[ac][k % 8] + oct, .2, (k % 4 === 0 ? 104 : (k % 2 === 0 ? 86 : 70)) + v);
    }
    // colchón
    TRIADA[ac].forEach((p, i) => nota("Colchón", bar, 0, p + 12, 3.9, 78 - i * 3 + v));
    // golpes de metales
    const golpes = nivel === 2 ? [[0, .45, 108], [1.5, .3, 94]] : [[0, .45, 98]];
    for (const [t, d, vel] of golpes) TRIADA[ac].forEach((p) => nota("Metales", bar, t, p, d, vel));
    if (nivel === 2) nota("Pedal Grave", bar, 0, r < 36 ? r : r - 12, 3.85, 100);
  }
}
seccionRitmica(S.cuerpo, S.quiebre, 1);
nota(PL, S.cuerpo, 0, 49, 1, 108); nota(PL, S.cuerpo + 8, 0, 49, 1, 100);
frase(S.cuerpo, MOT, 98, false, false);                 // 1.ª vez: el motivo solo
frase(S.cuerpo + 8, MOT, 102, false, true);             // 2.ª vez: responden los metales
MOT[6].concat().forEach(([t, d, p]) => nota("Metales", S.cuerpo + 14, t, p - 12, d * .85, 96));
redoble(S.cuerpo + 7, 3, [38, 38, 48, 45], 84, 112);
redoble(S.cuerpo + 15, 2, [38, 38, 48, 48, 45, 45, 41, 41], 80, 124);

// =================== QUIEBRE (c. 25): un golpe y silencio en seco ===================
nota(BD, S.quiebre, 0, 36, .25, 127); nota(BD, S.quiebre, 0, 38, .25, 120);
nota("Bajo", S.quiebre, 0, 40, .3, 120);
TRIADA.Em.forEach((p) => nota("Metales", S.quiebre, 0, p, .3, 112));
nota("Motivo", S.quiebre, 0, 76, .3, 110);
nota(BD, S.quiebre, 3.5, 38, .12, 88); nota(BD, S.quiebre, 3.75, 38, .12, 116);   // anacrusa de caja

// =================== VUELTA ===================
seccionRitmica(S.vuelta, S.enlace, 2);
nota(PL, S.vuelta, 0, 49, 1, 122); nota(PL, S.vuelta + 8, 0, 49, 1, 112);
frase(S.vuelta, MOT, 110, true, true);
frase(S.vuelta + 8, [MOT[0], MOT[1], MOT[2], MOT_FINAL], 114, true, false);
for (const b of [S.vuelta + 3, S.vuelta + 7]) redoble(b, 3, [38, 48, 45, 41], 90, 118);
redoble(S.enlace - 1, 2, [48, 48, 45, 45, 41, 41, 38, 38], 88, 126);

// =================== ENLACE (c. 38-41): vuelve a la tensión para el bucle ===================
nota(PL, S.enlace, 0, 49, 1, 110); nota(BD, S.enlace, 0, 36, .25, 124);
nota("Motivo", S.enlace, 0, 76, 5, 108); nota("Metales", S.enlace, 0, 64, 3.5, 96);
TRIADA.Em.forEach((p) => nota("Colchón", S.enlace, 0, p + 12, 11, 76));
nota("Pedal Grave", S.enlace, 0, 28, 7.9, 100); nota("Pedal Grave", S.enlace + 2, 0, 28, 7.95, 96);
nota("Bajo", S.enlace, 0, 40, 1.5, 110);
for (let bar = S.enlace; bar < S.fin; bar++) {
  const i = bar - S.enlace;
  if (i < 2) for (let k = 0; k < 16; k++) nota("Secuencia", bar, k * .25, ARP.Em[k % 8], .2, (k % 4 === 0 ? 100 : 74) - i * 6);
  else for (let t = 0; t < 4; t += .5) nota("Secuencia", bar, t, 52, .3, t % 1 === 0 ? 94 : 70);
  for (let t = 0; t < 4; t += .5) nota(PL, bar, t, 42, .2, (t % 1 === 0 ? 74 : 50) - i * 8);
  if (i > 0 && i < 3) for (const t of [0, 2]) nota(BD, bar, t, 36, .25, 104 - i * 8);
}

// ---- Clips MIDI ----
for (const [nombre, p] of Object.entries(pistas)) {
  const clip = id++;
  cmd("midi.new_clip", { track: nombre, start: 0, length: Math.round(BARS * BAR_S) });
  for (const n of p.notas) cmd("midi.note_add", { clip, ...n });
}

// ---- Mezcla: ruteo, inserts, envíos ----
const V = JSON.parse(process.env.VOL || "{}");
for (const [nombre, p] of Object.entries(pistas)) {
  cmd("mix.volume", { tracks: [nombre], db: V[nombre] ?? p.vol });
  if (p.pan) { cmd("mix.pan", { tracks: [nombre], pan: p.pan, index: 0 }); cmd("mix.pan", { tracks: [nombre], pan: p.pan, index: 1 }); }
}
cmd("track.output", { tracks: [BD, PL], output: "Bus Percusión" });
cmd("track.input", { tracks: ["Percusión (bus)"], input: "Bus Percusión" });
cmd("track.input", { tracks: ["Reverb"], input: "Envío Reverb" });
cmd("track.input", { tracks: ["Eco"], input: "Envío Eco" });

cmd("mix.insert", { track: "Percusión (bus)", slot: 0, plugin: "compressor",
  params: { threshold: -16, ratio: 3.5, attack: 12, release: 90, knee: 6, makeup: 3, sc_hpf_on: 1, sc_hpf_freq: 90 } });
cmd("mix.insert", { track: "Percusión (bus)", slot: 1, plugin: "saturator", params: { drive: 4, tone: 14000, mix: 40, output: -1 } });
cmd("mix.insert", { track: PL, slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 90 } });
cmd("mix.insert", { track: "Bajo", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 45, low_mid_freq: 300, low_mid_gain: -2.5 } });
cmd("mix.insert", { track: "Bajo", slot: 1, plugin: "saturator", params: { drive: 7, tone: 6000, mix: 50, output: -2 } });
// Secuencia: el filtro que se automatiza va en el slot a
cmd("mix.insert", { track: "Secuencia", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 140, lpf_on: 1, lpf_freq: 1000, lpf_slope: 3 } });
cmd("mix.insert", { track: "Secuencia", slot: 1, plugin: "auto_pan", params: { width: 60, rate: 240, waveform: 1 } });
cmd("mix.insert", { track: "Motivo", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 180, high_mid_freq: 2800, high_mid_gain: 2 } });
cmd("mix.insert", { track: "Metales", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 110, mid_freq: 2500, mid_gain: -2 } });
cmd("mix.insert", { track: "Metales", slot: 1, plugin: "chorus", params: { rate: .5, depth: 25, mix: 30, spread: 100 } });
cmd("mix.insert", { track: "Colchón", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 160, mid_freq: 2200, mid_gain: -3, mid_q: .8 } });
cmd("mix.insert", { track: "Colchón", slot: 1, plugin: "chorus", params: { rate: .35, depth: 55, mix: 50, spread: 100 } });
cmd("mix.insert", { track: "Reverb", slot: 0, plugin: "plate_reverb", params: { mix: 100, decay: 2.4, pre_delay: 25, low_cut: 220, damping: 7500 } });
cmd("mix.insert", { track: "Eco", slot: 0, plugin: "mod_delay",
  params: { time: Math.round(60000 / BPM * .75), feedback: 34, mix: 100, mod_rate: .4, mod_depth: 12, lpf: 5000 } });
cmd("mix.insert", { track: "Eco", slot: 1, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 300 } });

const envio = (track, rev, eco) => {
  if (rev != null) cmd("mix.send", { track, slot: 0, bus: "Envío Reverb", level_db: rev });
  if (eco != null) cmd("mix.send", { track, slot: 1, bus: "Envío Eco", level_db: eco });
};
envio("Motivo", -9, -13); envio("Metales", -10, null); envio("Secuencia", -17, -15);
envio("Colchón", -6, null); envio("Percusión (bus)", -19, null);

// máster: EQ -> compresor de bus -> maximizador
cmd("mix.insert", { track: "Master 1", slot: 0, plugin: "eq_7band", params: { hpf_on: 1, hpf_freq: 28, hpf_slope: 3, output_gain: Number(process.env.GAN ?? -0.6) } });
cmd("mix.insert", { track: "Master 1", slot: 1, plugin: "compressor",
  params: { threshold: -10, ratio: 2, attack: 25, release: 160, knee: 8, makeup: 0, sc_hpf_on: 1, sc_hpf_freq: 100 } });
cmd("mix.insert", { track: "Master 1", slot: 2, plugin: "maximizer",
  params: { threshold: Number(process.env.MAX_THR ?? 0), ceiling: -2, release: 80 } });

// ---- Automatización ----
const punto = (track, param, bar, beat, value) => cmd("automation.set_point", { track, param, at: pos(bar, beat), value });
// filtro de la Secuencia (plugin en slot a): se abre en la Tensión, tope en la Vuelta, se cierra en el Enlace
const F = "plugin:a:lpf_freq";
[[0, 0, 380], [4, 0, 900], [7, 3.9, 4200], [8, 0, 5200], [16, 0, 6500], [23, 3.9, 7500], [24, 0, 2000],
 [25, 0, 9500], [36, 3.9, 12000], [37, 0, 6000], [39, 0, 1200], [40, 3.95, 380]]
  .forEach(([b, t, v]) => punto("Secuencia", F, b, t, v));
// colchón: entra de a poco; se corta en el Quiebre
const vc = V["Colchón"] ?? pistas["Colchón"].vol;
[[0, 0, vc - 14], [2, 0, vc - 14], [7, 3.9, vc + 2], [8, 0, vc], [24, 0, vc], [24, .3, -90], [24, 3.9, -90],
 [25, 0, vc + 2], [37, 0, vc + 2], [40, 3.95, vc - 14]].forEach(([b, t, v]) => punto("Colchón", "volume", b, t, v));
// motivo: un poco más arriba en la Vuelta
const vm = V["Motivo"] ?? pistas["Motivo"].vol;
[[0, 0, vm], [24, 3.9, vm], [25, 0, vm + 1.5], [37, 0, vm + 1.5], [38, 1, vm - 4], [40, 3.95, vm - 4]]
  .forEach(([b, t, v]) => punto("Motivo", "volume", b, t, v));
// reverb y eco: se cierran en el Quiebre para que el silencio quede seco
for (const aux of ["Reverb", "Eco"])
  [[0, 0, 0], [24, .4, 0], [24, .6, -90], [24, 3.4, -90], [24, 3.5, 0]].forEach(([b, t, v]) => punto(aux, "volume", b, t, v));

// bus de percusión: contenido en Tensión y Cuerpo, arriba en la Vuelta
[[0, 0, -3], [7, 0, -3], [8, 0, -1.5], [24, 3.4, -1.5], [24, 3.5, 1], [37, 1, 1], [38, 0, -3], [40, 3.95, -3]]
  .forEach(([b, t, v]) => punto("Percusión (bus)", "volume", b, t, v));

// ---- Marcadores ----
[["Tensión", S.tension], ["Cuerpo", S.cuerpo], ["Cuerpo — respuesta", S.cuerpo + 8], ["Quiebre", S.quiebre],
 ["Vuelta", S.vuelta], ["Enlace (bucle)", S.enlace], ["Fin / volver a Tensión", S.fin]]
  .forEach(([name, b]) => cmd("markers.add", { name, at: pos(b), kind: "marker" }));

writeFileSync(process.argv[2], lineas.join("\n") + "\n");
console.log(`${lineas.length} comandos; fin en ${(BARS * BAR_S / SR).toFixed(4)} s`);
