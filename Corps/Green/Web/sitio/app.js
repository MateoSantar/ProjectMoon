(() => {
  "use strict";
  const D = window.GREEN;
  const $ = (s, r = document) => r.querySelector(s);
  const params = new URLSearchParams(location.search);

  /* ---------- utilidades ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normal = (t) => String(t).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const clase = (t) => "e-" + normal(t).replace(/ /g, "-");
  const dos = (n) => String(n).padStart(2, "0");
  const hhmm = (t) => { const d = new Date(t); return `${dos(d.getHours())}:${dos(d.getMinutes())}`; };
  const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

  // ?ya: todo dibujado de una, sin animaciones (capturas)
  if (params.has("ya")) document.body.classList.add("ya");

  /* Correcciones a fibrón: {{oficial|corrección}} o {{|nota}} */
  let nFib = 0;
  const fib = (t) => esc(t).replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_, a, b) => {
    const d = `style="--d:${(0.5 + nFib++ * 0.45).toFixed(2)}s"`;
    if (!a) return `<span class="corr sola" ${d}><ins>${b}</ins></span>`;
    return `<span class="corr" ${d}><del>${a}</del>${b ? `<ins>${b}</ins>` : ""}</span>`;
  });

  /* ---------- la llave del archivo de memos ---------- */
  const CLAVE = "green-memos";
  const llaveValida = (v) => typeof v === "string" && /^[0-9a-f]{24}$/.test(v);
  if (params.has("cerrar")) guardar(CLAVE, null);
  if (llaveValida(params.get("pase"))) guardar(CLAVE, params.get("pase"));
  const llave = () => { const v = leer(CLAVE); return llaveValida(v) ? v : null; };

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

  /* ---------- organigrama vivo ----------
     Sale del reloj: cada RITMO ms hay un cambio, decidido por el número de cambio.
     Así todos los teléfonos de la mesa ven el mismo organigrama a la misma hora. */
  const RITMO = Math.max(5, +params.get("ritmo") || D.sede.ritmo) * 1000;
  const azar = (a, b) => {
    let x = (Math.imul(a, 2654435761) ^ Math.imul(b + 1, 40503)) >>> 0;
    x ^= x >>> 15; x = Math.imul(x, 2246822507) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489909) >>> 0; x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  };
  const inicioDia = (t) => { const d = new Date(t); d.setHours(6, 0, 0, 0); if (d.getTime() > t) d.setDate(d.getDate() - 1); return d.getTime(); };

  function organigrama(t) {
    const P = D.puestos.map((p) => ({ ...p, antes: [], cuando: null }));
    const movibles = P.map((_, i) => i).filter((i) => !P[i].fijo);
    const sinPresi = movibles.filter((i) => !P[i].presi);
    const k0 = Math.floor(inicioDia(t) / RITMO), k1 = Math.floor(t / RITMO);
    const cambios = [];
    for (let k = k0 + 1; k <= k1; k++) {
      let i = movibles[Math.floor(azar(k, 1) * movibles.length)];
      if (P[i].presi && azar(k, 2) > 0.3) i = sinPresi[Math.floor(azar(k, 3) * sinPresi.length)];
      const p = P[i];
      let nuevo = D.aspirantes[Math.floor(azar(k, 4) * D.aspirantes.length)];
      if (nuevo === p.titular) nuevo = D.aspirantes[(D.aspirantes.indexOf(nuevo) + 1) % D.aspirantes.length];
      if (/memos/i.test(p.cargo) && azar(k, 5) < 0.6) nuevo = "";
      if (!nuevo && !p.titular) continue;
      const motivo = nuevo ? D.motivos[Math.floor(azar(k, 6) * D.motivos.length)] : "nadie lo quiso";
      cambios.push({ t: k * RITMO, cargo: p.cargo, antes: p.titular, nuevo, motivo, i });
      if (p.titular) p.antes.push(p.titular);
      p.titular = nuevo; p.cuando = k * RITMO;
    }
    return { P, cambios, k: k1 };
  }

  /* ---------- piezas ---------- */
  const rot = (titulo, extra = "") => `<div class="rot"><h2>${titulo}</h2>${extra ? `<span>${extra}</span>` : ""}</div>`;
  const etiqueta = (t) => `<span class="etiqueta ${clase(t)}">${esc(t)}</span>`;
  const haceCuanto = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "recién" : m < 60 ? `hace ${m} min` : `a las ${hhmm(t)}`; };

  function puestoHTML(p, recien) {
    const vacante = !p.titular;
    const cls = ["puesto", p.presi ? "presi" : "", vacante ? "vacante" : "", p.tapado ? "tapado" : "", recien ? "recien" : ""].join(" ");
    const nombreCargo = p.tapado ? `${esc(p.cargo)} <span class="cinta">${esc(p.tapado)}</span> ${esc(p.cola || "")}` : esc(p.cargo);
    let quien;
    if (p.cuando) {
      const ant = p.antes.slice(-2).map((a) => `<s>${esc(a)}</s>`).join("");
      quien = `<span class="tachados">${ant}</span>${vacante ? `<span class="nuevo-titular">vacante</span>` : `<span class="nuevo-titular">${esc(p.titular)}</span>`}`;
    } else quien = vacante ? (p.tapado ? "—" : "Vacante") : esc(p.titular);
    const nota = (p.nota ? `<span class="nota">${esc(p.nota)}</span>` : "") + (p.notaVacante && vacante && !p.cuando ? `<span class="nota">${esc(p.notaVacante)}</span>` : "");
    return `<div class="${cls}" data-i="${p.i ?? ""}"><small>${nombreCargo}</small><p class="titular">${quien}</p>${nota}${p.cuando ? `<span class="hace">${haceCuanto(p.cuando)}</span>` : ""}</div>`;
  }
  const organiHTML = (o, recien = -1) => `<div class="organi">${o.P.map((p, i) => puestoHTML({ ...p, i }, i === recien)).join("")}</div>`;
  const cambiosHTML = (o, n) => {
    const l = o.cambios.slice(-n).reverse();
    if (!l.length) return `<p class="ayuda">Todavía no cambió nada hoy. Ya va a cambiar.</p>`;
    return `<ul class="cambios">${l.map((c, j) => `<li class="${j === 0 && recienK === o.k ? "nuevo" : ""}"><time>${hhmm(c.t)}</time><span>${c.antes ? `${esc(c.antes)} pierde <b>${esc(c.cargo)}</b>.` : `<b>${esc(c.cargo)}</b> estaba vacante.`} ${c.nuevo ? `La agarra ${esc(c.nuevo)}` : "Queda vacante"}: <span class="motivo">${esc(c.motivo)}</span>.</span></li>`).join("")}</ul>`;
  };

  /* ---------- cabecera, franja y pie ---------- */
  let recienK = null;
  function pintarNav(activa) {
    const items = D.secciones.map((s) => `<a href="#/${s.id}"${s.id === activa ? ' aria-current="page"' : ""}>${esc(s.nombre)}</a>`);
    items.push(`<a class="inversores" href="#/inversores"${activa === "inversores" ? ' aria-current="page"' : ""}>Inversores</a>`);
    if (llave()) items.push(`<a class="memos" href="#/memos"${activa === "memos" ? ' aria-current="page"' : ""}>Memos</a>`);
    $("#nav").innerHTML = items.join("");
  }
  function pintarFranja(o) {
    const ahora = Date.now();
    const falta = Math.max(0, Math.ceil(((o.k + 1) * RITMO - ahora) / 1000));
    const d = new Date(ahora);
    $("#franja").innerHTML = `<b>Reestructuración N.º ${D.sede.reestructuracion}</b><span>vigente desde el ${esc(D.sede.desde)}</span><span>cambios de hoy: <b>${o.cambios.length}</b></span><span>próximo en ${Math.floor(falta / 60)}:${dos(falta % 60)}</span><span class="reloj">${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}</span>`;
  }
  function pintarTuCargo() {
    const c = leer("green-cargo");
    const el = $("#tu-cargo");
    if (c && c.cargo && c.guardado) { el.hidden = false; el.innerHTML = `Tu cargo: <b>${esc(c.cargo)}</b> · ${esc(c.nombre)} · vale hasta la próxima reestructuración`; }
    else el.hidden = true;
  }

  /* ---------- vistas ---------- */
  function vistaInicio(o) {
    const cumplidos = D.conCorps.filter((c) => c.estado === "cumplido").length;
    const cifra = (c) => `<div class="cifra"><b>${c.n === "auto" ? `${D.conCorps.length} / ${cumplidos}` : esc(c.n)}</b><small>${esc(c.texto)}</small>${c.corr ? `<span class="mano">${esc(c.corr)}</span>` : ""}</div>`;
    return `<section class="hero">
        <h1>${fib(D.hero.titulo)}</h1>
        <p class="bajada">${fib(D.hero.bajada)}</p>
        <div class="cifras">${D.cifras.map(cifra).join("")}</div>
      </section>
      <div class="dos">
        <section class="sec">${rot("Comunicados", "del directorio")}<ul class="comunicados">${D.comunicados.map((c) => `<li><time>${esc(c.cuando)}</time><p>${fib(c.texto)}</p></li>`).join("")}</ul></section>
        <section class="sec" data-vivo="cambios">${rot("Cambios de cargo", `<a href="#/directorio">ver el organigrama</a>`)}${cambiosHTML(o, 6)}</section>
      </div>
      <section class="atajo"><div><h2>¿No tenés cargo?</h2><p>En Green todo el mundo tiene uno. Pedilo acá, sale en el acto.</p></div><a class="btn" href="#/cargos">Pedir cargo</a></section>`;
  }

  function vistaDirectorio(o) {
    const lunes = (() => { const d = new Date(); const dia = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dia); d.setHours(6, 0, 0, 0); if (d > new Date()) d.setDate(d.getDate() - 7); return d; })();
    const horas = Math.max(1, Math.floor((Date.now() - lunes) / 3600000));
    return `<section class="sec">
        ${rot("Directorio", `semana ${D.sede.reestructuracion} · se corrige a mano`)}
        <div class="sesion"><div><b>${D.sede.sesion.toLocaleString("es-AR")}</b><small>sesión en curso</small></div><div><b>${horas}</b><small>horas de sesión</small></div><div><b data-vivo="n">${o.cambios.length}</b><small>cambios hoy</small></div></div>
        <div class="dir-grid">
          <div data-vivo="organi">${organiHTML(o)}</div>
          <aside class="dir-lado">
            ${rot("Cambios de hoy")}
            <div data-vivo="cambios">${cambiosHTML(o, 12)}</div>
            ${rot("Cómo se gana un cargo")}
            <ol class="reglas">
              <li>Se gana a los gritos, en sesión.</li>
              <li>Callarse en una moción sobre tu cargo es renunciar.</li>
              <li>Un cargo vacante es de quien lo pida primero. Si lo piden dos, ver regla 1.</li>
              <li>${fib("Los cargos no se venden. {{|se cambian por papa}}")}</li>
              <li>La Gerencia del ▓▓▓▓▓▓ Giro no se reparte.</li>
            </ol>
          </aside>
        </div>
      </section>`;
  }

  function vistaContratos() {
    const anotados = leer("green-anotados") || [];
    const aviso = (b) => `<article class="aviso-papel ${clase(b.estado) === "e-tomado" ? "tomado" : ""}">
        <div class="arriba">${etiqueta(b.estado)}<span class="etiqueta">grado ${b.grado}+</span></div>
        <h3>${esc(b.titulo)}</h3>
        <p>${fib(b.texto)}</p>
        <div class="datos"><span class="paga">${esc(b.paga)}</span><span>${esc(b.lugar)}</span></div>
        ${b.estado === "abierto" ? `<div class="anotarse"><button type="button" class="btn ${anotados.includes(b.id) ? "sec2" : ""}" data-anotar="${esc(b.id)}">${anotados.includes(b.id) ? "Anotado" : "Me anoto"}</button>${anotados.includes(b.id) ? `<span class="mano">llevá esto a La Sede y gritá tu nombre</span>` : ""}</div>` : ""}
      </article>`;
    const estados = ["todos", "cumplido", "cobrado", "perdido", "en eso"];
    const cuenta = (e) => D.conCorps.filter((c) => c.estado === e).length;
    return `<section class="sec">
        ${rot("Bolsa de contratos", "para fixers · se cobran en La Sede")}
        <div class="bolsa">${D.bolsa.map(aviso).join("")}</div>
      </section>
      <section class="sec">
        ${rot("Contratos con otras corps", "lo que Green firmó")}
        <div class="balance">${["cumplido", "cobrado", "perdido", "en eso"].map((e) => `<div><b>${cuenta(e)}</b><small>${e === "en eso" ? "en eso" : e + "s"}</small></div>`).join("")}</div>
        <div class="filtros" id="filtros">${estados.map((e, i) => `<button type="button" data-f="${e}" aria-pressed="${i === 0}">${e[0].toUpperCase() + e.slice(1)}</button>`).join("")}</div>
        <table class="tabla"><thead><tr><th class="col-con">Con</th><th>Prometimos</th><th class="col-estado">Estado</th></tr></thead>
        <tbody id="tabla-corps">${D.conCorps.map((c) => `<tr data-e="${esc(c.estado)}">
          <td>${c.mojado ? `<span class="mojado">contraparte</span>` : esc(c.con)}</td>
          <td>${c.mojado ? `<span class="mojado">lo que decía acá</span>` : esc(c.prometimos)}</td>
          <td>${etiqueta(c.estado)}${c.mojado ? `<span class="mano">¿quién firmó esto?</span>` : c.nota ? `<span class="mano">${esc(c.nota)}</span>` : ""}</td></tr>`).join("")}</tbody></table>
      </section>`;
  }

  function vistaCargos() {
    return `<section class="sec">
        ${rot("Cargos", `${D.cifras[0].n} vigentes · uno más no se nota`)}
        <div class="cargos-grid">
          <div>
            <h2 style="font:800 24px/1.1 var(--disp);margin:0 0 6px">Pedí tu cargo</h2>
            <p class="ayuda" style="margin:0 0 12px">Escribí tu nombre. Green te da un cargo en el acto, con tarjeta. Vale hasta la próxima reestructuración.</p>
            <form class="form-linea" id="form-pedir" autocomplete="off"><input class="campo" id="pedir-nombre" maxlength="40" placeholder="Tu nombre" aria-label="Tu nombre"><button class="btn" type="submit">Pedir</button></form>
            <div class="tarjeta-zona" id="tarjeta-zona"></div>
          </div>
          <div class="caja-tinta">
            <h2>Consultá un cargo</h2>
            <p>Escribí el nombre de un cargo y te decimos quién lo tiene. Si no figura, pedilo: hay de sobra.</p>
            <form class="form-linea" id="form-consulta" autocomplete="off"><input class="campo" id="consulta" maxlength="60" spellcheck="false" placeholder="Ej.: Secretario del Secretario" aria-label="Cargo"><button class="btn" type="submit">Consultar</button></form>
            <div class="resultado" id="resultado" aria-live="polite"></div>
          </div>
        </div>
      </section>`;
  }

  function vistaRuinas() {
    return `<div class="ruinas-grid">
        <section class="sec">
          ${rot("Ruinas", "abiertas a exploración · 212")}
          <div class="ruinas">${D.ruinas.map((r) => `<div class="ruina"><span class="cod">${esc(r.cod)}</span><div><b>${esc(r.nombre)}</b><p>${fib(r.nota)}</p></div>${etiqueta(r.estado)}</div>`).join("")}</div>
          ${rot("Cuevas de Brote", "se cuentan los giros en voz alta")}
          <div class="giros">${D.cuevas.map((c) => `<div class="giro"><div><b>${esc(c.giro)}</b><br>${etiqueta(c.estado)}</div><p>${fib(c.texto)}</p></div>`).join("")}</div>
        </section>
        <section class="sec">
          ${rot("Precios en La Sede", "en ahn")}
          <table class="tabla precios"><thead><tr><th>Qué</th><th>Ahn</th></tr></thead><tbody>${D.precios.map((p) => `<tr><td>${esc(p.que)}${p.nota ? fib(p.nota) : ""}</td><td class="t${p.tendencia}">${esc(p.ahn)}</td></tr>`).join("")}</tbody></table>
          ${rot("Antes de bajar")}
          <ol class="reglas">${D.consejos.map((c) => `<li>${fib(c)}</li>`).join("")}</ol>
        </section>
      </div>`;
  }

  function vistaInversores() {
    return `<section class="sec">${rot("Inversores")}<p class="bajada">${fib("{{Green Corp. agradece a sus inversores.|No hay.}}")}</p><p class="ayuda">${fib("Si querés invertir, pasá por La Sede con la plata. {{|traé también comida}}")}</p></section>`;
  }

  /* ---------- el archivo de memos (sellado) ---------- */
  function cargarMemos() {
    return new Promise((ok, mal) => {
      if (window.MEMOS) return ok();
      const s = document.createElement("script");
      s.src = `m/${llave()}.js`; s.onload = ok; s.onerror = mal;
      document.head.appendChild(s);
    });
  }
  async function vistaMemos() {
    if (!llave()) { location.hash = "#/"; return ""; }
    try { await cargarMemos(); } catch (e) { guardar(CLAVE, null); location.hash = "#/"; return ""; }
    const M = window.MEMOS;
    return `<header class="memos-cab"><h1>${esc(M.titulo)}</h1><p>${esc(M.intro)}</p></header>
      <div class="memos">${M.memos.map((m) => `<article class="memo ${esc(m.superficie)}"><span class="sup">${esc(m.donde)}</span><span class="txt">${esc(m.texto).replace(/\n/g, "<br>")}</span>${m.firma ? `<span class="firma">— ${esc(m.firma)}</span>` : ""}</article>`).join("")}</div>
      <p class="memos-pie"><a class="btn sec2" href="#/">Volver al portal</a></p>`;
  }

  /* ---------- interacción: cargos ---------- */
  function generarCargo(nombre, intento) {
    const h = huella(`cargo|${normal(nombre)}|${intento}`);
    const n = (i) => parseInt(h.slice(i * 6, i * 6 + 6), 16);
    const G = D.generador;
    const cargo = `${G.inicios[n(0) % G.inicios.length]} ${G.objetos[n(1) % G.objetos.length]}`;
    const remate = G.remates[n(2) % G.remates.length];
    return remate ? `${cargo} ${remate}` : cargo;
  }
  function pintarTarjeta() {
    const c = leer("green-cargo");
    const z = $("#tarjeta-zona");
    if (!z) return;
    if (!c || !c.cargo) { z.innerHTML = ""; return; }
    z.innerHTML = `<div class="tarjeta">
        <img src="img/emblema.png" alt="">
        <span class="t-nombre">${esc(c.nombre)}</span>
        <span class="t-cargo">${c.anteriores.slice(-2).map((a) => `<s>${esc(a)}</s>`).join("")}${esc(c.cargo)}</span>
        <span class="t-pie"><span>Green Corp. · Sector 12</span><span>Cargo N.º ${(11209 + c.intento).toLocaleString("es-AR")}</span></span>
        ${c.guardado ? `<span class="t-sello">vigente</span>` : ""}
      </div>
      <div class="tarjeta-botones">
        ${c.guardado ? "" : `<button class="btn" type="button" data-cargo="guardar">Me lo quedo</button>`}
        <button class="btn sec2" type="button" data-cargo="otro">Pedir otro</button>
        <button class="btn rojo" type="button" data-cargo="renunciar">Renunciar</button>
      </div>
      <p class="ayuda">${c.intento > 0 ? `Pediste ${c.intento + 1} cargos. Los anteriores quedaron vacantes.` : "Mostrale la tarjeta a cualquiera de Green: te tiene que escuchar si gritás lo suficiente."}</p>`;
  }

  const SAL = "green|sede|";      // tiene que coincidir con secretos/sellar.py
  async function consultar(texto) {
    const r = normal(texto);
    const res = $("#resultado");
    if (!r) { res.innerHTML = `<div class="ficha-cargo vacio"><b>Escribí un cargo.</b><span>Cualquiera. Hay de sobra.</span></div>`; return; }
    // La página no sabe qué cargos abren el archivo: calcula la huella y pregunta si existe ese archivo.
    let pase = null;
    try {
      const resp = await fetch(`puerta/${huella(SAL + r)}.json`, { cache: "no-store" });
      if (resp.ok) pase = await resp.json();
    } catch (e) { /* sin red: sigue como consulta común */ }
    if (pase && llaveValida(pase.t)) {
      guardar(CLAVE, pase.t);
      res.innerHTML = `<div class="ficha-cargo eco">${esc(pase.eco || "")}</div>`;
      pintarNav("cargos");
      setTimeout(() => { location.hash = "#/memos"; }, 1400);
      return;
    }
    const palabras = r.split(" ").filter((p) => p.length > 2 && !["del", "las", "los", "una"].includes(p));
    const propio = leer("green-cargo");
    const lista = D.padron.slice();
    if (propio && propio.cargo && propio.guardado) lista.unshift({ cargo: propio.cargo, titular: propio.nombre, desde: "hoy", nota: "Ese sos vos." });
    const vivos = organigrama(Date.now()).P.filter((p) => !p.fijo).map((p) => ({ cargo: p.cargo, titular: p.titular, desde: p.cuando ? hhmm(p.cuando) : "antes de hoy" }));
    const todos = lista.concat(vivos.filter((v) => !lista.some((l) => normal(l.cargo) === normal(v.cargo))));
    const hallados = todos
      .map((c) => ({ c, puntos: palabras.filter((p) => normal(c.cargo).includes(p)).length }))
      .filter((x) => x.puntos > 0).sort((a, b) => b.puntos - a.puntos).slice(0, 4).map((x) => x.c);
    if (!hallados.length) {
      res.innerHTML = `<div class="ficha-cargo vacio"><b>Ese cargo no figura.</b><span>Pedilo a la izquierda. Si lo inventaste vos, también vale.</span></div>`;
      const f = $("#form-consulta"); f.classList.remove("sacude"); void f.offsetWidth; f.classList.add("sacude");
      return;
    }
    res.innerHTML = hallados.map((c) => `<div class="ficha-cargo ${c.titular ? "" : "vacio"}"><b>${esc(c.cargo)}</b><span>${c.titular ? `${esc(c.titular)}${c.desde ? ` · desde ${esc(c.desde)}` : ""}` : "Vacante"}${c.nota ? ` · ${esc(c.nota)}` : ""}</span></div>`).join("");
  }

  /* ---------- router ---------- */
  let vista = "";
  async function ruta() {
    const h = location.hash.replace(/^#\/?/, "").split("/")[0];
    vista = h;
    nFib = 0;
    pintarNav(h);
    const o = organigrama(Date.now());
    let html;
    if (h === "directorio") html = vistaDirectorio(o);
    else if (h === "contratos") html = vistaContratos();
    else if (h === "cargos") html = vistaCargos();
    else if (h === "ruinas") html = vistaRuinas();
    else if (h === "inversores") html = vistaInversores();
    else if (h === "memos") html = await vistaMemos();
    else { vista = ""; html = vistaInicio(o); }
    if (!html) return;
    $("#contenido").innerHTML = html;
    if (vista === "cargos") pintarTarjeta();
    if (location.hash.length > 2) { window.scrollTo({ top: 0 }); $("#contenido").focus({ preventScroll: true }); }
  }

  /* ---------- eventos ---------- */
  document.addEventListener("submit", (e) => {
    if (e.target.id === "form-pedir") {
      e.preventDefault();
      const nombre = $("#pedir-nombre").value.trim().slice(0, 40);
      if (!nombre) { $("#pedir-nombre").focus(); return; }
      guardar("green-cargo", { nombre, intento: 0, cargo: generarCargo(nombre, 0), anteriores: [], guardado: false });
      pintarTarjeta(); pintarTuCargo();
    }
    if (e.target.id === "form-consulta") { e.preventDefault(); consultar($("#consulta").value); }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cargo]");
    if (b) {
      const c = leer("green-cargo"); if (!c) return;
      if (b.dataset.cargo === "guardar") c.guardado = true;
      if (b.dataset.cargo === "otro") { c.anteriores.push(c.cargo); c.intento++; c.cargo = generarCargo(c.nombre, c.intento); c.guardado = false; }
      if (b.dataset.cargo === "renunciar") { guardar("green-cargo", null); pintarTarjeta(); pintarTuCargo(); return; }
      guardar("green-cargo", c); pintarTarjeta(); pintarTuCargo();
    }
    const a = e.target.closest("[data-anotar]");
    if (a) {
      const l = leer("green-anotados") || [];
      const id = a.dataset.anotar;
      guardar("green-anotados", l.includes(id) ? l.filter((x) => x !== id) : l.concat(id));
      const y = window.scrollY; ruta().then(() => window.scrollTo({ top: y }));
    }
    const f = e.target.closest("#filtros button");
    if (f) {
      document.querySelectorAll("#filtros button").forEach((x) => x.setAttribute("aria-pressed", String(x === f)));
      document.querySelectorAll("#tabla-corps tr").forEach((tr) => { tr.hidden = f.dataset.f !== "todos" && tr.dataset.e !== f.dataset.f; });
    }
  });

  /* ---------- reloj: cada segundo la franja, cada RITMO un cambio de cargo ---------- */
  let ultimoK = organigrama(Date.now()).k;
  function tic() {
    const o = organigrama(Date.now());
    pintarFranja(o);
    if (o.k === ultimoK) return;
    ultimoK = o.k;
    const c = o.cambios[o.cambios.length - 1];
    if (!c || c.t !== o.k * RITMO) return;
    recienK = o.k;
    const org = $('[data-vivo="organi"]');
    if (org) org.innerHTML = organiHTML(o, c.i);
    document.querySelectorAll('[data-vivo="cambios"]').forEach((el) => {
      const n = vista === "directorio" ? 12 : 6;
      if (el.classList.contains("sec")) el.innerHTML = rot("Cambios de cargo", `<a href="#/directorio">ver el organigrama</a>`) + cambiosHTML(o, n);
      else el.innerHTML = cambiosHTML(o, n);
    });
    const n = $('[data-vivo="n"]'); if (n) n.textContent = o.cambios.length;
    const t = $("#memo-toast");
    t.innerHTML = `<small>Memo · ${hhmm(c.t)}</small>${c.antes ? `${esc(c.antes)} pierde ${esc(c.cargo)}.` : `${esc(c.cargo)}:`} ${c.nuevo ? `La agarra ${esc(c.nuevo)}.` : "Queda vacante."}`;
    t.hidden = false; t.classList.remove("entra"); void t.offsetWidth; t.classList.add("entra");
    clearTimeout(tic.t); tic.t = setTimeout(() => { t.hidden = true; }, 7000);
  }

  $("#lema").textContent = D.sede.lema;
  $("#pie").innerHTML = D.pie.map((p) => `<p>${esc(p)}</p>`).join("") + `<p>${esc(D.sede.aviso)}</p>`;
  pintarTuCargo();
  window.addEventListener("hashchange", ruta);
  ruta();
  tic();
  setInterval(tic, 1000);
})();
