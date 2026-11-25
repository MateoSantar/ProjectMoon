/* Black Judge · piezas compartidas por la torre y la planta alta */
(() => {
  "use strict";
  const BJ = window.BJ;
  const RAIZ = window.BJ_RAIZ || "";
  const Q = new URLSearchParams(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ord = (n) => `${n}.ª`;
  const ahn = (n) => n.toLocaleString("es-AR").replace(/,/g, ".") + " ahn";
  const dos = (n) => String(n).padStart(2, "0");
  const hhmm = (m) => `${dos(Math.floor(m / 60) % 24)}:${dos(Math.floor(m % 60))}`;
  const aMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

  /* ---------- hora (se puede forzar con ?hora=HH:MM) ---------- */
  const arranque = Date.now();
  const forzada = /^\d{1,2}:\d{2}$/.test(Q.get("hora") || "") ? aMin(Q.get("hora")) : null;
  const ahora = () => {
    const d = new Date();
    if (forzada !== null) return forzada + (Date.now() - arranque) / 60000;
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  };
  const diaDelAnio = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };

  /* ---------- azar con semilla (el mismo día da las mismas causas) ---------- */
  const rng = (semilla) => () => {
    semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const elegir = (r, arr) => arr[Math.floor(r() * arr.length)];

  /* ---------- quién lleva qué ---------- */
  const abogadoDe = (norma) => BJ.abogados.find((a) => a.norma === norma);
  const cargo = (id) => BJ.cargos.find((c) => c.id === id);
  const umbralDe = (n) => BJ.umbrales.find((u) => n >= u.desde && n <= u.hasta);

  /* ---------- el día del tablero ---------- */
  let diaCache = null;
  function generarDia() {
    if (diaCache) return diaCache;
    const d = new Date();
    const r = rng(d.getFullYear() * 1000 + diaDelAnio());
    const T = BJ.tablero, abre = aMin(T.abre), cierra = aMin(T.cierra);
    const normas = [3, 3, 3, 7, 7, 7, 4, 4, 5, 1, 2];
    const causas = [];
    for (let sala = 1; sala <= T.salas; sala++) {
      let t = abre + Math.floor(r() * 12);
      while (t < cierra - 11) {
        const norma = elegir(r, normas);
        const ab = abogadoDe(norma);
        const tirada = r();
        const pecados = tirada < 0.55 ? 1 + Math.floor(r() * 2) : tirada < 0.82 ? 3 + Math.floor(r() * 2) : tirada < 0.94 ? 5 + Math.floor(r() * 3) : 8 + Math.floor(r() * 4);
        const dura = ab.norma === 4 ? 7 : T.minutos;   // las de la 4.ª terminan antes que el reloj
        const c = {
          sala, norma, pecados, inicio: t, dura,
          numero: `${1 + Math.floor(r() * 12)}-${dos(Math.floor(r() * 100))}${dos(Math.floor(r() * 100))}-${dos(Math.floor(r() * 100))}`,
          imputado: elegir(r, T.imputados),
          cargo: elegir(r, T.cargos[norma]),
          sentencia: elegir(r, T.sentencias),
          rebelde: pecados >= 5 && r() < 0.3
        };
        causas.push(c);
        t += dura + 2 + Math.floor(r() * 9);
      }
    }
    causas.sort((a, b) => a.inicio - b.inicio);
    diaCache = causas;
    return causas;
  }

  /* estado de una causa a una hora dada */
  function estado(c, m) {
    const ab = abogadoDe(c.norma);
    if (m < c.inicio) return { clave: "espera", txt: "En espera" };
    if (c.rebelde) return m < c.inicio + 1 ? { clave: "espera", txt: "Llamada final" } : (c.pecados >= 8 ? { clave: "fiscal", txt: "Fiscal" } : { clave: "alguacil", txt: "Lo busca el Alguacil" });
    if (m < c.inicio + c.dura) {
      if (ab.norma === 2 && m < c.inicio + 1) return { clave: "sala", txt: "Canción de apertura", p: (m - c.inicio) / c.dura };
      return { clave: "sala", txt: "En sala", p: (m - c.inicio) / c.dura };
    }
    return { clave: "dictada", txt: (ab.norma === 3 ? "De pie · " : "") + c.sentencia };
  }

  /* ---------- la huella: SHA-256 sin crypto.subtle (anda sin https) ---------- */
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
  const normalizar = (t) => t.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

  /* ---------- ventanilla (lo que se guarda en este teléfono) ---------- */
  const GUARDA = "bj-ventanilla";
  if (Q.has("cerrar")) localStorage.removeItem(GUARDA);
  if (/^[0-9a-f]{24}$/.test(Q.get("llave") || "")) localStorage.setItem(GUARDA, Q.get("llave"));
  let ventanilla = null;            // contenido abierto, si lo hay
  async function cargarVentanilla() {
    const t = localStorage.getItem(GUARDA);
    if (!t) return null;
    try {
      const r = await fetch(`${RAIZ}v/${t}.json`, { cache: "no-store" });
      if (r.ok) { ventanilla = await r.json(); return ventanilla; }
    } catch { /* sin red */ }
    localStorage.removeItem(GUARDA);
    return null;
  }
  async function probarClave(texto) {
    try {
      const r = await fetch(`${RAIZ}puerta/${huella("black-judge|v13|" + normalizar(texto))}.json`, { cache: "no-store" });
      if (!r.ok) return null;
      const pase = await r.json();
      if (!pase.t) return null;
      localStorage.setItem(GUARDA, pase.t);
      await cargarVentanilla();
      return ventanilla ? pase : null;
    } catch { return null; }
  }

  /* ---------- palotes: la cuenta como la anota el Secretario ---------- */
  function palotes(n) {
    if (!n) return `<span class="palotes cero">0</span>`;
    let s = "";
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const k = Math.min(5, n - g * 5);
      s += `<span class="grupo${k === 5 ? " cinco" : ""}">${"<i></i>".repeat(Math.min(k, 4))}${k === 5 ? "<i class='tacha'></i>" : ""}</span>`;
    }
    return `<span class="palotes" aria-label="${n} pecados">${s}</span>`;
  }

  /* regla de umbrales con una marca en la cuenta */
  function regla(n) {
    const tope = 12, pos = n === null ? null : Math.min(n, tope);
    const tramos = [[0, 0, "Limpio", "u0"], [1, 4, "Abogado", "u1"], [5, 7, "Alguacil", "u5"], [8, tope, "Fiscal", "u8"]];
    return `<div class="regla">
      ${tramos.map(([a, b, t, k]) => `<div class="tramo ${k}" style="flex:${b - a + 1}"><span>${t}</span><small>${a === b ? a : a + "–" + (b === tope ? "+" : b)}</small></div>`).join("")}
      ${pos === null ? "" : `<b class="regla-marca" style="left:calc(${((pos + 0.5) / (tope + 1)) * 100}% - 7px)"></b>`}
    </div>`;
  }

  /* ---------- organigrama ---------- */
  function organigrama(destino, opciones = {}) {
    const ab = BJ.abogados.map((a) => `
      <button class="org-puerta${a.vacia ? " vacia" : ""}" data-id="${a.id}" type="button">
        <span class="org-norma">${ord(a.norma)}</span>
        <span class="org-nom">${esc(a.sinner ? a.nombre : "Abogado")}</span>
        <span class="org-ley">${esc(BJ.normas[a.norma].corta)}</span>
      </button>`).join("");
    const cg = BJ.cargos.map((c) => `
      <button class="org-placa${c.vacante ? " vacante" : ""}" data-id="${c.id}" type="button">
        <span class="org-cargo">${esc(c.cargo)}</span>
        <span class="org-nom">${c.vacante ? `<span class="vac-txt">Vacante</span><span class="vac-luz">En funciones · V.13</span>` : esc(c.nombre)}</span>
        <span class="org-umbral">${esc(c.umbral)}</span>
      </button>`).join("");
    destino.innerHTML = `
      <div class="org${ventanilla ? " encendido" : ""}">
        <div class="org-nivel org-cima">
          <button class="org-juez" data-id="juez" type="button">
            <span class="sello-negro" aria-hidden="true"><span>BJ</span></span>
            <span class="org-cargo">El Juez</span>
            <span class="org-ley">Firma con un sello negro</span>
          </button>
        </div>
        <p class="org-rotulo"><span>Los Abogados<small>uno por cada Norma de La Cabeza</small></span></p>
        <div class="org-nivel org-siete">${ab}</div>
        <p class="org-rotulo"><span>Rangos de la torre</span></p>
        <div class="org-nivel org-cinco">${cg}</div>
      </div>`;
    destino.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => {
      if (opciones.alTocar) opciones.alTocar(b.dataset.id); else abrirFicha(b.dataset.id);
    }));
    parpadeo(destino);
  }

  /* el Mediador a veces se enciende un segundo (?mediador lo fuerza) */
  let parpadeoTimer = null;
  function parpadeo(destino) {
    const placa = $(".org-placa.vacante", destino);
    if (!placa) return;
    if (Q.has("mediador")) { placa.classList.add("chispa"); return; }
    clearInterval(parpadeoTimer);
    parpadeoTimer = setInterval(() => {
      if (ventanilla || Math.random() > 0.07) return;
      placa.classList.add("chispa");
      setTimeout(() => placa.classList.remove("chispa"), 900);
    }, 3000);
  }

  /* ---------- fichas públicas ---------- */
  const fila = (k, v, clase = "") => `<div class="f-fila ${clase}"><dt>${k}</dt><dd>${v}</dd></div>`;
  function fichaHTML(id) {
    if (id === "juez") {
      const j = BJ.juez;
      return `<header class="f-cab"><span class="sello-negro grande" aria-hidden="true"><span>BJ</span></span>
        <div><p class="f-sub">Ficha pública · Organigrama</p><h2 id="ficha-titulo">El Juez</h2></div></header>
        <dl>${fila("Qué hace", esc(j.hace))}${fila("A quién persigue", esc(j.persigue))}${fila("Encargos", esc(j.extra))}${fila("Rostro", "Sin registro.")}</dl>
        <p class="f-nota">«${esc(BJ.doctrina)}»</p>`;
    }
    const a = BJ.abogados.find((x) => x.id === id);
    if (a && a.vacia) {
      return `<header class="f-cab"><span class="f-num">${ord(a.norma)}</span>
        <div><p class="f-sub">Ficha pública · ${a.sinner ? `Abogado de la ${ord(a.norma)} Norma` : "Los Abogados"}</p><h2 id="ficha-titulo">${esc(a.nombre)}</h2></div></header>
        <p class="f-norma">${esc(BJ.normas[a.norma].texto)}</p>
        <dl class="f-vacia">${fila("Qué hace", "")}${fila("A quién persigue", "")}${fila("Condena", "")}${fila("Cuenta al ser tomado", "")}${fila("Causas", "0")}</dl>`;
    }
    if (a) {
      return `<header class="f-cab"><span class="f-num">${ord(a.norma)}</span>
        <div><p class="f-sub">Ficha pública · ${a.sinner ? `Abogado de la ${ord(a.norma)} Norma` : "Los Abogados"}</p><h2 id="ficha-titulo">${esc(a.nombre)}</h2></div></header>
        <p class="f-norma">${esc(BJ.normas[a.norma].texto)}</p>
        <dl>
          ${fila("Qué hace", `Litiga todas las causas de la ${ord(a.norma)} Norma.`)}
          ${fila("A quién persigue", `A quien tiene entre 1 y 4 pecados con una causa abierta por la ${ord(a.norma)}. Desde 5, manda al Alguacil.`)}
          ${a.sinner ? fila("Cómo lo conocen", esc(a.gente)) + fila("Condena pública", esc(a.condena)) + fila("Cuenta al ser tomado", `${palotes(a.cuenta)} <b class="f-cuenta">${a.cuenta}</b>`)
                     : fila("Quién es", `<a href="${window.BJ_RAIZ || ""}sinners/">Ver en /sinners/</a>`)}
        </dl>
        <p class="f-sello">Sentencia conmutada en cargo por El Juez.</p>`;
    }
    const c = cargo(id);
    if (!c) return "";
    if (c.vacante) {
      const v = ventanilla;
      return `<header class="f-cab"><span class="f-num chico">—</span>
        <div><p class="f-sub">Ficha pública · Rango de la torre</p><h2 id="ficha-titulo">${esc(c.cargo)}</h2></div></header>
        <dl>
          ${fila("Titular", v ? `<span class="tinta-roja">${esc(v.titular)}</span>` : "Vacante")}
          ${fila("Qué hacía", esc(c.hace))}
          ${fila("Estado", v ? `<span class="tinta-roja">${esc(v.estado)}</span>` : esc(c.persigue))}
          ${fila("Última ventanilla", `<button type="button" class="v13" id="v13">13</button>`)}
        </dl>
        <div id="v13-caja"></div>
        ${v ? tarifario(v) : ""}`;
    }
    return `<header class="f-cab"><span class="f-num chico">${esc(c.umbral.split(" ")[0])}</span>
      <div><p class="f-sub">Ficha pública · Rango de la torre</p><h2 id="ficha-titulo">${esc(c.cargo)} · ${esc(c.nombre)}</h2></div></header>
      <dl>${fila("Qué hace", esc(c.hace))}${fila("A quién persigue", esc(c.persigue))}${fila("Umbral", esc(c.umbral))}${fila("Responde a", "El Juez y los siete Abogados.")}</dl>`;
  }

  function tarifario(v) {
    return `<section class="tarifa">
      <h3>${esc(v.titulo)}</h3>
      ${v.lineas.map((l) => `<p>${esc(l)}</p>`).join("")}
      <table>${v.tarifas.map(([n, p]) => `<tr><th>${esc(n)}</th><td>${esc(p)}</td></tr>`).join("")}</table>
      ${v.pie.map((l) => `<p class="tarifa-pie">${esc(l)}</p>`).join("")}
    </section>`;
  }

  const malas = ["—Acá no atiende nadie.", "—Ventanilla cerrada.", "—Te equivocaste de torre.", "—No hay ventanilla 13."];
  let intentos = 0;
  function abrirFicha(id) {
    const caja = $("#ficha");
    if (!caja) return;
    $("#ficha-cuerpo").innerHTML = fichaHTML(id);
    caja.hidden = false;
    caja.dataset.id = id;
    document.body.classList.add("sin-scroll");
    const b = $("#v13");
    if (b) b.addEventListener("click", () => {
      $("#v13-caja").innerHTML = `<form class="ventanilla" id="v13-form" autocomplete="off">
          <p>Ventanilla 13. ¿Qué traés?</p>
          <input id="v13-resp" aria-label="Respuesta" maxlength="60">
          <button type="submit">Pasar</button>
          <p class="ventanilla-eco" id="v13-eco"></p>
        </form>`;
      $("#v13-resp").focus();
      $("#v13-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const pase = await probarClave($("#v13-resp").value);
        if (pase) {
          $("#v13-eco").textContent = pase.eco || "";
          setTimeout(() => { abrirFicha("mediador"); document.querySelectorAll(".org").forEach((o) => o.classList.add("encendido")); }, 1100);
        } else {
          $("#v13-eco").textContent = malas[intentos++ % malas.length];
          setTimeout(() => { const c = $("#v13-caja"); if (c) c.innerHTML = ""; }, 1600);
        }
      });
    });
  }
  function cerrarFicha() {
    const caja = $("#ficha");
    if (!caja || caja.hidden) return;
    caja.hidden = true;
    document.body.classList.remove("sin-scroll");
    if (/^#\/organigrama\/./.test(location.hash)) history.replaceState(null, "", "#/organigrama");
  }
  document.addEventListener("click", (e) => {
    if (e.target.id === "ficha" || e.target.id === "ficha-cerrar") cerrarFicha();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarFicha(); });

  window.BJC = { $, esc, ord, ahn, dos, hhmm, aMin, ahora, diaDelAnio, rng, abogadoDe, cargo, umbralDe, generarDia, estado,
    palotes, regla, organigrama, abrirFicha, cerrarFicha, cargarVentanilla, get ventanilla() { return ventanilla; }, Q };
})();
