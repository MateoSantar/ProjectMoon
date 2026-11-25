(() => {
  "use strict";
  const H = window.HOJA;
  const $ = (s, r = document) => r.querySelector(s);
  const params = new URLSearchParams(location.search);

  /* ---------- utilidades ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const ahn = (n) => n.toLocaleString("es-AR", { minimumFractionDigits: n < 10 ? 2 : 1, maximumFractionDigits: n < 10 ? 2 : 1 });
  const aMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

  // ?hora=02:40 simula la hora (para el máster o para probar)
  const horaFalsa = params.get("hora");
  const desfase = horaFalsa && /^\d{1,2}:\d{2}$/.test(horaFalsa)
    ? (() => { const d = new Date(); return aMin(horaFalsa) * 60000 - (d.getHours() * 60 + d.getMinutes()) * 60000 - d.getSeconds() * 1000; })()
    : 0;
  const ahora = () => new Date(Date.now() + desfase);

  // ?cerrar olvida la trastienda en este dispositivo
  if (params.has("cerrar")) localStorage.removeItem("hoja-trastienda");
  const llaveTrastienda = () => { const v = localStorage.getItem("hoja-trastienda") || ""; return /^[0-9a-f]{24}$/.test(v) ? v : null; };
  const trastiendaAbierta = () => !!llaveTrastienda();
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


  /* ---------- ilustraciones (SVG, estilo foto de diario) ---------- */
  const trama = (id) => `<defs>
      <pattern id="t${id}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.05" fill="#d6cbb6" opacity=".16"/></pattern>
      <linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a221c"/><stop offset="1" stop-color="#0f0c0a"/></linearGradient>
    </defs>
    <rect width="400" height="240" fill="url(#g${id})"/>`;
  const cierre = (id) => `<rect width="400" height="240" fill="url(#t${id})"/>`;

  const ILU = {
    persiana: (id) => `${trama(id)}
      ${Array.from({ length: 15 }, (_, i) => `<rect x="70" y="${20 + i * 12}" width="260" height="9" fill="#3b332b" stroke="#1a1512" />`).join("")}
      <rect x="62" y="14" width="276" height="8" fill="#4a4036"/>
      <g stroke="#cfd4d6" stroke-width="7" fill="none" stroke-linecap="round" opacity=".92">
        <circle cx="200" cy="108" r="52"/>
        <path d="M222 50 L186 112 L214 112 L176 170" stroke-linejoin="round"/>
      </g>
      <g stroke="#cfd4d6" stroke-width="2.4" opacity=".75"><path d="M160 158 v20 M214 160 v26 M246 136 v18 M182 160 v12"/></g>
      <g fill="#9fb3bd" opacity=".55"><path d="M40 232 l30 -14 l8 14z M300 232 l18 -22 l16 22z M120 236 l10 -10 l14 10z M352 236 l6 -18 l14 18z M220 236 l22 -8 l2 8z"/></g>
      ${cierre(id)}`,
    tren: (id) => `${trama(id)}
      <path d="M0 175 L400 150 L400 240 L0 240z" fill="#1e1915"/>
      <path d="M0 190 L400 160" stroke="#9c7a35" stroke-width="2" opacity=".6"/>
      <rect x="10" y="40" width="390" height="105" rx="10" fill="#2e2822" stroke="#5a4d3e"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="${28 + i * 62}" y="58" width="46" height="34" rx="4" fill="#c9a45a" opacity="${0.18 + (i % 3) * 0.12}"/>`).join("")}
      <rect x="10" y="108" width="390" height="5" fill="#8e1b1b"/>
      <text x="20" y="134" font-family="hoja-rotulo, sans-serif" font-size="14" fill="#a89d89" letter-spacing="3">WARP · ONCE</text>
      ${[70, 104, 140, 172].map((x, i) => `<g fill="#0b0908"><circle cx="${x}" cy="${150 + (i % 2) * 4}" r="9"/><path d="M${x - 13} ${200 + (i % 2) * 4} q13 -46 26 0z"/></g>`).join("")}
      <g fill="#0b0908"><rect x="300" y="150" width="14" height="44"/><circle cx="307" cy="143" r="8"/></g>
      ${cierre(id)}`,
    bateria: (id) => `${trama(id)}
      <ellipse cx="200" cy="58" rx="62" ry="16" fill="#4a4036"/>
      <rect x="138" y="58" width="124" height="138" fill="#2f2822"/>
      <ellipse cx="200" cy="196" rx="62" ry="16" fill="#2f2822"/>
      <rect x="150" y="108" width="100" height="84" fill="#4a7a56" opacity=".35"/>
      <path d="M150 108 q25 -8 50 0 t50 0" fill="none" stroke="#7fbf8f" stroke-width="2" opacity=".6"/>
      <rect x="176" y="34" width="14" height="18" fill="#9c7a35"/><rect x="212" y="34" width="14" height="18" fill="#8e1b1b"/>
      <path d="M183 34 C 150 0, 60 30, 30 10 M219 34 C 260 0, 330 40, 380 12" stroke="#d6cbb6" stroke-width="2" fill="none" opacity=".5"/>
      <text x="200" y="92" text-anchor="middle" font-family="hoja-mono, monospace" font-size="13" fill="#d6cbb6" opacity=".7">CELDA HÚMEDA · 40%↑</text>
      ${cierre(id)}`,
    canal: (id) => `${trama(id)}
      <rect y="120" width="400" height="120" fill="#0d1210"/>
      ${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${132 + i * 15} q25 -6 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" stroke="#3d4a44" fill="none"/>`).join("")}
      <g fill="#0b0908"><path d="M30 122 h120 l-16 16 h-88z"/><path d="M250 118 h110 l-14 14 h-82z"/><rect x="290" y="96" width="4" height="22"/></g>
      ${[90, 150, 210, 260, 320].map((x, i) => `<circle cx="${x}" cy="${180 + (i % 3) * 16}" r="${6 + (i % 2) * 3}" fill="#c9a45a" opacity=".35"/><circle cx="${x}" cy="${180 + (i % 3) * 16}" r="18" fill="#c9a45a" opacity=".06"/>`).join("")}
      <path d="M0 60 L120 40 L160 70 L240 30 L300 64 L400 44 V120 H0z" fill="#1a1512"/>
      ${cierre(id)}`,
    torres: (id) => `${trama(id)}
      ${[[40, 70, 40], [100, 52, 10], [150, 90, 60], [240, 60, 0], [300, 80, 30]].map(([x, w, top], j) =>
        Array.from({ length: 9 }, (_, i) => {
          const y = 240 - (i + 1) * 24 - top * 0;
          const dx = ((i * 7 + j * 3) % 5) - 2;
          return `<rect x="${x + dx * 3}" y="${y}" width="${w - (i % 3) * 4}" height="23" fill="${i === 4 && j === 2 ? "#050403" : "#2b241f"}" stroke="#14100d"/>
            ${i === 4 && j === 2 ? "" : `<rect x="${x + dx * 3 + 6}" y="${y + 7}" width="8" height="8" fill="#c9a45a" opacity="${(i + j) % 3 === 0 ? 0.55 : 0.08}"/>`}`;
        }).join("")).join("")}
      <path d="M0 30 C 120 50, 260 10, 400 36" stroke="#3b332b" stroke-width="1.5" fill="none"/>
      <path d="M0 44 C 140 64, 240 24, 400 52" stroke="#3b332b" stroke-width="1.5" fill="none"/>
      <text x="236" y="139" font-family="hoja-mono, monospace" font-size="11" fill="#d0262c" opacity=".8">← 38½</text>
      ${cierre(id)}`,
    moneda: (id) => `${trama(id)}
      <g transform="translate(150 120) rotate(-8)"><path d="M0 -70 A70 70 0 0 0 0 70 Z" fill="#3a2e1a" stroke="#9c7a35" stroke-width="4"/><text x="-40" y="16" font-family="hoja-titulo, serif" font-size="56" fill="#c9a45a">1</text></g>
      <g transform="translate(250 126) rotate(10)"><path d="M0 -70 A70 70 0 0 1 0 70 Z" fill="#3a2e1a" stroke="#9c7a35" stroke-width="4"/><text x="10" y="16" font-family="hoja-titulo, serif" font-size="56" fill="#c9a45a">1</text></g>
      <g transform="translate(200 120) rotate(-32)"><rect x="-6" y="-110" width="12" height="150" fill="#c8ccce"/><path d="M-6 -110 L0 -130 L6 -110z" fill="#c8ccce"/><rect x="-24" y="40" width="48" height="8" fill="#9c7a35"/><rect x="-6" y="48" width="12" height="44" fill="#1a1512" stroke="#9c7a35"/></g>
      ${cierre(id)}`,
  };
  let iluN = 0;
  const ilustracion = (nombre) => (ILU[nombre] ? `<svg class="ilu" viewBox="0 0 400 240" role="img" aria-hidden="true">${ILU[nombre](++iluN)}</svg>` : "");

  /* ---------- cabecera ---------- */
  $("#edicion").textContent = `N.º ${H.edicion.numero.toLocaleString("es-AR")} · ${H.edicion.dia} · ${H.edicion.anio}`;
  $("#lema").textContent = H.edicion.lema;
  $("#aviso").textContent = H.edicion.aviso;

  /* ---------- reloj y la Noche ---------- */
  const dos = (x) => String(x).padStart(2, "0");
  function estadoNoche() {
    const d = ahora();
    const m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    const N = H.noche;
    const tr = aMin(N.trancar), ini = aMin(N.inicio), fin = aMin(N.fin);
    if (m >= tr && m < ini) return { clase: "trancar", corto: "Trancá la puerta", grande: N.inicio, largo: `La Noche empieza a las ${N.inicio}. Puerta cerrada, nadie abre.` };
    if (m >= ini && m < fin) {
      const ol = N.oleadas.filter((o) => m >= aMin(o)).length;
      const resta = Math.ceil(fin - m);
      return { clase: "noche", corto: `La Noche · oleada ${ol}`, grande: `${dos(Math.floor(resta / 60))}:${dos(resta % 60)}`, largo: `No abras. Se van a las ${N.fin}.`, ol };
    }
    let falta = tr - m; if (falta < 0) falta += 1440;
    const h = Math.floor(falta / 60), mm = Math.floor(falta % 60);
    return { clase: "abierta", corto: "Calle abierta", grande: `${dos(h)}:${dos(mm)}`, largo: `Faltan ${h} h ${dos(mm)} min para trancar.` };
  }
  function tic() {
    const d = ahora();
    $("#reloj").textContent = d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    const e = estadoNoche();
    const pill = $("#estado-noche");
    pill.className = `estado-noche ${e.clase}`;
    pill.textContent = e.corto;
    document.querySelectorAll(".m-noche").forEach((w) => {
      w.dataset.estado = e.clase;
      w.querySelector(".noche-corto").textContent = e.corto;
      w.querySelector(".noche-grande").textContent = e.grande;
      w.querySelector(".noche-largo").textContent = e.largo;
      w.querySelectorAll(".oleada").forEach((el, i) => el.classList.toggle("activa", e.ol === i + 1));
    });
    document.body.classList.toggle("es-noche", e.clase === "noche");
  }

  /* ---------- criptos ---------- */
  const criptos = H.criptos.map((c) => ({ ...c, previo: c.precio, renombrada: 0 }));
  const repuesto = [...H.nombresDeRepuesto];
  function moverCriptos() {
    criptos.forEach((c) => {
      if (c.quieta) return;
      c.previo = c.precio;
      const salto = (Math.random() - 0.48) * 0.045;
      c.precio = Math.max(0.01, c.precio * (1 + salto));
    });
    if (Math.random() < 0.08) {
      const vivas = criptos.filter((c) => !c.quieta);
      const c = vivas[Math.floor(Math.random() * vivas.length)];
      const nuevo = repuesto.splice(Math.floor(Math.random() * repuesto.length), 1)[0];
      if (nuevo) { repuesto.push(c.nombre); c.nombre = nuevo; c.simbolo = nuevo.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase(); c.renombrada = 6; }
    }
    pintarCriptos();
  }
  const variacion = (c) => (c.precio === c.previo ? "igual" : c.precio > c.previo ? "sube" : "baja");
  const flecha = { sube: "▲", baja: "▼", igual: "■" };
  function pintarCriptos() {
    const item = (c) => `<span class="${variacion(c)}">${esc(c.simbolo)} ${ahn(c.precio)} ${flecha[variacion(c)]}${c.renombrada ? " ·RENOMBRADA·" : ""}</span>`;
    const senal = Math.random() < 0.15 ? `<span class="senal">${decodeURIComponent(escape(atob("4paTIEXCtzc2MiDilpMgTklWRUwg4oiSNCDilpM=")))}</span>` : "";
    const fila = criptos.map(item).join("") + senal;
    $("#cinta").innerHTML = `<div class="led">${fila}${fila}</div>`;
    document.querySelectorAll(".tabla-criptos").forEach((t) => {
      t.innerHTML = criptos.map((c) => `<tr class="${variacion(c)}${c.renombrada ? " renombrada" : ""}"><th scope="row">${esc(c.nombre)} <small>${esc(c.simbolo)}</small></th><td>${ahn(c.precio)}</td><td aria-hidden="true">${flecha[variacion(c)]}</td></tr>`).join("");
    });
    criptos.forEach((c) => c.renombrada && c.renombrada--);
  }

  /* ---------- piezas del panel ---------- */
  function cara(semilla) {
    const r = (k) => ((semilla * 9301 + k * 49297) % 233280) / 233280;
    const tajos = Array.from({ length: 7 }, (_, i) => {
      const x1 = 14 + r(i) * 30, y1 = 30 + r(i + 9) * 24;
      return `<path d="M${x1} ${y1} l${26 + r(i + 3) * 20} ${(r(i + 5) - 0.5) * 14}" />`;
    }).join("");
    return `<svg viewBox="0 0 100 110" class="cara" aria-hidden="true">
      <rect width="100" height="110" fill="#e9e3d2"/>
      <circle cx="50" cy="44" r="22" fill="#1d1b19"/><path d="M14 110 q36 -64 72 0z" fill="#1d1b19"/>
      <g stroke="#e9e3d2" stroke-width="3.4" stroke-linecap="round">${tajos}</g>
      <g stroke="#c0392b" stroke-width="1" opacity=".7">${tajos}</g>
    </svg>`;
  }
  const rot = (izq, der = "") => `<p class="rot"><span>${izq}</span>${der}</p>`;

  const M = {
    noche: () => `<section class="mosaico m-noche" aria-live="polite">
        ${rot("La Noche de los Callejones", `<i>${esc(H.noche.inicio)}</i>`)}
        <p class="noche-grande led"></p>
        <p class="noche-corto"></p>
        <p class="noche-largo"></p>
        <ol class="oleadas">${H.noche.oleadas.map((o, i) => `<li class="oleada" title="Oleada ${i + 1}">${o}</li>`).join("")}</ol>
      </section>`,
    filo: () => `<section class="mosaico m-filo">
        ${rot("Filo vigente", `<span>${esc(H.filo.proximo)}</span>`)}
        <p class="filo-tasa led">${esc(H.filo.tasa.replace(/\s/g, ""))}</p>
        <p class="pie-mosaico">${esc(H.filo.nota)}</p>
      </section>`,
    cripto: () => `<section class="mosaico m-cripto">
        ${rot("Cotizaciones del Canal", `<i class="vivo">en vivo</i>`)}
        <table class="tabla"><caption class="sr">Precio en ahn</caption><tbody class="tabla-criptos"></tbody></table>
        <p class="pie-mosaico">Precios en ahn. Valen lo que diga el comprador.</p>
      </section>`,
    ruda: () => {
      const C = H.cobradora;
      if (!C) return "";
      return `<section class="mosaico m-ruda">
        ${rot("Tu cobradora de zona", `<i class="vivo">${esc(C.estado)}</i>`)}
        <div class="ruda-cab">
          <svg class="ruda-retrato" viewBox="0 0 80 80" aria-hidden="true">
            <rect width="80" height="80" class="ruda-fondo"/>
            <g class="ruda-trazo">
              <path d="M18 34 q22 -30 44 0z"/>
              <path d="M10 36 h60" stroke-width="4"/>
              <circle cx="40" cy="44" r="12"/>
              <path d="M14 80 q26 -40 52 0z"/>
            </g>
          </svg>
          <div>
            <p class="ruda-nombre led">${esc(C.nombre.toUpperCase())}</p>
            <p class="ruda-cargo">${esc(C.cargo)}</p>
            <p class="ruda-zona">${esc(C.zona)} · Horario: ${esc(C.horario)}</p>
          </div>
        </div>
        <blockquote class="ruda-frase">«${esc(C.frase)}»</blockquote>
        <h3 class="ruda-consultorio">El consultorio de Ruda</h3>
        <dl class="ruda-qa">${C.consultorio.map((q) => `<div><dt>${esc(q.p)}</dt><dd>${esc(q.r)}</dd></div>`).join("")}</dl>
      </section>`;
    },
    sebusca: () => `<section class="mosaico m-sebusca">
        ${rot("Se busca", `<span>calle de los repuestos</span>`)}
        <div class="pared">${H.sebusca.map((s, i) => `
          <figure class="afiche${i % 3 === 1 ? " amarillo" : ""}" style="--giro:${[-2.2, 1.6, -1][i % 3]}deg">
            <p class="afiche-titulo">Se busca</p>
            ${cara(i + 3)}
            <figcaption><b>${esc(s.nombre)}</b><span>${esc(s.motivo)}</span><em>${esc(s.premio)}</em></figcaption>
          </figure>`).join("")}
        </div>
      </section>`,
    rumores: () => `<section class="mosaico m-rumores">
        ${rot("Lo que se dice")}
        <ul>${H.rumores.map((r) => `<li>${md(r)}</li>`).join("")}</ul>
        <p class="pie-mosaico">La Hoja no confirma ni desmiente. Cobra por las dos cosas.</p>
      </section>`,
    jerga: () => `<section class="mosaico m-jerga">
        ${rot("Jerga de la temporada")}
        <dl>${H.jerga.map((j) => `<div><dt>${esc(j.palabra)}</dt><dd>${esc(j.sentido)}</dd></div>`).join("")}</dl>
        <p class="pie-mosaico">Ya no se dice: ${H.jergaVieja.map((p) => `<s>${esc(p)}</s>`).join(", ")}.</p>
      </section>`,
    clasificados: () => `<section class="mosaico m-clasificados">
        ${rot("Clasificados")}
        <ul>${H.clasificados.map((c) => `<li>${md(c)}</li>`).join("")}</ul>
      </section>`,
    recortes: () => `<section class="mosaico m-recortes">
        ${rot("De otros sectores")}
        <ul>${H.recortes.map((r) => `<li>${esc(r.texto)} <cite>${esc(r.fuente)}</cite></li>`).join("")}</ul>
      </section>`,
  };

  /* ---------- navegación ---------- */
  function pintarSecciones(activa) {
    const extra = trastiendaAbierta() ? `<a href="#/trastienda" class="sec-oculta${activa === "trastienda" ? " activa" : ""}">Trastienda</a>` : "";
    $("#secciones").innerHTML = H.secciones.map((s) =>
      `<a href="${s.id === "todas" ? "#/" : `#/s/${s.id}`}" class="${s.id === activa ? "activa" : ""}">${esc(s.nombre)}</a>`).join("") + extra;
  }
  const nombreSeccion = (id) => (H.secciones.find((s) => s.id === id) || {}).nombre || "";
  const conFoto = (n) => n.ilustracion && n.ilustracion !== "ninguna";

  function mosaicoNota(n) {
    return `<article class="mosaico m-nota${conFoto(n) ? " con-foto" : ""}">
      <a href="#/nota/${n.id}" class="enlace-mosaico">
        ${conFoto(n) ? `<div class="foto">${ilustracion(n.ilustracion)}</div>` : `<div class="foto pantalla-vacia"><span class="led">${esc(n.volanta.toUpperCase())}</span></div>`}
        ${rot(esc(n.volanta), `<span class="hora">${esc(n.hora)}</span>`)}
        <h3>${esc(n.titulo)}</h3>
        <p class="bajada">${esc(n.bajada)}</p>
      </a>
    </article>`;
  }
  function mosaicoTitular(n) {
    return `<article class="mosaico m-titular">
      <a href="#/nota/${n.id}" class="enlace-mosaico">
        <div class="foto">${ilustracion(n.ilustracion)}</div>
        <div class="titular-texto">
          ${rot(esc(n.volanta), `<i>● urgente</i>`)}
          <h2>${esc(n.titulo)}</h2>
          <p class="bajada">${esc(n.bajada)}</p>
          <p class="titular-pie"><span class="hora">${esc(n.hora)}</span><span class="leer">Leer la nota →</span></p>
        </div>
      </a>
    </article>`;
  }

  function vistaPortada(seccion) {
    if (!seccion) {
      const destacada = H.notas.find((n) => n.destacada) || H.notas[0];
      const resto = H.notas.filter((n) => n !== destacada);
      $("#contenido").innerHTML = `<div class="portada">
        <div class="bento zona-top">${mosaicoTitular(destacada)}${M.noche()}${M.filo()}</div>
        <div class="bento zona-notas">${resto.map(mosaicoNota).join("")}</div>
        <div class="bento zona-panel">${M.cripto()}${M.ruda()}${M.rumores()}</div>
        <div class="bento zona-pie">${M.sebusca()}${M.jerga()}${M.clasificados()}${M.recortes()}</div>
      </div>`;
    } else {
      const notas = H.notas.filter((n) => n.seccion === seccion);
      $("#contenido").innerHTML = `<div class="con-lateral">
        <div class="principal">
          <h2 class="titulo-seccion led">${esc(nombreSeccion(seccion).toUpperCase())}</h2>
          <div class="bento bento-seccion">${notas.map(mosaicoNota).join("") || `<p class="vacio">Hoy no hay nada en esta sección. Mañana, quién sabe.</p>`}</div>
        </div>
        <aside class="lateral">${M.noche()}${M.cripto()}${M.ruda()}</aside>
      </div>`;
    }
    pintarCriptos(); tic();
  }

  function vistaNota(id) {
    const n = H.notas.find((x) => x.id === id);
    if (!n) return vistaPortada();
    const otras = H.notas.filter((x) => x.id !== id).slice(0, 3);
    $("#contenido").innerHTML = `<div class="con-lateral">
      <div class="principal">
        <article class="mosaico nota">
          <p class="miga"><a href="#/">Portada</a> / <a href="#/s/${n.seccion}">${esc(nombreSeccion(n.seccion))}</a></p>
          ${rot(esc(n.volanta), `<span class="hora">${esc(H.edicion.dia)} ${esc(n.hora)}</span>`)}
          <h2 class="nota-titulo">${esc(n.titulo)}</h2>
          <p class="nota-bajada">${esc(n.bajada)}</p>
          <p class="nota-firma">${esc(n.firma)}</p>
          ${conFoto(n) ? `<figure class="nota-foto"><div class="foto">${ilustracion(n.ilustracion)}</div>${n.epigrafe ? `<figcaption>${esc(n.epigrafe)}</figcaption>` : ""}</figure>` : ""}
          <div class="nota-cuerpo">${n.cuerpo.map((p) => `<p>${md(p)}</p>`).join("")}</div>
          <p class="nota-fin led">■ ■ ■</p>
        </article>
        <h2 class="rot rot-suelto"><span>Seguí leyendo</span></h2>
        <div class="bento bento-seccion">${otras.map(mosaicoNota).join("")}</div>
      </div>
      <aside class="lateral">${M.noche()}${M.cripto()}${M.ruda()}${M.sebusca()}</aside>
    </div>`;
    pintarCriptos(); tic();
  }

  /* ---------- la trastienda (secreta) ---------- */
  function cargarTrastienda() {
    return new Promise((ok, mal) => {
      if (window.TRASTIENDA) return ok();
      const s = document.createElement("script");
      s.src = `t/${llaveTrastienda()}.js`; s.onload = ok; s.onerror = mal;
      document.head.appendChild(s);
    });
  }
  async function vistaTrastienda() {
    if (!trastiendaAbierta()) { location.hash = "#/"; return; }
    try { await cargarTrastienda(); }
    catch { localStorage.removeItem("hoja-trastienda"); location.hash = "#/"; return; }
    const T = window.TRASTIENDA;
    document.body.classList.add("en-trastienda");
    $("#contenido").innerHTML = `
      <section class="trastienda">
        <header class="mosaico tras-cab">
          ${rot("Contrabando · no circula", `<i>● canal privado</i>`)}
          <h2 class="tras-titulo led">TRASTIENDA</h2>
          <p class="tras-bienvenida">${esc(T.bienvenida)}</p>
        </header>
        <div class="bento tras-grilla">${T.articulos.map((a) => `
          <article class="mosaico tras-item${a.agotado ? " agotado" : ""}">
            ${rot(esc(a.rubro), `<span>N.º ${esc(a.n)}</span>`)}
            <h3>${esc(a.nombre)}</h3>
            <p class="bajada">${esc(a.texto)}</p>
            <p class="tras-precio led">${esc(a.precio)}</p>
          </article>`).join("")}
        </div>
        <div class="mosaico tras-senias">
          ${rot("Cómo se pide")}
          <ol>${T.senias.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
          <p class="tras-despedida">${esc(T.despedida)}</p>
          <p><a class="btn-sec" href="#/">Volver a la Hoja</a></p>
        </div>
      </section>`;
  }

  /* ---------- router ---------- */
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b] = h.split("/");
    document.body.classList.remove("en-trastienda");
    if (a === "nota" && b) { pintarSecciones(""); vistaNota(decodeURIComponent(b)); }
    else if (a === "s" && b) { pintarSecciones(b); vistaPortada(b); }
    else if (a === "trastienda") { pintarSecciones("trastienda"); vistaTrastienda(); }
    else { pintarSecciones("todas"); vistaPortada(); }
    if (h) { window.scrollTo({ top: 0 }); $("#contenido").focus({ preventScroll: true }); }
  }

  /* ---------- la moneda: cortarla en dos abre la puerta ---------- */
  function moneda() {
    const btn = $("#moneda");
    let inicio = null, tocadoIzq = false, tocadoDer = false;
    const rel = (e) => { const r = btn.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    btn.addEventListener("pointerdown", (e) => {
      inicio = rel(e); tocadoIzq = inicio.x < 0.2; tocadoDer = inicio.x > 0.8;
      btn.setPointerCapture(e.pointerId);
    });
    btn.addEventListener("pointermove", (e) => {
      if (!inicio) return;
      const p = rel(e);
      if (p.y < -0.2 || p.y > 1.2) return;
      if (p.x < 0.2) tocadoIzq = true;
      if (p.x > 0.8) tocadoDer = true;
      $("#moneda-tajo").style.width = `${Math.min(100, Math.abs(p.x - inicio.x) * 100)}%`;
    });
    const soltar = () => {
      if (inicio && tocadoIzq && tocadoDer) partir();
      inicio = null; tocadoIzq = tocadoDer = false;
      $("#moneda-tajo").style.width = "0";
    };
    btn.addEventListener("pointerup", soltar);
    btn.addEventListener("pointercancel", soltar);
    btn.addEventListener("click", () => {
      btn.classList.remove("tintinea"); void btn.offsetWidth; btn.classList.add("tintinea");
    });

    function partir() {
      btn.classList.add("partida");
      if (navigator.vibrate) navigator.vibrate(40);
      setTimeout(() => {
        if (trastiendaAbierta()) { cerrarPuerta(); location.hash = "#/trastienda"; return; }
        const p = $("#puerta"); p.hidden = false;
        $("#puerta-eco").textContent = ""; $("#puerta-resp").value = "";
        setTimeout(() => $("#puerta-resp").focus(), 50);
      }, 650);
    }
    function cerrarPuerta() { $("#puerta").hidden = true; btn.classList.remove("partida"); }

    const malas = [
      "—Acá nadie pregunta eso. Y vos contestaste.",
      "—Mal. Fijate cómo se vive en el Once.",
      "—Otra vez. Y esta vez, pensalo como alguien del Once.",
    ];
    let intentos = 0;
    // La página no sabe la respuesta: calcula la huella de lo escrito y pregunta si existe ese archivo.
    $("#puerta-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const r = $("#puerta-resp").value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
      let pase = null;
      try {
        const resp = await fetch(`puerta/${huella("hoja-del-once|puerta|" + r)}.json`, { cache: "no-store" });
        if (resp.ok) pase = await resp.json();
      } catch { /* sin red: cuenta como mal */ }
      if (pase && pase.t) {
        localStorage.setItem("hoja-trastienda", pase.t);
        $("#puerta-eco").textContent = pase.eco || "";
        setTimeout(() => { cerrarPuerta(); location.hash = "#/trastienda"; ruta(); }, 900);
      } else {
        $("#puerta-eco").textContent = malas[intentos++ % malas.length];
        $(".puerta-caja").classList.remove("sacude"); void $(".puerta-caja").offsetWidth; $(".puerta-caja").classList.add("sacude");
      }
    });
    $("#puerta-irse").addEventListener("click", cerrarPuerta);
    $("#puerta").addEventListener("click", (e) => { if (e.target.id === "puerta") cerrarPuerta(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#puerta").hidden) cerrarPuerta(); });
  }

  /* ---------- arranque ---------- */
  ruta();
  moneda();
  window.addEventListener("hashchange", ruta);
  setInterval(tic, 1000);
  setInterval(moverCriptos, 2600);
})();
