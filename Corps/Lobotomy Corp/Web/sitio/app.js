/* Red de Suministro · Despacho Central (Lobotomy Corp)
   Parámetros: ?hora=HH:MM fija el reloj · ?cuenta=NN-NNNN-NNN consulta una cuenta
               ?senal muestra la señal en los eventos · ?cerrar olvida lo habilitado en este dispositivo
               ?abrir=<llave> habilita la Torre 9 (la llave no está en el sitio) */
(() => {
  const D = window.RED;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const miles = (n) => Math.round(n).toLocaleString("es-AR");
  const params = new URLSearchParams(location.search);
  const CLAVE_LS = "red-torre9";
  if (params.has("cerrar")) localStorage.removeItem(CLAVE_LS);
  // ?abrir=<llave> habilita la Torre 9 en este dispositivo (link directo del máster; la llave está en secretos/llave.txt)
  if (/^[0-9a-f]{24}$/.test(params.get("abrir") || "")) localStorage.setItem(CLAVE_LS, params.get("abrir"));
  const llave = () => { const v = localStorage.getItem(CLAVE_LS) || ""; return /^[0-9a-f]{24}$/.test(v) ? v : null; };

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
  const normalizar = (t) => t.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

  /* azar repetible para lo que tiene que dar siempre lo mismo */
  const semilla = (txt) => { let h = 2166136261; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };

  /* ---------- reloj de red ---------- */
  const forzada = /^\d{1,2}:\d{2}$/.test(params.get("hora") || "") ? params.get("hora").split(":").map(Number) : null;
  const arranque = Date.now();
  function ahora() {
    const d = new Date();
    if (!forzada) return d;
    const f = new Date(d); f.setHours(forzada[0], forzada[1], 0, 0);
    return new Date(f.getTime() + (Date.now() - arranque));
  }
  const hhmm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const minutos = (d) => d.getHours() * 60 + d.getMinutes();
  const esNoche = () => { const m = minutos(ahora()); return m >= 153 && m < 233; };   // 02:33–03:53

  /* ---------- estado vivo ---------- */
  const carga = {}; D.sectores.forEach((s) => { if (!s.reservado) carga[s.n] = s.carga; });
  let frec = 50.01;
  const apagones = D.apagones.map((a) => ({ ...a }));
  let eventos = D.eventos.inicio.map(([h, t]) => ({ h, t }));
  const mostrarSenal = params.has("senal") || esNoche() || Math.random() < 0.15;
  if (mostrarSenal) {
    const i = eventos.findIndex((e) => e.h < "03:07");
    eventos.splice(i < 0 ? eventos.length : i, 0, { h: "03:07", t: D.eventos.senal, senal: true });
  }
  const sector = (n) => D.sectores.find((s) => s.n === n);
  const lampDe = (v) => (v >= 90 ? "#e5483a" : v < 40 ? "#f2c94c" : "#4fd18b");

  /* ---------- mapa: espiral de hexágonos, S1 al centro ---------- */
  const AX = { 1: [0, 0], 2: [-1, 0], 3: [0, -1], 4: [1, -1], 5: [1, 0], 6: [0, 1], 7: [-1, 1], 8: [-1, -1], 9: [0, -2], 10: [1, -2], 11: [2, -2], 12: [2, -1] };
  function mapa(elegido) {
    const s = 50, k = Math.sqrt(3);
    const pos = D.sectores.map((x) => ({ ...x, x: s * k * (AX[x.n][0] + AX[x.n][1] / 2), y: s * 1.5 * AX[x.n][1] }));
    const rx = Math.max(...pos.map((p) => Math.abs(p.x))) + s + 10;
    const minY = Math.min(...pos.map((p) => p.y)) - s - 10, H = Math.max(...pos.map((p) => p.y)) - minY + s + 34;
    const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    const espiral = pos.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const conApagon = new Set(apagones.filter((a) => !a.aviso).map((a) => a.sector));
    const celdas = pos.map((p) => {
      const res = p.reservado, lob = p.n === 4, sel = p.n === elegido;
      const v = carga[p.n];
      const txt = lob ? "#12333b" : "#e9efe8";
      return `<a class="hex" href="#/sector/${p.n}" aria-label="Sector ${p.n}, ${esc(p.corp)}${res ? ", reservado" : `, carga ${v} %`}">
        <polygon points="${hex(p.x, p.y, s - 3)}" fill="${lob ? "#f2c94c" : res ? "url(#rayado)" : "#18414a"}" stroke="${sel ? "#f2c94c" : p.n === 1 ? "#e9efe8" : lob ? "#f2c94c" : "#8fb0b2"}" stroke-width="${sel ? 5 : p.n === 1 ? 4 : 2}"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y - 15).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="700" fill="${txt}">${p.n}</text>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 3).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${lob ? "#12333b" : "#c8d6d4"}">${esc(p.corto.toUpperCase())}</text>
        <text id="hx-v-${p.n}" x="${p.x.toFixed(1)}" y="${(p.y + 20).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="${res ? "#8fb0b2" : txt}">${res ? "RESERVADO" : v + " %"}</text>
        ${res ? "" : `<rect x="${(p.x - 22).toFixed(1)}" y="${(p.y + 26).toFixed(1)}" width="44" height="4" fill="${lob ? "#c9a43b" : "#0b252b"}"/>
        <rect id="hx-b-${p.n}" x="${(p.x - 22).toFixed(1)}" y="${(p.y + 26).toFixed(1)}" width="${(44 * v / 100).toFixed(1)}" height="4" fill="${lob ? "#12333b" : "#f2c94c"}"/>`}
        <circle id="hx-l-${p.n}" cx="${(p.x + 24).toFixed(1)}" cy="${(p.y - 22).toFixed(1)}" r="5" fill="${res ? "#3a4a4c" : lampDe(v)}"/>
        ${conApagon.has(p.n) ? `<circle class="parpadeo" cx="${(p.x - 24).toFixed(1)}" cy="${(p.y - 22).toFixed(1)}" r="5" fill="#e5483a"/>` : ""}
      </a>`;
    }).join("");
    return `<svg viewBox="${(-rx).toFixed(0)} ${minY.toFixed(0)} ${(2 * rx).toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="Mapa de la red: carga por sector">
      <defs><pattern id="rayado" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#16393f"/><rect width="3" height="8" fill="#1f4c55"/></pattern></defs>
      <polyline points="${espiral}" stroke="#0b252b" stroke-width="8" fill="none" stroke-linejoin="round"/>
      <polyline class="flujo" points="${espiral}" stroke="#f2c94c" stroke-width="4" fill="none" stroke-linejoin="round"/>
      ${celdas}
      <text x="${(-rx + 8).toFixed(0)}" y="${(minY + H - 8).toFixed(0)}" font-size="12" fill="#8fb0b2" letter-spacing="1">LAS AFUERAS · SIN SUMINISTRO DE RED</text>
    </svg>`;
  }
  const leyendaMapa = `<div class="ley"><span><i style="background:#4fd18b"></i>Normal</span><span><i style="background:#e5483a"></i>Sobre 90 %</span><span><i style="background:#f2c94c"></i>Bajo 40 %</span><span><i class="parpadeo" style="background:#e5483a"></i>Callejón en apagón</span></div>`;

  /* ---------- piezas del tablero ---------- */
  const cuadrasHtml = (a, propia) => `<div class="cuadras" data-apagon="${a.codigo || ""}">${Array.from({ length: a.cuadras || a.total }, (_, i) => `<i class="${i < (a.al_dia ?? 0) ? "on" : ""}${propia === i ? " propia" : ""}"></i>`).join("")}</div>`;
  const apagonHtml = (a) => `<div class="apagon"><div class="cab"><b><i class="lamp ${a.aviso ? "a" : "r"}" style="width:10px;height:10px"></i> ${esc(a.codigo)} · ${esc(a.nombre)}</b><span>${a.aviso ? "aviso · corta el" : "desde"} ${esc(a.desde)} · mora ${miles(a.mora)} ahn</span></div>${cuadrasHtml(a)}<span class="ley" style="margin:0">Cuadras al día: <b id="ad-${a.codigo}">${a.al_dia}</b> de ${a.cuadras}</span></div>`;
  const eventoHtml = (e, nuevo) => `<li class="${nuevo ? "nuevo" : ""}"><time>${e.h}</time><span>${e.senal ? `<button type="button" class="senal" data-senal style="font:inherit;background:none;border:0;padding:0;text-align:left;cursor:pointer">${esc(e.t)}</button>` : esc(e.t)}</span></li>`;
  const torresHtml = () => `<div class="torres">${D.torres.map((t) => {
    const cls = t.estado === "mant" ? "a" : t.estado === "fuera" ? "o" : "";
    const inner = `<i class="lamp ${cls}" ${t.n === 9 ? 'id="lamp-t9"' : ""}></i><span>Torre ${t.n}<small>${t.estado === "mant" ? "mant. " : t.estado === "fuera" ? "sin tensión " : "en servicio "}${esc(t.nota || "")}</small></span>`;
    return t.estado === "fuera" ? `<button type="button" class="torre" data-torre9>${inner}</button>` : `<div class="torre">${inner}</div>`;
  }).join("")}</div>`;
  const aguja = () => `<svg viewBox="0 0 160 96" aria-hidden="true"><path d="M12 80 A68 68 0 0 1 148 80" fill="none" stroke="#0b252b" stroke-width="14"/>
      <path d="M12 80 A68 68 0 0 1 34 30" fill="none" stroke="#e5483a" stroke-width="14"/><path d="M126 30 A68 68 0 0 1 148 80" fill="none" stroke="#e5483a" stroke-width="14"/>
      ${[-60, -30, 0, 30, 60].map((g) => `<line x1="80" y1="14" x2="80" y2="24" stroke="#e9efe8" stroke-width="2" transform="rotate(${g} 80 80)"/>`).join("")}
      <g id="aguja-g"><line x1="80" y1="80" x2="80" y2="20" stroke="#f2c94c" stroke-width="3"/></g><circle cx="80" cy="80" r="6" fill="#d8d2bf"/>
      <text x="14" y="94" font-size="10" fill="#8fb0b2" font-family="red-mono, monospace">49,9</text><text x="126" y="94" font-size="10" fill="#8fb0b2" font-family="red-mono, monospace">50,1</text></svg>`;

  /* ---------- vistas ---------- */
  function vistaTablero() {
    return `<div class="grid principal">
      <section class="panel mapa ancho"><h2>Carga por sector <span>toque un sector para ver su parte</span></h2>${mapa()}${leyendaMapa}</section>
      <div class="col">
        <a class="informe-cuenta" href="#/informe"><span id="cuenta-rot">Próximo Informe de las seis</span><b id="cuenta-informe">--:--:--</b></a>
        <section class="panel"><h2>Instrumentos</h2><div class="medidores">
          <div class="aguja">${aguja()}<div class="med"><span>Frecuencia de red</span><b id="frec">50,00 Hz</b></div></div>
          <div class="med alto"><span>Carga total</span><b id="carga-total">--</b><div class="barra-m"><i id="carga-total-b"></i></div></div>
          <div class="med"><span>Reserva</span><b id="reserva">--</b><div class="barra-m"><i id="reserva-b"></i></div></div></div></section>
        <section class="panel"><h2>Torres de enfriamiento</h2>${torresHtml()}</section>
      </div>
    </div>
    <div class="grid" style="margin-top:12px">
      <section class="panel"><h2>Apagones selectivos <span>por mora · <a href="#/cortes">consultá tu cuenta</a></span></h2>${apagones.map(apagonHtml).join("")}</section>
      <section class="panel"><h2>Eventos del turno <span>operador ${esc(D.operador)}</span></h2><ul class="eventos" id="eventos">${eventos.map((e) => eventoHtml(e)).join("")}</ul></section>
    </div>`;
  }

  function curva(n) {
    const r = semilla("curva" + n), base = carga[n];
    const pts = Array.from({ length: 25 }, (_, h) => {
      const noche = h >= 2 && h <= 4 ? -14 : h >= 0 && h <= 5 ? -8 : h >= 18 && h <= 22 ? 6 : 0;
      return Math.max(4, Math.min(100, base + noche + (r() - 0.5) * 8));
    });
    const W = 600, Hh = 130, x = (i) => (i / 24) * W;
    const lo = Math.max(0, Math.min(...pts) - 10), hi = Math.min(100, Math.max(...pts, 90) + 6);
    const y = (v) => Hh - 20 - ((v - lo) / (hi - lo)) * (Hh - 30);
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Carga de las últimas 24 horas">
      <rect x="${x(2.55)}" y="0" width="${x(3.88) - x(2.55)}" height="${Hh - 20}" fill="#5a1010" opacity=".5"/>
      <text x="${x(2.6) + 4}" y="12" font-size="11" fill="#e9efe8" font-family="red-mono, monospace">NOCHE</text>
      <line x1="0" x2="${W}" y1="${y(90)}" y2="${y(90)}" stroke="#e5483a" stroke-dasharray="4 4"/>
      <polyline points="${pts.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}" fill="none" stroke="#f2c94c" stroke-width="3"/>
      <line x1="0" x2="${W}" y1="${Hh - 20}" y2="${Hh - 20}" stroke="#8fb0b2"/>
      ${[0, 6, 12, 18, 24].map((h) => `<text x="${Math.min(W - 18, x(h))}" y="${Hh - 4}" font-size="11" fill="#8fb0b2" font-family="red-mono, monospace">${String(h % 24).padStart(2, "0")}h</text>`).join("")}
    </svg>`;
  }

  function vistaSector(n) {
    const s = sector(n);
    if (!s) { location.hash = "#/"; return ""; }
    const selector = `<div class="selector">${D.sectores.map((x) => `<a href="#/sector/${x.n}" class="${x.n === n ? "activa" : ""}">${x.n}</a>`).join("")}</div>`;
    const prev = n === 1 ? 12 : n - 1, next = n === 12 ? 1 : n + 1;
    const pasos = `<div class="pasos-sector"><a href="#/sector/${prev}">← Sector ${prev}</a><a href="#/sector/${next}">Sector ${next} →</a></div>`;
    if (s.reservado) {
      return `<section class="panel">${selector}</section>
        <div class="grid" style="margin-top:12px"><section class="panel"><span class="etiqueta">Sector ${n}</span><div class="sector-cab"><div><h1>${esc(s.corp)}</h1></div></div>
          <div class="reservado-caja"><b>RESERVADO</b><p>Suministro reservado por disposición de La Cabeza. El Despacho no publica carga, cortes ni partes de este sector.</p></div></section>
          <section class="panel mapa">${mapa(n)}</section></div><div style="margin-top:12px">${pasos}</div>`;
    }
    const v = carga[n];
    const aps = apagones.filter((a) => a.sector === n), cts = D.cortes.filter((c) => c.sector === n);
    return `<section class="panel">${selector}</section>
      <div class="grid" style="margin-top:12px">
        <section class="panel ancho"><span class="etiqueta">Sector ${n} · tarifa ${esc(s.tarifa)}</span>
          <div class="sector-cab"><div><h1>${esc(s.corp)}</h1><p style="margin:0;color:var(--tenue)">Carga en este momento</p></div>
          <div class="carga-grande ${v >= 90 ? "alto" : v < 40 ? "bajo" : ""}" id="sec-carga">${v}%</div></div>
          <h2 class="rot" style="margin-top:12px">Últimas 24 horas</h2>${curva(n)}</section>
        <section class="panel"><h2>Partes del despacho</h2><ul class="partes">${s.partes.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></section>
        <section class="panel mapa">${mapa(n)}</section>
        <section class="panel"><h2>Apagones selectivos</h2>${aps.length ? aps.map(apagonHtml).join("") : "<p>Ningún Callejón del sector está cortado.</p>"}</section>
        <section class="panel"><h2>Cortes programados</h2>${cts.length ? `<table><tr><th>Cuándo</th><th>Dónde</th><th>Motivo</th></tr>${cts.map((c) => `<tr><td>${esc(c.cuando)}</td><td>${esc(c.donde)}</td><td>${esc(c.motivo)}</td></tr>`).join("")}</table>` : "<p>Sin cortes programados.</p>"}</section>
        ${n === 4 ? `<section class="panel ancho"><h2>Torres de enfriamiento</h2>${torresHtml()}</section>` : ""}
      </div><div style="margin-top:12px">${pasos}</div>`;
  }

  function vistaCortes() {
    return `<div class="grid">
      <section class="panel consulta ancho"><h2>Consultá tu cuenta <span>el número está arriba a la derecha de tu boleta</span></h2>
        <form id="form-cuenta"><input id="cuenta" inputmode="numeric" placeholder="NN-NNNN-NNN" maxlength="13" aria-label="Número de cuenta" value="${esc(params.get("cuenta") || "")}"><button class="boton" type="submit">Consultar</button></form>
        <p class="ayuda">Las dos primeras cifras son el sector. Las cuentas de los Sectores 1, 2 y 3 se consultan en su Nido.</p>
        <div id="resultado"></div></section>
      <section class="panel ancho"><h2>Apagones selectivos vigentes <span>las cuadras amarillas ya pagaron</span></h2>${apagones.map(apagonHtml).join("")}</section>
      <section class="panel ancho"><h2>Cortes programados</h2><table><tr><th>Sector</th><th>Cuándo</th><th>Dónde</th><th>Motivo</th></tr>
        ${D.cortes.map((c) => `<tr><td><a href="#/sector/${c.sector}">${c.sector}</a></td><td>${esc(c.cuando)}</td><td>${esc(c.donde)}</td><td>${esc(c.motivo)}</td></tr>`).join("")}</table></section>
    </div>`;
  }

  function cuentaDe(num) {
    const m = num.replace(/\s/g, "").match(/^(\d{2})-?(\d{4})-?(\d{3})$/);
    if (!m) return { error: "Ese número no tiene el formato de una cuenta: dos cifras, cuatro y tres (por ejemplo 07-1234-567)." };
    const id = `${m[1]}-${m[2]}-${m[3]}`, sec = +m[1];
    if (sec < 1 || sec > 12) return { error: `No existe el Sector ${sec}. Las Afueras no tienen red.` };
    if (sec <= 3) return { error: `Cuenta del Sector ${sec}: reservada. Consultala en tu Nido.` };
    if (D.cuentas[id]) return { id, ...D.cuentas[id] };
    const r = semilla(id), cortado = apagones.find((a) => a.sector === sec && !a.aviso);
    const x = r();
    const estado = cortado && x < 0.2 ? "cortado" : x < 0.62 ? "al_dia" : "mora";
    const base = 8 + Math.floor(r() * 14);
    const total = 8 + Math.floor(r() * 8);
    const deuda = estado === "al_dia" ? 0 : 3000 + Math.floor(r() * 40) * 750;
    return {
      id, titular: "Domicilio particular", sector: sec, domicilio: estado === "cortado" ? `${cortado.nombre} (${cortado.codigo})` : `Distrito ${sec}-${String(1 + Math.floor(r() * 40)).padStart(2, "0")}`,
      estado, deuda, vence: estado === "al_dia" ? "—" : `${String(26 + Math.floor(r() * 4))}/11 · 06:00`,
      nota: estado === "cortado" ? "Su cuadra está en apagón selectivo. Se reconecta cuando la cuadra completa esté al día." : estado === "mora" ? "Tiene una boleta vencida. Si su cuadra entra en la lista, el corte es para todos." : "Sin deuda.",
      consumo: Array.from({ length: 30 }, (_, i) => estado === "cortado" && i > 25 ? 0 : base + Math.floor(r() * 5)),
      cuadra: { total, al_dia: estado === "al_dia" ? total : Math.floor(total * (0.3 + r() * 0.5)), propia: Math.floor(r() * total) },
    };
  }

  function pintarCuenta(c) {
    const out = $("#resultado");
    if (!out) return;
    if (c.error) { out.innerHTML = `<p class="error">${esc(c.error)}</p>`; return; }
    const est = { al_dia: "Al día", aviso: "Aviso de corte", mora: "Boleta vencida", cortado: "Cortada" }[c.estado];
    const max = Math.max(...c.consumo, 1);
    const barras = `<svg viewBox="0 0 300 90" role="img" aria-label="Consumo de los últimos 30 días">${c.consumo.map((v, i) => `<rect x="${i * 10 + 1}" y="${80 - (v / max) * 72}" width="8" height="${(v / max) * 72}" fill="${v > max * 0.75 && c.consumo[0] < max * 0.6 ? "#e5483a" : "#f2c94c"}"/>`).join("")}<line x1="0" x2="300" y1="80" y2="80" stroke="#8fb0b2"/></svg>`;
    const cuadra = { cuadras: c.cuadra.total, al_dia: c.cuadra.al_dia, codigo: "" };
    out.innerHTML = `<div class="resultado">
      <div><p class="ley" style="margin:0">Cuenta ${esc(c.id)} · Sector ${c.sector}</p><p class="titular">${esc(c.titular)}</p><p style="margin:4px 0 8px;color:var(--tenue)">${esc(c.domicilio)}</p>
        <span class="estado ${c.estado}">${est}</span>
        <dl class="dl" style="margin-top:12px"><dt>Deuda</dt><dd><span class="monto">${miles(c.deuda)}</span> ahn</dd><dt>Vence</dt><dd>${esc(c.vence)}</dd></dl>
        <p>${esc(c.nota)}</p></div>
      <div><h2 class="rot">Consumo · 30 días</h2>${barras}
        <h2 class="rot" style="margin-top:12px">Su cuadra <span>${c.cuadra.al_dia} de ${c.cuadra.total} al día · la suya, recuadrada</span></h2>${cuadrasHtml(cuadra, c.cuadra.propia)}
        <div style="margin-top:12px">${c.deuda > 0 ? `<button class="boton" type="button" id="plan">Pedir plan de pago</button>` : ""}</div><div id="ticket"></div></div>
    </div>`;
    const btn = $("#plan");
    if (btn) btn.addEventListener("click", () => {
      const r = semilla("plan" + c.id), nro = 1000 + Math.floor(r() * 8999);
      $("#ticket").innerHTML = `<div class="ticket">Plan <b>P-${nro}</b>: 3 cuotas de <b>${miles(Math.ceil(c.deuda * 1.12 / 3))} ahn</b> (12 % de interés).<br>Firmalo en la ventanilla 4 de cualquier estación del WARP antes del vencimiento. El plan no suspende un corte de cuadra.</div>`;
      btn.disabled = true;
    });
  }

  function vistaInforme() {
    const r = semilla("onda");
    const onda = `<svg class="onda" viewBox="0 0 600 60" aria-hidden="true">${Array.from({ length: 120 }, (_, i) => { const h = 6 + r() * 44; return `<rect x="${i * 5}" y="${30 - h / 2}" width="3" height="${h}" fill="#26302e" opacity=".75"/>`; }).join("")}</svg>`;
    return `<div class="grid">
      <section class="informe-hoy ancho"><i class="tornillo t1"></i><i class="tornillo t2"></i><i class="tornillo t3"></i><i class="tornillo t4"></i>
        <p class="sub">Altoparlantes del Sector 4 · transcripción · ${esc(D.informe.hoy.fecha)}</p><h1>El Informe de las seis</h1>${onda}
        <ol>${D.informe.hoy.lineas.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
        <p class="sub" style="margin:14px 0 0">Durante el cuarto de hora el Despacho no atiende reclamos.</p></section>
      <a class="informe-cuenta" href="#/informe"><span id="cuenta-rot">Próximo Informe</span><b id="cuenta-informe">--:--:--</b></a>
      <section class="panel archivo"><h2>Informes anteriores</h2>${D.informe.archivo.map((a) => `<details><summary>${esc(a.fecha)}</summary><p>${esc(a.resumen)}</p></details>`).join("")}</section>
    </div>`;
  }

  async function vistaEmision() {
    const t = llave();
    if (!t) { location.hash = "#/"; return; }
    let e;
    try { const r = await fetch(`e/${t}.json`, { cache: "no-store" }); if (!r.ok) throw 0; e = await r.json(); }
    catch { localStorage.removeItem(CLAVE_LS); location.hash = "#/"; return; }
    $("#contenido").innerHTML = `<div class="grid">
      <section class="registro ancho"><span class="etiqueta">${esc(e.rotulo)}</span><h1>${esc(e.titulo)}</h1>
        <dl class="dl" style="max-width:560px">${e.datos.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
        <h2 class="rot" style="margin-top:16px">Transcripción</h2>
        <ol class="lineas">${e.lineas.map((l) => `<li class="${l.tipo || ""}"><time>${esc(l.t)}</time><span class="${l.tipo === "glitch" ? "senal" : ""}">${esc(l.x)}</span></li>`).join("")}</ol>
        <p class="nota-op">${esc(e.nota)}</p></section>
      <section class="panel"><h2>${esc(e.renuncias_tit)} <span>${esc(e.renuncias_rot)}</span></h2><table><tr><th>Nombre</th><th>Legajo</th><th class="n">Turnos</th><th>Firmada</th></tr>
        ${e.renuncias.map((x) => `<tr><td>${esc(x.nombre)}</td><td>${esc(x.legajo)}</td><td class="n">${esc(x.turnos)}</td><td>${esc(x.firmada)}</td></tr>`).join("")}</table></section>
      <section class="panel"><h2>${esc(e.anteriores_tit)} <span>${esc(e.anteriores_rot)}</span></h2><table><tr><th>Fecha</th><th class="n">Nombres</th><th class="n">Renuncias</th></tr>
        ${e.anteriores.map((x) => `<tr><td>${esc(x.fecha)}</td><td class="n">${esc(x.nombres)}</td><td class="n">${esc(x.renuncias)}</td></tr>`).join("")}</table></section>
    </div>`;
  }

  /* ---------- router ---------- */
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b] = h.split("/");
    const activa = a === "sector" ? "sector" : a === "cortes" ? "cortes" : a === "informe" ? "informe" : a === "emision" ? "emision" : "tablero";
    pintarBotonera(activa);
    const c = $("#contenido");
    if (a === "sector") c.innerHTML = vistaSector(+b || 4);
    else if (a === "cortes") { c.innerHTML = vistaCortes(); prepararConsulta(); }
    else if (a === "informe") c.innerHTML = vistaInforme();
    else if (a === "emision") { c.innerHTML = ""; vistaEmision(); }
    else c.innerHTML = vistaTablero();
    actualizar();
    if (h) { window.scrollTo({ top: 0 }); c.focus({ preventScroll: true }); }
  }
  function pintarBotonera(activa) {
    const nav = $(".botonera");
    const extra = nav.querySelector("[data-ruta=emision]");
    if (llave() && !extra) nav.insertAdjacentHTML("beforeend", `<a href="#/emision" data-ruta="emision"><i></i>Torre 9</a>`);
    if (!llave() && extra) extra.remove();
    nav.querySelectorAll("a").forEach((x) => x.classList.toggle("activa", x.dataset.ruta === activa));
  }
  function prepararConsulta() {
    $("#form-cuenta").addEventListener("submit", (e) => { e.preventDefault(); pintarCuenta(cuentaDe($("#cuenta").value)); });
    if (params.get("cuenta")) pintarCuenta(cuentaDe(params.get("cuenta")));
  }

  /* ---------- lo que se mueve ---------- */
  function actualizar() {
    const d = ahora();
    $("#reloj").textContent = d.toTimeString().slice(0, 8);
    $("#frec-mini").textContent = frec.toFixed(2).replace(".", ",");
    $("#pie-operador").textContent = `Operador de turno: ${D.operador}`;
    const noche = esNoche();
    document.body.classList.toggle("es-noche", noche);
    $("#franja-noche").hidden = !noche;
    const ci = $("#cuenta-informe");
    if (ci) {
      const m = minutos(d), seg = d.getSeconds();
      if (m >= 360 && m < 375) { $("#cuenta-rot").textContent = "Informe de las seis · en el aire"; ci.textContent = "EN EMISIÓN"; }
      else {
        let falta = ((360 * 60) - (m * 60 + seg) + 86400) % 86400;
        const hh = Math.floor(falta / 3600), mm = Math.floor((falta % 3600) / 60), ss = falta % 60;
        ci.textContent = [hh, mm, ss].map((x) => String(x).padStart(2, "0")).join(":");
      }
    }
    Object.keys(carga).forEach((n) => {
      const v = carga[n], t = $(`#hx-v-${n}`);
      if (t) t.textContent = `${v} %`;
      const b = $(`#hx-b-${n}`); if (b) b.setAttribute("width", (44 * v / 100).toFixed(1));
      const l = $(`#hx-l-${n}`); if (l) l.setAttribute("fill", lampDe(v));
    });
    const sc = $("#sec-carga");
    if (sc) { const n = +location.hash.split("/")[2]; sc.textContent = `${carga[n]}%`; sc.className = `carga-grande ${carga[n] >= 90 ? "alto" : carga[n] < 40 ? "bajo" : ""}`; }
    const vals = Object.values(carga), tot = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    if ($("#carga-total")) {
      $("#carga-total").textContent = `${tot} %`; $("#carga-total-b").style.width = `${tot}%`;
      const res = ((100 - tot) * 0.72).toFixed(1);
      $("#reserva").textContent = `${res.replace(".", ",")} GW`; $("#reserva-b").style.width = `${100 - tot}%`;
      $("#frec").textContent = `${frec.toFixed(2).replace(".", ",")} Hz`;
      $("#aguja-g").style.transform = `rotate(${((frec - 50) / 0.1) * 70}deg)`;
    }
  }
  function moverCargas() {
    Object.keys(carga).forEach((n) => {
      const base = sector(+n).carga;
      const noche = esNoche() ? -10 : 0;
      carga[n] = Math.max(3, Math.min(99, Math.round(carga[n] + (Math.random() - 0.5) * 4 + (base + noche - carga[n]) * 0.2)));
    });
    frec = Math.max(49.93, Math.min(50.07, frec + (Math.random() - 0.5) * 0.03 + (50 - frec) * 0.25));
    actualizar();
  }
  function nuevoEvento() {
    const pool = D.eventos.pool;
    const e = { h: hhmm(ahora()), t: pool[Math.floor(Math.random() * pool.length)] };
    if (Math.random() < 0.05) Object.assign(e, { t: D.eventos.senal, senal: true });
    eventos.unshift(e); eventos = eventos.slice(0, 9);
    const ul = $("#eventos");
    if (ul) { ul.insertAdjacentHTML("afterbegin", eventoHtml(e, true)); while (ul.children.length > 9) ul.lastElementChild.remove(); }
  }
  function moverCuadras() {
    const vivos = apagones.filter((a) => !a.aviso && a.al_dia < a.cuadras);
    if (!vivos.length) return;
    const a = vivos[Math.floor(Math.random() * vivos.length)];
    const pago = Math.random() < 0.25;
    if (pago) {
      a.al_dia++;
      const h = { h: hhmm(ahora()), t: `${a.nombre}: una cuadra pagó. Reconectada.` };
      eventos.unshift(h);
      const ul = $("#eventos"); if (ul) ul.insertAdjacentHTML("afterbegin", eventoHtml(h, true));
    }
    document.querySelectorAll(`.cuadras[data-apagon="${a.codigo}"]`).forEach((fila) => {
      const cs = fila.children;
      if (pago) { cs[a.al_dia - 1].classList.add("on"); cs[a.al_dia - 1].classList.add("recon"); }
      else { const i = a.al_dia + Math.floor(Math.random() * (a.cuadras - a.al_dia)); cs[i].classList.remove("recon"); void cs[i].offsetWidth; cs[i].classList.add("recon"); }
    });
    const ad = $(`#ad-${CSS.escape(a.codigo)}`); if (ad) ad.textContent = a.al_dia;
  }

  /* ---------- Torre 9 ---------- */
  const malas = ["Sin respuesta. La torre no tiene tensión.", "Clave rechazada.", "La chapa dice otra cosa."];
  let intentos = 0;
  function abrirAcceso() {
    if (llave()) { location.hash = "#/emision"; return; }
    $("#acceso").hidden = false; $("#acceso-eco").textContent = ""; $("#acceso-clave").value = "";
    setTimeout(() => $("#acceso-clave").focus(), 50);
  }
  const cerrarAcceso = () => { $("#acceso").hidden = true; };
  // La página no sabe la clave: calcula la huella de lo escrito y pregunta si existe ese archivo.
  $("#acceso-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = normalizar($("#acceso-clave").value);
    let pase = null;
    try { const resp = await fetch(`acceso/${huella("lobotomy|torre9|" + r)}.json`, { cache: "no-store" }); if (resp.ok) pase = await resp.json(); } catch { /* sin red: cuenta como mal */ }
    if (pase && pase.t) {
      localStorage.setItem(CLAVE_LS, pase.t);
      $("#acceso-eco").textContent = pase.eco || "";
      setTimeout(() => { cerrarAcceso(); location.hash = "#/emision"; ruta(); }, 1100);
    } else {
      $("#acceso-eco").textContent = malas[intentos++ % malas.length];
      const caja = $(".acceso-caja"); caja.classList.remove("sacude"); void caja.offsetWidth; caja.classList.add("sacude");
    }
  });
  $("#acceso-cerrar").addEventListener("click", cerrarAcceso);
  $("#acceso").addEventListener("click", (e) => { if (e.target.id === "acceso") cerrarAcceso(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#acceso").hidden) cerrarAcceso(); });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-torre9]")) abrirAcceso();
    if (e.target.closest("[data-senal]")) {
      const l = $("#lamp-t9");
      if (l) { l.classList.add("r", "parpadeo"); setTimeout(() => l.classList.remove("r", "parpadeo"), 4000); l.scrollIntoView({ block: "center", behavior: "smooth" }); }
    }
  });

  /* ---------- arranque ---------- */
  ruta();
  window.addEventListener("hashchange", ruta);
  setInterval(actualizar, 1000);
  setInterval(moverCargas, 2200);
  setInterval(nuevoEvento, 9000);
  setInterval(moverCuadras, 4000);
})();
