(() => {
  "use strict";
  const Y = window.YUNQUE;
  const $ = (s, r = document) => r.querySelector(s);
  const params = new URLSearchParams(location.search);
  const vista = $("#vista");

  /* ---------- utilidades ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const miles = (n) => n.toLocaleString("es-AR");
  const plano = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  if (params.has("ya")) document.body.classList.add("sin-anim");
  if (params.has("cerrar")) { localStorage.removeItem("yunque-dorso"); localStorage.removeItem("yunque-golpes"); }
  // ?llave=… la da el máster para abrir el dorso en un teléfono sin golpear
  const llaveParam = params.get("llave");
  if (llaveParam && /^[0-9a-f]{24}$/.test(llaveParam)) localStorage.setItem("yunque-dorso", llaveParam);
  const llave = () => { const v = localStorage.getItem("yunque-dorso") || ""; return /^[0-9a-f]{24}$/.test(v) ? v : null; };
  const misGolpes = () => parseInt(localStorage.getItem("yunque-golpes") || "0", 10) || 0;

  /* SHA-256 propio: en http:// (sin https) el navegador no ofrece crypto.subtle. */
  const huella = (() => {
    const K = [], H = [];
    const frac = (x) => ((x - Math.floor(x)) * 0x100000000) | 0;
    for (let n = 2, c = 0; c < 64; n++) {
      let primo = true;
      for (let d = 2; d * d <= n; d++) if (n % d === 0) { primo = false; break; }
      if (!primo) continue;
      if (c < 8) H[c] = frac(Math.pow(n, 1 / 2));
      K[c++] = frac(Math.pow(n, 1 / 3));
    }
    const rot = (x, n) => (x >>> n) | (x << (32 - n));
    return (texto) => {
      const b = new TextEncoder().encode(texto);
      const nw = (((b.length + 8) >> 6) + 1) * 16;
      const w = new Array(nw).fill(0);
      for (let i = 0; i < b.length; i++) w[i >> 2] |= b[i] << (24 - (i % 4) * 8);
      w[b.length >> 2] |= 0x80 << (24 - (b.length % 4) * 8);
      w[nw - 1] = b.length * 8;
      const h = H.slice();
      for (let j = 0; j < nw; j += 16) {
        const W = w.slice(j, j + 16);
        let [a, bb, c, d, e, f, g, hh] = h;
        for (let i = 0; i < 64; i++) {
          if (i >= 16) {
            const x = W[i - 15], y = W[i - 2];
            W[i] = (W[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + W[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0;
          }
          const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
          const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
          hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
        }
        [a, bb, c, d, e, f, g, hh].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
      }
      return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
    };
  })();

  /* ---------- piezas ---------- */
  const clavoSvg = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="5" width="28" height="6" fill="currentColor"/><path d="M17 11h6v18l-3 8-3-8z" fill="currentColor"/></svg>`;
  const marcas = (n) => `<div class="marcas" aria-hidden="true">${"<i></i>".repeat(Math.min(n, 40))}</div>`;
  const yunqueSvg = `<svg viewBox="0 0 420 260" aria-hidden="true">
    <g class="chispa" stroke="#b4321c" stroke-width="3" stroke-linecap="round"><path d="M196 92l-14-22M214 90l4-26M230 94l18-18M188 100l-24-6M240 102l24-4"/></g>
    <path d="M40 104h250c40 0 76-10 104-28-6 34-40 58-86 62l-26 2c-6 0-10 4-10 10v20H140v-20c0-6-4-10-10-10H90C62 140 44 126 40 104z" fill="#221d19"/>
    <path d="M40 104h250c40 0 76-10 104-28" fill="none" stroke="#6b6155" stroke-width="2"/>
    <path d="M140 160h132l20 50H120z" fill="#221d19"/>
    <path d="M96 210h228v18H96z" fill="#221d19"/>
    <path d="M60 236h300" stroke="#6b6155" stroke-width="2" stroke-dasharray="2 6"/>
    <g class="martillo"><path d="M228 20h54v34h-54z" fill="#b4321c"/><path d="M276 30h96v14h-96z" fill="#6b4a2c"/><path d="M220 24h8v26h-8z" fill="#8a2716"/></g>
  </svg>`;

  /* ---------- vistas ---------- */
  function aviso(a) {
    if (a.retirado) return `<div class="retirado" aria-label="Aviso retirado por el Censor"><span></span><span></span><span></span><em>Retirado por el Censor</em></div>`;
    return `<p class="aviso"><b>${esc(a.titulo)}</b> ${md(a.texto)}</p>`;
  }

  function vistaHoja(ed) {
    const actual = ed === Y.ediciones[0];
    const total = ed.golpes + (actual ? misGolpes() : 0);
    const caja = (cls) => `<a class="golpes ${cls}" href="#/yunque"><h3>Golpes de la semana</h3><div class="num">${miles(total)}</div>
      <p>Martillazos dados en las siete misas de forja${actual ? " y desde esta hoja" : ""}.</p>
      ${actual && misGolpes() ? `<p class="tuyos">${miles(misGolpes())} son tuyos.</p>` : ""}
      ${marcas(Math.round(total / 50))}${actual ? `<span class="ir">Golpear con la Catedral →</span>` : ""}</a>`;
    const orden = Y.orden.map(([h, t, n]) => `<li><span>${h}</span><div>${esc(t === "Canto de la semana" ? ed.canto : t)}${n ? `<small>${esc(n)}</small>` : ""}${t.startsWith("Entrega") ? `<small>${ed.clavos.length} esta semana.</small>` : ""}</div></li>`).join("");
    const atras = Y.ediciones.indexOf(ed);
    const prev = Y.ediciones[atras + 1], next = Y.ediciones[atras - 1];
    return `<div class="clavado"><article class="hoja">
      <div class="arriba"><span>Catedral del Clavo · Sector 10</span><span>Hoja n.º ${ed.numero} · ${esc(ed.fecha)}</span></div>
      <header class="cabecera"><div><h1 class="nombre">El <em>Yunque</em></h1><p class="sub">Hoja de la misa de forja. Leela, doblala, devolvela.</p></div>${caja("")}</header>
      <div class="doble"></div>
      <div class="sello" aria-hidden="true"><div><b>Visto</b>Censor<br>${esc(Y.censor)}<br>n.º ${ed.numero}</div></div>
      <div class="grilla">
        <article class="sermon"><h2>${esc(ed.sermon.titulo)}</h2>${ed.sermon.parrafos.map((p) => `<p>${md(p)}</p>`).join("")}<p class="firma">${esc(ed.sermon.firma)}</p></article>
        ${caja("golpes-en-grilla")}
        <section><h3>Orden de la misa de forja</h3><ol class="orden">${orden}</ol></section>
        <section><h3>Actos de fe de la semana</h3><ul class="cruces">${ed.actos.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
          <h3 style="margin-top:18px">Clavos entregados</h3><p class="clavos-lista">${ed.clavos.map(esc).join(" · ")}</p></section>
        <section class="avisos"><h3>Avisos de los fieles</h3>${ed.avisos.map(aviso).join("")}<p class="nota-pie">${esc(ed.nota)}</p></section>
      </div>
      <footer class="lema">${clavoSvg}<span>La humanidad es el martillo. ${esc(Y.lema)}</span>
        <span class="precio">${prev ? `<a href="#/hoja/${prev.numero}">← n.º ${prev.numero}</a> · ` : ""}${next ? `<a href="#/hoja/${next.numero}">n.º ${next.numero} →</a> · ` : ""}${esc(Y.precio)}</span></footer>
      ${actual && llave() ? `<a class="lapiz-marca" href="#/dorso">↻ dar vuelta</a>` : ""}
    </article></div>`;
  }

  function vistaArchivo() {
    const pila = Y.ediciones.map((ed, i) => `<a class="numero" href="#/hoja/${ed.numero}" style="--r:${[-.6, .5, -.3, .8, -.9][i % 5]}deg">
      <span class="n">${ed.numero}</span><span class="f">${esc(ed.fecha)}${i === 0 ? `<span class="actual-cinta">Esta semana</span>` : ""}</span>
      <span class="t">${esc(ed.sermon.titulo)}</span><span class="g">${miles(ed.golpes)} golpes · ${ed.clavos.length} clavos · ${ed.avisos.length} avisos</span></a>`).join("");
    return `<div class="clavado dos"><section class="hoja">
      <div class="arriba"><span>Imprenta de la Catedral</span><span>Números ${Y.ediciones.at(-1).numero} a ${Y.ediciones[0].numero}</span></div>
      <h1 class="titulo-hoja">Archivo de <em>hojas</em></h1>
      <p class="sub">Las hojas devueltas se guardan en la sacristía. Estas son las de las últimas cinco semanas.</p>
      <label class="buscar"><input id="q" type="search" placeholder="Buscar un nombre, una calle, un aviso…" autocomplete="off"><span>Buscar</span></label>
      <p class="ayuda">Busca en sermones, avisos, actos de fe y clavos entregados. Lo retirado por el Censor no figura.</p>
      <ul class="hallazgos" id="hallazgos"></ul>
      <div class="pila">${pila}</div>
    </section></div>`;
  }

  function buscar(q) {
    const out = $("#hallazgos");
    const t = plano(q.trim());
    if (t.length < 3) { out.innerHTML = ""; return; }
    const hits = [];
    for (const ed of Y.ediciones) {
      const textos = [
        ...ed.sermon.parrafos.map((p) => ["Sermón", p]),
        ...ed.avisos.filter((a) => !a.retirado).map((a) => ["Aviso", `${a.titulo} ${a.texto}`]),
        ...ed.actos.map((a) => ["Acto de fe", a]),
        ["Clavos entregados", ed.clavos.join(" · ")],
        ["Sermón", ed.sermon.titulo],
      ];
      for (const [tipo, txt] of textos) {
        const limpio = txt.replace(/\*\*/g, "");
        const i = plano(limpio).indexOf(t);
        if (i < 0) continue;
        const a = Math.max(0, i - 60), b = Math.min(limpio.length, i + t.length + 80);
        const trozo = `${a ? "…" : ""}${esc(limpio.slice(a, i))}<mark>${esc(limpio.slice(i, i + t.length))}</mark>${esc(limpio.slice(i + t.length, b))}${b < limpio.length ? "…" : ""}`;
        hits.push(`<li><a href="#/hoja/${ed.numero}">N.º ${ed.numero} · ${tipo}</a><p>${trozo}</p></li>`);
      }
    }
    out.innerHTML = hits.length ? hits.join("") : `<li><p><em>Nada en las últimas cinco hojas.</em></p></li>`;
  }

  function vistaMisa() {
    const hoy = (new Date().getDay() + 6) % 7;
    return `<div class="clavado"><section class="hoja">
      <div class="arriba"><span>Catedral del Clavo · Sector 10</span><span>Cuadernillo de la misa de forja</span></div>
      <h1 class="titulo-hoja">La <em>misa</em> de forja</h1>
      <p class="sub">Todos los días al amanecer. Puertas a las 05:40. Martillo propio.</p>
      <div class="doble"></div>
      <div class="misa-grilla" style="margin-top:20px">
        <div>
          <h3>La semana</h3>
          <table class="semana">${Y.semana.map((d, i) => `<tr class="${i === hoy ? "hoy" : ""}"><td>${d[0]}</td><td>${esc(d[1])}</td><td>${esc(d[2])}</td></tr>`).join("")}</table>
          <h3 style="margin-top:22px">Cómo se golpea</h3>
          <div class="golpe-lista">${Y.golpe.map((p) => `<p>${md(p)}</p>`).join("")}</div>
          <h3 style="margin-top:22px">Oración del martillo</h3>
          <div class="oracion">${Y.oracion.map((v) => `<p>${esc(v)}</p>`).join("")}<small>Se reza entera en el Control de Hierro. El inspector escucha la tercera línea.</small></div>
        </div>
        <div>
          <h3>Cantoral</h3>
          ${Y.cantos.map((c) => `<div class="canto"><h4><span>${c.numero}</span> · ${esc(c.titulo)}</h4>${c.versos.map((v) => `<p>${esc(v)}</p>`).join("")}</div>`).join("")}
        </div>
      </div>
      <footer class="lema">${clavoSvg}<span>${esc(Y.lema)}</span></footer>
    </section></div>`;
  }

  function vistaYunque() {
    const ed = Y.ediciones[0];
    return `<div class="clavado dos"><section class="hoja">
      <div class="arriba"><span>Hoja n.º ${ed.numero}</span><span>Golpeá con la Catedral</span></div>
      <h1 class="titulo-hoja">El <em>yunque</em></h1>
      <p class="sub">Si no llegás a la misa, golpeá desde acá. Cada golpe se suma a la cuenta de la semana.</p>
      <div class="yunque-zona">
        <button type="button" class="yunque-btn" id="yunque" aria-label="Golpear el yunque">${yunqueSvg}<span class="leyenda">Tocá para golpear</span></button>
        <div>
          <div class="contador"><div><b id="c-semana">${miles(ed.golpes + misGolpes())}</b><span>Golpes de la semana</span></div><div><b id="c-tuyos">${miles(misGolpes())}</b><span>Tuyos</span></div></div>
          <h3 style="margin-top:18px">Tu última tanda</h3>
          <div class="tandas" id="tandas"><span class="vacio">Todavía no golpeaste.</span></div>
          <p class="eco" id="eco"></p>
          ${llave() ? `<a class="dar-vuelta" href="#/dorso">↻ dar vuelta la hoja</a>` : ""}
          <h3 style="margin-top:18px">Cómo golpear</h3>
          <p>Un golpe seco, sin apuro. El Martillo Mayor da uno por día de la semana; vos, los que quieras.</p>
          <p class="nota-pie">El yunque cuenta como cuenta una puerta: por tandas. Entre tanda y tanda, una pausa.</p>
          <p style="margin-top:12px"><button type="button" class="sonido" id="sonido">Sonido: sí</button></p>
        </div>
      </div>
      <footer class="lema">${clavoSvg}<span>La humanidad es el martillo.</span></footer>
    </section></div>`;
  }

  async function vistaDorso() {
    const k = llave();
    if (!k) { location.hash = "#/yunque"; return ""; }
    let d = null;
    vista.innerHTML = `<div class="clavado"><section class="hoja dorso"><p class="sub">Dando vuelta la hoja…</p></section></div>`;
    try {
      const r = await fetch(`d/${k}.json`, { cache: "no-store" });
      if (r.ok) d = await r.json(); else if (r.status === 404) localStorage.removeItem("yunque-dorso");
    } catch { /* sin red: se intenta de nuevo la próxima vez */ }
    if (!d) { return `<div class="clavado"><section class="hoja dorso"><p class="sub">La hoja está en blanco de este lado.</p></section></div>`; }
    return `<div class="clavado"><section class="hoja dorso">
      <div class="calco" aria-hidden="true">El Yunque</div>
      <div class="escrito">
        <h2>${esc(d.titulo)}</h2>
        ${d.bloques.map((b) => `<p class="${b.tachado ? "tachado" : ""} ${b.fuerte ? "fuerte" : ""}">${esc(b.t)}</p>`).join("")}
        <div class="firma-l"><span>${esc(d.firma)}</span>${d.dibujo || ""}</div>
        <p class="ps">${esc(d.posdata)}</p>
      </div>
      <footer class="lema"><a href="#/">↻ volver al frente</a></footer>
    </section></div>`;
  }

  /* ---------- el yunque: golpes, sonido y tandas ---------- */
  let audio = null, conSonido = localStorage.getItem("yunque-sonido") !== "no";
  function clang() {
    if (!conSonido) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime, sal = audio.createGain();
      sal.gain.setValueAtTime(0.0001, t); sal.gain.exponentialRampToValueAtTime(0.5, t + 0.004); sal.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      sal.connect(audio.destination);
      [[523, 1], [1443, .5], [2826, .3], [4180, .18]].forEach(([f, v], i) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = "sine"; o.frequency.value = f * (0.995 + Math.random() * 0.01);
        g.gain.value = v; g.gain.setTargetAtTime(0.0001, t, 0.25 / (i + 1));
        o.connect(g).connect(sal); o.start(t); o.stop(t + 1.7);
      });
      const n = audio.createBufferSource(), buf = audio.createBuffer(1, 2205, 44100), ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
      n.buffer = buf; n.connect(sal); n.start(t);
    } catch { /* sin audio */ }
    if (navigator.vibrate) navigator.vibrate(18);
  }

  function armarYunque() {
    const btn = $("#yunque"); if (!btn) return;
    const tandasEl = $("#tandas"), eco = $("#eco");
    let tandas = [], ultimo = 0, finTanda = null, cerrando = false;
    const dibujar = () => { tandasEl.innerHTML = tandas.map((n) => `<span class="t" title="${n}">${"<i></i>".repeat(n)}</span>`).join("") || `<span class="vacio">Todavía no golpeaste.</span>`; };
    $("#sonido").textContent = `Sonido: ${conSonido ? "sí" : "no"}`;
    $("#sonido").addEventListener("click", () => { conSonido = !conSonido; localStorage.setItem("yunque-sonido", conSonido ? "si" : "no"); $("#sonido").textContent = `Sonido: ${conSonido ? "sí" : "no"}`; });

    // La página no sabe el ritmo: calcula la huella de las tandas y pregunta si existe ese archivo.
    async function escuchar() {
      const ritmo = tandas.slice(-6);
      cerrando = true;
      if (ritmo.length >= 2) {
        let pase = null;
        try { const r = await fetch(`g/${huella("el-yunque|golpe|" + ritmo.join(" "))}.json`, { cache: "no-store" }); if (r.ok) pase = await r.json(); } catch { /* sin red */ }
        if (pase && pase.t) {
          localStorage.setItem("yunque-dorso", pase.t);
          eco.textContent = pase.eco || ""; eco.classList.add("abre");
          if (!$(".dar-vuelta")) eco.insertAdjacentHTML("afterend", `<a class="dar-vuelta" href="#/dorso">↻ dar vuelta la hoja</a>`);
          return;
        }
      }
      eco.classList.remove("abre");
      eco.textContent = `La Catedral sumó ${tandas.reduce((a, b) => a + b, 0)} golpes tuyos.`;
    }

    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const ahora = performance.now();
      if (cerrando) { tandas = []; cerrando = false; eco.textContent = ""; eco.classList.remove("abre"); }
      if (!tandas.length || ahora - ultimo > 900) tandas.push(1); else tandas[tandas.length - 1]++;
      ultimo = ahora;
      if (tandas.length > 8) tandas.shift();
      dibujar();
      localStorage.setItem("yunque-golpes", String(misGolpes() + 1));
      $("#c-semana").textContent = miles(Y.ediciones[0].golpes + misGolpes());
      $("#c-tuyos").textContent = miles(misGolpes());
      btn.classList.add("golpe"); setTimeout(() => btn.classList.remove("golpe"), 110);
      clang();
      clearTimeout(finTanda); finTanda = setTimeout(escuchar, 2400);
    });
    btn.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); btn.dispatchEvent(new PointerEvent("pointerdown")); } });
  }

  /* ---------- rutas ---------- */
  async function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [v, arg] = h.split("/");
    let html = "", activa = "hoja";
    if (v === "archivo") { html = vistaArchivo(); activa = "archivo"; }
    else if (v === "misa") { html = vistaMisa(); activa = "misa"; }
    else if (v === "yunque") { html = vistaYunque(); activa = "yunque"; }
    else if (v === "dorso") { html = await vistaDorso(); activa = ""; if (!html) return; }
    else if (v === "hoja") { const ed = Y.ediciones.find((e) => String(e.numero) === arg) || Y.ediciones[0]; html = vistaHoja(ed); activa = ed === Y.ediciones[0] ? "hoja" : "archivo"; }
    else html = vistaHoja(Y.ediciones[0]);
    vista.innerHTML = html;
    document.querySelectorAll(".viga-nav a").forEach((a) => { if (a.dataset.v === activa) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (v === "archivo") { const q = $("#q"); q.addEventListener("input", () => buscar(q.value)); if (params.get("q")) { q.value = params.get("q"); buscar(q.value); } }
    if (v === "yunque") armarYunque();
    window.scrollTo(0, 0);
  }

  $("#pie-imprenta").textContent = `${Y.imprenta} · Censor ${Y.censor}`;
  window.addEventListener("hashchange", ruta);
  ruta();
})();
