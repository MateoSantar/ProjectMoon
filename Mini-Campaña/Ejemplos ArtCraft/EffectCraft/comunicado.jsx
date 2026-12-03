// COMUNICADO DE LA CABEZA // SÉPTIMA NORMA — cortina institucional (11 s, 1920x1080, 30 fps)
// Se corre sobre un proyecto NUEVO de EffectCraft.
var LOG = [];
function tryit(n, f) { try { return f(); } catch (e) { LOG.push("ERR " + n + ": " + e.message); return null; } }

var W = 1920, H = 1080, FPS = 30, DUR = 11;
var HUESO = [0.839, 0.796, 0.714], CARM = [0.816, 0.149, 0.173], CARM2 = [0.557, 0.106, 0.106],
    ORO = [0.612, 0.478, 0.208], NEGRO = [0.051, 0.043, 0.047];
var F_TIT = "Bahnschrift-SemiBoldCondensed", F_BOLD = "Bahnschrift-BoldCondensed", F_LIGHT = "Bahnschrift-SemiLightCondensed", F_MONO = "CascadiaMonoRoman-Regular", F_MONOB = "CascadiaMonoRoman-SemiBold";
function fr(n) { return n / FPS; }

var proj = app.project;
function comp(name) { return proj.items.addComp(name, W, H, 1, DUR, FPS); }
function tg(l) { return l.property("ADBE Transform Group"); }
function P(l, n) { return tg(l).property(n); }
function ease(prop, infl) {
  var ez = new KeyframeEase(0, infl || 70);
  for (var k = 1; k <= prop.numKeys; k++) {
    var ok = false, arrs = [[ez], [ez, ez], [ez, ez, ez]];
    for (var a = 0; a < arrs.length && !ok; a++) { try { prop.setTemporalEaseAtKey(k, arrs[a], arrs[a]); ok = true; } catch (e) {} }
    if (!ok) LOG.push("ease fail " + prop.name);
  }
}
function keys(prop, arr, infl) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(arr[i][0], arr[i][1]); if (infl !== 0) ease(prop, infl); }
function hold(prop) { for (var k = 1; k <= prop.numKeys; k++) tryit("hold", function () { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD); }); }
function text(c, str, font, size, color, pos, just, tracking) {
  var l = c.layers.addText(str);
  var st = l.property("ADBE Text Properties").property("ADBE Text Document");
  var d = st.value; d.font = font; d.fontSize = size; d.fillColor = color; d.tracking = tracking || 0;
  d.justification = just === "L" ? ParagraphJustification.LEFT_JUSTIFY : (just === "R" ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY);
  st.setValue(d);
  P(l, "ADBE Position").setValue(pos);
  return l;
}
// animador por caracteres: props = {matchName: valor}; el rango (Start) va de 0 a 100 entre t0 y t1
function animIn(l, props, t0, t1, smooth, infl) {
  var a = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
  var ap = a.property("ADBE Text Animator Properties");
  for (var k in props) (function (k) { tryit("anim " + k, function () { ap.addProperty(k).setValue(props[k]); }); })(k);
  var sel = a.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
  if (smooth !== undefined) tryit("smooth", function () { sel.property("Advanced").property("Smoothness").setValue(smooth); });
  var s = sel.property("ADBE Text Percent Start");
  keys(s, [[t0, 0], [t1, 100]], infl === undefined ? 55 : infl);
  return a;
}
function shapeLayer(c, name) { var l = c.layers.addShape(); l.name = name; P(l, "ADBE Position").setValue([0, 0]); P(l, "ADBE Anchor Point").setValue([0, 0]); return l; }
function root(l) { return l.property("ADBE Root Vectors Group"); }
function group(parent, name) { var g = parent.addProperty("ADBE Vector Group"); g.name = name; return g.property("ADBE Vectors Group"); }
function path(gc, verts, closed) { var pg = gc.addProperty("ADBE Vector Shape - Group"); var s = new Shape(); s.vertices = verts; s.closed = !!closed; pg.property("ADBE Vector Shape").setValue(s); return pg; }
function stroke(gc, color, w) { var s = gc.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue([color[0], color[1], color[2], 1]); s.property("ADBE Vector Stroke Width").setValue(w); return s; }
function fill(gc, color) { var f = gc.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue([color[0], color[1], color[2], 1]); return f; }
function trim(parent, t0, t1, infl) { var tr = parent.addProperty("ADBE Vector Filter - Trim"); keys(tr.property("ADBE Vector Trim End"), [[t0, 0], [t1, 100]], infl || 70); return tr; }
function fx(l, id) { return l.property("ADBE Effect Parade").addProperty(id); }
function adj(c, name) { var l = c.layers.addSolid([1, 1, 1], name, W, H, 1); l.adjustmentLayer = true; return l; }
function rectMask(l, x0, y0, x1, y1, feather) {
  var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  var s = new Shape(); s.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; s.closed = true;
  m.property("ADBE Mask Shape").setValue(s);
  if (feather) m.property("ADBE Mask Feather").setValue([feather, feather]);
  return m;
}

app.beginUndoGroup("Comunicado");

// ───────────────────────── FONDO (imagen + paralaje + desenfoque) ─────────────────────────
var foot = proj.importFile(new ImportOptions(new File("C:/Users/Pc/craft/in/hp_panal-52.png")));
var cFondo = comp("FONDO");
var img = cFondo.layers.add(foot); img.name = "ciudad";
keys(P(img, "ADBE Scale"), [[0, [232, 232]], [DUR, [252, 252]]], 0);
keys(P(img, "ADBE Position"), [[0, [1040, 470]], [DUR, [880, 500]]], 0);
var gb = fx(img, "ec.blur.gaussian");
keys(gb.property(1), [[0, 46], [1.7, 7], [7.7, 7], [8.7, 24]], 60);
tryit("repeat edge", function () { gb.property(3).setValue(1); });
var hs = fx(img, "ec.color.huesaturation");
tryit("sat", function () { hs.property("ADBE HUE SATURATION-0005").setValue(-28); });
var lv = fx(img, "ec.color.levels");
tryit("lv", function () { lv.property("ADBE Easy Levels2-0004").setValue(0.82); lv.property("ADBE Easy Levels2-0006").setValue(0.62); });
var velo = cFondo.layers.addSolid(NEGRO, "velo", W, H, 1);
keys(P(velo, "ADBE Opacity"), [[0, 38], [7.7, 38], [8.7, 62]], 60);

// ───────────────────────── REJILLA (hexágonos que se dibujan) ─────────────────────────
var cRej = comp("REJILLA");
var R = 120, S3 = Math.sqrt(3);
var rings = [[], [], []], cands = [];
for (var cx = -1; cx <= 11; cx++) for (var ry = -1; ry <= 5; ry++) {
  var x = cx * 1.5 * R + 60, y = ry * S3 * R + ((cx & 1) ? S3 * R / 2 : 0) + 20;
  var dx = (x - 960) / 780, dy = (y - 520) / 330, d = Math.sqrt(dx * dx + dy * dy);
  var v = []; for (var a = 0; a < 6; a++) v.push([x + R * Math.cos(a * Math.PI / 3), y + R * Math.sin(a * Math.PI / 3)]);
  rings[d < 1 ? 0 : (d < 1.55 ? 1 : 2)].push(v);
  if (d >= 1.05 && x > 200 && x < 1720 && y > 150 && y < 930) cands.push({ v: v, ang: Math.atan2(y - 520, x - 960) });
}
cands.sort(function (p, q) { return p.ang - q.ang; });
var ringOp = [13, 32, 55], ringT = [0.35, 0.7, 1.05];
for (var i = 0; i < 3; i++) {
  var l = shapeLayer(cRej, "anillo " + (i + 1));
  var gc = group(root(l), "hex");
  for (var j = 0; j < rings[i].length; j++) path(gc, rings[i][j], true);
  stroke(gc, ORO, 2);
  var tr = trim(gc, ringT[i], ringT[i] + 1.9, 75);
  tryit("trim offset", function () { tr.property("ADBE Vector Trim Offset").expression = "time*14"; });
  P(l, "ADBE Opacity").setValue(ringOp[i]);
}
// siete celdas marcadas en carmesí (la norma n.º 7)
var marc = shapeLayer(cRej, "celdas marcadas");
for (var j = 0; j < 7; j++) {
  var v = cands[Math.floor(j * cands.length / 7)].v;
  var g2 = group(root(marc), "celda " + (j + 1));
  path(g2, v, true); stroke(g2, CARM, 2.6);
  var t0 = 2.2 + j * 0.45;
  trim(g2, t0, t0 + 0.7, 70);
}
P(marc, "ADBE Opacity").expression = "55 + 25*Math.sin(time*2.2)";
LOG.push("cands " + cands.length + " hex: " + rings[0].length + "/" + rings[1].length + "/" + rings[2].length);

// ───────────────────────── TÍTULO ─────────────────────────
var cTit = comp("TITULO");
var kicker = text(cTit, "// AVISO DE CUMPLIMIENTO OBLIGATORIO — AÑO 7 d.F. //", F_MONO, 23, ORO, [960, 312], "C", 120);
animIn(kicker, { "ADBE Text Opacity": 0 }, 0.9, 1.8, 0, 0);
var tit = text(cTit, "COMUNICADO DE LA CABEZA", F_TIT, 116, HUESO, [960, 432], "C", 70);
animIn(tit, { "ADBE Text Opacity": 0, "ADBE Text Position 3D": [0, 46, 0], "ADBE Text Blur": [0, 14] }, 1.2, 2.4, 100, 60);
tit.motionBlur = true;
var regla = shapeLayer(cTit, "regla");
var gr = group(root(regla), "linea"); path(gr, [[420, 476], [1500, 476]], false); stroke(gr, CARM, 3);
var trR = gr.addProperty("ADBE Vector Filter - Trim");
keys(trR.property("ADBE Vector Trim Start"), [[2.1, 50], [2.9, 0]], 75);
keys(trR.property("ADBE Vector Trim End"), [[2.1, 50], [2.9, 100]], 75);
var gr2 = group(root(regla), "remates"); path(gr2, [[420, 466], [420, 486]], false); path(gr2, [[1500, 466], [1500, 486]], false); stroke(gr2, CARM, 3);
trim(gr2, 2.8, 3.1, 60);
var norma = text(cTit, "SÉPTIMA NORMA", F_BOLD, 176, CARM, [960, 664], "C", 110);
animIn(norma, { "ADBE Text Opacity": 0, "ADBE Text Scale 3D": [145, 145, 100], "ADBE Text Tracking Amount": 18, "ADBE Text Blur": [22, 0] }, 2.6, 3.7, 100, 60);
norma.motionBlur = true;
var sub = text(cTit, "FABRICAR, VENDER O PORTAR ARMAS DE FUEGO EXIGE LICENCIA DE LA CABEZA.", F_MONO, 24, HUESO, [960, 744], "C", 40);
animIn(sub, { "ADBE Text Opacity": 0 }, 3.6, 4.9, 0, 0);
P(sub, "ADBE Opacity").setValue(82);
cTit.motionBlur = true;

// ───────────────────────── HUD (código mono, contador, barra de progreso) ─────────────────────────
var cHud = comp("HUD");
var ctrl = cHud.layers.addNull(); ctrl.name = "CTRL";
var sl = fx(ctrl, "ADBE Slider Control"); sl.name = "Progreso";
keys(sl.property(1), [[1.0, 0], [3.2, 34], [4.6, 41], [7.4, 100]], 65);
var PEXP = 'thisComp.layer("CTRL").effect("Progreso")(1)';
// escuadras
var esq = shapeLayer(cHud, "escuadras");
var ge = group(root(esq), "esquinas"), M = 56, Lq = 70;
path(ge, [[M, M + Lq], [M, M], [M + Lq, M]], false); path(ge, [[W - M - Lq, M], [W - M, M], [W - M, M + Lq]], false);
path(ge, [[W - M, H - M - Lq], [W - M, H - M], [W - M - Lq, H - M]], false); path(ge, [[M + Lq, H - M], [M, H - M], [M, H - M - Lq]], false);
stroke(ge, HUESO, 2.5); trim(ge, 0.4, 1.3, 70);
P(esq, "ADBE Opacity").setValue(75);
// arriba izquierda
var h1 = text(cHud, "LA CABEZA // CANAL OFICIAL", F_MONOB, 24, HUESO, [96, 104], "L", 80);
animIn(h1, { "ADBE Text Opacity": 0 }, 0.6, 1.3, 0, 0);
var h2 = text(cHud, "EXP. N7-0007/C · DIFUSIÓN GENERAL · 12 SECTORES", F_MONO, 19, ORO, [96, 136], "L", 60);
animIn(h2, { "ADBE Text Opacity": 0 }, 0.9, 1.9, 0, 0);
// arriba derecha: contador
var cnt = text(cHud, "REG 00:00:00", F_MONOB, 24, HUESO, [W - 96, 104], "R", 80);
cnt.property("ADBE Text Properties").property("ADBE Text Document").expression =
  'function z(n,l){var s=""+n; while(s.length<l) s="0"+s; return s;}\nvar f=Math.round(time*30);\n"REG " + z(Math.floor(f/30),2) + ":" + z(f%30,2) + " · F" + z(f,4)';
keys(P(cnt, "ADBE Opacity"), [[0.5, 0], [0.9, 100]], 50);
var emi = text(cHud, "EN EMISIÓN", F_MONO, 19, CARM, [W - 96, 136], "R", 120);
P(emi, "ADBE Opacity").expression = "time < 0.9 ? 0 : (Math.floor(time*2) % 2 == 0 ? 100 : 35)";
var punto = shapeLayer(cHud, "punto");
var gp = group(root(punto), "p"); var el = gp.addProperty("ADBE Vector Shape - Ellipse"); el.property("ADBE Vector Ellipse Size").setValue([12, 12]); el.property("ADBE Vector Ellipse Position").setValue([W - 96 - 158, 129]); fill(gp, CARM);
P(punto, "ADBE Opacity").expression = "time < 0.9 ? 0 : (Math.floor(time*2) % 2 == 0 ? 100 : 20)";
// barra de progreso
var BX = 480, BY = 938, BW = 960, BH = 12;
var marco = shapeLayer(cHud, "barra marco");
var gm = group(root(marco), "marco"); path(gm, [[BX - 6, BY - 6], [BX + BW + 6, BY - 6], [BX + BW + 6, BY + BH + 6], [BX - 6, BY + BH + 6]], true); stroke(gm, ORO, 1.6); trim(gm, 0.7, 1.5, 70);
var rell = cHud.layers.addShape(); rell.name = "barra relleno";
P(rell, "ADBE Anchor Point").setValue([0, 0]); P(rell, "ADBE Position").setValue([BX, BY]);
var gf = group(root(rell), "relleno"); var rc = gf.addProperty("ADBE Vector Shape - Rect"); rc.property("ADBE Vector Rect Size").setValue([BW, BH]); rc.property("ADBE Vector Rect Position").setValue([BW / 2, BH / 2]); fill(gf, CARM);
P(rell, "ADBE Scale").expression = "[" + PEXP + ", 100]";
var segs = shapeLayer(cHud, "barra segmentos");
var gs = group(root(segs), "cortes"); for (var k = 1; k < 12; k++) path(gs, [[BX + BW * k / 12, BY - 1], [BX + BW * k / 12, BY + BH + 1]], false); stroke(gs, NEGRO, 3);
var lab = text(cHud, "DIFUNDIENDO", F_MONO, 20, HUESO, [BX - 6, BY - 26], "L", 80);
lab.property("ADBE Text Properties").property("ADBE Text Document").expression =
  'var p=' + PEXP + '; var n=Math.max(1,Math.min(12,Math.ceil(p/100*12))); var s=(n<10?"0":"")+n;\np>=99.95 ? "DIFUSIÓN COMPLETA · 12 / 12 SECTORES" : "DIFUNDIENDO · SECTOR " + s + " / 12"';
keys(P(lab, "ADBE Opacity"), [[0.9, 0], [1.3, 100]], 50);
var pct = text(cHud, "000 %", F_MONOB, 20, HUESO, [BX + BW + 6, BY - 26], "R", 80);
pct.property("ADBE Text Properties").property("ADBE Text Document").expression =
  'var p=Math.round(' + PEXP + '); var s=""+p; while(s.length<3) s="0"+s; s+" %"';
keys(P(pct, "ADBE Opacity"), [[0.9, 0], [1.3, 100]], 50);
var pie = text(cHud, "LA VIGENCIA DE ESTA NORMA NO ADMITE EXCEPCIONES.", F_MONO, 17, ORO, [960, BY + 62], "C", 160);
animIn(pie, { "ADBE Text Opacity": 0 }, 4.6, 5.6, 0, 0);

// ───────────────────────── CIERRE ─────────────────────────
var cCie = comp("CIERRE");
var fin = text(cCie, "Cumplir es vivir.", F_LIGHT, 150, HUESO, [960, 585], "C", 30);
animIn(fin, { "ADBE Text Opacity": 0, "ADBE Text Position 3D": [0, 26, 0], "ADBE Text Blur": [18, 18] }, 8.5, 9.7, 100, 60);
fin.motionBlur = true;
var rf = shapeLayer(cCie, "regla cierre");
var grf = group(root(rf), "linea"); path(grf, [[820, 640], [1100, 640]], false); stroke(grf, CARM, 3);
var trf = grf.addProperty("ADBE Vector Filter - Trim");
keys(trf.property("ADBE Vector Trim Start"), [[9.3, 50], [9.9, 0]], 75);
keys(trf.property("ADBE Vector Trim End"), [[9.3, 50], [9.9, 100]], 75);
var firma = text(cCie, "LA CABEZA", F_MONOB, 24, ORO, [960, 694], "C", 420);
animIn(firma, { "ADBE Text Opacity": 0 }, 9.6, 10.1, 0, 0);
cCie.motionBlur = true;

// ───────────────────────── ESCENA (todo junto, con paralaje) ─────────────────────────
var cEsc = comp("ESCENA");
var lf = cEsc.layers.add(cFondo);
var lr = cEsc.layers.add(cRej); lr.name = "REJILLA";
tryit("blend", function () { lr.blendingMode = BlendingMode.ADD; });
keys(P(lr, "ADBE Scale"), [[0, [112, 112]], [DUR, [103, 103]]], 0);
keys(P(lr, "ADBE Position"), [[0, [930, 548]], [DUR, [990, 534]]], 0);
keys(P(lr, "ADBE Opacity"), [[0, 100], [7.7, 100], [8.6, 45]], 60);
// placa oscura detrás del texto (máscara con calado)
var placa = cEsc.layers.addSolid(NEGRO, "placa", W, H, 1);
tryit("mask", function () { rectMask(placa, 250, 250, 1670, 790, 260); });
keys(P(placa, "ADBE Opacity"), [[0.6, 0], [1.6, 80]], 60);
var lt = cEsc.layers.add(cTit); lt.name = "TITULO";
keys(P(lt, "ADBE Opacity"), [[7.7, 100], [8.4, 0]], 60);
keys(P(lt, "ADBE Scale"), [[0.9, [97, 97]], [7.7, [100, 100]], [8.4, [106, 106]]], 0);
var gbt = fx(lt, "ec.blur.gaussian"); keys(gbt.property(1), [[7.7, 0], [8.4, 30]], 60);
lt.outPoint = 8.5;
var lc = cEsc.layers.add(cCie); lc.name = "CIERRE"; lc.inPoint = 8.4;
keys(P(lc, "ADBE Scale"), [[8.4, [96, 96]], [DUR, [101, 101]]], 0);
var lh = cEsc.layers.add(cHud); lh.name = "HUD";

// ───────────────────────── COMUNICADO (glitch + acabado) ─────────────────────────
var main = comp("COMUNICADO");
main.bgColor = [0, 0, 0];
var base = main.layers.add(cEsc); base.name = "ESCENA";
var G0 = 154, G1 = 176; // cuadros del glitch
var tapa = main.layers.addSolid([0, 0, 0], "tapa glitch", W, H, 1); tapa.inPoint = fr(G0); tapa.outPoint = fr(G1);
var chans = [["R", 10, 10, null], ["G", null, 10, 10], ["B", 10, null, 10]]; // [nombre, verde, azul, rojo] -> 10 = Full Off
var jitter = [[156, 20], [158, -9], [160, 34], [162, 7], [164, -16], [166, 5], [168, 0], [172, 12], [174, 0]];
for (var i = 0; i < 3; i++) {
  var cl = main.layers.add(cEsc); cl.name = "canal " + chans[i][0]; cl.inPoint = fr(G0); cl.outPoint = fr(G1);
  var sc = fx(cl, "ec.channel.shiftchannels");
  if (chans[i][3]) sc.property(2).setValue(10);
  if (chans[i][1]) sc.property(3).setValue(10);
  if (chans[i][2]) sc.property(4).setValue(10);
  tryit("add", function () { cl.blendingMode = BlendingMode.ADD; });
  var pp = P(cl, "ADBE Position"), dir = i === 0 ? 1 : (i === 2 ? -1 : 0);
  pp.setValueAtTime(fr(G0), [960, 540]);
  for (var j = 0; j < jitter.length; j++) pp.setValueAtTime(fr(jitter[j][0]), [960 + dir * jitter[j][1], 540 + (i === 1 ? (jitter[j][1] > 15 ? 5 : 0) : 0)]);
  hold(pp);
}
// franjas desplazadas (capas de ajuste con máscara + Transformar)
var bands = [[157, 162, 396, 452, 70], [159, 165, 586, 668, -130], [162, 167, 880, 918, 220], [172, 174, 300, 330, -60]];
for (var i = 0; i < bands.length; i++) {
  var b = bands[i], al = adj(main, "franja " + (i + 1)); al.inPoint = fr(b[0]); al.outPoint = fr(b[1]);
  tryit("band mask", function () { rectMask(al, 0, b[2], W, b[3], 0); });
  var tf = fx(al, "ec.distort.transform"); tf.property(2).setValue([960 + b[4], 540]);
}
// blanco y negro breve
var bn = adj(main, "blanco y negro"); bn.inPoint = fr(160); bn.outPoint = fr(164);
var hs2 = fx(bn, "ec.color.huesaturation"); tryit("bn", function () { hs2.property("ADBE HUE SATURATION-0005").setValue(-100); });
var lv2 = fx(bn, "ec.color.levels"); tryit("bn lv", function () { lv2.property("ADBE Easy Levels2-0003").setValue(0.8); });
// acabado: viñeta + grano
var look = adj(main, "ACABADO");
var vg = fx(look, "ec.stylize.ccvignette"); vg.property(1).setValue(95);
var nz = fx(look, "ec.noise.noise"); nz.property(1).setValue(7); nz.property(2).setValue(0);
// fundidos
var negro = main.layers.addSolid([0, 0, 0], "fundido", W, H, 1);
keys(P(negro, "ADBE Opacity"), [[0, 100], [0.9, 0], [10.3, 0], [10.9, 100]], 60);
main.motionBlur = true;
tryit("open", function () { main.openInViewer(); });

app.endUndoGroup();
LOG.join("\n");
