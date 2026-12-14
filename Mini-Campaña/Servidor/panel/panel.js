"use strict";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let ultimoEstado = null;
let CODIGOS = [];
let ocupado = false;
let ultimoEvento = 0;
let logActual = "error";

async function api(ruta, cuerpo) {
  const op = { headers: { "X-Panel-Token": window.PANEL_TOKEN } };
  if (cuerpo !== undefined) {
    op.method = "POST";
    op.headers["Content-Type"] = "application/json";
    op.body = JSON.stringify(cuerpo);
  }
  const r = await fetch(ruta, op);
  if (r.status === 401) {
    location.replace("/login");
    throw new Error("La sesión venció.");
  }
  const datos = await r.json().catch(() => ({}));
  if (r.status === 403 && datos.error === "token") {
    throw new Error("El panel se reinició: recargá la página.");
  }
  if (!r.ok && !("salida" in datos)) throw new Error(datos.error || `Error ${r.status}`);
  return datos;
}

function tostada(texto, mal = false) {
  const t = $("#tostada");
  t.textContent = texto;
  t.classList.toggle("mal", mal);
  t.hidden = false;
  clearTimeout(tostada.timer);
  tostada.timer = setTimeout(() => (t.hidden = true), 5000);
}

function hace(seg) {
  if (seg < 60) return "recién";
  if (seg < 3600) return `hace ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `hace ${Math.floor(seg / 3600)} h`;
  return `hace ${Math.floor(seg / 86400)} d`;
}

/* ---------- estado y sitios ---------- */
function marcarOcupado(si, texto) {
  ocupado = si;
  $("#estado").dataset.ocupado = si;
  $$("[data-accion], [data-red]").forEach((b) => (b.disabled = si));
  if (si && texto) $("#estado-titulo").textContent = texto;
  if (!si) habilitarMandos();
}

function habilitarMandos() {
  const andando = ultimoEstado && ultimoEstado.andando;
  $("[data-accion='iniciar']").disabled = !!andando;
  $("[data-accion='detener']").disabled = !andando;
}

async function cargarEstado() {
  try {
    const e = await api("/api/estado");
    ultimoEstado = e;
    pintarEstado(e);
  } catch (err) {
    $("#estado").dataset.andando = "false";
    $("#estado-titulo").textContent = "Sin respuesta";
    $("#estado-sub").textContent = err.message;
  }
}

function pintarEstado(e) {
  const est = $("#estado");
  est.dataset.andando = e.andando;
  if (!ocupado) {
    $("#estado-titulo").textContent = e.andando ? "Prendido" : "Apagado";
    habilitarMandos();
  }
  const sitios = e.sitios || [];
  const caidos = sitios.filter((s) => s.urls.some((u) => u.codigo && u.codigo !== "200")).length;
  $("#estado-sub").textContent = e.andando
    ? `${sitios.length} sitios · ${caidos ? caidos + " con problemas" : "todo responde"} · ${e.hora}`
    : `nginx detenido · ${e.hora || ""}`;

  $$("[data-red]").forEach((b) => b.setAttribute("aria-checked", b.dataset.red === e.red));
  $("#red-detalle").innerHTML = e.red === "wifi"
    ? `Entran los celulares del wifi · IP <strong>${esc(e.ip || "sin red")}</strong>`
    : `Solo esta PC: nadie del wifi puede entrar`;
  $("#cuenta-sitios").textContent = sitios.length || "";

  // avisos
  const avisos = [];
  if (e.error) avisos.push({ grave: true, texto: `Error en la configuración: ${e.error}` });
  if (e.red === "wifi" && !e.firewall) {
    avisos.push({ grave: true, texto: "El firewall de Windows todavía no deja entrar a los celulares.", boton: ["firewall", "Abrir firewall"] });
  }
  const sinHosts = sitios.filter((s) => s.dominio && s.dominioEnHosts === false);
  if (sinHosts.length) {
    avisos.push({ texto: `Faltan en el archivo hosts: ${sinHosts.map((s) => s.dominio).join(", ")}.`, boton: ["dominios", "Escribir dominios"] });
  }
  $("#avisos").innerHTML = avisos.map((a) => `
    <div class="aviso ${a.grave ? "grave" : ""}"><span>${esc(a.texto)}</span>
    ${a.boton ? `<button class="btn btn-chico" data-admin="${a.boton[0]}">${esc(a.boton[1])}</button>` : ""}</div>`).join("");

  $("#grilla").innerHTML = sitios.map((s) => pintarSitio(s, e)).join("");
}

function pintarSitio(s, e) {
  const [corp, ...resto] = s.titulo.split(" · ");
  const titulo = resto.length ? resto.join(" · ") : corp;
  const corpTxt = resto.length ? corp : s.nombre;
  const mal = e.andando && s.urls.some((u) => u.codigo && u.codigo !== "200");
  const urls = s.urls.map((u) => {
    const est = !e.andando ? "" : u.codigo === "200" ? "ok" : "mal";
    let nota = "";
    if (u.que === "dominio" && s.dominioEnHosts === false) nota = `<span class="url-nota">falta en hosts</span>`;
    else if (e.andando && u.codigo && u.codigo !== "200") nota = `<span class="url-nota">${esc(u.codigo)}</span>`;
    const qr = e.red === "wifi" && u.que !== "dominio"
      ? `<button class="qr-btn" data-qr="${esc(u.url)}" data-titulo="${esc(s.titulo)}">QR</button>` : nota;
    return `<li class="url"><span class="punto ${est}"></span><span class="url-que">${esc(u.que)}</span>
      <a href="${esc(u.url)}" target="_blank" rel="noopener">${esc(u.url.replace(/^https?:\/\//, ""))}</a>${qr}</li>`;
  }).join("");
  const base = (s.urls.find((u) => u.que === "nombre") || s.urls[0] || {}).url || "";
  const secretas = [...(s.rutas || []), ...(s.escondidas || [])];
  const chips = secretas.length ? `<div class="secretas"><span class="secretas-et">Secretas</span>${secretas.map((r) =>
    `<a class="chip" href="${esc(base + r + "/")}" target="_blank" rel="noopener">/${esc(r)}/</a>`).join("")}</div>` : "";
  const suyos = CODIGOS.filter((c) => c.sitio === s.nombre);
  const codigosSitio = suyos.length ? `<div class="secretas"><span class="secretas-et">Códigos</span>${suyos.map((c) =>
    `<span class="cod-codigo-chip" title="${esc(c.secreto)}"><b class="tapable">${esc(c.codigo)}</b></span>`).join('<span class="cod-codigo-chip">·</span>')}</div>` : "";
  const carpeta = s.carpeta.split(/[\\/]/).slice(-3, -1).join(" / ");
  return `<article class="sitio ${mal ? "mal" : ""}">
    <div class="sitio-cab"><div><p class="sitio-corp">${esc(corpTxt)}</p><h3 class="sitio-titulo">${esc(titulo)}</h3></div>
      ${s.principal && e.red === "wifi" ? `<span class="sello ip">responde por IP</span>` : ""}</div>
    <ul class="urls">${urls}</ul>
    ${chips}
    ${codigosSitio}
    <div class="sitio-pie"><span class="sitio-ruta" title="${esc(s.carpeta)}">${esc(carpeta)}</span>
      <button class="btn btn-chico btn-texto" data-abrir="${esc(s.nombre)}">Abrir carpeta</button></div>
  </article>`;
}

async function accion(nombre) {
  const textos = { iniciar: "Prendiendo…", detener: "Apagando…", reiniciar: "Reiniciando…" };
  marcarOcupado(true, textos[nombre]);
  try {
    const r = await api("/api/accion", { accion: nombre });
    $("#salida").textContent = r.salida || "(sin salida)";
    tostada(r.ok ? { iniciar: "Servidor prendido.", detener: "Servidor apagado.", reiniciar: "Servidor reiniciado." }[nombre]
      : "Falló: mirá «Registro → Última acción».", !r.ok);
  } catch (err) {
    tostada(err.message, true);
  } finally {
    marcarOcupado(false);
    cargarEstado();
  }
}

async function cambiarRed(red) {
  if (ultimoEstado && ultimoEstado.red === red) return;
  if (red === "wifi" && !confirm("En modo wifi cualquiera conectado a esta red puede ver las webs (el panel no: sigue siendo solo de esta PC). ¿Seguimos?")) return;
  $$("[data-red]").forEach((b) => b.setAttribute("aria-checked", b.dataset.red === red));
  $("#red-detalle").textContent = red === "wifi" ? "Abriendo al wifi: reinicio el servidor y armo los QR…" : "Cerrando el wifi: reinicio el servidor…";
  marcarOcupado(true, "Cambiando red…");
  try {
    const r = await api("/api/red", { red });
    $("#salida").textContent = r.salida || "";
    tostada(red === "wifi" ? "Modo wifi: los celulares ya pueden entrar." : "Modo local: solo esta PC.", !r.ok);
  } catch (err) {
    tostada(err.message, true);
  } finally {
    marcarOcupado(false);
    cargarEstado();
  }
}

/* ---------- códigos ---------- */
async function cargarCodigos() {
  try {
    CODIGOS = (await api("/api/codigos")).codigos;
  } catch (err) {
    $("#lista-codigos").innerHTML = `<p class="vacio">${esc(err.message)}</p>`;
    return;
  }
  $("#cuenta-codigos").textContent = CODIGOS.length || "";
  pintarCodigos();
  if (ultimoEstado) pintarEstado(ultimoEstado);
}

function pintarCodigos() {
  const q = $("#cod-buscar").value.trim().toLowerCase();
  const visibles = CODIGOS.filter((c) => !q || [c.titulo, c.secreto, c.codigo, c.tipo, ...c.variantes].join(" ").toLowerCase().includes(q));
  const grupos = new Map();
  visibles.forEach((c) => {
    if (!grupos.has(c.titulo)) grupos.set(c.titulo, []);
    grupos.get(c.titulo).push(c);
  });
  $("#lista-codigos").innerHTML = grupos.size ? [...grupos].map(([titulo, lista]) => `
    <section class="cod-grupo">
      <h2 class="cod-grupo-titulo">${esc(titulo)}</h2>
      <div class="cod-lista">${lista.map(pintarCodigo).join("")}</div>
    </section>`).join("") : `<p class="vacio">Ningún código coincide con «${esc(q)}».</p>`;
}

function pintarCodigo(c) {
  const extra = c.variantes.filter((v) => v.toLowerCase() !== c.codigo.toLowerCase());
  return `<article class="cod">
    <div class="cod-cab"><h3 class="cod-nombre">${esc(c.secreto)}</h3><span class="cod-tipo">${esc(c.tipo)}</span></div>
    <div class="cod-codigo"><span class="cod-valor tapable">${esc(c.codigo)}</span>
      <button class="btn btn-chico btn-texto cod-copiar" data-copiar="${esc(c.codigo)}">Copiar</button></div>
    ${extra.length ? `<div class="cod-campo"><b>También valen</b><div class="cod-variantes tapable">${extra.map((v) => `<span>${esc(v)}</span>`).join("")}</div></div>` : ""}
    ${c.falta ? `<p class="cod-campo" style="color:#ef9a9c">No encuentro el archivo de secretos de este código.</p>` : ""}
    <p class="cod-campo"><b>Dónde se ingresa</b>${esc(c.donde)}</p>
    <p class="cod-campo"><b>Cómo dárselo / pista</b>${esc(c.pista)}</p>
    <p class="cod-campo"><b>Qué revela</b>${esc(c.revela)}</p>
    <div class="cod-acciones">
      ${c.abrir ? `<a class="btn btn-chico" href="${esc(c.abrir)}" target="_blank" rel="noopener" title="${esc(c.abrir)}">Abrir desbloqueado</a>
        <button class="btn btn-chico btn-texto" data-copiar="${esc(c.abrir)}">Copiar enlace</button>` : ""}
      ${c.cerrar ? `<button class="btn btn-chico btn-texto" data-copiar="${esc(c.cerrar)}" title="Pegalo en el dispositivo para volver a cerrarlo">Copiar «cerrar»</button>` : ""}
      ${c.guia ? `<button class="btn btn-chico btn-texto" data-guia="${c.id}">Guía del máster</button>` : ""}
    </div>
  </article>`;
}

function aplicarTapado() {
  document.body.classList.toggle("tapado", $("#tapar").checked);
  try { localStorage.setItem("panel-tapar", $("#tapar").checked ? "1" : ""); } catch {}
}

/* ---------- actividad ---------- */
async function cargarActividad() {
  let a;
  try { a = await api("/api/actividad"); } catch { return; }
  const ocultarPc = $("#ocultar-pc").checked;
  const soloSecretas = $("#solo-secretas").checked;
  const fuera = (ip) => ocultarPc && (ip === "127.0.0.1" || ip === "::1");

  $("#act-desde").textContent = a.desde ? `Contando desde ${a.desde}` : "Toda la actividad registrada";

  const disps = a.dispositivos.filter((d) => !fuera(d.ip));
  const activos = disps.filter((d) => d.hace < 300).length;
  const cuenta = $("#cuenta-actividad");
  cuenta.textContent = activos ? `${activos} en línea` : "";
  cuenta.classList.toggle("viva", activos > 0);

  if (!$("#dispositivos").querySelector(".disp-input")) {
    $("#dispositivos").innerHTML = disps.length ? disps.map((d) => {
      const top = Object.entries(d.sitios).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([n]) => n.split(" · ")[0]).join(", ");
      return `<div class="disp ${d.hace < 300 ? "reciente" : ""}">
        <div class="disp-cab"><button class="disp-nombre ${d.nombre ? "" : "sin-nombre"}" data-ip="${esc(d.ip)}" title="Ponele nombre">${esc(d.nombre || (d.movil ? "Celular sin nombre" : "Sin nombre"))}</button>
        <span class="disp-hace">${hace(d.hace)}</span></div>
        <p class="disp-ip">${esc(d.ip)}${d.movil ? " · celular" : ""}</p>
        <p class="disp-datos"><b>${d.visitas}</b> visitas${d.secretas ? ` · <span class="rojo"><b>${d.secretas}</b> secretas</span>` : ""}${d.fallos ? ` · ${d.fallos} códigos fallidos` : ""}<br>${esc(top)}</p>
        ${d.resueltos && d.resueltos.length ? `<p class="disp-resueltos">✓ ${d.resueltos.map(esc).join("<br>✓ ")}</p>` : ""}
      </div>`;
    }).join("") : `<p class="vacio">Nadie entró todavía${ocultarPc ? " (además de esta PC)" : ""}.</p>`;
  }

  const evs = a.eventos.filter((e) => !fuera(e.ip) && (!soloSecretas || e.secreta));
  const tope = ultimoEvento;
  $("#eventos").innerHTML = evs.length ? evs.slice(0, 250).map((e) => `
    <tr class="${e.intento && e.intento.acerto ? "acierto" : e.secreta ? "secreta" : ""} ${tope && e.ts > tope ? "nueva" : ""}">
      <td class="t-hora">${esc(e.hora)}</td>
      <td>${esc(e.dispositivo || e.ip)}</td>
      <td>${esc(e.sitio)}</td>
      <td class="t-ruta">${e.intento
        ? `${esc(e.intento.secreto)}<span class="intento ${e.intento.acerto ? "ok" : "no"}">${e.intento.acerto ? "ACERTÓ EL CÓDIGO" : "CÓDIGO INCORRECTO"}</span>`
        : `${esc(e.ruta)}${e.secreta ? `<span class="marca-secreta">SECRETA</span>` : ""}`}</td>
      <td class="t-cod ${e.codigo >= 400 ? "mal" : ""}">${e.codigo}</td>
    </tr>`).join("") : `<tr><td colspan="5" class="vacio">Sin visitas para mostrar.</td></tr>`;
  if (a.eventos.length) ultimoEvento = Math.max(ultimoEvento, a.eventos[0].ts);
}

function editarNombre(boton) {
  const ip = boton.dataset.ip;
  const input = document.createElement("input");
  input.className = "disp-input";
  input.value = boton.classList.contains("sin-nombre") ? "" : boton.textContent;
  input.placeholder = "Ej.: Rosio";
  input.maxLength = 40;
  boton.replaceWith(input);
  input.focus();
  let listo = false;
  const guardar = async (ok) => {
    if (listo) return;
    listo = true;
    if (ok) {
      try { await api("/api/dispositivo", { ip, nombre: input.value }); } catch (err) { tostada(err.message, true); }
    }
    input.remove();
    cargarActividad();
  };
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") guardar(true);
    if (ev.key === "Escape") guardar(false);
  });
  input.addEventListener("blur", () => guardar(true));
}

/* ---------- registro ---------- */
async function cargarLog() {
  try {
    const r = await api(`/api/log?cual=${logActual}`);
    const pre = $("#log");
    const abajo = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 20;
    pre.textContent = r.lineas.length ? r.lineas.join("\n") : "(vacío: no hubo errores)";
    if (abajo) pre.scrollTop = pre.scrollHeight;
  } catch (err) {
    $("#log").textContent = err.message;
  }
}

/* ---------- eventos ---------- */
function abrirPestana(id) {
  if (!$(`#${id}.panel-pestana`)) id = "sitios";
  $$(".pestanas button").forEach((x) => x.setAttribute("aria-selected", x.dataset.pestana === id));
  $$(".panel-pestana").forEach((p) => (p.hidden = p.id !== id));
  history.replaceState(null, "", id === "sitios" ? location.pathname : `#${id}`);
  if (id === "actividad") cargarActividad();
  if (id === "registro") cargarLog();
}

function pestanaActiva() { return $(".pestanas [aria-selected='true']").dataset.pestana; }

document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.accion) return accion(b.dataset.accion);
  if (b.dataset.red) return cambiarRed(b.dataset.red);
  if (b.dataset.admin) {
    try { const r = await api("/api/admin", { script: b.dataset.admin }); tostada(r.salida); } catch (err) { tostada(err.message, true); }
    setTimeout(cargarEstado, 8000);
    return;
  }
  if (b.dataset.abrir) {
    try { await api("/api/abrir", { nombre: b.dataset.abrir }); } catch (err) { tostada(err.message, true); }
    return;
  }
  if (b.dataset.qr) {
    $("#qr-titulo").textContent = b.dataset.titulo;
    $("#qr-img").src = `/api/qr?u=${encodeURIComponent(b.dataset.qr)}`;
    $("#qr-url").textContent = b.dataset.qr;
    $("#dlg-qr").showModal();
    return;
  }
  if (b.dataset.ip) return editarNombre(b);
  if (b.dataset.copiar !== undefined) {
    try { await navigator.clipboard.writeText(b.dataset.copiar); tostada("Copiado."); } catch { tostada("No pude copiar.", true); }
    return;
  }
  if (b.dataset.guia) {
    try { await api("/api/guia", { id: Number(b.dataset.guia) }); } catch (err) { tostada(err.message, true); }
    return;
  }
  if (b.id === "btn-salir") {
    try { await api("/api/salir", {}); } catch {}
    location.replace("/login?salio");
    return;
  }
  if (b.id === "btn-clave") {
    $("#form-clave").reset();
    $("#clave-error").textContent = "";
    $("#dlg-clave").showModal();
    return;
  }
  if (b.dataset.pestana) return abrirPestana(b.dataset.pestana);
  if (b.dataset.log) {
    logActual = b.dataset.log;
    $$("[data-log]").forEach((x) => x.setAttribute("aria-checked", x === b));
    return cargarLog();
  }
  if (b.id === "refrescar") { $("#estado-sub").textContent = "Probando direcciones…"; return cargarEstado(); }
  if (b.id === "nueva-sesion") { await api("/api/sesion", {}); tostada("Nueva sesión: la actividad cuenta desde ahora."); ultimoEvento = 0; return cargarActividad(); }
  if (b.id === "toda-actividad") { await api("/api/sesion", { todo: true }); return cargarActividad(); }
});

$("#form-clave").addEventListener("submit", async (ev) => {
  if (ev.submitter && ev.submitter.value === "cancelar") return;
  ev.preventDefault();
  const nueva = $("#clave-nueva").value;
  if (nueva !== $("#clave-repetir").value) { $("#clave-error").textContent = "Las dos contraseñas nuevas no coinciden."; return; }
  try {
    await api("/api/cambiar-clave", { actual: $("#clave-actual").value, nueva });
    $("#dlg-clave").close();
    tostada("Contraseña cambiada.");
  } catch (err) {
    $("#clave-error").textContent = err.message;
  }
});
$("#cod-buscar").addEventListener("input", pintarCodigos);
$("#tapar").addEventListener("change", aplicarTapado);
try { $("#tapar").checked = localStorage.getItem("panel-tapar") === "1"; } catch {}
aplicarTapado();
$("#solo-secretas").addEventListener("change", cargarActividad);
$("#ocultar-pc").addEventListener("change", cargarActividad);

cargarCodigos();
cargarEstado();
cargarActividad();
if (location.hash) abrirPestana(location.hash.slice(1));
setInterval(() => { if (!ocupado && !document.hidden) cargarEstado(); }, 30000);
setInterval(() => {
  if (document.hidden) return;
  if (pestanaActiva() === "registro") cargarLog();
  else cargarActividad();
}, 4000);
