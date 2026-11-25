/* Tablero de Cumplimiento · lógica. El contenido está en datos.js. */
(() => {
  const D = window.TABLERO;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ESTADO = { regla: "En regla", obs: "Observado", int: "Intervenido", sd: "Sin datos", cab: "La Cabeza" };
  const CORTES = ["6-3", "6-4", "7-1", "7-2"];
  const miles = (n) => n.toLocaleString("es-AR");
  const sector = (n) => D.sectores.find((s) => s.n === n);

  /* SHA-256 en JS puro: en http:// no hay crypto.subtle. */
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
  const norm = (t) => String(t).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

  /* ---------- almacenamiento local ---------- */
  const guardado = {
    get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* nada */ } },
  };
  const LLAVE = "tablero-archivo", RECLAMOS = "tablero-reclamos";

  /* ---------- cabecera ---------- */
  const C = D.corte;
  $("#cinta-texto").innerHTML = `${esc(C.nombre)} · <b>cerrado ${esc(C.cerrado)}</b> · cifras definitivas · publicado ${esc(C.publicado)} · próximo corte ${esc(C.proximo)}`;
  $("#corte").innerHTML = [["Corte", C.nombre, true], ["Cerrado", C.cerrado], ["Publicado", C.publicado], ["Próximo", C.proximo]]
    .map(([t, v, n]) => `<div><dt>${t}</dt><dd${n ? ' class="n"' : ""}>${esc(v)}</dd></div>`).join("");
  $("#pie-folio").textContent = `Folio ${C.folio}`;

  /* ---------- mapa de la espiral ---------- */
  const mapa = (sel) => {
    const s = 46, k = Math.sqrt(3), ox = 200, oy = 202;
    const pts = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(s * Math.cos(a)).toFixed(1)},${(s * Math.sin(a)).toFixed(1)}`; }).join(" ");
    const hex = D.sectores.map((x) => {
      const cx = ox + s * k * (x.q + x.r / 2), cy = oy + s * 1.5 * x.r;
      const tono = x.estado === "regla" || x.estado === "int" ? "oscuro" : "claro";
      const linea3 = x.estado === "cab" ? "" : `<text class="p" y="25">${x.pct} %</text>`;
      return `<g class="hex ${x.estado} ${tono}${sel === x.n ? " sel" : ""}" data-s="${x.n}" tabindex="0" role="link" aria-label="Sector ${x.n}, ${esc(x.corp)}: ${ESTADO[x.estado]}" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">
        <polygon points="${pts}"/>
        <text class="t" y="-4">${x.n}</text>
        <text class="c" y="11">${esc(x.corto)}</text>${linea3}
      </g>`;
    }).join("");
    return `<svg viewBox="0 0 400 374" role="img" aria-label="Mapa de los doce sectores de La Nueva Ciudad, con su estado en el corte">
      <defs><pattern id="rayas" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#dfe1dc"/><rect width="3" height="8" fill="#a9aeaa"/></pattern></defs>
      <rect x="3" y="3" width="394" height="368" fill="none" stroke="#23282c" stroke-width="1" stroke-dasharray="2 5"/>
      <text x="12" y="362" style="font:600 9.5px var(--mono);fill:#5f666a;letter-spacing:.08em">LAS AFUERAS · FUERA DE JURISDICCIÓN</text>
      <text x="388" y="20" text-anchor="end" style="font:600 10px var(--mono);fill:#5f666a">N ↑</text>
      ${hex}
    </svg>`;
  };
  const referencias = `<div class="ref">
      <span><i style="background:#23282c"></i>En regla</span><span><i style="background:#e2701c"></i>Observado</span>
      <span><i style="background:#b8231f"></i>Intervenido</span><span><i style="background:repeating-linear-gradient(45deg,#a9aeaa 0 3px,#dfe1dc 3px 6px)"></i>Sin datos</span>
      <span><i style="box-shadow:inset 0 0 0 1.5px #23282c"></i>La Cabeza</span>
    </div>`;

  const filaSector = (x) => `<a class="fila" href="#/sector/${x.n}"><span class="s">${String(x.n).padStart(2, "0")}</span>
      <span><span class="corp">${esc(x.corp)}</span><small>${esc(x.resumen)}</small></span>
      <span class="est ${x.estado}">${ESTADO[x.estado]}</span>
      <span class="medidor" aria-hidden="true"><i style="width:${x.pct}%"></i></span></a>`;
  const resCorta = (r) => `<article class="res"><span class="num">RES. ${r[0]}</span><span class="tipo">${esc(r[2])}</span><h3>${esc(r[3])}</h3><p>${esc(r[4])}</p></article>`;

  /* ---------- vistas ---------- */
  const V = {};

  V.tablero = () => {
    const aud = D.sectores.filter((x) => x.estado !== "cab");
    const cuenta = (e) => aud.filter((x) => x.estado === e).length;
    const actas = aud.reduce((t, x) => t + (x.actas ? x.actas.length : 0), 0);
    return `<div class="titulo"><small>${esc(C.detalle)} · folio ${esc(C.folio)}</small><h1>Estado por sector</h1>
        <p>Cada corte, la Secretaría audita a las nueve corporaciones que no forman parte de La Cabeza. Por debajo del 70 % se abre intervención. Tocá un sector para ver su ficha.</p></div>
      <div class="tablero">
        <section class="bloque mapa">${mapa(0)}${referencias}</section>
        <section class="bloque">
          <h2 class="rot">Resumen del corte</h2>
          <div class="cifras">
            <div><b>${aud.length}</b><small>corps auditadas</small></div>
            <div><b>${cuenta("regla")}</b><small>en regla</small></div>
            <div><b>${cuenta("obs")}</b><small>observadas</small></div>
            <div><b>${cuenta("int")}</b><small>intervenidas</small></div>
            <div><b>${actas}</b><small>actas publicadas</small></div>
            <div><b>0</b><small>apelaciones aceptadas</small></div>
          </div>
          <h2 class="rot" style="margin-top:16px">Detalle</h2>
          <div class="filas">${aud.map(filaSector).join("")}</div>
        </section>
        <section class="bloque ultimas">
          <h2 class="rot">Últimas resoluciones</h2>
          ${D.resoluciones.slice(0, 4).map(resCorta).join("")}
          <a class="ver" href="#/resoluciones">Todas las resoluciones →</a>
        </section>
      </div>`;
  };

  let toques = [];
  let archivoVisible = false;

  V.sector = (n) => {
    const x = sector(n);
    if (!x) return V.noexiste();
    const otros = `<div class="otros">${D.sectores.map((o) => `<a href="#/sector/${o.n}"${o.n === n ? ' aria-current="true"' : ""}>${o.n}</a>`).join("")}</div>`;
    const cab = `<div class="ficha-cab"><span class="grande">${String(n).padStart(2, "0")}</span><h1>${esc(x.corp)}</h1><p><span class="est ${x.estado}">${ESTADO[x.estado]}</span></p></div>`;
    if (x.estado === "cab") {
      return `<div class="titulo"><small>Ficha de sector · ${esc(C.nombre)}</small><h1>Sector ${n}</h1></div>
        <div class="ficha">
          <section class="bloque f-mapa">${mapa(n)}${otros}</section>
          <section class="bloque f-datos">${cab}<p class="resumen">${esc(x.resumen)}</p><div class="cabeza-nota">${esc(x.nota)}</div></section>
        </div>`;
    }
    const max = 100;
    const hist = x.historia.map((v, i) => v === null
      ? `<div class="nada" title="sin datos"><span>s/d</span></div>`
      : `<div class="${i === 3 ? "ult" : ""}" style="height:${(v / max) * 100}%"><span>${v}</span></div>`).join("");
    const llave = guardado.get(LLAVE, null);
    const actas = x.actas.length
      ? x.actas.map((a) => `<div class="acta"><span class="num">${a[0]}</span><p>${esc(a[1])}</p></div>`).join("")
      : `<p class="vacio">Sin actas publicadas en este corte.</p>`;
    const archivo = n === 11 && (archivoVisible || llave) ? cajaArchivo(llave) : "";
    return `<div class="titulo"><small>Ficha de sector · ${esc(C.nombre)}</small><h1>Sector ${n} · ${esc(x.corp)}</h1></div>
      <div class="ficha">
        <section class="bloque f-mapa">${mapa(n)}${otros}</section>
        <section class="bloque f-datos">
          ${cab}
          <div class="pct"><b>${x.pct} %</b><span>de cumplimiento</span></div>
          <p class="resumen">${esc(x.resumen)}</p>
          <div class="historia" aria-label="Cumplimiento en los últimos cuatro cortes">${hist}</div>
          <div class="hist-et">${CORTES.map((c) => `<span>${c}</span>`).join("")}</div>
          <h2 class="rot" style="margin-top:16px">Indicadores</h2>
          <dl class="indic">${x.indicadores.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
          <p class="sala">Sala de espera del perímetro: ${esc(x.sala)}</p>
        </section>
        <section class="bloque f-actas">
          <h2 class="rot">Actas del corte</h2>
          ${actas}
          <div id="archivo-lugar">${archivo}</div>
        </section>
      </div>`;
  };

  const cajaArchivo = (llave) => llave
    ? `<div class="archivo"><h3>Actas archivadas · 1</h3><p>Ya consultaste un acta archivada desde este dispositivo.</p><a class="ver" href="#/archivo">Abrir el acta →</a></div>`
    : `<div class="archivo" id="archivo"><h3>Actas archivadas · <span class="intruso">1</span></h3>
        <p>Las actas archivadas no se publican. Se consultan con su número completo.</p>
        <form id="archivo-form" autocomplete="off"><input id="archivo-num" aria-label="Número de acta" placeholder="AR-00-0000" maxlength="24" spellcheck="false"><button>Consultar</button></form>
        <p class="eco" id="archivo-eco" role="status"></p></div>`;

  V.resoluciones = () => {
    const tipos = ["Todas", "General", ...D.sectores.filter((x) => x.estado !== "cab").map((x) => `S${x.n}`)];
    return `<div class="titulo"><small>${esc(C.nombre)} · ${D.resoluciones.length} resoluciones</small><h1>Resoluciones</h1>
        <p>Lo que la Secretaría decidió en este corte. Una resolución rige desde su publicación. Apelarla no la suspende.</p></div>
      <div class="filtros" id="filtros" role="group" aria-label="Filtrar por sector">${tipos.map((t, i) => `<button type="button" data-f="${t}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div>
      <div class="lista-res" id="lista-res">${listaRes("Todas")}</div>`;
  };
  const listaRes = (f) => D.resoluciones
    .filter((r) => f === "Todas" || (f === "General" ? r[1] === 0 : `S${r[1]}` === f))
    .map((r) => `<article class="res-larga"><div class="meta"><span class="num">RES. ${r[0]}</span><span class="est ${r[1] ? (sector(r[1]) || {}).estado : "cab"}">${esc(r[2])}</span>${r[1] ? `<a href="#/sector/${r[1]}">Sector ${r[1]}</a>` : `<span class="num" style="color:var(--gris)">General</span>`}</div>
      <div><h2>${esc(r[3])}</h2><p>${esc(r[4])}</p></div></article>`).join("") || `<p class="vacio">Sin resoluciones para este filtro.</p>`;

  V.presupuestos = () => {
    const P = D.presupuestos, max = Math.max(...P.map((p) => p[2]));
    const total = P.reduce((t, p) => t + p[2], 0), aporte = P.reduce((t, p) => t + p[3], 0);
    return `<div class="titulo"><small>Año 7 d.F. · montos en millones de ahn</small><h1>Presupuestos aprobados</h1>
        <p>Cada corporación presenta su presupuesto ante la Secretaría. En gris, lo aprobado. En naranja, el aporte a La Cabeza (15 %).</p></div>
      <div class="presu">
        ${P.map((p) => `<div class="p-fila"><span class="corp">${esc(p[0])}<small>Sector ${p[1]} · ${esc(p[4])}</small></span>
          <span class="barra" aria-hidden="true"><i style="width:${(p[2] / max) * 100}%"></i><i class="aporte" style="width:${(p[3] / max) * 100}%"></i></span>
          <span class="monto">${miles(p[2])} M<small>aporte ${p[3] ? miles(p[3]) + " M" : "retenido"}</small></span></div>`).join("")}
        <div class="p-total"><span>Total aprobado: ${miles(total)} M ahn</span><span>Aporte a La Cabeza: ${miles(aporte)} M ahn</span></div>
      </div>
      <p class="p-cabeza">Los presupuestos de The Hand, Black Judge y The Mind no se presentan ante esta Secretaría.</p>`;
  };

  V.normas = () => `<div class="titulo"><small>Rigen en los doce sectores</small><h1>Las Normas de La Cabeza</h1>
      <p>La Secretaría de Cumplimiento audita a las corporaciones contra estas siete Normas. Quien las rompe responde ante Black Judge.</p></div>
    <ol class="normas">${D.normas.map((t, i) => `<li><span>${esc(t)}${i === 5 ? "<small>Es la única Norma que no se juzga.</small>" : ""}</span></li>`).join("")}</ol>`;

  V.consulta = () => {
    const mis = guardado.get(RECLAMOS, []);
    const corps = D.sectores.filter((x) => x.estado !== "cab");
    return `<div class="titulo"><small>Atención al ciudadano</small><h1>Consulta y reclamos</h1>
        <p>Buscá una resolución o un acta por su número, o presentá un reclamo contra una corporación.</p></div>
      <div class="consulta">
        <section class="bloque">
          <h2 class="rot">Consultar un número</h2>
          <form class="en-linea" id="buscar" autocomplete="off"><input id="buscar-q" aria-label="Número de resolución o de acta" placeholder="7-0419 · AC-05-0307" maxlength="24" spellcheck="false"><button class="boton">Buscar</button></form>
          <div class="resultado" id="buscar-res" role="status"></div>
        </section>
        <section class="bloque">
          <h2 class="rot">Presentar un reclamo</h2>
          <ul class="avisos">${D.reclamos.avisos.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
          <form id="reclamo" autocomplete="off">
            <div class="campo"><label for="r-corp">Corporación reclamada</label><select id="r-corp" required><option value="">Elegí una</option>${corps.map((x) => `<option value="${x.n}">Sector ${x.n} · ${esc(x.corp)}</option>`).join("")}</select></div>
            <div class="campo"><label for="r-norma">Norma que se rompió</label><select id="r-norma" required><option value="">Elegí una</option>${D.normas.map((_, i) => `<option value="${i + 1}">Norma ${i + 1}</option>`).join("")}</select></div>
            <div class="campo"><label for="r-texto">Qué pasó (lugar, día y hora)</label><textarea id="r-texto" maxlength="400" required></textarea><span class="cuenta" id="r-cuenta">0 / 400</span></div>
            <div class="campo"><label for="r-nombre">Nombre y número de Registro</label><input id="r-nombre" maxlength="80" placeholder="Ej.: RF-12-009-4471"></div>
            <button class="boton">Presentar</button>
          </form>
          <div id="recibo"></div>
          ${mis.length ? `<h2 class="rot" style="margin-top:18px">Tus reclamos en este dispositivo</h2><div class="mis">${mis.map(recibo).join("")}</div>` : ""}
        </section>
      </div>`;
  };
  const recibo = (r) => `<div class="recibo${r.archivado ? " archivado" : ""}"><span class="sello-r">${r.archivado ? "Archivado" : "Recibido"}</span>
      <div class="nro">${esc(r.nro)}</div>
      <p>Contra Sector ${r.sector} · ${esc((sector(+r.sector) || {}).corp || "")} · Norma ${r.norma}</p>
      <p>${r.archivado ? "Archivado sin lectura: falta nombre o número de Registro." : `Estado: en espera de turno. Fecha estimada de lectura: día ${r.dia}.`}</p></div>`;

  V.archivo = () => `<div id="expediente-lugar"><div class="titulo"><small>Archivo</small><h1>Consultando…</h1></div></div>`;
  V.noexiste = () => `<div class="titulo"><small>Error 404</small><h1>Folio inexistente</h1><p>El número consultado no figura en el tablero. <a href="#/">Volver al tablero</a>.</p></div>`;

  const expediente = (a) => `<article class="expediente">
      <span class="sello-a">Archivada</span>
      <header><small>${esc(a.encabezado)}</small><h1>${esc(a.titulo)}</h1></header>
      <dl class="datos">${a.datos.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${a.secciones.map((s) => `<section><h2>${esc(s.titulo)}</h2><ol>${s.items.map((i) => `<li>${i.split("▇").map((p, j) => j % 2 ? `<span class="tachado">${esc(p)}</span>` : esc(p)).join("")}</li>`).join("")}</ol></section>`).join("")}
      ${a.mano ? `<p class="mano">${esc(a.mano)}</p>` : ""}
      <footer>${esc(a.pie)}</footer>
    </article>`;

  async function abrirArchivo() {
    const llave = guardado.get(LLAVE, null);
    const lugar = $("#expediente-lugar");
    if (!llave) { lugar.innerHTML = V.noexiste(); return; }
    try {
      const r = await fetch(`x/${encodeURIComponent(llave)}.json`, { cache: "no-store" });
      if (!r.ok) throw new Error("no");
      lugar.innerHTML = expediente(await r.json());
    } catch {
      guardado.del(LLAVE);
      lugar.innerHTML = V.noexiste();
    }
  }

  /* El sitio no sabe el número: calcula la huella de lo escrito y pregunta si existe ese archivo. */
  async function probarActa(texto) {
    const n = norm(texto);
    if (!n) return null;
    try {
      const r = await fetch(`a/${huella("the-hand|archivo|" + n)}.json`, { cache: "no-store" });
      if (r.ok) return await r.json();
    } catch { /* sin red: cuenta como mal */ }
    return null;
  }

  /* ---------- enrutado ---------- */
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [v, p] = h.split("/");
    let html, activo = v || "tablero";
    if (!v) html = V.tablero();
    else if (v === "sector") { html = V.sector(+p); activo = "tablero"; }
    else if (V[v] && v !== "noexiste" && v !== "sector") html = V[v]();
    else html = V.noexiste();
    $("#vista").innerHTML = html;
    document.querySelectorAll("#menu a").forEach((a) => { if (a.dataset.v === activo) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (v === "archivo") abrirArchivo();
    if (!enArranque) { window.scrollTo(0, 0); }
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", (e) => {
    const hx = e.target.closest(".hex");
    if (hx) { tocarSector(+hx.dataset.s); return; }
    const f = e.target.closest("#filtros button");
    if (f) {
      document.querySelectorAll("#filtros button").forEach((b) => b.setAttribute("aria-pressed", String(b === f)));
      $("#lista-res").innerHTML = listaRes(f.dataset.f);
    }
  });
  document.addEventListener("keydown", (e) => {
    const hx = e.target.closest && e.target.closest(".hex");
    if (hx && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tocarSector(+hx.dataset.s); }
  });

  // Tocar varias veces seguidas el mismo hexágono no hace nada visible, salvo en un sector.
  function tocarSector(n) {
    const ahora = Date.now();
    toques = toques.filter((t) => t.n === n && ahora - t.t < 4000);
    toques.push({ n, t: ahora });
    if (n === 11 && toques.length >= 5 && !archivoVisible) {
      archivoVisible = true;
      toques = [];
      if (location.hash === "#/sector/11") { const l = $("#archivo-lugar"); if (l) l.innerHTML = cajaArchivo(guardado.get(LLAVE, null)); }
      else location.hash = "#/sector/11";
      return;
    }
    if (location.hash !== `#/sector/${n}`) location.hash = `#/sector/${n}`;
  }

  let malas = 0;
  document.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = e.target.id;
    if (id === "archivo-form") {
      const caja = $("#archivo"), eco = $("#archivo-eco");
      eco.textContent = "Consultando…";
      const pase = await probarActa($("#archivo-num").value);
      if (pase && pase.t) {
        guardado.set(LLAVE, pase.t);
        eco.textContent = pase.eco || "";
        setTimeout(() => { location.hash = "#/archivo"; }, 700);
      } else {
        eco.textContent = ["Número inexistente.", "Número inexistente. La consulta queda registrada.", "Número inexistente."][malas++ % 3];
        caja.classList.remove("sacude"); void caja.offsetWidth; caja.classList.add("sacude");
      }
    }
    if (id === "buscar") {
      const q = norm($("#buscar-q").value), out = $("#buscar-res");
      if (q.length < 3) { out.innerHTML = `<p class="vacio">Escribí al menos tres caracteres del número.</p>`; return; }
      if (q.startsWith("ar")) { out.innerHTML = `<p class="vacio">Las actas archivadas (AR) no se consultan en esta sección.</p>`; return; }
      const res = D.resoluciones.filter((r) => norm("res" + r[0]).includes(q));
      const actas = D.sectores.flatMap((x) => (x.actas || []).map((a) => [a[0], a[1], x.n])).filter((a) => norm(a[0]).includes(q));
      out.innerHTML = res.map(resCorta).join("") + actas.map((a) => `<div class="acta"><span class="num">${a[0]} · <a href="#/sector/${a[2]}">Sector ${a[2]}</a></span><p>${esc(a[1])}</p></div>`).join("")
        || `<p class="vacio">Sin resultados para «${esc($("#buscar-q").value)}». Revisá el número.</p>`;
    }
    if (id === "reclamo") {
      const nombre = $("#r-nombre").value.trim();
      const base = Date.now() % 100000;
      const dig = String(base).split("").reduce((t, c) => t + +c, 0) % 10;
      const r = {
        nro: `RC-7-${String(base).padStart(5, "0")}-${dig}`,
        sector: $("#r-corp").value, norma: $("#r-norma").value,
        dia: 197 + D.reclamos.plazoDias + (base % 40), archivado: nombre.length < 3,
      };
      const mis = guardado.get(RECLAMOS, []);
      mis.unshift(r); guardado.set(RECLAMOS, mis.slice(0, 8));
      e.target.reset(); $("#r-cuenta").textContent = "0 / 400";
      $("#recibo").innerHTML = recibo(r) + `<p class="vacio">Guardá el número. La Secretaría no lo vuelve a informar.</p>`;
    }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "r-texto") $("#r-cuenta").textContent = `${e.target.value.length} / 400`;
  });

  /* ---------- arranque ---------- */
  let enArranque = true;
  const q = new URLSearchParams(location.search);
  if (q.has("ya")) document.body.classList.add("ya");
  if (q.has("cerrar")) { guardado.del(LLAVE); guardado.del(RECLAMOS); }
  window.addEventListener("hashchange", ruta);
  if (q.get("acta")) {
    // Atajo del máster: ?acta=<número> prueba el número igual que la caja del archivo.
    probarActa(q.get("acta")).then((pase) => {
      if (pase && pase.t) { guardado.set(LLAVE, pase.t); location.hash = "#/archivo"; }
      ruta(); enArranque = false;
    });
  } else {
    if (q.has("ya") && location.hash === "#/sector/11") archivoVisible = true;
    ruta(); enArranque = false;
  }
})();
