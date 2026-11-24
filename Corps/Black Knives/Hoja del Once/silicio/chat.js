(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const CLAVE = "pulso-codigos";
  const params = new URLSearchParams(location.search);
  if (params.has("cerrar")) localStorage.removeItem(CLAVE);

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normalizar = (c) => c.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
  const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
  const idxDia = (d) => DIAS.indexOf(normalizar(d || ""));
  const aMin = (h) => { if (!h) return null; const [a, b] = h.split(":").map(Number); return a * 60 + b; };

  let codigos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
  const hilos = {};
  let partes = null;

  async function traerHilo(codigo) {
    const r = await fetch(`hilos/${encodeURIComponent(codigo)}.json`, { cache: "no-store" });
    if (!r.ok) throw new Error("no");
    return r.json();
  }

  /* ---------- croquis del taller (lo manda Arco) ---------- */
  const croquis = () => `<svg class="croquis" viewBox="0 0 320 220" role="img" aria-label="Croquis del taller bajo el mercado viejo de las antenas">
    <rect width="320" height="220" fill="#e9e4d8"/>
    <g stroke="#2a2f33" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 40 H310" stroke-dasharray="5 4"/>
      ${[30, 80, 130, 180, 230, 280].map((x) => `<path d="M${x} 36 V12 M${x - 6} 18 L${x} 12 L${x + 6} 18"/>`).join("")}
      <path d="M14 54 H120 V96 M14 54 V200 H306 V54 H160"/>
      <path d="M120 96 H150 V140"/>
      <path d="M150 140 H306"/>
      <path d="M222 140 V200"/>
      <path d="M8 76 H40" stroke="#b0281f" stroke-width="2.4"/><path d="M32 70 L40 76 L32 82" stroke="#b0281f" stroke-width="2.4"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${232 + i * 14} 156 v26"/><circle cx="${232 + i * 14}" cy="152" r="3"/>`).join("")}
      <path d="M128 100 h16 M128 108 h16 M128 116 h16 M128 124 h16 M128 132 h16" stroke-width="1"/>
      <path d="M262 64 l26 26 M288 64 l-26 26" stroke="#b0281f" stroke-width="2"/>
    </g>
    <g font-family="hoja-mono, ui-monospace, monospace" font-size="10" fill="#2a2f33">
      <text x="16" y="49" font-size="8">nivel 0 · puestos y antenas</text>
      <text x="44" y="72" fill="#b0281f">puerta de carga</text>
      <text x="44" y="84" font-size="8.5">3 golpes · 1</text>
      <text x="40" y="160">TALLER</text>
      <text x="40" y="172" font-size="8.5">(celdas, soldadura)</text>
      <text x="154" y="120" font-size="8.5">escalera</text>
      <text x="230" y="196" font-size="8.5">hermanos</text>
      <text x="254" y="108" fill="#b0281f">el fondo</text>
      <text x="170" y="72" font-size="8.5">depósito</text>
    </g>
    <text x="300" y="212" text-anchor="end" font-family="hoja-mono, monospace" font-size="8" fill="#6b6f72">-A.</text>
  </svg>`;

  const miniMapa = () => `<svg viewBox="0 0 240 110" class="mini-mapa" aria-hidden="true">
    <rect width="240" height="110" fill="#1d2629"/>
    <g stroke="#34464b" stroke-width="7"><path d="M0 30 H240 M0 80 H240 M60 0 V110 M170 0 V110"/></g>
    <g stroke="#2a383c" stroke-width="3"><path d="M0 55 H240 M115 0 V110"/></g>
    <circle cx="115" cy="55" r="16" fill="#4fc3d9" opacity=".22"/>
    <path d="M115 32 c-10 0 -16 8 -16 15 c0 10 16 26 16 26 s16 -16 16 -26 c0 -7 -6 -15 -16 -15z" fill="#d0262c"/>
    <circle cx="115" cy="47" r="5" fill="#0a0d0e"/>
  </svg>`;

  /* ---------- armar la conversación ---------- */
  function construir() {
    const miembros = new Map();
    let grupo = "Canal";
    let fijado = null;
    const lista = [];
    const ordenados = codigos.map((c) => hilos[c]).filter(Boolean).sort((a, b) => a.orden - b.orden);
    ordenados.forEach((h) => {
      (h.miembros || []).forEach((m) => miembros.set(m.id, m));
      if (h.grupo) grupo = h.grupo;
      if (h.fijado) fijado = h.fijado;
      let dia = -1, t = 0;
      h.mensajes.forEach((m, i) => {
        if (m.dia) { dia = idxDia(m.dia); t = -1; return; }
        if (m.hora) t = aMin(m.hora) + 0.001;
        lista.push({ ...m, _d: dia, _t: t, _o: h.orden, _i: i, _nuevo: h._nuevo });
      });
    });
    const escribiendo = lista.filter((m) => m.escribiendo);
    const resto = lista.filter((m) => !m.escribiendo)
      .sort((a, b) => a._d - b._d || a._t - b._t || a._o - b._o || a._i - b._i);
    return { miembros, grupo, fijado, mensajes: resto.concat(escribiendo.slice(-1)) };
  }

  const nombreDia = (i) => ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"][i] || "";

  function avatar(m) {
    const ini = (m?.nombre || "?").replace(/[^A-Za-zÁÉÍÓÚÑ0-9]/g, "").slice(0, 2).toUpperCase();
    return `<span class="avatar" style="--c:${m?.color || "#888"}">${esc(ini)}</span>`;
  }

  function pintar(saltarANuevos) {
    const { miembros, grupo, fijado, mensajes } = construir();
    $("#nombre-grupo").textContent = grupo;
    $("#sub-grupo").textContent = `${miembros.size} miembros · cifrado`;
    $("#avatares").innerHTML = [...miembros.values()].slice(0, 3).map(avatar).join("");

    const fij = $("#fijado");
    if (fijado) {
      const m = miembros.get(fijado.de);
      fij.hidden = false;
      fij.innerHTML = `<span class="fijado-icono" aria-hidden="true">📌</span><span><b>${esc(m?.nombre || "")}</b> fijó: ${esc(fijado.texto)}</span>`;
    } else fij.hidden = true;

    let html = `<p class="aviso-cifrado">🔒 Mensajes cifrados de punta a punta. ${partes && codigos.length < partes ? "Parte del historial sigue cifrada." : ""}</p>`;
    let diaPrevio = null, autorPrevio = null, primeroNuevo = null;
    mensajes.forEach((m, k) => {
      if (m._d !== diaPrevio && m._d >= 0) { html += `<p class="separador-dia"><span>${nombreDia(m._d)}</span></p>`; diaPrevio = m._d; autorPrevio = null; }
      const idNuevo = m._nuevo && primeroNuevo === null ? (primeroNuevo = `m${k}`) : null;
      const nuevo = m._nuevo ? " nuevo" : "";
      if (m.sistema) { html += `<p class="sistema${nuevo}" ${idNuevo ? `id="${idNuevo}"` : ""}>${esc(m.sistema)}</p>`; autorPrevio = null; return; }
      if (m.escribiendo) {
        const q = miembros.get(m.escribiendo);
        html += `<div class="escribiendo${nuevo}">${avatar(q)}<span class="puntos"><i></i><i></i><i></i></span><small>${esc(q?.nombre || "")} está escribiendo…</small></div>`;
        return;
      }
      const q = miembros.get(m.de);
      const seguido = autorPrevio === m.de;
      autorPrevio = m.de;
      let cuerpo = "";
      if (m.voz) {
        cuerpo = `<div class="voz"><button type="button" class="play" aria-label="Reproducir">▶</button>
          <span class="onda">${Array.from({ length: 28 }, (_, i) => `<i style="--h:${20 + ((i * 37 + m.hora.length * 11) % 70)}%"></i>`).join("")}</span>
          <small>${esc(m.voz)}</small></div>
          <p class="transcripcion"><span>Transcripción automática</span>${esc(m.texto)}</p>`;
      } else if (m.ubicacion) {
        cuerpo = `<div class="ubicacion">${miniMapa()}<b>${esc(m.ubicacion)}</b><small>${esc(m.detalle || "")}</small></div>`;
      } else if (m.croquis) {
        cuerpo = `<figure class="adjunto">${croquis()}<figcaption>croquis.jpg · 214 KB</figcaption></figure>`;
      } else {
        cuerpo = `<p>${esc(m.texto)}</p>`;
      }
      html += `<div class="msj${seguido ? " seguido" : ""}${m.de === "dinamo" ? " jefe" : ""}${nuevo}" ${idNuevo ? `id="${idNuevo}"` : ""}>
        ${seguido ? `<span class="avatar vacio"></span>` : avatar(q)}
        <div class="burbuja">
          ${seguido ? "" : `<p class="autor" style="color:${q?.color || "#aaa"}">${esc(q?.nombre || m.de)}${q?.rol ? ` <span>· ${esc(q.rol)}</span>` : ""}</p>`}
          ${cuerpo}
          <p class="meta">${esc(m.hora || "")}${m.fallo ? ` <span class="no-entregado">⚠ No entregado</span>` : ""}</p>
        </div>
      </div>`;
    });
    $("#mensajes").innerHTML = html;

    $("#lista-miembros").innerHTML = [...miembros.values()].map((m) =>
      `<li>${avatar(m)}<span><b>${esc(m.nombre)}</b>${m.rol ? ` <em>${esc(m.rol)}</em>` : ""}<small>${esc(m.estado || "")}</small></span></li>`).join("");
    $("#partes").textContent = partes ? `Historial descifrado: ${codigos.length} de ${partes} partes.` : "";

    document.querySelectorAll(".play").forEach((b) => b.addEventListener("click", () => {
      const v = b.closest(".voz"); v.classList.remove("sonando"); void v.offsetWidth; v.classList.add("sonando");
    }));

    const caja = $("#mensajes");
    requestAnimationFrame(() => {
      const objetivo = saltarANuevos && primeroNuevo && document.getElementById(primeroNuevo);
      if (objetivo) objetivo.scrollIntoView({ block: "start", behavior: "smooth" });
      else caja.scrollTop = caja.scrollHeight;
    });
    ordenadosLimpiar();
  }
  function ordenadosLimpiar() { Object.values(hilos).forEach((h) => delete h._nuevo); }

  /* ---------- códigos ---------- */
  const malas = ["Código inválido.", "Código inválido. El intento quedó registrado.", "Código inválido. Alguien ya sabe que estás acá."];
  let fallos = 0;
  async function probar(valor, eco) {
    const c = normalizar(valor);
    if (!c) { eco.textContent = "Ingresá un código."; return false; }
    if (codigos.includes(c)) { eco.textContent = "Ese código ya está descifrado."; return false; }
    eco.textContent = "Descifrando…";
    try {
      const h = await traerHilo(c);
      h._nuevo = true;
      hilos[c] = h;
      codigos.push(c);
      localStorage.setItem(CLAVE, JSON.stringify(codigos));
      eco.textContent = "";
      return true;
    } catch {
      eco.textContent = malas[Math.min(fallos++, malas.length - 1)];
      eco.closest("form, .candado-caja").classList.remove("sacude");
      void eco.offsetWidth;
      eco.closest("form, .candado-caja").classList.add("sacude");
      return false;
    }
  }

  function mostrarChat(saltar) {
    $("#candado").hidden = true;
    $("#chat").hidden = false;
    pintar(saltar);
  }

  $("#form-codigo").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (await probar($("#codigo").value, $("#candado-eco"))) {
      $("#candado").classList.add("abriendo");
      setTimeout(() => mostrarChat(false), 700);
    }
  });
  $("#btn-codigo").addEventListener("click", () => { $("#hoja-codigo").hidden = false; $("#codigo-2").value = ""; $("#candado-eco-2").textContent = ""; setTimeout(() => $("#codigo-2").focus(), 30); });
  $("#cerrar-codigo").addEventListener("click", () => ($("#hoja-codigo").hidden = true));
  $("#form-codigo-2").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (await probar($("#codigo-2").value, $("#candado-eco-2"))) { $("#hoja-codigo").hidden = true; pintar(true); }
  });
  $("#btn-info").addEventListener("click", () => ($("#hoja-info").hidden = false));
  $("#cerrar-info").addEventListener("click", () => ($("#hoja-info").hidden = true));
  document.querySelectorAll(".hoja-info").forEach((el) => el.addEventListener("click", (e) => { if (e.target === el) el.hidden = true; }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".hoja-info").forEach((el) => (el.hidden = true)); });

  /* ---------- arranque ---------- */
  (async () => {
    try { partes = (await (await fetch("canal.json", { cache: "no-store" })).json()).partes || null; } catch { /* opcional */ }
    if (!codigos.length) { $("#codigo").focus(); return; }
    const validos = [];
    for (const c of codigos) {
      try { hilos[c] = await traerHilo(c); validos.push(c); } catch { /* el máster cambió el código */ }
    }
    codigos = validos;
    localStorage.setItem(CLAVE, JSON.stringify(codigos));
    if (codigos.length) mostrarChat(false);
  })();
})();
