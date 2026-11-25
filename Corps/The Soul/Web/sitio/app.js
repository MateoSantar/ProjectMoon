/* The Soul · Catálogo de Preservadores · lógica de la página.
   El contenido sale de catalogo.js. Esta página no conoce ningún número secreto:
   el Libro calcula una huella de lo que se escribe y pregunta si existe ese archivo. */
(() => {
  const S = window.SOUL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const q = new URLSearchParams(location.search);
  const LLAVE = "soul-libro";
  const ahn = (n) => Math.round(n).toLocaleString("es-AR").replace(/,/g, ".");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const modelo = (id) => S.modelos.find((m) => m.id === id);
  const diaTxt = (d) => (d > 365 ? `día ${d - 365} del año 8` : `día ${d}`);

  if (q.has("cerrar")) {
    try { localStorage.removeItem(LLAVE); localStorage.removeItem("soul-encargo"); } catch (e) {}
    history.replaceState(null, "", location.pathname + "#/");
  }

  /* ---------- huella SHA-256 (sirve también en http:// sin crypto.subtle) ---------- */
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
  const normalizar = (t) => String(t).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

  /* ---------- ventanilla: abre, cierra y se calla en la Procesión ---------- */
  const ahora = () => {
    const d = new Date();
    const h = (q.get("hora") || "").match(/^(\d{1,2}):(\d{2})$/);
    const min = h ? +h[1] * 60 + +h[2] : d.getHours() * 60 + d.getMinutes();
    const dia = q.has("dia") ? +q.get("dia") : d.getDay();
    return { min, dia };
  };
  const aMin = (t) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
  function estadoVentanilla() {
    const { min, dia } = ahora();
    const v = S.ventanilla, p = v.procesion;
    const enProcesion = (dia === p.dia && min >= aMin(p.desde)) || (dia === (p.dia + 1) % 7 && min < aMin(p.hasta));
    if (enProcesion) return { clase: "procesion", txt: `Procesión del Silencio · la ventanilla vuelve a las ${p.hasta}` };
    if (min >= aMin(v.abre) && min < aMin(v.cierra)) return { clase: "abierta", txt: `Ventanilla de apoderados abierta · cierra ${v.cierra} · ${v.fila} familias en la fila` };
    return { clase: "cerrada", txt: `Ventanilla cerrada · abre ${v.abre} · la fila ya empezó` };
  }
  function pintarVentanilla() {
    const e = estadoVentanilla();
    const el = $("#ventanilla");
    el.className = "ventanilla " + e.clase;
    el.innerHTML = `<i></i><span>${e.txt}</span>`;
  }

  /* ---------- dibujo del Preservador ---------- */
  let nSvg = 0;
  function preservador(m, { nombre = "", vaho = 0 } = {}) {
    const id = "p" + ++nSvg;
    const nivel = m.niebla;
    return `<svg viewBox="0 0 60 150" aria-hidden="true">
      <defs>
        <linearGradient id="${id}v" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".35" stop-color="#eef4f1" stop-opacity=".4"/><stop offset="1" stop-color="#cfe0d8" stop-opacity=".7"/></linearGradient>
        <radialGradient id="${id}h" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#f6fbf8"/><stop offset="1" stop-color="#dfe9e4" stop-opacity=".2"/></radialGradient>
        <clipPath id="${id}c"><rect x="11" y="22" width="38" height="108" rx="6"/></clipPath>
      </defs>
      <rect x="12" y="6" width="36" height="12" rx="2" fill="${m.tapa}"/>
      <rect x="9" y="16" width="42" height="6" fill="${m.tapa}" opacity=".75"/>
      <rect x="11" y="22" width="38" height="108" rx="6" fill="url(#${id}v)" stroke="#6f9a8a" stroke-width="1.3"/>
      <g clip-path="url(#${id}c)">
        <rect x="11" y="${22 + 108 * (1 - nivel)}" width="38" height="${108 * nivel}" fill="#cfe0d8" opacity=".85"/>
        ${m.empana ? `<ellipse class="vaho-dentro" cx="30" cy="${130 - 54 * nivel}" rx="13" ry="${18 * nivel + 6}" fill="#ffffff" opacity="${vaho * 0.9}"/>` : ""}
        <rect class="vaho" x="11" y="22" width="38" height="108" fill="url(#${id}h)" opacity="${m.empana ? vaho : 0}"/>
      </g>
      <path d="M17 30 v86" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      ${m.id === "catedral" ? `<rect x="10" y="74" width="40" height="7" fill="#c7ccd0"/>` : ""}
      <circle cx="30" cy="112" r="7" fill="${m.sello}" stroke="#c9d1cc" stroke-width=".6"/>
      <rect x="8" y="128" width="44" height="6" rx="1" fill="${m.tapa}"/>
      ${nombre ? `<path d="M48 12 q8 4 6 18" fill="none" stroke="#78837f" stroke-width=".6"/><g transform="translate(36 30) rotate(8)"><rect width="24" height="12" fill="#fbfbf8" stroke="#c9d1cc" stroke-width=".5"/><text x="12" y="8" font-size="4.6" text-anchor="middle" font-family="soul-serif, serif" font-style="italic" fill="#1d2624">${esc(nombre.slice(0, 14))}</text></g>` : ""}
    </svg>`;
  }

  /* ---------- vistas ---------- */
  const folio = (n, t) => `<div class="folio"><span>Pág. ${String(n).padStart(2, "0")} · ${t}</span><span>${S.temporada}</span></div>`;

  function vPortada() {
    const [v, f, c] = S.modelos;
    return `${folio(1, "Catálogo para los sectores")}
      <section class="hero">
        <div><p class="etq">Preservadores de Alma · ${S.temporada}</p>
          <h1 class="titular">Lo que queda de alguien entra en 23,5 cm de vidrio.</h1>
          <p class="bajada">Cada Preservador se sella en la Catedral del Último Aliento, en el Nido del Sector 7. Enviamos por WARP Train con el vidrio envuelto en lana y la cera intacta.</p></div>
        <div class="medidas"><span>Alto</span><b>23,5 cm</b><span>Diámetro</span><b>10,6 cm</b><span>Peso</span><b>640 g vacío</b><span>Vidrio</span><b>soplado en el Nido</b><span>Cierre</span><b>cera blanca, con nombre</b></div>
        <div class="muestra">${`<div class="pieza"><small>${f.codigo}</small>${preservador(f, { nombre: "Ivo M." })}</div>`}<p>Un Preservador sellado guarda calor. Sosténgalo y se empaña desde adentro.</p></div>
      </section>
      <section class="modelos">
        ${S.modelos.map((m, i) => `<a class="modelo${i === 1 ? " destacado" : ""}" href="#/modelo/${m.id}">
          <div class="pieza"><small>${m.codigo}</small>${preservador(m)}</div>
          <div><h3>${m.nombre}</h3><p class="precio">${ahn(m.precio)} <small>ahn</small></p><p>${m.bajada}</p><span class="ver">Ficha técnica →</span></div></a>`).join("")}
      </section>
      <div class="rejilla">
        <section class="bloque"><h2 class="sec">Cómo se sella</h2><ol class="pasos">${S.pasos.map((p) => `<li>${p}</li>`).join("")}</ol>
          <p><a class="btn" href="#/encargo">Simular un encargo</a></p></section>
        <section class="bloque avisos"><h2 class="sec">Avisos de la Oficina</h2>${S.avisos.map((a) => `<article><span class="dia">${diaTxt(a.dia)} · año 7</span><h3>${a.titulo}</h3><p>${a.texto}</p></article>`).join("")}</section>
        <section class="bloque preguntas"><h2 class="sec">Preguntas en la ventanilla</h2>${S.preguntas.map((p) => `<details><summary>${p[0]}</summary><p>${p[1]}</p></details>`).join("")}</section>
        <section class="bloque ancho">${S.testimonios.map((t) => `<p class="cita">«${t[0]}»<small>${t[1]}</small></p>`).join("")}</section>
      </div>`;
  }

  function vModelo(id) {
    const m = modelo(id) || S.modelos[0];
    const n = S.modelos.indexOf(m);
    return `${folio(2 + n, "Ficha técnica · " + m.nombre)}
      <section class="ficha">
        <div class="vitrina" id="vitrina" tabindex="0" role="button" aria-label="Sostener el vidrio">
          <span class="regla"><b>23,5 cm</b></span><span class="codigo">${m.codigo}</span>
          ${preservador(m, { vaho: q.get("vaho") === "1" ? 1 : 0 })}
          <p class="leyenda" id="leyenda">Mantenga apretado el vidrio para sostenerlo.</p>
        </div>
        <div>
          <p class="etq">Modelo ${m.codigo}</p><h1>${m.nombre}</h1>
          <p class="precio">${ahn(m.precio)} <small>ahn</small></p>
          <p class="bajada">${m.bajada}</p>
          <div class="bloque" style="margin-top:18px"><h2 class="sec">Ficha</h2><table class="tabla">${m.ficha.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}<tr><td>Medidas</td><td class="num">23,5 × 10,6 cm</td></tr></table></div>
          <div class="bloque"><h2 class="sec">Incluye</h2><ul class="lista">${m.incluye.map((x) => `<li>${x}</li>`).join("")}</ul>
          <p class="nota-base">${m.nota}</p>
          <p class="otros"><a class="btn" href="#/encargo/${m.id}">Encargar un ${m.nombre}</a><a class="btn claro" href="#/libro">Consultar un asiento</a></p></div>
          <p class="otros tenue">${S.modelos.filter((x) => x !== m).map((x) => `<a href="#/modelo/${x.id}">${x.nombre} · ${ahn(x.precio)} ahn</a>`).join(" · ")}</p>
        </div>
      </section>`;
  }

  // Sostener el vidrio: los sellados se empañan desde adentro; el Votivo no.
  function vitrina(m) {
    const el = $("#vitrina");
    if (!el) return;
    const vaho = $$(".vaho, .vaho-dentro", el);
    const ley = $("#leyenda");
    let nivel = q.get("vaho") === "1" ? 1 : 0, apretado = false, t0 = 0, raf = 0;
    const pintar = () => {
      vaho.forEach((v) => v.setAttribute("opacity", (v.classList.contains("vaho-dentro") ? 0.9 : 1) * (m.empana ? nivel : 0)));
      if (!m.empana && apretado && performance.now() - t0 > 1800) { ley.textContent = "El vidrio sigue frío. No se empaña."; ley.classList.add("vacio"); }
      else if (m.empana && nivel > 0.6) { ley.textContent = "Se empaña desde adentro."; ley.classList.remove("vacio"); }
    };
    const paso = () => {
      nivel = Math.max(0, Math.min(1, nivel + (apretado ? 0.012 : -0.008)));
      pintar();
      if (apretado || nivel > 0) raf = requestAnimationFrame(paso); else { raf = 0; ley.textContent = "Mantenga apretado el vidrio para sostenerlo."; ley.classList.remove("vacio"); }
    };
    const empezar = (e) => { if (e) e.preventDefault(); apretado = true; t0 = performance.now(); ley.textContent = "Sosteniendo…"; if (!raf) raf = requestAnimationFrame(paso); };
    const soltar = () => { apretado = false; };
    el.addEventListener("pointerdown", empezar);
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => el.addEventListener(t, soltar));
    el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !apretado) empezar(e); });
    el.addEventListener("keyup", soltar);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    pintar();
  }

  /* ---------- encargo ---------- */
  const enc = { modelo: "familiar", nombre: "", sellado: "familia", destino: 11, extras: new Set(), protesis: "ninguna", declara: false, presentado: false };
  function vEncargo(id) {
    if (id && modelo(id)) enc.modelo = id;
    const opt = (name, val, txt, sub, on, dis) => `<label class="opcion"><input type="radio" name="${name}" value="${val}"${on ? " checked" : ""}${dis ? " disabled" : ""}><span>${txt}${sub ? `<small>${sub}</small>` : ""}</span></label>`;
    return `${folio(5, "Encargo")}
      <p class="etq" style="margin-top:16px">Simulador de encargo</p>
      <h1 class="titular" style="max-width:18ch">Pida el turno antes de las 72 horas.</h1>
      <section class="encargo">
        <form id="f-encargo" autocomplete="off">
          <fieldset class="paso"><legend>1 · Modelo</legend><div class="opciones">${S.modelos.map((m) => opt("modelo", m.id, m.nombre, ahn(m.precio) + " ahn", m.id === enc.modelo)).join("")}</div></fieldset>
          <fieldset class="paso"><legend>2 · Nombre para la cera</legend>
            <div class="campo"><label for="nombre">Nombre del difunto, como se graba</label><input type="text" id="nombre" maxlength="28" value="${esc(enc.nombre)}" placeholder="Ej.: Aurelio Brandt"><small>Hasta 28 letras. Sin apodos ni grados.</small></div></fieldset>
          <fieldset class="paso"><legend>3 · Sellado</legend><div class="opciones dos" id="op-sellado">
            ${opt("sellado", "familia", "Con la familia presente", "nave lateral, en silencio", enc.sellado === "familia")}
            ${opt("sellado", "apoderado", "Por apoderado", "+ " + ahn(S.apoderado) + " ahn", enc.sellado === "apoderado")}</div>
            <p class="aviso-campo" id="aviso-votivo" hidden>El Votivo se sella por lote, sin familia presente.</p></fieldset>
          <fieldset class="paso"><legend>4 · Destino por WARP Train</legend>
            <div class="campo"><label for="destino">Sector donde se entrega</label><select id="destino">${S.destinos.map((d) => `<option value="${d.sector}"${d.sector === enc.destino ? " selected" : ""}>${d.nombre || "Sector " + d.sector}${d.motivo ? " · sin envío" : d.dias ? ` · ${d.dias} ${d.dias === 1 ? "día" : "días"}` : " · retiro"}</option>`).join("")}</select>
            <small>Sectores 1 a 3: solo por la ventanilla de La Cabeza.</small></div></fieldset>
          <fieldset class="paso"><legend>5 · Agregados</legend><div id="extras">${S.extras.map((x) => `<label class="check"><input type="checkbox" value="${x.id}"${enc.extras.has(x.id) ? " checked" : ""}><span>${x.nombre}</span><span class="num" data-precio="${x.id}"></span></label>`).join("")}</div></fieldset>
          <fieldset class="paso"><legend>6 · Declaración</legend>
            <div class="campo"><span class="lbl">¿El difunto tenía prótesis?</span><div class="opciones">${opt("protesis", "ninguna", "No", "", enc.protesis === "ninguna")}${opt("protesis", "civil", "Civil", "se cubre", enc.protesis === "civil")}${opt("protesis", "combate", "De combate", "se retira", enc.protesis === "combate")}</div></div>
            <label class="check"><input type="checkbox" id="declara"${enc.declara ? " checked" : ""}><span>Declaro que el difunto no era constructo ni forjado sin registro de Black Judge, y que la compra no es para un taller de artífices.</span><span></span></label></fieldset>
        </form>
        <aside class="lado"><div class="comprobante" id="comprobante"></div></aside>
      </section>`;
  }
  function calcular() {
    const m = modelo(enc.modelo);
    const d = S.destinos.find((x) => x.sector === enc.destino);
    const lineas = [[`${m.nombre} (${m.codigo})`, m.precio]];
    if (m.familiaPresente && enc.sellado === "apoderado") lineas.push(["Sellado por apoderado", S.apoderado]);
    S.extras.forEach((x) => { if (enc.extras.has(x.id)) lineas.push([x.nombre, (x.gratisCon || []).includes(m.id) ? 0 : x.precio]); });
    if (enc.protesis === "combate") lineas.push(["Retiro de prótesis de combate", S.retiroProtesis]);
    if (d && !d.motivo && d.costo) lineas.push([`WARP Train al Sector ${d.sector}`, d.costo]);
    const total = lineas.reduce((a, l) => a + l[1], 0);
    const sellado = m.sellado, viaje = d && d.dias ? d.dias : 0;
    return { m, d, lineas, total, sellado, viaje };
  }
  function pintarComprobante() {
    const c = calcular(), el = $("#comprobante");
    $("#aviso-votivo").hidden = c.m.familiaPresente;
    $$("#op-sellado input").forEach((i) => { i.disabled = !c.m.familiaPresente; });
    $$("[data-precio]").forEach((s) => { const x = S.extras.find((e) => e.id === s.dataset.precio); s.textContent = (x.gratisCon || []).includes(c.m.id) ? "incluido" : "+ " + ahn(x.precio); });
    if (c.d && c.d.motivo) {
      el.innerHTML = `<p class="etq">Oficina de Envíos</p><h2>No se despacha</h2><p class="rechazo">${c.d.nombre || "Sector " + c.d.sector}: ${c.d.motivo}</p><p class="tenue">Puede retirar en la Catedral (Sector 7) y llevarlo por su cuenta. La Oficina no responde por el vidrio fuera del tren.</p>`;
      return;
    }
    const nro = "OE-7-" + huella(JSON.stringify([enc.modelo, enc.nombre, enc.destino, [...enc.extras]])).slice(0, 5).toUpperCase();
    const cond = [];
    cond.push("El difunto llega a la Catedral antes de las 72 horas.");
    if (!c.m.familiaPresente) cond.push("Sellado por lote. Sin asiento en el Libro: el número de lote va en la base.");
    else if (enc.sellado === "apoderado") cond.push("Firma el apoderado. La familia no entra a la nave.");
    else cond.push("La familia espera en la nave lateral. No se habla durante el sellado.");
    if (enc.protesis === "civil") cond.push("La prótesis civil se cubre con tela blanca durante el sellado.");
    if (enc.protesis === "combate") cond.push("La prótesis de combate se retira antes del sellado y se devuelve en caja aparte.");
    if (c.d.sector === 11) cond.push("Se retira en el Mercado del Canal, puesto 31, con este número y un documento.");
    else if (c.d.sector === 7) cond.push("Se retira en la ventanilla 2 de la Catedral.");
    else cond.push(`Entrega: ${c.d.punto}`);
    const v = estadoVentanilla();
    if (v.clase !== "abierta") cond.push(v.clase === "procesion" ? "Hay Procesión del Silencio: el turno corre desde la última campana." : "La ventanilla está cerrada: el turno corre desde la apertura.");
    const sello = `<svg class="lacre" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#b3322b"/><circle cx="30" cy="30" r="21" fill="none" stroke="#ffffff55"/><path d="M30 15c4 7 9 9 9 17a9 9 0 0 1-18 0c0-4 3-6 4-8 0 4 1 5 3 5-1-5 0-10 2-14z" fill="#ffffffcc"/></svg>`;
    el.innerHTML = `${enc.presentado ? sello : ""}<p class="etq">Comprobante de encargo</p><h2>${c.m.nombre} · ${c.d.sector === 7 ? "retiro en el Nido" : "Sector " + c.d.sector}</h2><span class="nro">${nro}</span>
      <div class="grabado">${enc.nombre ? esc(enc.nombre) : "<span class='tenue'>— nombre para la cera —</span>"}</div>
      <dl><dt>Turno</dt><dd>${diaTxt(S.hoy + 1)}</dd><dt>Sellado</dt><dd>${c.sellado} días · ${diaTxt(S.hoy + 1 + c.sellado)}</dd><dt>Entrega</dt><dd>${diaTxt(S.hoy + 1 + c.sellado + c.viaje)}</dd></dl>
      <dl>${c.lineas.map((l) => `<dt>${l[0]}</dt><dd>${l[1] ? ahn(l[1]) : "incluido"}</dd>`).join("")}</dl>
      <div class="total"><span>Total</span><span>${ahn(c.total)} ahn</span></div>
      <ul class="condiciones">${cond.map((x) => `<li>· ${x}</li>`).join("")}</ul>
      <p style="margin:16px 0 0"><button type="button" class="btn" id="presentar"${!enc.declara || !enc.nombre.trim() || enc.presentado ? " disabled" : ""}>${enc.presentado ? "Presentado en ventanilla" : "Presentar en ventanilla"}</button></p>
      ${!enc.declara ? `<p class="aviso-campo">Falta la declaración del paso 6.</p>` : !enc.nombre.trim() ? `<p class="aviso-campo">Falta el nombre para la cera.</p>` : ""}`;
    $("#presentar").addEventListener("click", () => { enc.presentado = true; pintarComprobante(); });
  }
  function encargo() {
    const f = $("#f-encargo");
    if (!f) return;
    f.addEventListener("input", (e) => {
      const t = e.target;
      if (t.name === "modelo") { enc.modelo = t.value; if (!modelo(t.value).familiaPresente) enc.sellado = "familia"; }
      if (t.name === "sellado") enc.sellado = t.value;
      if (t.name === "protesis") enc.protesis = t.value;
      if (t.id === "nombre") enc.nombre = t.value;
      if (t.id === "destino") enc.destino = +t.value;
      if (t.id === "declara") enc.declara = t.checked;
      if (t.closest("#extras")) t.checked ? enc.extras.add(t.value) : enc.extras.delete(t.value);
      enc.presentado = false;
      pintarComprobante();
    });
    f.addEventListener("submit", (e) => e.preventDefault());
    pintarComprobante();
  }

  /* ---------- envíos: mapa de sectores (espiral de hexágonos) ---------- */
  const POS = { 1: [0, 0], 2: [-1, 0], 3: [0, -1], 4: [1, -1], 5: [1, 0], 6: [0, 1], 7: [-1, 1], 8: [-1, -1], 9: [0, -2], 10: [1, -2], 11: [2, -2], 12: [2, -1] };
  function mapa() {
    const s = 34, r3 = Math.sqrt(3);
    const xy = (n) => { const [qq, rr] = POS[n]; return [s * r3 * (qq + rr / 2), s * 1.5 * rr]; };
    const hex = (x, y) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return `${(x + (s - 1.5) * Math.cos(a)).toFixed(1)},${(y + (s - 1.5) * Math.sin(a)).toFixed(1)}`; }).join(" ");
    const [ox, oy] = xy(7);
    let rutas = "", celdas = "", textos = "";
    for (let n = 1; n <= 12; n++) {
      const [x, y] = xy(n);
      const d = S.destinos.find((k) => k.sector === n);
      const clase = n === 7 ? "origen" : n <= 3 ? "cabeza" : d && d.motivo ? "no" : "si";
      const fill = { origen: "#2f4a42", cabeza: "url(#rayado)", no: "#fbfbf8", si: "#e7efea" }[clase];
      const txt = clase === "origen" ? "#f3f4f0" : clase === "no" ? "#b3322b" : "#1d2624";
      celdas += `<polygon points="${hex(x, y)}" fill="${fill}" fill-opacity=".82" stroke="${clase === "no" ? "#b3322b" : "#78837f"}" stroke-width="1"/>`;
      textos += `<text x="${x}" y="${y + 2}" text-anchor="middle" font-family="soul-mono, monospace" font-size="15" fill="${txt}">${n}</text>
        ${d && d.dias ? `<text x="${x}" y="${y + 16}" text-anchor="middle" font-family="soul-mono, monospace" font-size="8.5" fill="#3e4a47">${d.dias} d</text>` : ""}
        ${clase === "no" ? `<text x="${x}" y="${y + 16}" text-anchor="middle" font-family="soul-mono, monospace" font-size="8.5" fill="#b3322b">no</text>` : ""}
        ${clase === "origen" ? `<text x="${x}" y="${y + 16}" text-anchor="middle" font-family="soul-mono, monospace" font-size="8" fill="#d5e4dd">Nido</text>` : ""}`;
      if (clase === "si") rutas += `<path d="M${ox} ${oy - 17} Q${(ox + x) / 2 + (y - oy) * 0.12} ${(oy + y) / 2 - (x - ox) * 0.12} ${x} ${y}" fill="none" stroke="#6f9a8a" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    }
    return `<svg viewBox="-150 -150 300 245" role="img" aria-label="Mapa de sectores y rutas del WARP Train desde el Sector 7">
      <defs><pattern id="rayado" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#f3f4f0"/><path d="M0 0v5" stroke="#c9d1cc" stroke-width="2"/></pattern></defs>
      <rect x="-150" y="-150" width="300" height="245" fill="#fbfbf8"/>
      <text x="-142" y="-136" font-family="soul-mono, monospace" font-size="8" fill="#b3322b" letter-spacing="1">LAS AFUERAS · SIN ENVÍO</text>
      <text x="142" y="88" text-anchor="end" font-family="soul-mono, monospace" font-size="8" fill="#b3322b" letter-spacing="1">LAS AFUERAS</text>
      ${rutas}${celdas}${textos}
      <circle cx="${ox}" cy="${oy - 17}" r="3.5" fill="#b3322b"/>
    </svg>`;
  }
  function vEnvios() {
    return `${folio(6, "Envíos por WARP Train")}
      <section class="envios">
        <div><p class="etq">Desde la estación del Sector 7</p><h1 class="titular" style="font-size:clamp(32px,6.5vw,60px)">El vidrio viaja en lana, de pie y con la cera hacia arriba.</h1>
          <figure class="mapa" style="margin:18px 0 0">${mapa()}<figcaption>Rayado: Sectores 1 a 3, despacho por la ventanilla de La Cabeza. Rojo: sin envío.</figcaption></figure></div>
        <div><h2 class="sec" style="margin-top:6px">Rutas y recargos</h2>
          ${S.destinos.map((d) => `<div class="ruta${d.motivo ? " no" : ""}"><b>${d.sector || "—"}</b><p>${d.nombre || "Sector " + d.sector}<small>${d.motivo || d.punto}</small></p><span class="num">${d.motivo ? "sin envío" : d.dias ? `${d.dias} ${d.dias === 1 ? "día" : "días"} · ${ahn(d.costo)} ahn` : "retiro"}</span></div>`).join("")}
          <p class="nota-base">Si la cera llega rota, no lo abra ni lo recomponga. Devuélvalo en el mismo tren y se repone sin cargo.</p></div>
      </section>`;
  }

  /* ---------- recompra ---------- */
  const rec = { modelo: "familiar", sello: "nido", estado: "intacto", anios: 2, empana: "si" };
  function vRecompra() {
    const R = S.recompra;
    const opt = (name, val, txt, on) => `<label class="opcion"><input type="radio" name="${name}" value="${val}"${on ? " checked" : ""}><span>${txt}</span></label>`;
    return `${folio(7, "Recompra de alientos")}
      <section class="recompra">
        <form id="f-recompra">
          <p class="etq">Tasación previa</p><h1 class="titular" style="font-size:clamp(32px,6.5vw,60px)">The Soul compra Preservadores sellados.</h1>
          <p class="bajada">Se paga por el estado del vidrio, la edad del sello y la procedencia. La tasación final es en la ventanilla 3, con el vidrio en la mano.</p>
          <fieldset class="paso" style="margin-top:18px"><legend>Modelo</legend><div class="opciones">${S.modelos.map((m) => opt("modelo", m.id, m.nombre, m.id === rec.modelo)).join("")}</div></fieldset>
          <fieldset class="paso"><legend>Sello</legend><div class="opciones">${R.sello.map((s) => opt("sello", s[0], s[1], s[0] === rec.sello)).join("")}</div></fieldset>
          <fieldset class="paso"><legend>Vidrio</legend><div class="opciones">${R.estado.map((s) => opt("estado", s[0], s[1], s[0] === rec.estado)).join("")}</div></fieldset>
          <fieldset class="paso"><legend>Años desde el sellado: <span id="anios-v">${rec.anios}</span></legend><input class="rango" type="range" id="anios" min="0" max="7" value="${rec.anios}"></fieldset>
          <fieldset class="paso"><legend>Sosténgalo un minuto. ¿Se empaña?</legend><div class="opciones">${opt("empana", "si", "Sí", rec.empana === "si")}${opt("empana", "no", "No", rec.empana === "no")}${opt("empana", "nose", "No sé", rec.empana === "nose")}</div></fieldset>
        </form>
        <aside class="lado"><div class="oferta" id="oferta"></div></aside>
      </section>`;
  }
  function pintarOferta() {
    const R = S.recompra, el = $("#oferta");
    const m = modelo(rec.modelo);
    const tabla = `<table class="tabla interes"><tr><td colspan="2" style="color:#d5e4dd!important;font:12px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.08em">Alientos de interés · se pagan aparte</td></tr>${R.interes.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
    if (rec.empana === "no") {
      el.className = "oferta rechazo";
      el.innerHTML = `<p class="etq">Tasación previa</p><p class="monto">Un vidrio que no se empaña no se recompra.</p><p>Llévelo a la ventanilla 3 sin abrirlo. Se cambia por un Familiar sin preguntas.</p>${tabla}`;
      return;
    }
    el.className = "oferta";
    const f = R.sello.find((s) => s[0] === rec.sello)[2] * R.estado.find((s) => s[0] === rec.estado)[2] * Math.max(0.5, 1 - 0.05 * rec.anios);
    const monto = Math.round((m.precio * f) / 500) * 500;
    el.innerHTML = `<p class="etq">Tasación previa · ${m.nombre}</p><p class="monto">${ahn(monto)} ahn</p>
      <p class="tenue">${Math.round(f * 100)} % del precio de lista. Pago en la ventanilla 3, en efectivo o en crédito de la Catedral.</p>
      ${rec.empana === "nose" ? `<p>Antes de venir, sosténgalo un minuto entre las manos. Si no se empaña, avise en la ventanilla.</p>` : ""}
      ${rec.sello === "sin" ? `<p>Sin sello la Catedral no garantiza el contenido. Se tasa en persona.</p>` : ""}${tabla}`;
  }
  function recompra() {
    const f = $("#f-recompra");
    if (!f) return;
    f.addEventListener("input", (e) => {
      const t = e.target;
      if (t.type === "radio") rec[t.name] = t.value;
      if (t.id === "anios") { rec.anios = +t.value; $("#anios-v").textContent = t.value; }
      pintarOferta();
    });
    pintarOferta();
  }

  /* ---------- Libro de la Catedral ---------- */
  function vLibro() {
    return `${folio(8, "Libro de la Catedral")}
      <section class="libro">
        <div><p class="etq">Consulta de asientos</p><h1 class="titular" style="font-size:clamp(32px,6.5vw,60px)">Cada aliento sellado tiene un renglón.</h1>
          <p class="bajada">El número va grabado en la base del vidrio. Se lee con el Preservador boca abajo, de izquierda a derecha. Los Votivos llevan número de lote.</p>
          <form class="consulta" id="f-libro" autocomplete="off" style="margin-top:18px"><input id="asiento" inputmode="text" placeholder="7-112-0583" aria-label="Número de asiento o de lote"><button class="btn" type="submit">Consultar</button></form>
          <div class="respuesta" id="respuesta" aria-live="polite"></div></div>
        <div><h2 class="sec">Asientos recientes</h2><div class="renglones">${S.libro.map((a) => `<div class="renglon"><span class="a">${a.asiento}</span><span class="n">${a.nombre}</span><span class="m">${a.modelo}</span></div>`).join("")}</div>
          <p class="nota-base">El Libro se copia a mano cada noche. Un asiento no se borra: se tacha y se firma al margen.</p></div>
      </section>`;
  }
  async function consultar(texto) {
    const r = $("#respuesta"), n = normalizar(texto);
    if (!n) { r.innerHTML = ""; return; }
    const pub = S.libro.find((a) => normalizar(a.asiento) === n);
    if (pub) {
      r.innerHTML = `<article class="asiento"><span class="nro">Asiento ${pub.asiento} · ${diaTxt(pub.dia)}</span><h3>${pub.nombre}</h3><p>${pub.modelo}. ${pub.nota}</p></article>`;
      return;
    }
    r.innerHTML = `<p class="tenue mono">Buscando en el Libro…</p>`;
    let pase = null;
    try {
      const resp = await fetch(`libro/${huella("the-soul|libro|" + n)}.json`, { cache: "no-store" });
      if (resp.ok) pase = await resp.json();
    } catch (e) { /* sin red: cuenta como no encontrado */ }
    if (pase && pase.t) {
      try { localStorage.setItem(LLAVE, pase.t); } catch (e) {}
      sessionStorage.setItem("soul-eco", pase.eco || "");
      location.hash = "#/lote";
      return;
    }
    if (/^(l|lote)?7(03|04)\d\d$/.test(n)) r.innerHTML = `<p class="no">Lote de la serie de otoño. Retirado de venta. Cambio sin cargo en la ventanilla 3.</p>`;
    else if (/^(l|lote)\d+$/.test(n) || /^\d{5}$/.test(n)) r.innerHTML = `<p class="no">Sin registro de ese lote.</p>`;
    else r.innerHTML = `<p class="no">Sin asiento en el Libro. Revise la base con el vidrio boca abajo.</p>`;
  }
  function libro() {
    const f = $("#f-libro");
    if (!f) return;
    f.addEventListener("submit", (e) => { e.preventDefault(); consultar($("#asiento").value); });
    $$(".renglon").forEach((el) => el.addEventListener("click", () => { $("#asiento").value = $(".a", el).textContent; consultar($("#asiento").value); }));
    if (q.has("lote")) { $("#asiento").value = q.get("lote"); consultar(q.get("lote")); }
  }

  /* ---------- hoja de control (solo con la llave) ---------- */
  async function lote() {
    const v = $("#vista");
    let llave = null;
    try { llave = localStorage.getItem(LLAVE); } catch (e) {}
    if (!llave) { location.hash = "#/libro"; return; }
    let c = null;
    try { const r = await fetch(`c/${llave}.json`, { cache: "no-store" }); if (r.ok) c = await r.json(); } catch (e) {}
    if (!c) { try { localStorage.removeItem(LLAVE); } catch (e) {} location.hash = "#/libro"; return; }
    const eco = sessionStorage.getItem("soul-eco");
    sessionStorage.removeItem("soul-eco");
    v.innerHTML = `${folio(0, c.folio)}
      <section class="interno">
        ${eco ? `<p class="eco">${esc(eco)}</p>` : ""}
        <span class="sello-int">${esc(c.sello)}</span>
        <h2>${esc(c.titulo)}</h2>
        <dl>${c.datos.map((d) => `<dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd>`).join("")}</dl>
        <p class="tenue">${esc(c.medicion.titulo)}</p>
        <div class="medicion" aria-label="${esc(c.medicion.titulo)}">${Array.from({ length: 30 }, () => "<i></i>").join("")}</div>
        <p style="margin:0 0 14px">${esc(c.medicion.pie)}</p>
        <table>${c.despacho.map((d) => `<tr><td>${esc(d[0])}</td><td>${esc(d[1])}</td></tr>`).join("")}</table>
        ${c.notas.map((x) => `<p>${x.tachado ? `<span class="tachado">${esc(x.texto)}</span>` : esc(x.texto)}</p>`).join("")}
        <p class="mano">${esc(c.mano)}</p>
      </section>`;
    marcarMenu();
  }

  /* ---------- enrutado ---------- */
  function marcarMenu() {
    const [r] = location.hash.replace(/^#\/?/, "").split("/");
    $$("#menu a").forEach((a) => { if (a.dataset.r === r || (r === "modelo" && a.dataset.r === "")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    let tiene = false;
    try { tiene = !!localStorage.getItem(LLAVE); } catch (e) {}
    let s = $("#menu a.secreto");
    if (tiene && !s) { s = document.createElement("a"); s.className = "secreto"; s.href = "#/lote"; s.dataset.r = "lote"; s.textContent = "Control"; $("#menu").append(s); $("#menu").style.gridTemplateColumns = "repeat(6, minmax(0,1fr))"; }
    if (s) s.toggleAttribute("aria-current", r === "lote");
  }
  function ruta() {
    const [r, a] = location.hash.replace(/^#\/?/, "").split("/");
    const v = $("#vista");
    if (r === "lote") { v.innerHTML = `<p class="folio">Abriendo…</p>`; lote(); return; }
    v.innerHTML = r === "modelo" ? vModelo(a) : r === "encargo" ? vEncargo(a) : r === "envios" ? vEnvios() : r === "recompra" ? vRecompra() : r === "libro" ? vLibro() : vPortada();
    if (r === "modelo") vitrina(modelo(a) || S.modelos[0]);
    if (r === "encargo") encargo();
    if (r === "recompra") recompra();
    if (r === "libro") libro();
    marcarMenu();
    if (!q.has("ya")) window.scrollTo(0, 0);
  }

  $("#lema").textContent = S.lema;
  $("#normas").innerHTML = S.normas.map((n) => `<li>${n}</li>`).join("");
  $("#legal").textContent = `${S.oficina} · ${S.registro}`;
  pintarVentanilla();
  setInterval(pintarVentanilla, 30000);
  window.addEventListener("hashchange", ruta);
  ruta();
})();
