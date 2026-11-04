"use strict";
/* Grafo estilo Obsidian: simulación de fuerzas propia + canvas. Sin dependencias.
   Usa globales de app.js (notes, byTitle, byPath, state, go, mode, ...) sólo en tiempo de ejecución. */

const GROUPS = [
  ["Jugadores", ["Personajes/Jugadores"], "#7d9fcc"],
  ["Enemigos", ["Personajes/Enemigos"], "#d0544a"],
  ["Fixers y NPC", ["Personajes"], "#6aa874"],
  ["Anormalidades", ["Anormalidades"], "#a084d6"],
  ["Corps", ["Corps"], "#d1a654"],
  ["Sindicatos", ["Sindicatos"], "#d98a4e"],
  ["Lugares", ["Lugares", "Sectores"], "#5fa8a0"],
  ["Conceptos", ["Conceptos", "Singularidades", "Sucesos"], "#bfb39a"],
  ["Sesiones y notas", ["Sesiones", "Anotaciones"], "#857d70"],
  ["Otros", [""], "#cfc6b6"],
];
const SESSION_GROUP = 8;
function groupOf(folder) {
  for (let i = 0; i < GROUPS.length - 1; i++) {
    if (GROUPS[i][1].some((p) => folder === p || folder.startsWith(`${p}/`))) return i;
  }
  return GROUPS.length - 1;
}

const G = {
  canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
  nodes: [], links: [], adj: new Map(),
  view: { x: 0, y: 0, k: 1 },
  alpha: 0, raf: 0,
  hover: null, drag: null, query: "",
  center: null, imgs: new Map(), pos: new Map(),
};
const gset = () => (state.graph ||= { orphans: true, sessions: true, hidden: [], depth: 1 });

// ------------------------------------------------------------------ construcción

function buildGraph(centerPath) {
  const s = gset();
  const allowed = notes.filter((n) => {
    const g = groupOf(n.folder);
    if (s.hidden.includes(g)) return false;
    if (!s.sessions && g === SESSION_GROUP) return false;
    return true;
  });
  const inSet = new Set(allowed.map((n) => n.path));
  const pairs = new Map();
  for (const n of allowed) {
    for (const m of n.content.matchAll(/!?\[\[([^\]|#\\]+)/g)) {
      const t = byTitle.get(m[1].trim().split("/").pop().toLowerCase());
      if (!t || t === n || !inSet.has(t.path)) continue;
      const key = n.path < t.path ? `${n.path}\n${t.path}` : `${t.path}\n${n.path}`;
      pairs.set(key, true);
    }
  }
  const adj = new Map(allowed.map((n) => [n.path, new Set()]));
  for (const key of pairs.keys()) {
    const [a, b] = key.split("\n");
    adj.get(a).add(b);
    adj.get(b).add(a);
  }

  let keep = new Set(allowed.map((n) => n.path));
  const center = centerPath && byPath.get(centerPath) ? centerPath : null;
  if (center) {
    if (!adj.has(center)) adj.set(center, new Set());
    keep = new Set([center]);
    let frontier = [center];
    for (let d = 0; d < s.depth; d++) {
      const next = [];
      for (const p of frontier) for (const q of adj.get(p) || []) if (!keep.has(q)) { keep.add(q); next.push(q); }
      frontier = next;
    }
  } else if (!s.orphans) {
    keep = new Set([...keep].filter((p) => adj.get(p).size > 0));
  }

  // conservar posiciones de la vista anterior para que no "salte"
  for (const n of G.nodes) G.pos.set(n.path, { x: n.x, y: n.y });
  const list = [...keep].map((p) => byPath.get(p)).filter(Boolean).sort((a, b) => cmp(a.path, b.path));
  G.nodes = list.map((n, i) => {
    const deg = [...(adj.get(n.path) || [])].filter((q) => keep.has(q)).length;
    const old = G.pos.get(n.path);
    const ang = i * 2.39996, rad = 14 * Math.sqrt(i + 1);
    const node = {
      path: n.path, title: n.title, folder: n.folder, note: n,
      group: groupOf(n.folder), deg,
      r: Math.min(5 + Math.sqrt(deg) * 2.6, 24) + (n.sheet.portrait ? 3 : 0),
      x: old ? old.x : n.path === center ? 0 : Math.cos(ang) * rad,
      y: old ? old.y : n.path === center ? 0 : Math.sin(ang) * rad,
      vx: 0, vy: 0, fixed: false, match: false,
    };
    if (n.sheet.portrait) loadPortrait(node, n.sheet.portrait.name);
    return node;
  });
  const idx = new Map(G.nodes.map((n, i) => [n.path, i]));
  G.links = [...pairs.keys()].map((k) => k.split("\n")).filter(([a, b]) => idx.has(a) && idx.has(b))
    .map(([a, b]) => ({ s: G.nodes[idx.get(a)], t: G.nodes[idx.get(b)] }));
  G.adj = new Map(G.nodes.map((n) => [n, new Set()]));
  for (const l of G.links) { G.adj.get(l.s).add(l.t); G.adj.get(l.t).add(l.s); }
  G.center = center ? G.nodes[idx.get(center)] : null;
  applyQuery();
}

function loadPortrait(node, name) {
  let img = G.imgs.get(name);
  if (!img) {
    img = new Image();
    img.onload = () => requestDraw();
    img.src = imgUrl(name);
    G.imgs.set(name, img);
  }
  node.img = img;
}

// ------------------------------------------------------------------ física

function tick() {
  const N = G.nodes, a = G.alpha;
  const local = !!G.center;
  const REP = local ? 420 : 170, LEN = local ? 90 : 48, SPRING = 0.08, GRAV = local ? 0.035 : 0.028;
  for (let i = 0; i < N.length; i++) {
    const p = N[i];
    for (let j = i + 1; j < N.length; j++) {
      const q = N[j];
      let dx = q.x - p.x, dy = q.y - p.y;
      let d2 = dx * dx + dy * dy;
      if (d2 > 250000) continue;
      if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
      const f = (REP * a) / d2;
      p.vx -= dx * f; p.vy -= dy * f;
      q.vx += dx * f; q.vy += dy * f;
    }
  }
  for (const { s, t } of G.links) {
    const dx = t.x - s.x, dy = t.y - s.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const k = ((d - LEN) / d) * SPRING * a;
    const ws = t.deg / (s.deg + t.deg || 1), wt = 1 - ws; // el nodo con menos enlaces se mueve más
    s.vx += dx * k * ws; s.vy += dy * k * ws;
    t.vx -= dx * k * wt; t.vy -= dy * k * wt;
  }
  for (const n of N) {
    if (n.fixed) { n.vx = n.vy = 0; continue; }
    n.vx -= n.x * GRAV * a;
    n.vy -= n.y * GRAV * a;
    n.vx *= 0.6; n.vy *= 0.6;
    n.x += n.vx; n.y += n.vy;
  }
  if (G.center && !G.center.fixed) { G.center.x *= 0.9; G.center.y *= 0.9; }
  G.alpha *= G.drag ? 1 : 0.972;
  if (G.alpha < 0.003) G.alpha = 0;
}

// ------------------------------------------------------------------ vista

function fitView(pad = 60) {
  if (!G.nodes.length || !G.w) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of G.nodes) {
    x0 = Math.min(x0, n.x - n.r); y0 = Math.min(y0, n.y - n.r);
    x1 = Math.max(x1, n.x + n.r); y1 = Math.max(y1, n.y + n.r);
  }
  const k = Math.min((G.w - pad * 2) / (x1 - x0 || 1), (G.h - pad * 2) / (y1 - y0 || 1), G.center ? 1.5 : 2.2);
  G.view.k = Math.max(0.15, k);
  G.view.x = G.w / 2 - ((x0 + x1) / 2) * G.view.k;
  G.view.y = G.h / 2 - ((y0 + y1) / 2) * G.view.k;
}
const toWorld = (sx, sy) => ({ x: (sx - G.view.x) / G.view.k, y: (sy - G.view.y) / G.view.k });

function draw() {
  const { ctx, view, dpr } = G;
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, G.w, G.h);
  ctx.translate(view.x, view.y);
  ctx.scale(view.k, view.k);
  const k = view.k;
  const hov = G.hover;
  const near = hov ? G.adj.get(hov) : null;
  const q = !!G.query;
  const dim = (n) => (hov ? n !== hov && !near.has(n) : q ? !n.match : false);

  ctx.lineCap = "round";
  for (const l of G.links) {
    const hot = hov && (l.s === hov || l.t === hov);
    ctx.strokeStyle = hot ? "rgba(209,166,84,.85)" : hov || q ? "rgba(160,145,120,.06)" : "rgba(160,145,120,.22)";
    ctx.lineWidth = (hot ? 1.6 : 1) / k;
    ctx.beginPath();
    ctx.moveTo(l.s.x, l.s.y);
    ctx.lineTo(l.t.x, l.t.y);
    ctx.stroke();
  }

  const labelBase = Math.max(0, Math.min(1, (k - 0.55) / 0.6));
  for (const n of G.nodes) {
    const faded = dim(n);
    ctx.globalAlpha = faded ? 0.14 : 1;
    const col = GROUPS[n.group][2];
    if (n.img && n.img.complete && n.img.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.clip();
      const iw = n.img.naturalWidth, ih = n.img.naturalHeight, s = (n.r * 2) / Math.min(iw, ih);
      ctx.drawImage(n.img, n.x - (iw * s) / 2, n.y - n.r, iw * s, ih * s); // anclado arriba: se ve la cara
      ctx.restore();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2 / k;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (n.note.sheet.dead) {
      ctx.strokeStyle = "rgba(14,13,12,.9)";
      ctx.lineWidth = 1.6 / k;
      ctx.beginPath();
      ctx.moveTo(n.x - n.r * 0.6, n.y - n.r * 0.6); ctx.lineTo(n.x + n.r * 0.6, n.y + n.r * 0.6);
      ctx.moveTo(n.x + n.r * 0.6, n.y - n.r * 0.6); ctx.lineTo(n.x - n.r * 0.6, n.y + n.r * 0.6);
      ctx.stroke();
    }
    if (n === G.center || n === hov || (q && n.match)) {
      ctx.strokeStyle = "#d1a654";
      ctx.lineWidth = 2.5 / k;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + 4 / k, 0, Math.PI * 2);
      ctx.stroke();
    }
    const forced = n === hov || (near && near.has(n)) || n === G.center || (q && n.match);
    let la = forced ? 1 : n.deg >= 7 ? Math.max(labelBase, 0.8) : labelBase;
    if (faded) la = Math.min(la, 0.12);
    if (la > 0.02) {
      ctx.globalAlpha = la;
      // tamaño fijo en pantalla (9–13 px), como en Obsidian: legible con cualquier zoom
      const fs = (forced ? 13 : Math.min(13, Math.max(9, 11 * k))) / k;
      ctx.font = `${n === hov ? 600 : 500} ${fs}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.lineWidth = 3 / k;
      ctx.strokeStyle = "rgba(14,13,12,.85)";
      ctx.strokeText(n.title, n.x, n.y + n.r + 4 / k);
      ctx.fillStyle = n === hov ? "#f0e6d2" : "#d8cfbf";
      ctx.fillText(n.title, n.x, n.y + n.r + 4 / k);
    }
  }
  ctx.globalAlpha = 1;
}

function frame() {
  G.raf = 0;
  if (mode !== "grafo") return;
  if (G.alpha > 0) tick();
  draw();
  if (G.alpha > 0 || G.drag) G.raf = requestAnimationFrame(frame);
}
function requestDraw() { if (!G.raf && mode === "grafo") G.raf = requestAnimationFrame(frame); }
function reheat(a = 0.35) { G.alpha = Math.max(G.alpha, a); requestDraw(); }

// ------------------------------------------------------------------ interacción

function hitTest(sx, sy) {
  const p = toWorld(sx, sy);
  let best = null, bd = Infinity;
  for (const n of G.nodes) {
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d < n.r + 5 / G.view.k && d < bd) { best = n; bd = d; }
  }
  return best;
}
function showTip(n, sx, sy) {
  const tip = $("#gTip");
  if (!n) { tip.hidden = true; return; }
  const s = n.note.sheet;
  const stats = [s.ac != null ? `CA ${s.ac}` : "", s.hp != null ? `PG ${s.hp}` : "", s.dead ? "muerto" : ""].filter(Boolean).join(" · ");
  tip.innerHTML = `<b>${esc(n.title)}</b><span>${esc(n.folder || "raíz")}</span><span>${n.deg} enlace${n.deg === 1 ? "" : "s"}${stats ? ` · ${stats}` : ""}</span>`;
  tip.hidden = false;
  const box = G.canvas.getBoundingClientRect();
  tip.style.left = `${Math.min(sx + 16, box.width - tip.offsetWidth - 8)}px`;
  tip.style.top = `${Math.min(sy + 16, box.height - tip.offsetHeight - 8)}px`;
}
function setupGraph() {
  const c = $("#gCanvas");
  G.canvas = c;
  G.ctx = c.getContext("2d");
  const resize = () => {
    const r = c.getBoundingClientRect();
    if (!r.width) return;
    const first = !G.w;
    G.dpr = window.devicePixelRatio || 1;
    G.w = r.width; G.h = r.height;
    c.width = Math.round(r.width * G.dpr);
    c.height = Math.round(r.height * G.dpr);
    if (first) fitView();
    requestDraw();
  };
  new ResizeObserver(resize).observe(c);

  let down = null;
  c.addEventListener("pointerdown", (e) => {
    const r = c.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    const n = hitTest(sx, sy);
    down = { sx, sy, n, vx: G.view.x, vy: G.view.y, moved: false };
    c.setPointerCapture(e.pointerId);
    if (n) { G.drag = n; n.fixed = true; }
  });
  c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    if (down) {
      if (Math.hypot(sx - down.sx, sy - down.sy) > 4) down.moved = true;
      if (down.n) {
        const p = toWorld(sx, sy);
        down.n.x = p.x; down.n.y = p.y;
        reheat(0.25);
        showTip(null);
      } else {
        G.view.x = down.vx + (sx - down.sx);
        G.view.y = down.vy + (sy - down.sy);
        requestDraw();
      }
      return;
    }
    const n = hitTest(sx, sy);
    if (n !== G.hover) { G.hover = n; requestDraw(); }
    c.style.cursor = n ? "pointer" : "grab";
    showTip(n, sx, sy);
  });
  const up = () => {
    if (!down) return;
    const { n, moved } = down;
    down = null;
    if (n) { n.fixed = false; G.drag = null; }
    if (n && !moved) { showTip(null); go(`#/n/${enc(n.path)}`); }
  };
  c.addEventListener("pointerup", up);
  c.addEventListener("pointercancel", up);
  c.addEventListener("pointerleave", () => { if (!down && G.hover) { G.hover = null; showTip(null); requestDraw(); } });
  c.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = c.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015));
  }, { passive: false });
  c.addEventListener("dblclick", (e) => { if (!hitTest(e.offsetX, e.offsetY)) { fitView(); requestDraw(); } });

  $("#gIn").onclick = () => zoomAt(G.w / 2, G.h / 2, 1.3);
  $("#gOut").onclick = () => zoomAt(G.w / 2, G.h / 2, 1 / 1.3);
  $("#gFit").onclick = () => { fitView(); requestDraw(); };
  $("#gSearch").addEventListener("input", (e) => { G.query = norm(e.target.value.trim()); applyQuery(); requestDraw(); });
  $("#gSearch").addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.target.value = ""; G.query = ""; applyQuery(); requestDraw(); e.target.blur(); }
    if (e.key === "Enter") { const m = G.nodes.find((n) => n.match); if (m) go(`#/n/${enc(m.path)}`); }
  });
  $("#gOrphans").onchange = (e) => { gset().orphans = e.target.checked; save(); rebuild(); };
  $("#gSessions").onchange = (e) => { gset().sessions = e.target.checked; save(); rebuild(); };
  $("#gDepth").oninput = (e) => { gset().depth = +e.target.value; save(); rebuild(true); };
  $("#gLegend").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]");
    if (!b) return;
    const s = gset(), g = +b.dataset.g;
    s.hidden = s.hidden.includes(g) ? s.hidden.filter((x) => x !== g) : [...s.hidden, g];
    save();
    rebuild();
  });
  $("#gGlobal").onclick = () => go("#/grafo");
  $("#gToggle").onclick = (e) => {
    const collapsed = $("#gPanel").classList.toggle("collapsed");
    e.currentTarget.setAttribute("aria-expanded", String(!collapsed));
  };

  // gancho para los tests
  window.dmGraph = {
    alpha: () => G.alpha,
    count: () => ({ nodes: G.nodes.length, links: G.links.length }),
    screen: (title) => {
      const n = G.nodes.find((x) => x.title === title);
      if (!n) return null;
      const r = G.canvas.getBoundingClientRect();
      return { x: r.left + G.view.x + n.x * G.view.k, y: r.top + G.view.y + n.y * G.view.k };
    },
  };
}
function zoomAt(sx, sy, f) {
  const k = Math.max(0.12, Math.min(6, G.view.k * f));
  const p = toWorld(sx, sy);
  G.view.k = k;
  G.view.x = sx - p.x * k;
  G.view.y = sy - p.y * k;
  requestDraw();
}
function applyQuery() {
  for (const n of G.nodes) n.match = !!G.query && norm(n.title).includes(G.query);
  const m = G.nodes.filter((n) => n.match).length;
  $("#gStats").innerHTML = `${G.nodes.length} notas · ${G.links.length} enlaces${G.query ? ` · <b>${m}</b> coinciden` : ""}`;
}

// ------------------------------------------------------------------ ruta

let graphCenterPath = null;
function rebuild(keepView = false) {
  buildGraph(graphCenterPath);
  renderGraphPanel();
  if (!keepView) settle();
  reheat(0.5);
}
function settle() {
  G.alpha = 1;
  for (let i = 0; i < 260 && G.alpha > 0.06; i++) tick(); // la mayor parte del acomodo, sin dibujar
  fitView();
}
function renderGraphPanel() {
  const s = gset();
  const local = !!graphCenterPath;
  const center = local ? byPath.get(graphCenterPath) : null;
  $("#gTitle").innerHTML = local ? `Grafo local <span>· ${esc(center ? center.title : "")}</span>` : "Grafo";
  $("#gGlobal").hidden = !local;
  $("#gDepthRow").hidden = !local;
  $("#gOrphansRow").hidden = local;
  $("#gOrphans").checked = s.orphans;
  $("#gSessions").checked = s.sessions;
  $("#gDepth").value = s.depth;
  $("#gDepthVal").textContent = s.depth;
  const counts = new Map();
  for (const n of notes) counts.set(groupOf(n.folder), (counts.get(groupOf(n.folder)) || 0) + 1);
  $("#gLegend").innerHTML = GROUPS.map(([label, , col], i) => counts.get(i)
    ? `<button data-g="${i}" class="${s.hidden.includes(i) ? "off" : ""}" title="Mostrar / ocultar"><i style="background:${col}"></i>${label}<span>${counts.get(i)}</span></button>` : "").join("");
  applyQuery();
}
function renderGraph(path) {
  if (!G.canvas) setupGraph();
  const changed = (path || null) !== graphCenterPath || !G.nodes.length;
  graphCenterPath = path || null;
  G.hover = null;
  showTip(null);
  if (changed) { G.pos.clear(); G.nodes = []; }
  buildGraph(graphCenterPath);
  renderGraphPanel();
  if (changed) settle();
  reheat(changed ? 0.2 : 0.1);
}
