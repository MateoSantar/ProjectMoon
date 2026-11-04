"use strict";
/* Carpeta del Máster — frontend sin dependencias (salvo marked, en vendor/). */

// =====================================================================
// utilidades
// =====================================================================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const cmp = (a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });
const uid = () => Math.random().toString(36).slice(2, 9);
const enc = encodeURIComponent;
const imgUrl = (name) => `/api/file?name=${enc(name)}`;
const BAD_NAME = /[\\/:*?"<>|#^[\]]/;
const IMG_EXT = /\.(png|jpe?g|webp|gif)$/i;
const ANN = "Anotaciones";

function toast(msg, bad = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("bad", bad);
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), bad ? 4000 : 1900);
}
async function api(path, body) {
  const r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || r.statusText);
  return j;
}
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function initials(t) { return t.replace(/\(.*?\)/g, "").split(/[\s\-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); }
function ago(sec) {
  if (!sec) return "";
  const d = Date.now() / 1000 - sec;
  if (d < 60) return "ahora";
  if (d < 3600) return `${Math.floor(d / 60)} min`;
  if (d < 86400) return `${Math.floor(d / 3600)} h`;
  if (d < 86400 * 30) return `${Math.floor(d / 86400)} d`;
  const dt = new Date(sec * 1000);
  return `${dt.getDate()}/${dt.getMonth() + 1}/${String(dt.getFullYear()).slice(2)}`;
}
const hhmm = () => new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
const firstImage = (list) => [...(list || [])].find((f) => f.type.startsWith("image/"));

// =====================================================================
// estado persistente (por navegador)
// =====================================================================
const STORE_KEY = "dmpanel.v2";
let state = (() => {
  const empty = { combatants: [], turn: 0, round: 0, party: {}, dice: [], drafts: {}, notasKey: null, lastCarpeta: "#/inicio" };
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY)) || JSON.parse(localStorage.getItem("dmpanel.v1")); } catch {}
  return Object.assign(empty, s || {});
})();
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {} }

// =====================================================================
// lectura de fichas: entiende los 3 formatos de stats que hay en el vault
// =====================================================================
const ABIL = [["fue", "fuerza", "FUE"], ["des", "destreza", "DES"], ["con", "constitucion", "CON"], ["int", "inteligencia", "INT"], ["sab", "sabiduria", "SAB"], ["car", "carisma", "CAR"]];
const unesc = (s) => s.replace(/\\([+\-()*_[\]#.!|])/g, "$1");
const bare = (s) => norm(unesc(s)).replace(/[*_`]/g, "").replace(/^[\s|>\-•]+/, "").trim();
const mod = (s) => Math.floor((s - 10) / 2);
const fmtMod = (m) => (m > 0 ? `+${m}` : `${m}`);
const HR = /^(-{3,}|\*{3,}|_{3,})$/;

function parseSheet(md) {
  const lines = md.split(/\r?\n/);
  const S = { tags: [], facts: [], consumed: new Set(), abil: null, hp: null, hpSub: "", ac: null, acSub: "", speed: "", cr: "", subtitle: "", tagline: "", dead: false, portrait: null };
  const pm = md.match(/!\[\[([^\]|\\]+?\.(?:png|jpe?g|webp|gif))\s*(?:\\?\|([^\]]*))?\]\]/i);
  if (pm) S.portrait = { name: pm[1].trim(), spec: pm[2] || "", raw: pm[0] };
  const rest = (raw, kw) => unesc(raw).replace(/[*_]/g, "").replace(kw, "").replace(/^[\s:|]+/, "").replace(/[\s|]+$/, "").trim();
  const per = {};
  const perIdx = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const b = bare(raw);
    if (!b) continue;
    let m;
    if (S.hp == null && (m = b.match(/^puntos de golpe\W*?(\d+)/))) {
      S.hp = +m[1];
      S.hpSub = rest(raw, /^.*?puntos de golpe/i).replace(/^\d+\s*/, "");
      if (b.length < 100) S.consumed.add(i);
      continue;
    }
    if (S.ac == null && (m = b.match(/^(?:clase de armadura(?:\s*\(ca\))?|ca\b)\W*?(\d+)/))) {
      S.ac = +m[1];
      S.acSub = rest(raw, /^.*?(clase de armadura(\s*\(CA\))?|\bCA\b)/i).replace(/^\d+\s*/, "");
      if (b.length < 100) S.consumed.add(i);
      continue;
    }
    if (!S.speed && b.startsWith("velocidad") && /\d/.test(b)) {
      S.speed = rest(raw, /^.*?velocidad/i).slice(0, 60);
      if (b.length < 100) S.consumed.add(i);
      continue;
    }
    if (!S.cr && (m = b.match(/^(?:(?:nivel de )?desafio|cr\b)[^0-9]{0,15}(\d+(?:\s*[–\-\/]\s*\d+)?)/))) {
      S.cr = m[1];
      if (b.length < 60) S.consumed.add(i);
      continue;
    }
    // tabla horizontal: | FUERZA | DESTREZA | ... |  +  separador  +  | 10 (0) | 17 (+3) | ...
    if (!S.abil && raw.includes("|") && b.includes("fuerza") && b.includes("carisma")) {
      const cols = raw.trim().replace(/^\||\|$/g, "").split("|").map(bare);
      let j = i + 1;
      if (j < lines.length && /^[\s|:\-]+$/.test(lines[j])) j++;
      const cells = (lines[j] || "").trim().replace(/^\||\|$/g, "").split("|");
      const ab = {};
      let found = 0;
      for (const [k, name] of ABIL) {
        const c = cols.indexOf(name);
        const mm = c >= 0 && cells[c] ? cells[c].match(/(\d{1,2})/) : null;
        if (mm) { ab[k] = +mm[1]; found++; }
      }
      if (found >= 4) { S.abil = ab; for (let x = i; x <= j; x++) S.consumed.add(x); i = j; continue; }
    }
    // tabla vertical "| Destreza | 12 | +1 |" o viñeta "* **Destreza:** 14 (+2)"
    if (b.length < 60) {
      for (const [k, name] of ABIL) {
        if (per[k] == null && (m = b.match(new RegExp(`^${name}\\s*:?\\s*\\|?\\s*(\\d{1,2})\\b`)))) { per[k] = +m[1]; perIdx.push(i); break; }
      }
    }
  }
  if (!S.abil && Object.keys(per).length >= 4) {
    S.abil = per;
    perIdx.forEach((i) => S.consumed.add(i));
    for (const i of perIdx) {
      for (let k = i - 1; k >= 0 && lines[k].trim().startsWith("|"); k--) {
        const bk = bare(lines[k]);
        if (/^[\s|:\-]*$/.test(lines[k]) || bk.includes("atributo") || bk.includes("valor")) S.consumed.add(k);
      }
    }
  }

  // bloque de cabecera: título decorado, etiquetas, retrato, línea en cursiva y "Clave: valor"
  if (S.portrait) {
    const k = lines.findIndex((l) => l.trim() === S.portrait.raw);
    if (k >= 0) S.consumed.add(k);
  }
  let seenHeading = false;
  let prose = false;
  let first = true; // el título decorativo sólo cuenta si es lo primero de la nota (aparte de etiquetas)
  for (let i = 0; i < Math.min(lines.length, 40); i++) {
    const t = lines[i].trim();
    if (!t) continue;
    if (HR.test(t)) break;
    if (/^(#[^\s#]+\s*)+$/.test(t)) { S.tags.push(...t.match(/#[^\s#]+/g).map((x) => x.slice(1))); S.consumed.add(i); continue; }
    if (S.consumed.has(i)) { first = false; continue; }
    const h = t.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const txt = unesc(h[2]).replace(/[*_]/g, "").trim();
      if (/^muert[oa]s?\b/.test(norm(txt))) { S.dead = true; S.consumed.add(i); continue; }
      if (first && !seenHeading) { S.subtitle = txt; S.consumed.add(i); seenHeading = true; first = false; continue; }
      break;
    }
    first = false;
    if (!S.tagline && !prose && !S.facts.length && /^([*_])(?!\1)[^*_].*[^*_\s]\1$/.test(t)) { S.tagline = unesc(t.slice(1, -1)); S.consumed.add(i); continue; }
    const f = unesc(t).match(/^(?:[*\-]\s+)?\**\s*([A-Za-zÀ-ÿ][^:*\n[\]]{0,34}?)\s*\**\s*:\s*\**\s*(.+?)\s*$/);
    if (f && !/^https?$/i.test(f[1])) { S.facts.push([f[1].trim(), f[2].replace(/\*+$/, "").trim()]); S.consumed.add(i); continue; }
    // prosa: si ya hubo datos, la cabecera terminó
    if (S.facts.length) break;
    prose = true;
  }
  if (/^#+\s*MUERT[OA]S?\b/m.test(md)) S.dead = true;
  return S;
}

// Quita del cuerpo lo que ya se muestra arriba (stats, cabecera) y limpia títulos que quedaron vacíos.
function bodyMarkdown(md, S) {
  const L = md.split(/\r?\n/).map((l, i) => (S.consumed.has(i) ? "" : l));
  return tidy(L);
}
function tidy(L) {
  for (let pass = 0; pass < 3; pass++) {
    const out = [];
    for (let i = 0; i < L.length; i++) {
      const t = L[i].trim();
      const isHr = HR.test(t);
      const h = t.match(/^(#{1,6})\s/);
      if (isHr || h) {
        let j = i + 1;
        while (j < L.length && !L[j].trim()) j++;
        const nt = j < L.length ? L[j].trim() : null;
        const nIsHr = nt != null && HR.test(nt);
        const nh = nt && nt.match(/^(#{1,6})\s/);
        if (isHr && (nt == null || nIsHr || !out.some((x) => x.trim()))) continue;
        if (h && (nt == null || nIsHr || (nh && nh[1].length <= h[1].length))) continue;
      }
      out.push(L[i]);
    }
    L = out;
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function plainText(md, max = 200) {
  const s = md
    .replace(/%%[\s\S]*?%%/g, "")
    .replace(/!\[\[[^\]]*\]\]/g, "")
    .replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\\?\|([^\]]+))?\]\]/g, (_, t, a) => a || t)
    .replace(/^\s*\|.*$/gm, "")
    .replace(/^\s*#{1,6}\s.*$/gm, "")
    .replace(/(^|\s)#[^\s#]+/g, " ")
    .replace(/[*_`>~=]|^-{3,}$/gm, "")
    .replace(/\\/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? s.slice(0, max).replace(/\s\S*$/, "") + "…" : s;
}
const isCreature = (n) =>
  n.folder.startsWith("Personajes") || (n.folder.startsWith("Anormalidades") && !n.folder.includes("Registros")) || n.sheet.hp != null;
const fact = (n, key) => (n.sheet.facts.find(([k]) => norm(k) === norm(key)) || [])[1] || "";

// =====================================================================
// markdown estilo Obsidian
// =====================================================================
function wl(target, alias) {
  const base = target.split("/").pop();
  const ok = byTitle.has(base.toLowerCase());
  return `<a href="#" class="wl${ok ? "" : " missing"}" data-note="${esc(base)}">${esc(alias || target)}</a>`;
}
function preprocess(md) {
  return md
    .replace(/%%[\s\S]*?%%/g, "")
    .replace(/==([^=\n]+)==/g, "<mark>$1</mark>")
    .replace(/!\[\[([^\]|\\]+?)\s*(?:\\?\|([^\]]*))?\]\]/g, (m, name, spec) => {
      name = name.trim();
      if (!IMG_EXT.test(name)) return wl(name, null);
      const w = (spec || "").match(/^(\d+)/);
      return `<img class="emb" src="${imgUrl(name)}" alt="${esc(name)}"${w ? ` width="${w[1]}"` : ""}>`;
    })
    .replace(/\[\[([^\]|#\\]+?)(#[^\]|\\]*)?\s*(?:\\?\|([^\]]+))?\]\]/g, (m, t, h, alias) => wl(t.trim(), alias))
    .replace(/(^|[\s>])#([A-Za-zÀ-ÿ][\wÀ-ÿ\-]*)/gm, (m, pre, tag) => `${pre}<span class="tag">#${esc(tag)}</span>`);
}
function renderMd(md) {
  if (!window.marked) return `<pre style="white-space:pre-wrap">${esc(md)}</pre>`;
  return marked
    .parse(preprocess(md), { gfm: true, breaks: true })
    .replace(/<blockquote>\s*<p>\[!(\w+)\][+-]?\s*([^<\n]*)/g, (m, type, title) =>
      `<blockquote class="callout callout-${esc(type.toLowerCase())}"><p><b class="callout-title">${title || type}</b>`);
}
const renderInline = (s) => (window.marked ? marked.parseInline(preprocess(s)) : esc(s));

// =====================================================================
// vault
// =====================================================================
let notes = [];
let byTitle = new Map();
let byPath = new Map();
let notesSig = null;

async function loadNotes(how = "auto") {
  const list = await api("/api/notes");
  const sig = `${list.length}:${list.reduce((m, n) => Math.max(m, n.mtime), 0)}:${list.map((n) => n.path).join("|")}`;
  const changed = sig !== notesSig;
  notesSig = sig;
  for (const n of list) n.sheet = parseSheet(n.content);
  notes = list;
  byTitle = new Map(notes.map((n) => [n.title.toLowerCase(), n]));
  byPath = new Map(notes.map((n) => [n.path, n]));
  if (how === "silent") return;
  if (changed || how === "force") afterLoad();
}
function afterLoad() {
  renderTree();
  renderCreatureList();
  renderParty();
  updateMeta();
  const r = parseHash();
  if (r.head === "e" || r.head === "nuevo") return; // no pisar lo que se está escribiendo
  if (r.head === "notas") { renderNtList(); renderNtSide(); ntExternalCheck(); return; }
  if (r.head === "mesa") { if (mesaCur) mesaOpen(mesaCur, false); loadSession(); return; }
  if (r.head === "grafo") { rebuild(true); return; }
  render();
}
const sessionNumbers = () =>
  notes.filter((n) => n.folder === "Sesiones").map((n) => +(n.title.match(/^Sesion_(\d+)$/) || [])[1]).filter(Boolean).sort((a, b) => b - a);
function updateMeta() {
  const last = sessionNumbers()[0];
  $("#sessionMeta").innerHTML = `${last ? `Sesión <b>${last}</b> · ` : ""}${notes.length} notas`;
}
function openTitle(title) {
  const n = byTitle.get(title.toLowerCase());
  if (n) { go(`#/n/${enc(n.path)}`); return; }
  if (confirm(`No existe «${title}». ¿Crear la ficha?`)) {
    state.drafts.nota = Object.assign({}, state.drafts.nota, { name: title });
    save();
    go("#/nuevo/nota");
  }
}

// =====================================================================
// imágenes
// =====================================================================
function pickFile() {
  return new Promise((resolve) => {
    const inp = $("#filePick");
    inp.value = "";
    inp.onchange = () => resolve(inp.files[0] || null);
    inp.click();
  });
}
// rename=true: el archivo se llama como la ficha (retratos). Si no, se respeta el nombre original.
async function uploadImage(file, suggested, rename = false) {
  const ext = ((file.name || "").match(/\.\w+$/) || [`.${(file.type.split("/")[1] || "png").replace("jpeg", "jpg")}`])[0].toLowerCase();
  const generic = !file.name || /^image(\.\w+)?$/i.test(file.name);
  const name = rename || generic ? `${suggested.replace(/[\\/:*?"<>|#^[\]]/g, "").trim() || "imagen"}${ext}` : file.name;
  const r = await fetch(`/api/upload?name=${enc(name)}`, { method: "POST", body: file });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || r.statusText);
  return j.name;
}
async function setPortrait(n, file) {
  try {
    toast("Subiendo imagen…");
    const name = await uploadImage(file, n.title, true);
    let content = n.content;
    if (n.sheet.portrait) {
      content = content.replace(n.sheet.portrait.raw, `![[${name}|${n.sheet.portrait.spec || 300}]]`);
    } else {
      const L = content.split("\n");
      let at = 0;
      while (at < L.length && !L[at].trim()) at++;
      if (at < L.length && L[at].trim().startsWith("#")) {
        at++;
        let k = at;
        while (k < L.length && !L[k].trim()) k++;
        if (k < L.length && /^#[^\s#]/.test(L[k].trim())) at = k + 1;
      }
      L.splice(at, 0, "", `![[${name}|300]]`, "");
      content = L.join("\n").replace(/\n{3,}/g, "\n\n");
    }
    await api("/api/note/save", { path: n.path, content, mode: "update", mtime: n.mtime });
    await loadNotes("force");
    toast("Retrato actualizado");
  } catch (err) { toast(`No se pudo: ${err.message}`, true); }
}
function lightbox(src) {
  const d = document.createElement("div");
  d.className = "lightbox";
  d.innerHTML = `<img src="${esc(src)}" alt="">`;
  d.onclick = () => d.remove();
  document.body.append(d);
}
function insertAtCursor(ta, text) {
  const s = ta.selectionStart, e = ta.selectionEnd;
  ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
  ta.selectionStart = ta.selectionEnd = s + text.length;
  ta.dispatchEvent(new Event("input"));
  ta.focus();
}
function wireImageTextarea(ta, baseName) {
  const handle = async (file) => {
    try { const name = await uploadImage(file, baseName()); insertAtCursor(ta, `![[${name}|300]]`); toast("Imagen insertada"); }
    catch (err) { toast(`No se pudo subir: ${err.message}`, true); }
  };
  ta.addEventListener("dragover", (e) => { if (hasFiles(e)) { e.preventDefault(); ta.classList.add("over"); } });
  ta.addEventListener("dragleave", () => ta.classList.remove("over"));
  ta.addEventListener("drop", (e) => {
    ta.classList.remove("over");
    const f = firstImage(e.dataTransfer?.files);
    if (f) { e.preventDefault(); handle(f); }
  });
  ta.addEventListener("paste", (e) => {
    const f = firstImage(e.clipboardData?.files);
    if (f) { e.preventDefault(); handle(f); }
  });
  return handle;
}

// =====================================================================
// componente ficha
// =====================================================================
function crumbs(folder) {
  let acc = "";
  return folder.split("/").filter(Boolean).map((p) => { acc = acc ? `${acc}/${p}` : p; return `<a href="#/f/${enc(acc)}">${esc(p)}</a>`; }).join(" / ");
}
const statBox = (k, v, s) => `<div class="stat"><div class="k">${k}</div><div class="v">${esc(v)}</div>${s ? `<div class="s">${esc(s)}</div>` : ""}</div>`;

function noteHTML(n, opts = {}) {
  const s = (n.sheet ||= parseSheet(n.content)); // las vistas previas llegan sin parsear
  const creature = isCreature(n);
  const { preview, compact, raw } = opts;

  let portrait = "";
  if (s.portrait) {
    portrait = `<figure class="portrait"><img src="${imgUrl(s.portrait.name)}" alt="${esc(n.title)}" data-act="zoom">${preview ? "" : `<button class="swap" data-act="portrait">Cambiar</button>`}</figure>`;
  } else if (creature) {
    portrait = preview
      ? `<div class="dropzone"><div><b>Sin retrato</b>Agregalo en «Retrato»</div></div>`
      : `<div class="dropzone" data-act="portrait"><div><b>Retrato</b>Arrastrá una imagen, pegala con Ctrl+V o hacé clic</div></div>`;
  }

  const ribbon = [];
  if (s.ac != null) ribbon.push(statBox("CA", s.ac, s.acSub));
  if (s.hp != null) ribbon.push(statBox("Puntos de golpe", s.hp, s.hpSub));
  if (s.speed) { const m = s.speed.match(/^\d+/); ribbon.push(statBox("Velocidad", m ? m[0] : s.speed, m ? s.speed.slice(m[0].length).trim() : "")); }
  if (s.cr) ribbon.push(statBox("Desafío", s.cr, ""));
  if (s.abil?.des != null) ribbon.push(statBox("Iniciativa", fmtMod(mod(s.abil.des)), ""));
  const abil = s.abil
    ? `<div class="abil">${ABIL.map(([k, , lbl]) => {
        const v = s.abil[k];
        return `<div class="ab"><div class="k">${lbl}</div><div class="v">${v ?? "—"}</div>${v != null ? `<span class="m">${fmtMod(mod(v))}</span>` : ""}</div>`;
      }).join("")}</div>`
    : "";
  const facts = s.facts.length
    ? `<dl class="facts">${s.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${renderInline(v)}</dd>`).join("")}</dl>`
    : "";
  const tags = s.tags.length || s.dead
    ? `<div class="tags">${s.dead ? `<span class="badge-dead">MUERTO</span>` : ""}${s.tags.map((t) => `<span class="tag">#${esc(t)}</span>`).join("")}</div>`
    : "";

  let actions = "";
  if (!preview) {
    const fight = creature && !n.folder.startsWith("Personajes/Jugadores") ? `<button data-act="fight">+ Al combate</button>` : "";
    actions = compact
      ? `<div class="note-actions"><span class="crumbs">${crumbs(n.folder)}</span><span class="sp"></span>${fight}<button data-act="edit">Editar</button><button class="ghost" data-act="raw">${raw ? "Ver ficha" : "Texto original"}</button></div>`
      : `<div class="note-actions"><button class="ghost" data-act="back">← Volver</button><span class="sp"></span>${fight}
          <button data-act="edit">Editar</button>
          <button data-act="graph">Grafo local</button>
          <button data-act="portrait">${s.portrait ? "Cambiar retrato" : "Agregar retrato"}</button>
          <button class="ghost" data-act="raw">${raw ? "Ver ficha" : "Texto original"}</button>
          <button class="ghost" data-act="obsidian">Obsidian ↗</button>
          <button class="ghost danger" data-act="trash">Papelera</button></div>`;
  }

  const sub = s.subtitle && norm(s.subtitle) !== norm(n.title) ? `<p class="subtitle">${renderInline(s.subtitle)}</p>` : "";
  const body = raw ? n.content : bodyMarkdown(n.content, s);
  return `<article class="note${compact ? " compact" : ""}">
    ${actions}
    <div class="hero${portrait ? "" : " noportrait"}">
      ${portrait}
      <div class="hero-info">
        ${compact ? "" : `<div class="crumbs">${crumbs(n.folder)}</div>`}
        <h1>${esc(n.title)}</h1>${sub}
        ${s.tagline ? `<p class="tagline">${renderInline(s.tagline)}</p>` : ""}
        ${tags}
        ${ribbon.length ? `<div class="ribbon">${ribbon.join("")}</div>` : ""}
        ${abil}${facts}
      </div>
    </div>
    <div class="md">${renderMd(body)}</div>
  </article>`;
}

function bindNoteContainer(el, ctx) {
  el.addEventListener("click", async (e) => {
    const a = e.target.closest("a.wl");
    if (a) { e.preventDefault(); ctx.open(a.dataset.note); return; }
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const n = ctx.current();
    if (!n) return;
    switch (b.dataset.act) {
      case "zoom": lightbox(b.src); break;
      case "portrait": { const f = await pickFile(); if (f) await setPortrait(n, f); break; }
      case "fight": addCreature(n.title, 1); break;
      case "edit": go(`#/e/${enc(n.path)}`); break;
      case "graph": go(`#/grafo/${enc(n.path)}`); break;
      case "raw": ctx.toggleRaw(); break;
      case "back": if (history.length > 1) history.back(); else go("#/inicio"); break;
      case "obsidian": location.href = `obsidian://open?path=${enc(n.abs)}`; break;
      case "trash":
        if (!confirm(`¿Mandar «${n.title}» a la papelera?\nQueda en la carpeta .trash del vault y se puede recuperar.`)) return;
        try { await api("/api/note/trash", { path: n.path }); toast("Enviada a la papelera"); await loadNotes("silent"); go(`#/f/${enc(n.folder)}`); }
        catch (err) { toast(err.message, true); }
        break;
    }
  });
  el.addEventListener("dragover", (e) => { if (hasFiles(e) && ctx.current()) { e.preventDefault(); $(".note", el)?.classList.add("over"); } });
  el.addEventListener("dragleave", (e) => { if (!el.contains(e.relatedTarget)) $(".note", el)?.classList.remove("over"); });
  el.addEventListener("drop", async (e) => {
    $(".note", el)?.classList.remove("over");
    const f = firstImage(e.dataTransfer?.files);
    const n = ctx.current();
    if (f && n) { e.preventDefault(); await setPortrait(n, f); }
  });
}

function card(n) {
  const s = n.sheet;
  const href = `#/n/${enc(n.path)}`;
  if (!isCreature(n)) {
    return `<a class="card textcard" href="${href}"><span class="cname">${esc(n.title)}</span><span class="ex">${esc(plainText(n.content, 170))}</span></a>`;
  }
  const stats = [s.ac != null ? `CA ${s.ac}` : "", s.hp != null ? `PG ${s.hp}` : "", s.cr ? `CR ${s.cr}` : ""].filter(Boolean).join(" · ");
  const player = fact(n, "Jugador");
  const sub = plainText([player, fact(n, "Clase") || s.tagline].filter(Boolean).join(" · "), 60) || n.folder.split("/").pop();
  return `<a class="card" href="${href}">
    <div class="thumb">${s.portrait ? `<img loading="lazy" src="${imgUrl(s.portrait.name)}" alt="">` : `<span class="mono-ph">${esc(initials(n.title))}</span>`}${s.dead ? `<span class="dead">MUERTO</span>` : ""}</div>
    <div class="cbody"><span class="cname">${esc(n.title)}</span><span class="csub">${esc(sub)}</span>${stats ? `<span class="cstats">${stats}</span>` : ""}</div></a>`;
}
const gridOf = (list) => `<div class="grid${list.some(isCreature) ? "" : " text"}">${list.map(card).join("")}</div>`;

// =====================================================================
// rutas
// =====================================================================
let mode = "carpeta";
let lastHash = "";
let suppressRoute = false;
let edDirty = false;

function parseHash() {
  const [head, ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  return { head: head || "inicio", parts: rest.map((p) => { try { return decodeURIComponent(p); } catch { return p; } }) };
}
function go(hash) { if (location.hash === hash) onRoute(); else location.hash = hash; }

async function onRoute() {
  if (suppressRoute) { suppressRoute = false; return; }
  if (edDirty && lastHash !== location.hash) {
    if (!confirm("Hay cambios sin guardar. ¿Salir igual?")) { suppressRoute = true; location.hash = lastHash; return; }
    edDirty = false;
  }
  lastHash = location.hash;
  await ntFlush(); // si veníamos escribiendo una anotación, se guarda antes de cambiar
  const r = parseHash();
  document.body.dataset.route = r.head;
  setMode(["mesa", "notas", "grafo"].includes(r.head) ? r.head : "carpeta");
  if (mode === "carpeta") { state.lastCarpeta = location.hash || "#/inicio"; save(); }
  $("#search").value = "";
  render();
}
function setMode(m) {
  mode = m;
  for (const id of ["carpeta", "notas", "grafo", "mesa"]) $(`#${id}`).hidden = id !== m;
  $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === m));
  $("#hints").innerHTML = {
    carpeta: `<span class="kbd">/</span> buscar · <span class="kbd">Ctrl V</span> pega un retrato en la ficha abierta`,
    notas: `<span class="kbd">/</span> idea rápida · se guarda solo`,
    grafo: `rueda: zoom · arrastrá para mover · clic abre la ficha · doble clic: encuadrar`,
    mesa: `<span class="kbd">/</span> buscar · <span class="kbd">N</span> siguiente turno · <span class="kbd">R</span> d20`,
  }[m];
}
function render() {
  const r = parseHash();
  const c = $("#content");
  if (mode === "carpeta") c.scrollTop = 0;
  switch (r.head) {
    case "f": renderFolder(r.parts[0] || ""); break;
    case "n": renderNotePage(r.parts[0]); break;
    case "e": renderEditor(r.parts[0]); break;
    case "nuevo": renderCreator(r.parts[0], r.parts[1] || ""); break;
    case "notas": renderNotas(r.parts[0]); break;
    case "mesa": renderMesa(); break;
    case "grafo": renderGraph(r.parts[0]); break;
    default: renderHome();
  }
  if (mode === "carpeta") renderTree();
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.tab === "carpeta") go(state.lastCarpeta || "#/inicio");
  if (b.dataset.tab === "notas") go(`#/notas${state.notasKey ? `/${enc(state.notasKey)}` : ""}`);
  if (b.dataset.tab === "mesa") go("#/mesa");
  if (b.dataset.tab === "grafo") go("#/grafo");
});

// =====================================================================
// carpeta: árbol, inicio, carpetas, búsqueda
// =====================================================================
const ORDER = ["Personajes", "Jugadores", "Enemigos", "Fixers", "NPC", "Otros", "Anotaciones", "Anormalidades", "Corps", "Sindicatos", "Singularidades", "Lugares", "Sectores", "Conceptos", "Sucesos", "Sesiones"];
const ord = (a, b) => { const ia = ORDER.indexOf(a.name), ib = ORDER.indexOf(b.name); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || cmp(a.name, b.name); };

function currentFolder() {
  const r = parseHash();
  if (r.head === "f") return r.parts[0];
  if (r.head === "n" || r.head === "e") return byPath.get(r.parts[0])?.folder;
  return null;
}
function renderTree() {
  const root = { children: new Map() };
  for (const n of notes) {
    if (!n.folder) continue;
    let node = root, acc = "";
    for (const p of n.folder.split("/")) {
      acc = acc ? `${acc}/${p}` : p;
      if (!node.children.has(p)) node.children.set(p, { name: p, path: acc, children: new Map(), count: 0 });
      node = node.children.get(p);
      node.count++;
    }
  }
  const active = currentFolder();
  const isHome = parseHash().head === "inicio";
  let html = `<a href="#/inicio" class="top home${isHome ? " on" : ""}">⌂ Inicio</a>`;
  const walk = (node, depth) => {
    for (const c of [...node.children.values()].sort(ord)) {
      html += `<a href="#/f/${enc(c.path)}" class="${depth === 0 ? "top" : ""}${active === c.path ? " on" : ""}" style="padding-left:${8 + depth * 14}px">${esc(c.name)}<span class="n">${c.count}</span></a>`;
      walk(c, depth + 1);
    }
  };
  walk(root, 0);
  $("#tree").innerHTML = html;
}

function renderHome() {
  const intro = byTitle.get("project moon");
  const players = notes.filter((n) => n.folder === "Personajes/Jugadores").sort((a, b) => cmp(a.title, b.title));
  const recent = [...notes].sort((a, b) => b.mtime - a.mtime).slice(0, 10);
  const last = sessionNumbers()[0];
  const lastNote = last ? byTitle.get(`sesion_${last}`) : null;
  $("#content").innerHTML = `<div class="page">
    <div class="page-head"><h2>La Nueva Ciudad</h2><span class="count">${notes.length} notas en la carpeta</span></div>
    ${intro ? `<p class="home-intro">${esc(plainText(intro.content, 420))} <a class="wl" href="#/n/${enc(intro.path)}">Leer la premisa</a></p>` : ""}
    <div class="quick-create">${Object.entries(KINDS).map(([k, v]) => `<button data-new="${k}">+ ${v.label}</button>`).join("")}</div>
    <h3 class="group"><a href="#/f/${enc("Personajes/Jugadores")}">Sinners</a> <span>${players.length}</span></h3>
    ${gridOf(players)}
    <div class="home-cols">
      <div><h3 class="group">Última sesión ${lastNote ? `<span><a href="#/n/${enc(lastNote.path)}">Sesion_${last}</a></span>` : ""}</h3>
        <div class="session-md md">${lastNote ? renderMd(lastNote.content) : "<p class='muted'>Sin sesiones.</p>"}</div></div>
      <div><h3 class="group">Editado hace poco</h3>
        <ul class="recent">${recent.map((n) => `<li><a href="#/n/${enc(n.path)}">${esc(n.title)}<span class="f">${esc(n.folder || "raíz")} · ${ago(n.mtime)}</span></a></li>`).join("")}</ul></div>
    </div></div>`;
}

const kindFor = (folder) =>
  folder.startsWith("Personajes/Jugadores") ? "jugador"
    : folder.startsWith("Personajes/Enemigos") ? "enemigo"
    : folder.startsWith("Personajes") ? "npc"
    : folder.startsWith("Anormalidades") && !folder.includes("Registros") ? "anormalidad"
    : "nota";

function renderFolder(folder) {
  const direct = notes.filter((n) => n.folder === folder).sort((a, b) => cmp(a.title, b.title));
  const subs = [...new Set(notes.filter((n) => n.folder.startsWith(`${folder}/`)).map((n) => n.folder))].sort(cmp);
  const total = direct.length + notes.filter((n) => n.folder.startsWith(`${folder}/`)).length;
  const parent = folder.includes("/") ? folder.slice(0, folder.lastIndexOf("/")) : "";
  const kind = kindFor(folder);
  let html = `<div class="page">
    ${parent ? `<div class="crumbs">${crumbs(parent)}</div>` : ""}
    <div class="page-head"><h2>${esc(folder.split("/").pop() || "Carpeta")}</h2><span class="count">${total} notas</span>
      <span class="actions"><button class="primary" data-new="${kind}" data-folder="${esc(folder)}">+ ${KINDS[kind].label} acá</button></span></div>`;
  if (direct.length) html += gridOf(direct);
  for (const sf of subs) {
    const list = notes.filter((n) => n.folder === sf).sort((a, b) => cmp(a.title, b.title));
    html += `<h3 class="group"><a href="#/f/${enc(sf)}">${esc(sf.slice(folder.length + 1))}</a><span>${list.length}</span></h3>${gridOf(list)}`;
  }
  if (!total) html += `<p class="muted">Carpeta vacía.</p>`;
  $("#content").innerHTML = html + "</div>";
}

let rawView = false;
function renderNotePage(path) {
  const n = byPath.get(path);
  if (!n) { $("#content").innerHTML = `<div class="page"><h2 class="muted">No encontré «${esc(path)}»</h2><p><a class="wl" href="#/inicio">Volver al inicio</a></p></div>`; return; }
  $("#content").innerHTML = noteHTML(n, { raw: rawView });
}
bindNoteContainer($("#content"), {
  current: () => { const r = parseHash(); return r.head === "n" ? byPath.get(r.parts[0]) : null; },
  open: openTitle,
  toggleRaw: () => { rawView = !rawView; render(); },
});
$("#content").addEventListener("click", (e) => {
  const b = e.target.closest("[data-new]");
  if (b) go(`#/nuevo/${b.dataset.new}${b.dataset.folder ? `/${enc(b.dataset.folder)}` : ""}`);
});

function searchNotes(q, limit = 60) {
  q = norm(q.trim());
  if (!q) return [];
  return notes.map((n) => {
    const t = norm(n.title);
    let s = t === q ? 100 : t.startsWith(q) ? 60 : t.includes(q) ? 40 : 0;
    const idx = norm(n.content).indexOf(q);
    if (idx >= 0) s += 10;
    return { n, s, idx };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || cmp(a.n.title, b.n.title)).slice(0, limit);
}
function highlight(text, q) {
  const i = norm(text).indexOf(q);
  if (i < 0) return esc(text);
  return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
}
function resultsHTML(q, hrefOf) {
  const nq = norm(q.trim());
  const res = searchNotes(q);
  if (!res.length) return `<p class="muted">Sin resultados para «${esc(q)}».</p>`;
  return `<ul class="results-list">${res.map(({ n, idx }, i) => {
    let snip = "";
    if (idx >= 0 && !norm(n.title).includes(nq)) snip = `<span class="snip">…${highlight(n.content.slice(Math.max(0, idx - 50), idx + 90).replace(/\s+/g, " "), nq)}…</span>`;
    return `<li><a href="${hrefOf(n)}" data-title="${esc(n.title)}" class="${i === 0 ? "sel" : ""}"><span class="f">${esc(n.folder || "raíz")}</span><b>${highlight(n.title, nq)}</b>${snip}</a></li>`;
  }).join("")}</ul>`;
}
function keyNav(e, box, onEnter) {
  const items = $$(".results-list a", box);
  if (!items.length) return;
  let i = items.findIndex((a) => a.classList.contains("sel"));
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    i = (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((a, j) => a.classList.toggle("sel", j === i));
    items[i].scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter" && items[Math.max(0, i)]) { e.preventDefault(); onEnter(items[Math.max(0, i)]); }
}
$("#search").addEventListener("input", (e) => {
  const q = e.target.value;
  if (!q.trim()) { render(); return; }
  if (mode !== "carpeta") return;
  $("#content").innerHTML = `<div class="page"><div class="page-head"><h2>Buscar</h2><span class="count">«${esc(q)}»</span></div>${resultsHTML(q, (n) => `#/n/${enc(n.path)}`)}</div>`;
});
$("#search").addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.target.value = ""; render(); e.target.blur(); return; }
  keyNav(e, $("#content"), (a) => { $("#search").value = ""; location.hash = a.getAttribute("href"); });
});

// menú "+ Nueva ficha"
$("#newBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("#newMenu");
  m.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button data-new="${k}">${v.label}<small>${v.hint}</small></button>`).join("");
  m.hidden = !m.hidden;
});
$("#newMenu").addEventListener("click", (e) => {
  const b = e.target.closest("[data-new]");
  if (!b) return;
  $("#newMenu").hidden = true;
  const f = currentFolder();
  go(`#/nuevo/${b.dataset.new}${f && kindFor(f) === b.dataset.new ? `/${enc(f)}` : ""}`);
});
document.addEventListener("click", (e) => { if (!e.target.closest(".newwrap")) $("#newMenu").hidden = true; });

// =====================================================================
// editor de markdown
// =====================================================================
function renderEditor(path) {
  const n = byPath.get(path);
  if (!n) { renderNotePage(path); return; }
  edDirty = false;
  $("#content").innerHTML = `<div class="workbench">
    <div class="wb-bar"><span class="title">${esc(n.title)}</span><span class="dirty" id="edStatus">Sin cambios</span><span class="sp"></span>
      <button id="edImg">Insertar imagen</button><button class="ghost" id="edCancel">Cancelar</button>
      <button class="primary" id="edSave">Guardar <span class="kbd">Ctrl S</span></button></div>
    <div class="wb-split"><textarea id="edText" spellcheck="false"></textarea><div class="prev" id="edPrev"></div></div></div>`;
  const ta = $("#edText");
  ta.value = n.content;
  const preview = debounce(() => {
    $("#edPrev").innerHTML = noteHTML({ title: n.title, folder: n.folder, content: ta.value }, { preview: true });
  }, 150);
  preview();
  ta.addEventListener("input", () => {
    edDirty = ta.value !== n.content;
    $("#edStatus").textContent = edDirty ? "Cambios sin guardar" : "Sin cambios";
    preview();
  });
  const insert = wireImageTextarea(ta, () => n.title);
  $("#edImg").onclick = async () => { const f = await pickFile(); if (f) insert(f); };
  $("#edCancel").onclick = () => go(`#/n/${enc(n.path)}`);
  $("#edSave").onclick = edSave;
  ta.focus();
}
async function edSave() {
  const r = parseHash();
  const n = byPath.get(r.parts[0]);
  const ta = $("#edText");
  if (!n || !ta) return;
  try {
    await api("/api/note/save", { path: n.path, content: ta.value, mode: "update", mtime: n.mtime });
    edDirty = false;
    await loadNotes("silent");
    toast("Guardado");
    go(`#/n/${enc(n.path)}`);
  } catch (err) { toast(err.message, true); }
}

// =====================================================================
// creador de fichas (sigue los templates del vault)
// =====================================================================
const KINDS = {
  enemigo: {
    label: "Enemigo", hint: "Bloque de stats completo", folder: "Personajes/Enemigos", tag: "Enemigo", stats: true,
    head: [["desc", "Tipo y alineamiento", "text", "Humanoide (Fixer de grado 3), Neutral Maligno"]],
    body: [["loc", "🗺 Localización"], ["rasgos", "😎 Rasgos"], ["acciones", "⚔ Acciones"], ["leg", "✨ Acciones Legendarias"]],
  },
  jugador: {
    label: "Sinner (PJ)", hint: "Ficha de jugador con lore y E.G.O.", folder: "Personajes/Jugadores", tag: "Jugador", stats: false,
    head: [["jugador", "Jugador (persona)", "text", "Nombre de quien lo juega"], ["clase", "Clase", "text"], ["nac", "Nacimiento", "text", "[[Sector 9]]"], ["raza", "Raza", "text"], ["ocup", "Ocupación actual", "text", "", "Sinner de [[S Corp]]"]],
    body: [["lore", "Lore"], ["egoName", "Nombre del E.G.O.", "text"], ["egoDesc", "Descripción del E.G.O."]],
  },
  npc: {
    label: "NPC / Fixer", hint: "Personaje con datos y stats opcionales", folder: "Personajes/NPC", tag: "NPC", stats: false,
    head: [["desc", "Tipo y alineamiento", "text"], ["raza", "Raza", "text"], ["clase", "Clase", "text"], ["afil", "Afiliación", "text", "[[The Hand]]"], ["ubic", "Ubicación actual", "text"]],
    body: [["historia", "📜 Historia"], ["rasgos", "😎 Rasgos"], ["acciones", "⚔ Acciones"]],
  },
  anormalidad: {
    label: "Anormalidad", hint: "Template de anomalía + stats", folder: "Anormalidades", tag: "Anormalidad", stats: false,
    head: [["codigo", "Código", "text", "O-01-04"], ["nivel", "Nivel", "text", "TETH / HE / WAW / ALEPH"], ["descA", "Descripción", "text"], ["comp", "Comportamiento", "text"], ["peligro", "Peligro", "text"], ["notasA", "Notas", "text"]],
    body: [["cont", "Contención"], ["acciones", "⚔ Acciones"]],
  },
  nota: {
    label: "Nota", hint: "Lugar, concepto, corp, lo que sea", folder: "Conceptos", tag: "", stats: false,
    head: [], body: [["texto", "Contenido"]],
  },
};
const STAT_LINES = [["salv", "Tiradas de Salvación", "Con +6, Sab +4"], ["hab", "Habilidades", "Percepción +5"], ["res", "Resistencias al Daño", ""], ["inm", "Inmunidades al Daño", ""], ["inmc", "Inmunidades a Condiciones", ""], ["sent", "Sentidos", "Percepción pasiva 13"], ["idi", "Idiomas", "Común"], ["pb", "Bonificación por Competencia", "+3"]];

function crDefaults(kind) {
  const K = KINDS[kind];
  const d = { name: "", folder: K.folder, tag: K.tag, img: "", stats: K.stats, ca: "", hp: "", vel: "30 pies", cr: "" };
  for (const [k] of ABIL) d[k] = 10;
  for (const [k] of STAT_LINES) d[k] = "";
  for (const f of [...K.head, ...K.body]) d[f[0]] = f[4] ?? "";
  return d;
}
const tblMod = (s) => { const m = mod(+s || 10); return m > 0 ? `+${m}` : `${m}`; };

function statBlock(d) {
  const L = [];
  if (d.ca) L.push(`**Clase de Armadura** ${d.ca}  `);
  if (d.hp) L.push(`**Puntos de Golpe** ${d.hp}  `);
  if (d.vel) L.push(`**Velocidad** ${d.vel}  `);
  if (d.cr) L.push(`**Desafío** ${d.cr}`);
  L.push("", "| FUERZA | DESTREZA | CONSTITUCIÓN | INTELIGENCIA | SABIDURÍA | CARISMA |", "| :----: | :------: | :----------: | :----------: | :-------: | :-----: |");
  L.push(`| ${ABIL.map(([k]) => `${+d[k] || 10} (${tblMod(d[k])})`).join(" | ")} |`, "");
  for (const [k, label] of STAT_LINES) if (d[k]) L.push(`**${label}** ${d[k]}  `);
  return L.join("\n");
}
function genMarkdown(kind, d) {
  const L = [];
  const tag = (d.tag || "").replace(/^#/, "").trim().replace(/\s+/g, "_");
  if (tag) L.push(`#${tag} `);
  const bold = (label, v) => v && L.push(`**${label}:** ${v}  `);
  if (kind === "enemigo") { if (d.desc) L.push(`*${d.desc}*`); }
  if (kind === "npc") { if (d.desc) L.push(`*${d.desc}*`); bold("Raza", d.raza); bold("Clase", d.clase); bold("Afiliación", d.afil); bold("Ubicación actual", d.ubic); }
  if (kind === "jugador") {
    for (const [k, label] of [["jugador", "Jugador"], ["clase", "Clase"], ["nac", "Nacimiento"], ["raza", "Raza"], ["ocup", "Ocupación actual"]]) if (d[k]) L.push(`${label}: ${d[k]}`);
  }
  if (kind === "anormalidad") {
    L.push("");
    for (const [k, label] of [["codigo", "Código"], ["nivel", "Nivel"], ["descA", "Descripción"], ["comp", "Comportamiento"], ["peligro", "Peligro"], ["notasA", "Notas"]]) bold(label, d[k]);
  }
  if (d.img) L.push("", `![[${d.img}|300]]`);
  if (d.stats) L.push("", statBlock(d));
  const section = (title, text) => text && L.push("", "---", "", `## ${title}`, "", text.trim());
  if (kind === "jugador") {
    if (d.lore) L.push("", "---", "", `Lore: ${d.lore.trim()}`);
    if (d.egoName || d.egoDesc) L.push("", "---", "", "_E.G.O_:", "", `_${d.egoName || "Sin nombre"}_:`, (d.egoDesc || "").trim());
  } else if (kind === "anormalidad") {
    section("Contención", d.cont);
    section("⚔ Acciones", d.acciones);
  } else if (kind === "nota") {
    if (d.texto) L.push("", d.texto.trim());
  } else {
    for (const [k, title] of KINDS[kind].body) section(title, d[k]);
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

let crKind = "enemigo";
let crData = null;
function fld(key, label, type, ph, d) {
  const v = esc(d[key] ?? "");
  return type === "text"
    ? `<label class="fld"><span>${label}</span><input name="${key}" value="${v}" placeholder="${esc(ph || "")}"></label>`
    : `<label class="fld" style="grid-column:1/-1"><span>${label}</span><textarea name="${key}" rows="4" placeholder="${esc(ph || "Markdown y [[enlaces]] permitidos")}">${v}</textarea></label>`;
}
function imgPickHTML(d) {
  return d.img
    ? `<img src="${imgUrl(d.img)}" alt=""><div style="display:grid;gap:6px"><button type="button" data-img="change">Cambiar</button><button type="button" class="ghost" data-img="clear">Quitar</button></div>`
    : `<div class="dropzone" data-img="change"><div><b>Retrato</b>Soltá, pegá o hacé clic</div></div><span class="muted" style="font-size:12px">Se guarda en Imagenes/ y se inserta en la ficha.</span>`;
}
function renderCreator(kind, folder) {
  if (!KINDS[kind]) kind = "enemigo";
  const K = KINDS[kind];
  crKind = kind;
  crData = Object.assign(crDefaults(kind), state.drafts[kind] || {});
  if (folder) crData.folder = folder;
  const folders = [...new Set(notes.map((n) => n.folder).filter((f) => f && !f.startsWith("Templates")))];
  if (!folders.includes(crData.folder)) folders.push(crData.folder);
  folders.sort(cmp);
  const headText = K.head.filter((f) => f[2] === "text");
  const bodyF = K.body;
  $("#content").innerHTML = `<div class="workbench">
    <div class="wb-bar"><span class="title">Nueva ficha</span>
      <div class="segs">${Object.entries(KINDS).map(([k, v]) => `<button data-kind="${k}" class="${k === kind ? "on" : ""}">${v.label}</button>`).join("")}</div>
      <span class="sp"></span><span class="err" id="crErr"></span>
      <button class="ghost" id="crReset">Descartar borrador</button><button class="primary" id="crSave">Crear ficha</button></div>
    <div class="wb-split">
      <form class="sheet" id="crForm" autocomplete="off" onsubmit="return false">
        <fieldset><legend>Identidad</legend>
          <div class="f2">
            <label class="fld"><span>Nombre *</span><input name="name" value="${esc(crData.name)}" placeholder="Así se va a llamar el archivo" required></label>
            <label class="fld"><span>Carpeta</span><select name="folder">${folders.map((f) => `<option ${f === crData.folder ? "selected" : ""}>${esc(f)}</option>`).join("")}<option value="__new__">Nueva carpeta…</option></select></label>
          </div>
          <div class="f2">
            <label class="fld"><span>Etiqueta</span><input name="tag" value="${esc(crData.tag)}" placeholder="Enemigo"></label>
          </div>
          <div class="imgpick" id="crImg">${imgPickHTML(crData)}</div>
          ${headText.length ? `<div class="f2">${headText.map(([k, l, t, ph]) => fld(k, l, t, ph, crData)).join("")}</div>` : ""}
        </fieldset>
        <fieldset><legend>Estadísticas <label><input type="checkbox" name="stats" ${crData.stats ? "checked" : ""}> incluir</label></legend>
          <div id="crStats" style="display:grid;gap:10px" ${crData.stats ? "" : "hidden"}>
            <div class="f4">${fld("ca", "Clase de Armadura", "text", "15 (armadura media)", crData)}${fld("hp", "Puntos de Golpe", "text", "45 (6d8 + 18)", crData)}${fld("vel", "Velocidad", "text", "30 pies", crData)}${fld("cr", "Desafío", "text", "5", crData)}</div>
            <div class="f6">${ABIL.map(([k, , lbl]) => `<label class="fld abin"><span>${lbl}</span><input type="number" name="${k}" min="1" max="30" value="${esc(crData[k])}"><span class="mod" data-mod="${k}">${tblMod(crData[k])}</span></label>`).join("")}</div>
            <div class="f2">${STAT_LINES.map(([k, l, ph]) => fld(k, l, "text", ph, crData)).join("")}</div>
          </div>
        </fieldset>
        <fieldset><legend>Texto</legend>
          <div class="f2">${bodyF.map(([k, l, t, ph]) => fld(k, l, t || "area", ph, crData)).join("")}</div>
        </fieldset>
        <p class="hint">Se guarda como <code id="crPath"></code>. Podés seguir editándolo después, acá o en Obsidian.</p>
      </form>
      <div class="prev" id="crPrev"></div>
    </div></div>`;

  const form = $("#crForm");
  const saveDraft = debounce(() => { state.drafts[crKind] = crData; save(); }, 400);
  const preview = debounce(crPreview, 120);
  form.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.name) return;
    if (el.name === "folder" && el.value === "__new__") return;
    crData[el.name] = el.type === "checkbox" ? el.checked : el.value;
    if (el.name === "stats") $("#crStats").hidden = !el.checked;
    const m = $(`[data-mod="${el.name}"]`);
    if (m) m.textContent = tblMod(el.value);
    preview();
    saveDraft();
  });
  form.addEventListener("change", (e) => {
    if (e.target.name !== "folder" || e.target.value !== "__new__") return;
    const f = prompt("Ruta de la carpeta nueva (por ejemplo «Personajes/Enemigos/El Puño»):", crData.folder);
    if (f && !f.split("/").some((p) => !p.trim() || BAD_NAME.test(p))) {
      crData.folder = f.replace(/^\/+|\/+$/g, "");
      e.target.insertAdjacentHTML("afterbegin", `<option>${esc(crData.folder)}</option>`);
    }
    e.target.value = crData.folder;
    preview();
    saveDraft();
  });
  $("#crImg").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-img]");
    if (!b) return;
    if (b.dataset.img === "clear") { crData.img = ""; $("#crImg").innerHTML = imgPickHTML(crData); crPreview(); saveDraft(); return; }
    const f = await pickFile();
    if (f) crSetImg(f);
  });
  form.addEventListener("dragover", (e) => { if (hasFiles(e)) { e.preventDefault(); $("#crImg .dropzone")?.classList.add("over"); } });
  form.addEventListener("dragleave", (e) => { if (!form.contains(e.relatedTarget)) $("#crImg .dropzone")?.classList.remove("over"); });
  form.addEventListener("drop", (e) => { const f = firstImage(e.dataTransfer?.files); if (f) { e.preventDefault(); crSetImg(f); } });
  $$(".segs [data-kind]").forEach((b) => (b.onclick = () => go(`#/nuevo/${b.dataset.kind}`)));
  $("#crReset").onclick = () => { if (confirm("¿Descartar este borrador?")) { delete state.drafts[crKind]; save(); renderCreator(crKind, ""); } };
  $("#crSave").onclick = crSave;
  crPreview();
  $("input[name=name]", form).focus();
}
async function crSetImg(file) {
  try {
    crData.img = await uploadImage(file, crData.name.trim() || "retrato", true);
    $("#crImg").innerHTML = imgPickHTML(crData);
    crPreview();
    state.drafts[crKind] = crData;
    save();
  } catch (err) { toast(`No se pudo subir: ${err.message}`, true); }
}
const crPathOf = () => `${crData.folder}/${crData.name.trim() || "Sin nombre"}.md`;
function crPreview() {
  if (!crData) return;
  $("#crPath").textContent = crPathOf();
  const content = genMarkdown(crKind, crData);
  $("#crPrev").innerHTML = noteHTML({ title: crData.name.trim() || "Sin nombre", folder: crData.folder, content }, { preview: true });
  const err = crValidate();
  $("#crErr").textContent = crData.name ? err : "";
}
function crValidate() {
  const name = crData.name.trim();
  if (!name) return "Falta el nombre";
  if (BAD_NAME.test(name)) return 'El nombre no puede tener \\ / : * ? " < > | # ^ [ ]';
  if (byPath.has(crPathOf())) return "Ya existe una ficha con ese nombre en esa carpeta";
  if (byTitle.has(name.toLowerCase())) return "";
  return "";
}
async function crSave() {
  const err = crValidate();
  if (err) { toast(err, true); $("#crErr").textContent = err; return; }
  if (byTitle.has(crData.name.trim().toLowerCase()) && !confirm("Ya hay otra nota con ese nombre en otra carpeta. Los [[enlaces]] podrían confundirse. ¿Crear igual?")) return;
  try {
    const r = await api("/api/note/save", { path: crPathOf(), content: genMarkdown(crKind, crData), mode: "create" });
    delete state.drafts[crKind];
    save();
    await loadNotes("silent");
    toast("Ficha creada");
    go(`#/n/${enc(r.path)}`);
  } catch (e) { toast(e.message, true); }
}

// =====================================================================
// notas del máster: ideas y anotaciones por sesión (se guardan solas)
// =====================================================================
let nt = null;
const ideasPath = `${ANN}/Ideas.md`;
const sesNotesPath = (N) => `${ANN}/Notas Sesion_${N}.md`;

function ntResolve(key) {
  const latest = sessionNumbers()[0] || 0;
  if (!key) key = state.notasKey || (latest ? `s${latest}` : "ideas");
  if (key === "ideas") return { key, path: ideasPath, title: "Ideas", kind: "ideas", header: "#Ideas\n\n" };
  const m = key.match(/^s(\d+)$/);
  if (m) {
    const N = +m[1];
    return { key, path: sesNotesPath(N), title: N > latest ? `Sesión ${N} · prep` : `Sesión ${N}`, kind: "session", N, header: `#Anotacion [[Sesion_${N}]]\n\n` };
  }
  if (key.startsWith("p:")) {
    const path = key.slice(2);
    return { key, path, title: path.split("/").pop().replace(/\.md$/, ""), kind: "free", header: "#Anotacion\n\n" };
  }
  return ntResolve("ideas");
}
async function renderNotas(key) {
  await ntFlush();
  const r = ntResolve(key);
  state.notasKey = r.key;
  save();
  const f = byPath.get(r.path);
  nt = { ...r, mtime: f ? f.mtime : null, text: f ? f.content : r.header, savedText: f ? f.content : r.header, timer: null, reading: false };
  renderNtList();
  renderNtBar();
  renderNtBody();
  renderNtSide();
}
function renderNtList() {
  if (!nt) return;
  const cap = $("#ntCapture");
  const capVal = cap ? cap.value : "";
  const capFocus = document.activeElement === cap;
  const nums = sessionNumbers();
  const next = (nums[0] || 0) + 1;
  const has = (path) => { const f = byPath.get(path); return !!f && plainText(f.content).length > 0; };
  const item = (key, title, filled, date) =>
    `<button class="nt-item${nt.key === key ? " on" : ""}" data-key="${esc(key)}"><span class="pip${filled ? " has" : ""}"></span><span class="t">${esc(title)}</span>${date ? `<span class="d">${date}</span>` : ""}</button>`;
  const free = notes.filter((n) => n.folder === ANN && n.title !== "Ideas" && !/^Notas Sesion_\d+$/.test(n.title)).sort((a, b) => b.mtime - a.mtime);
  const pending = nt.kind === "free" && !byPath.has(nt.path) ? item(nt.key, nt.title, false, "nueva") : "";
  $("#ntList").innerHTML = `
    <div class="capture"><label for="ntCapture">Idea rápida</label>
      <input id="ntCapture" placeholder="Escribí y Enter" autocomplete="off">
      <div class="hint">Va como «- idea» al final de Ideas.</div></div>
    <div class="nt-group"><h4>General <button class="ghost" id="ntNew">+ Nueva</button></h4>
      ${item("ideas", "Ideas", has(ideasPath), ago(byPath.get(ideasPath)?.mtime))}${pending}
      ${free.map((n) => item(`p:${n.path}`, n.title, true, ago(n.mtime))).join("")}</div>
    <div class="nt-group"><h4>Por sesión</h4>
      ${item(`s${next}`, `Sesión ${next} · prep`, has(sesNotesPath(next)), "")}
      ${nums.map((N) => item(`s${N}`, `Sesión ${N}`, has(sesNotesPath(N)), ago(byPath.get(sesNotesPath(N))?.mtime))).join("")}</div>`;
  const c = $("#ntCapture");
  c.value = capVal;
  if (capFocus) c.focus();
}
function renderNtBar() {
  $("#ntBar").innerHTML = `<h2>${esc(nt.title)}</h2><span class="status" id="ntStatus">${nt.mtime ? `Guardado · ${ago(nt.mtime)}` : "Nueva, se crea al escribir"}</span><span class="sp"></span>
    <div class="segs"><button data-v="write" class="${nt.reading ? "" : "on"}">Escribir</button><button data-v="read" class="${nt.reading ? "on" : ""}">Leer</button></div>
    <button class="ghost" data-v="img" title="Insertar imagen">Imagen</button>
    <button class="ghost" data-v="obs">Obsidian ↗</button>`;
}
function setNtStatus(text, cls = "") {
  const s = $("#ntStatus");
  if (s) { s.textContent = text; s.className = `status ${cls}`; }
}
let ntInsertImage = null;
function renderNtBody() {
  const body = $("#ntBody");
  if (nt.reading) { body.innerHTML = `<div class="paper md">${renderMd(nt.text)}</div>`; ntInsertImage = null; return; }
  body.innerHTML = `<div class="paper"><textarea id="ntText" spellcheck="true"></textarea></div>`;
  const ta = $("#ntText");
  ta.value = nt.text;
  const grow = () => { ta.style.height = "auto"; ta.style.height = `${Math.max(ta.scrollHeight, body.clientHeight * 0.6)}px`; };
  const side = debounce(renderNtSide, 600);
  ta.addEventListener("input", () => {
    nt.text = ta.value;
    setNtStatus("Escribiendo…");
    clearTimeout(nt.timer);
    nt.timer = setTimeout(ntSave, 700);
    grow();
    side();
  });
  ntInsertImage = wireImageTextarea(ta, () => nt.title.replace(/[·]/g, "").trim());
  requestAnimationFrame(grow);
}
function mentionsOf(text) {
  const seen = new Set();
  const out = [];
  for (const m of text.matchAll(/\[\[([^\]|#\\]+)/g)) {
    const n = byTitle.get(m[1].trim().split("/").pop().toLowerCase());
    if (n && !seen.has(n.path) && n.folder !== "Sesiones" && n.folder !== ANN) { seen.add(n.path); out.push(n); }
  }
  return out;
}
function renderNtSide() {
  if (!nt) return;
  const rec = nt.kind === "session" ? byTitle.get(`sesion_${nt.N}`) : null;
  const mentions = mentionsOf(`${nt.text}\n${rec ? rec.content : ""}`);
  let html = "";
  if (nt.kind === "session") {
    html += `<div><h3>Resumen ${rec ? `<a href="#/n/${enc(rec.path)}">abrir</a>` : ""}</h3>
      <div class="recap md">${rec ? renderMd(rec.content) : "<p class='muted'>Todavía no se jugó. Cuando crees Sesion_" + nt.N + " desde la Mesa, aparece acá.</p>"}</div></div>`;
  }
  html += `<div><h3>Mencionados</h3><div class="mentions">${mentions.length
    ? mentions.map((n) => `<a class="mention" href="#/n/${enc(n.path)}"><span class="av">${n.sheet.portrait ? `<img src="${imgUrl(n.sheet.portrait.name)}" alt="">` : esc(initials(n.title))}</span><span><b>${esc(n.title)}</b><small>${esc(n.folder.split("/").pop())}${n.sheet.hp != null ? ` · PG ${n.sheet.hp}` : ""}${n.sheet.ac != null ? ` · CA ${n.sheet.ac}` : ""}</small></span></a>`).join("")
    : `<p class="muted" style="font-size:13px;margin:0">Escribí [[Nombre]] para enlazar una ficha. Aparece acá con su retrato.</p>`}</div></div>`;
  $("#ntSide").innerHTML = html;
}
async function ntSave() {
  if (!nt) return;
  clearTimeout(nt.timer);
  nt.timer = null;
  if (nt.text === nt.savedText) return;
  if (nt.mtime == null && nt.text.trim() === nt.header.trim()) return;
  const cur = nt;
  const text = cur.text;
  try {
    if (nt === cur) setNtStatus("Guardando…");
    const r = await api("/api/note/save", { path: cur.path, content: text, mode: "upsert", mtime: cur.mtime });
    cur.mtime = r.mtime;
    cur.savedText = text;
    if (nt === cur) setNtStatus(`Guardado ✓ ${hhmm()}`, "ok");
    loadNotes().catch(() => {});
  } catch (err) {
    if (nt === cur) setNtStatus(`No se guardó: ${err.message}`, "bad");
    else toast(`No se guardó «${cur.title}»: ${err.message}`, true);
  }
}
async function ntFlush() { if (nt && (nt.timer || nt.text !== nt.savedText)) await ntSave(); }
function ntExternalCheck() {
  if (!nt) return;
  const f = byPath.get(nt.path);
  if (f && f.mtime !== nt.mtime && nt.text === nt.savedText) {
    nt.text = nt.savedText = f.content;
    nt.mtime = f.mtime;
    renderNtBody();
    setNtStatus("Actualizado desde Obsidian", "ok");
  }
}
async function ntCapture(text) {
  await ntFlush();
  const f = byPath.get(ideasPath);
  const open = nt && nt.path === ideasPath;
  const base = (open ? nt.text : f ? f.content : "#Ideas\n\n").replace(/\s+$/, "");
  const lastLine = base.split("\n").pop();
  const content = `${base}${lastLine.startsWith("- ") ? "\n" : "\n\n"}- ${text}\n`;
  try {
    const r = await api("/api/note/save", { path: ideasPath, content, mode: "upsert", mtime: open ? nt.mtime : f ? f.mtime : null });
    if (open) { nt.text = nt.savedText = content; nt.mtime = r.mtime; renderNtBody(); }
    await loadNotes("silent");
    renderNtList();
    renderNtSide();
    toast("Idea guardada");
  } catch (err) { toast(err.message, true); }
}
$("#ntList").addEventListener("click", (e) => {
  const it = e.target.closest("[data-key]");
  if (it) { go(`#/notas/${enc(it.dataset.key)}`); return; }
  if (e.target.closest("#ntNew")) {
    const name = prompt("Nombre de la anotación (por ejemplo «Arco de El Puño» o «PNJs improvisados»):");
    if (!name) return;
    if (BAD_NAME.test(name)) { toast('El nombre no puede tener \\ / : * ? " < > | # ^ [ ]', true); return; }
    go(`#/notas/${enc(`p:${ANN}/${name.trim()}.md`)}`);
  }
});
$("#ntList").addEventListener("keydown", (e) => {
  if (e.target.id !== "ntCapture" || e.key !== "Enter") return;
  const v = e.target.value.trim();
  if (!v) return;
  e.target.value = "";
  ntCapture(v);
});
$("#ntBar").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-v]");
  if (!b || !nt) return;
  if (b.dataset.v === "write" || b.dataset.v === "read") {
    await ntFlush();
    nt.reading = b.dataset.v === "read";
    renderNtBar();
    renderNtBody();
  }
  if (b.dataset.v === "img") {
    if (nt.reading) { nt.reading = false; renderNtBar(); renderNtBody(); }
    const f = await pickFile();
    if (f && ntInsertImage) ntInsertImage(f);
  }
  if (b.dataset.v === "obs") {
    const f = byPath.get(nt.path);
    if (!f) { toast("Escribí algo primero: el archivo se crea al guardar"); return; }
    location.href = `obsidian://open?path=${enc(f.abs)}`;
  }
});
for (const id of ["#ntBody", "#ntSide"]) {
  $(id).addEventListener("click", (e) => { const a = e.target.closest("a.wl"); if (a) { e.preventDefault(); openTitle(a.dataset.note); } });
}

// =====================================================================
// mesa: ficha central
// =====================================================================
let mesaCur = null;
const mesaHist = [];
let mesaRaw = false;
function renderMesa() {
  renderCombat();
  renderParty();
  loadSession();
  if (mesaCur) mesaOpen(mesaCur, false);
  else $("#mesaNote").innerHTML = `<div class="note compact"><p class="muted">Clic en un combatiente o un Sinner para ver su ficha acá, o buscala arriba.</p></div>`;
}
function mesaOpen(title, push = true) {
  const n = byTitle.get(String(title).toLowerCase());
  if (!n) { toast(`No existe «${title}»`); return; }
  if (push && mesaCur && mesaCur !== n.title) mesaHist.push(mesaCur);
  mesaCur = n.title;
  $("#mesaNote").innerHTML = noteHTML(n, { compact: true, raw: mesaRaw });
  $("#mesaResults").hidden = true;
  $("#mesaNote").hidden = false;
  if (push) $("#mesaCenter").scrollTop = 0;
}
bindNoteContainer($("#mesaNote"), {
  current: () => (mesaCur ? byTitle.get(mesaCur.toLowerCase()) : null),
  open: (t) => mesaOpen(t),
  toggleRaw: () => { mesaRaw = !mesaRaw; mesaOpen(mesaCur, false); },
});
$("#mesaSearch").addEventListener("input", (e) => {
  const q = e.target.value;
  const box = $("#mesaResults");
  if (!q.trim()) { box.hidden = true; $("#mesaNote").hidden = false; return; }
  box.innerHTML = resultsHTML(q, () => "#");
  box.hidden = false;
  $("#mesaNote").hidden = true;
});
$("#mesaSearch").addEventListener("keydown", (e) => {
  if (e.key === "Escape") { e.target.value = ""; e.target.dispatchEvent(new Event("input")); e.target.blur(); return; }
  keyNav(e, $("#mesaResults"), (a) => { $("#mesaSearch").value = ""; mesaOpen(a.dataset.title); });
});
$("#mesaResults").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-title]");
  if (a) { e.preventDefault(); $("#mesaSearch").value = ""; mesaOpen(a.dataset.title); }
});
$("#mesaBack").addEventListener("click", () => {
  if (!$("#mesaResults").hidden) { $("#mesaSearch").value = ""; $("#mesaSearch").dispatchEvent(new Event("input")); return; }
  const prev = mesaHist.pop();
  if (prev) mesaOpen(prev, false);
});

// =====================================================================
// mesa: dados
// =====================================================================
let rollMode = "normal";
const rnd = (n) => 1 + Math.floor(Math.random() * n);
function rollExpr(expr, label) {
  const clean = expr.replace(/\s+/g, "").toLowerCase();
  if (!/^[+\-]?(\d*d\d+|\d+)([+\-](\d*d\d+|\d+))*$/.test(clean)) { toast(`No entiendo «${expr}»`, true); return null; }
  let total = 0;
  const parts = [];
  let d20 = null;
  for (const m of clean.matchAll(/([+\-]?)(\d*)d(\d+)|([+\-]?)(\d+)/g)) {
    if (m[3]) {
      const sign = m[1] === "-" ? -1 : 1;
      const count = Math.min(+(m[2] || 1), 100);
      const sides = +m[3];
      let rolls;
      if (sides === 20 && count === 1 && rollMode !== "normal") {
        const a = rnd(20), b = rnd(20);
        const keep = rollMode === "adv" ? Math.max(a, b) : Math.min(a, b);
        rolls = [keep];
        parts.push(`d20[${a}, ${b}→${keep}]`);
        d20 = keep;
      } else {
        rolls = Array.from({ length: count }, () => rnd(sides));
        parts.push(`${count}d${sides}[${rolls.join(", ")}]`);
        if (sides === 20 && count === 1) d20 = rolls[0];
      }
      total += sign * rolls.reduce((s, x) => s + x, 0);
    } else if (m[5]) {
      const v = (m[4] === "-" ? -1 : 1) * +m[5];
      total += v;
      parts.push(v >= 0 ? `+${v}` : `${v}`);
    }
  }
  state.dice.unshift({ t: total, d: parts.join(" "), who: label || "", c: d20 === 20 ? "crit" : d20 === 1 ? "fail" : "" });
  state.dice = state.dice.slice(0, 40);
  save();
  renderDice();
  return total;
}
function renderDice() {
  $("#diceLog").innerHTML = state.dice.map((r) => `<li><span class="total ${r.c}">${r.t}</span><span class="d">${esc(r.d)}</span><span class="who">${esc(r.who)}</span></li>`).join("");
}
$("#diceBtns").innerHTML = [4, 6, 8, 10, 12, 20, 100].map((s) => `<button data-s="${s}">d${s}</button>`).join("") + `<button data-clear>limpiar</button>`;
$("#diceBtns").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-clear")) { state.dice = []; save(); renderDice(); return; }
  rollExpr(`1d${b.dataset.s}`);
});
$("#modeBtns").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  rollMode = b.dataset.mode;
  $$("#modeBtns button").forEach((x) => x.classList.toggle("on", x === b));
});
$("#diceRoll").addEventListener("click", () => { const v = $("#diceExpr").value.trim(); if (v) rollExpr(v); });
$("#diceExpr").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#diceRoll").click(); });

// =====================================================================
// mesa: sinners y sobrecarga
// =====================================================================
const DC_TABLE = [0, 10, 15, 20];
const partyEntry = (t) => (state.party[t] ||= { present: true, ps: 0, hpMax: null });
function renderParty() {
  const pjs = notes.filter((n) => n.folder === "Personajes/Jugadores").sort((a, b) => cmp(a.title, b.title));
  $("#party").innerHTML = pjs.map((n) => {
    const p = partyEntry(n.title);
    const pips = [1, 2, 3].map((i) => `<i class="${p.ps >= i ? "on" : ""}"></i>`).join("");
    return `<li class="${p.present ? "" : "absent"}" data-pj="${esc(n.title)}">
      <button class="dot" data-a="toggle" title="Presente / ausente">${p.present ? "●" : "○"}</button>
      <button class="pname" data-a="open" title="Ver ficha">${esc(n.title)} <span class="player">${esc(plainText(fact(n, "Jugador"), 30))}</span></button>
      <span class="dc ${p.ps >= 2 ? "hot" : ""}" title="Dificultad de la sobrecarga">CD ${DC_TABLE[p.ps]}</span>
      <span class="ps"><span class="pips" title="Puntos de sobrecarga">${pips}</span>
        <button data-a="minus" title="−1 p.s.">−</button><button data-a="plus" title="+1 p.s.">+</button>
        <button data-a="overload" title="Se activó la sobrecarga">¡Sobrecarga!</button>
        <label class="hpmax">HP máx <input type="number" min="1" data-a="hp" value="${p.hpMax ?? ""}" placeholder="?"></label></span></li>`;
  }).join("");
  save();
}
$("#party").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  const li = e.target.closest("li[data-pj]");
  if (!b || !li) return;
  const name = li.dataset.pj;
  const p = partyEntry(name);
  switch (b.dataset.a) {
    case "toggle": p.present = !p.present; break;
    case "open": mesaOpen(name); return;
    case "plus": p.ps = Math.min(3, p.ps + 1); if (p.ps === 3) toast(`${name}: sobrecarga inminente (CD 20)`); break;
    case "minus": p.ps = Math.max(0, p.ps - 1); break;
    case "overload": p.ps = p.ps <= 1 ? 0 : 1; toast(`${name}: sobrecarga resuelta, p.s. en ${p.ps}`); break;
    default: return;
  }
  renderParty();
});
$("#party").addEventListener("change", (e) => {
  const inp = e.target.closest("input[data-a=hp]");
  if (!inp) return;
  partyEntry(inp.closest("li").dataset.pj).hpMax = inp.value ? +inp.value : null;
  save();
});

// =====================================================================
// mesa: combate
// =====================================================================
function renderCreatureList() {
  $("#creatureList").innerHTML = notes
    .filter((n) => isCreature(n) && n.folder !== "Personajes/Jugadores")
    .map((n) => `<option value="${esc(n.title)}">${[n.sheet.hp != null ? `PG ${n.sheet.hp}` : "", n.sheet.ac != null ? `CA ${n.sheet.ac}` : "", n.sheet.dead ? "MUERTO" : ""].filter(Boolean).join(" · ")}</option>`)
    .join("");
}
$("#condList").innerHTML = ["Agarrado", "Apresado", "Asustado", "Aturdido", "Cegado", "Derribado", "Encantado", "Ensordecido", "Envenenado", "Incapacitado", "Inconsciente", "Invisible", "Paralizado", "Petrificado", "Concentración", "Agotamiento 1", "Sangrado", "Quemado", "Temblor", "Ruptura"].map((x) => `<option value="${x}">`).join("");

function addCreature(name, qty) {
  name = name.trim();
  if (!name) return;
  const n = byTitle.get(name.toLowerCase());
  const base = n ? n.title : name;
  const same = state.combatants.filter((c) => c.base === base).length;
  for (let i = 0; i < qty; i++) {
    state.combatants.push({
      id: uid(), base, name: qty > 1 || same > 0 ? `${base} ${same + i + 1}` : base,
      hp: n?.sheet.hp ?? null, max: n?.sheet.hp ?? null, ac: n?.sheet.ac ?? null,
      dex: n?.sheet.abil?.des != null ? mod(n.sheet.abil.des) : 0, init: null, conds: [], pj: false,
    });
  }
  if (state.round === 0) state.round = 1;
  save();
  if (mode === "mesa") renderCombat();
  toast(`${qty > 1 ? `${qty}× ` : ""}${base} al combate${mode === "mesa" ? "" : " (pestaña Mesa)"}`);
}
function addParty() {
  let added = 0;
  for (const n of notes.filter((x) => x.folder === "Personajes/Jugadores")) {
    const p = partyEntry(n.title);
    if (!p.present || state.combatants.some((c) => c.pj && c.base === n.title)) continue;
    state.combatants.push({ id: uid(), base: n.title, name: n.title, hp: p.hpMax, max: p.hpMax, ac: null, dex: 0, init: null, conds: [], pj: true });
    added++;
  }
  if (state.round === 0 && state.combatants.length) state.round = 1;
  save();
  renderCombat();
  toast(added ? `${added} Sinners agregados` : "Ya están todos los presentes");
}
const sorted = () => [...state.combatants].sort((a, b) => (b.init ?? -99) - (a.init ?? -99) || (b.dex ?? 0) - (a.dex ?? 0) || a.name.localeCompare(b.name));
function renderCombat() {
  const list = sorted();
  if (state.turn >= list.length) state.turn = 0;
  $("#roundLbl").innerHTML = `Ronda <b>${state.round || "–"}</b>`;
  const foes = list.filter((c) => !c.pj);
  const alive = foes.filter((c) => c.hp == null || c.hp > 0).length;
  $("#combatSub").textContent = list.length ? `${alive}/${foes.length} enemigos en pie` : "";
  if (!list.length) {
    $("#combatants").innerHTML = `<li class="empty">Sin combatientes. Agregá enemigos acá arriba o con «+ Al combate» en cualquier ficha.</li>`;
    return;
  }
  $("#combatants").innerHTML = list.map((c, i) => {
    const pct = c.max ? Math.max(0, Math.min(100, (c.hp / c.max) * 100)) : 100;
    const cls = !c.max ? "unk" : pct <= 25 ? "low" : pct <= 55 ? "mid" : "";
    const down = c.hp != null && c.hp <= 0;
    return `<li class="cb${i === state.turn && state.round ? " active" : ""}${down ? " down" : ""}${c.pj ? " pj" : ""}" data-id="${c.id}">
      <input class="init" type="number" value="${c.init ?? ""}" placeholder="–" data-f="init" title="Iniciativa">
      <button class="name" data-a="open">${esc(c.name)}</button>
      <span class="row" style="gap:4px">${c.ac != null ? `<span class="ac">CA ${c.ac}</span>` : ""}<button class="ghost x" data-a="rm" title="Quitar">×</button></span>
      <div class="hp"><div class="hpbar"><i class="${cls}" style="width:${pct}%"></i></div>
        <span class="hpnum" data-a="setmax" title="Clic para cambiar HP máx">${c.hp ?? "?"} / ${c.max ?? "?"}</span>
        <input data-f="delta" placeholder="−daño / +cura" title="12 o -12 = daño · +8 = cura · =40 = fijar"></div>
      <div class="conds">${c.conds.map((k, j) => `<span class="chip" data-a="rmcond" data-j="${j}" title="Quitar">${esc(k)}</span>`).join("")}
        <input data-f="cond" placeholder="+ condición" list="condList"></div></li>`;
  }).join("");
}
const findC = (id) => state.combatants.find((c) => c.id === id);
$("#combatants").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  const li = e.target.closest("li[data-id]");
  if (!b || !li) return;
  const c = findC(li.dataset.id);
  switch (b.dataset.a) {
    case "open": mesaOpen(c.base); return;
    case "rm": state.combatants = state.combatants.filter((x) => x !== c); break;
    case "rmcond": c.conds.splice(+b.dataset.j, 1); break;
    case "setmax": {
      const v = prompt(`HP máx de ${c.name}`, c.max ?? "");
      if (v === null || v === "" || isNaN(+v)) return;
      c.max = +v;
      if (c.hp == null || c.hp > c.max) c.hp = c.max;
      if (c.pj) { partyEntry(c.base).hpMax = c.max; renderParty(); }
      break;
    }
    default: return;
  }
  save();
  renderCombat();
});
$("#combatants").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const inp = e.target.closest("input[data-f]");
  const li = e.target.closest("li[data-id]");
  if (!inp || !li) return;
  const c = findC(li.dataset.id);
  const v = inp.value.trim();
  if (!v) return;
  if (inp.dataset.f === "delta") {
    const m = v.match(/^([=+\-−]?)\s*(\d+)$/);
    if (!m) { toast("Usá 12, -12, +8 o =40", true); return; }
    const n = +m[2];
    if (c.hp == null) c.hp = c.max ?? 0;
    if (m[1] === "=") c.hp = n;
    else if (m[1] === "+") c.hp = c.max != null ? Math.min(c.max, c.hp + n) : c.hp + n;
    else c.hp -= n;
    if (c.hp <= 0 && !c.pj) toast(`${c.name} cae`);
  } else if (inp.dataset.f === "cond") c.conds.push(v);
  save();
  renderCombat();
  $(`li[data-id="${c.id}"] input[data-f="${inp.dataset.f}"]`)?.focus();
});
$("#combatants").addEventListener("change", (e) => {
  const inp = e.target.closest("input[data-f=init]");
  if (!inp) return;
  const activeId = sorted()[state.turn]?.id;
  findC(inp.closest("li").dataset.id).init = inp.value === "" ? null : +inp.value;
  state.turn = Math.max(0, sorted().findIndex((x) => x.id === activeId));
  save();
  renderCombat();
});
function step(dir) {
  const list = sorted();
  if (!list.length) return;
  if (!state.round) state.round = 1;
  let guard = list.length;
  do {
    state.turn += dir;
    if (state.turn >= list.length) { state.turn = 0; state.round++; }
    if (state.turn < 0) { state.turn = list.length - 1; state.round = Math.max(1, state.round - 1); }
    const c = list[state.turn];
    if (!(c.hp != null && c.hp <= 0 && !c.pj)) break;
  } while (--guard > 0);
  save();
  renderCombat();
  const cur = list[state.turn];
  if (cur) $(`li[data-id="${cur.id}"]`)?.scrollIntoView({ block: "nearest" });
}
$("#nextTurn").addEventListener("click", () => step(1));
$("#prevTurn").addEventListener("click", () => step(-1));
$("#addBtn").addEventListener("click", () => {
  addCreature($("#addName").value, Math.max(1, +$("#addQty").value || 1));
  $("#addName").value = "";
  $("#addQty").value = 1;
});
$("#addName").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#addBtn").click(); });
$("#addParty").addEventListener("click", addParty);
$("#rollInit").addEventListener("click", () => {
  let n = 0;
  const saved = rollMode;
  rollMode = "normal";
  for (const c of state.combatants) {
    if (c.pj || c.init != null) continue;
    c.init = rollExpr(`1d20${c.dex ? (c.dex > 0 ? "+" : "") + c.dex : ""}`, `ini ${c.name}`);
    n++;
  }
  rollMode = saved;
  state.turn = 0;
  save();
  renderCombat();
  toast(n ? `Iniciativa tirada para ${n} enemigos. Los Sinners anotan la suya.` : "No queda nadie sin iniciativa");
});
$("#clearCombat").addEventListener("click", () => {
  if (state.combatants.length && !confirm("¿Terminar el combate y vaciar la lista?")) return;
  state.combatants = [];
  state.turn = 0;
  state.round = 0;
  save();
  renderCombat();
});

// =====================================================================
// mesa: resumen de sesión
// =====================================================================
let session = null;
async function loadSession() {
  try {
    session = await api("/api/session");
    $("#sessionFile").textContent = session.path.split("/").pop();
    $("#sessionMd").innerHTML = renderMd(session.content.trim() || "_vacía_");
    $("#sessionMd").scrollTop = $("#sessionMd").scrollHeight;
  } catch (err) { $("#sessionMd").textContent = `Error: ${err.message}`; }
}
$("#sessionMd").addEventListener("click", (e) => { const a = e.target.closest("a.wl"); if (a) { e.preventDefault(); mesaOpen(a.dataset.note); } });
$("#quickNote").addEventListener("keydown", async (e) => {
  if (e.key !== "Enter") return;
  const text = e.target.value.trim();
  if (!text) return;
  try {
    session = await api("/api/session/append", { text });
    e.target.value = "";
    await loadSession();
    toast(`Guardado en ${session.path.split("/").pop()}`);
  } catch (err) { toast(`No se pudo guardar: ${err.message}`, true); }
});
$("#newSession").addEventListener("click", async () => {
  if (!session || !confirm(`¿Crear Sesion_${session.number + 1}.md? Las notas rápidas van a ir ahí.`)) return;
  await api("/api/session/new", {});
  await loadNotes("force");
  await loadSession();
  toast("Sesión nueva creada");
});

// =====================================================================
// teclado, pegar, foco
// =====================================================================
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    const h = parseHash().head;
    if (h === "e") { e.preventDefault(); edSave(); }
    else if (h === "nuevo") { e.preventDefault(); crSave(); }
    else if (h === "notas") { e.preventDefault(); ntSave(); }
    return;
  }
  if (e.key === "Escape") { $(".lightbox")?.remove(); $("#newMenu").hidden = true; }
  if (e.target.matches("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "/") {
    e.preventDefault();
    const target = { mesa: $("#mesaSearch"), notas: $("#ntCapture"), grafo: $("#gSearch") }[mode] || $("#search");
    target?.focus();
  } else if (mode === "mesa" && (e.key === "n" || e.key === "N")) step(1);
  else if (mode === "mesa" && (e.key === "r" || e.key === "R")) rollExpr("1d20");
});
document.addEventListener("paste", async (e) => {
  const f = firstImage(e.clipboardData?.files);
  if (!f || e.target.id === "edText" || e.target.id === "ntText") return;
  const r = parseHash();
  if (r.head === "n") { e.preventDefault(); const n = byPath.get(r.parts[0]); if (n) await setPortrait(n, f); }
  else if (r.head === "nuevo") { e.preventDefault(); await crSetImg(f); }
});
window.addEventListener("beforeunload", (e) => {
  if (edDirty || (nt && nt.text !== nt.savedText)) { ntSave(); e.preventDefault(); e.returnValue = ""; }
});
window.addEventListener("focus", () => { loadNotes().catch(() => {}); });
window.addEventListener("hashchange", onRoute);

// =====================================================================
// arranque
// =====================================================================
(async () => {
  renderDice();
  try { await loadNotes("silent"); }
  catch (err) { $("#sessionMeta").textContent = `No pude leer el vault: ${err.message}`; return; }
  renderCreatureList();
  updateMeta();
  if (!location.hash) history.replaceState(null, "", "#/inicio");
  lastHash = location.hash;
  onRoute();
})();
