/* Biblia Azul · lector del ejemplar. Rutas: #/ #/indice #/cap/<id>[/<art>] #/buscar #/anuncio #/avisos
   ?cerrar borra lo guardado en este dispositivo. */
(() => {
  const B = window.BIBLIA;
  const $ = (s, r = document) => r.querySelector(s);
  const vista = $("#vista");
  const LS = { llave: "biblia-ej-t", marca: "biblia-marcador", lapiz: "biblia-sin-lapiz", anuncios: "biblia-anuncios" };
  const memoria = {}; // por si el navegador no deja guardar (modo privado, marcos)
  const leer = (k) => { try { const v = localStorage.getItem(k); if (v != null) return v; } catch { /* sin almacenamiento */ } return k in memoria ? memoria[k] : null; };
  const guardar = (k, v) => { if (v == null) delete memoria[k]; else memoria[k] = v; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

  if (new URLSearchParams(location.search).has("cerrar")) {
    Object.values(LS).forEach((k) => guardar(k, null));
    history.replaceState(null, "", location.pathname + location.hash);
  }
  if (leer(LS.lapiz)) document.body.classList.add("sin-lapiz");

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (t) => String(t).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

  /* ---------- SHA-256 propio: crypto.subtle no existe en páginas sin TLS ---------- */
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

  const ojo = (c = "currentColor") => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 5 L55 51 H5 Z" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/><path d="M15 36 Q30 23 45 36 Q30 47 15 36 Z" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="30" cy="36" r="4.5" fill="${c}"/></svg>`;
  const capPorId = (id) => B.capitulos.find((c) => c.id === id);
  const totalLapiz = B.capitulos.reduce((n, c) => n + c.arts.filter((a) => a.l).length + (c.lapiz ? 1 : 0), 0) + 1;
  const pagina = (n) => { $("#pagina").textContent = `Pág. ${n}`; };
  const paginaCap = (c) => 9 + B.capitulos.indexOf(c) * 6;

  /* ---------- capítulo escondido (solo con llave) ---------- */
  let reservado = null;
  async function traerReservado() {
    const t = leer(LS.llave);
    if (!t || !/^[a-f0-9]{24}$/.test(t)) return null;
    if (reservado) return reservado;
    try {
      const r = await fetch(`t/${t}.json`, { cache: "no-store" });
      if (r.ok) reservado = await r.json();
      else guardar(LS.llave, null);
    } catch { /* sin red */ }
    return reservado;
  }

  /* ---------- vistas ---------- */
  function portada() {
    const m = capPorId(leer(LS.marca) || "") || null;
    pagina(1);
    return `<section class="portada">
      <div class="tapa">
        <span class="cinta" aria-hidden="true"></span>
        <div class="seco"><small>Blue Bible Academy · Third Eye · Sector 6</small><h1>La Biblia <em>Azul</em></h1></div>
        <div class="seco">${ojo("#a9bce8")}</div>
        <div><small class="seco">${esc(B.tapa)}</small><br><span class="etiqueta">EJEMPLAR ${esc(B.ejemplar)} · REASIGNADO</span></div>
      </div>
      <div class="lado">
        <div class="exlibris"><p class="rot">Ex libris</p>
          Cadete <span class="tachado">${esc(B.dueno.nombre)}</span> · promoción ${esc(B.dueno.promocion)} · ${esc(B.dueno.pabellon)}.
          <p class="lapiz lapiz-oculto" style="margin:10px 0 0">si te dan la carta de baja, no firmes la segunda hoja</p></div>
        <div class="ficha-asig"><p class="rot">Ficha de asignación · ejemplar ${esc(B.ejemplar)}</p>
          <table><thead><tr><th>Promoción</th><th>Cadete</th><th class="col-cama">Cama</th><th>Devolución</th></tr></thead>
          <tbody>${B.asignaciones.map((a) => `<tr><td>${esc(a[0])}</td><td>${a[1] ? esc(a[1]) : '<span class="vos">(vos)</span>'}</td><td class="col-cama">${esc(a[2] || "—")}</td><td class="sello-d">${esc(a[3])}</td></tr>`).join("")}</tbody></table></div>
        <div class="recuadro jura"><p class="rot">Juramento del cadete</p><p>«${esc(B.juramento)}»</p></div>
        <div class="seguir">
          ${m ? `<a class="boton lleno" href="#/cap/${m.id}">Seguir leyendo · cap. ${m.n}</a>` : `<a class="boton lleno" href="#/cap/1">Empezar por el capítulo I</a>`}
          <a class="boton" href="#/anuncio">Práctica de anuncio</a>
        </div>
        <div><p class="rot">Capítulos</p><ol class="indice-corto">${B.capitulos.map((c) => `<li><b>${c.n}</b><a href="#/cap/${c.id}">${esc(c.titulo)}</a></li>`).join("")}</ol></div>
        <p class="ayuda">Este ejemplar tiene ${totalLapiz} anotaciones del dueño anterior. Res. 3/112: no se borran.</p>
      </div>
    </section>`;
  }

  async function indice() {
    pagina(3);
    const extra = await traerReservado();
    const fila = (c) => `<li><a href="#/cap/${c.id}"><span class="n">${c.n}</span><span class="t">${esc(c.titulo)}<small>${esc(c.epi)}</small></span><span class="c">${c.arts.length} art.</span></a></li>`;
    const filas = B.capitulos.map((c) => fila(c) + (c.id === "4" && extra ? `<li class="agregado"><a href="#/cap/4bis"><span class="n">IV bis</span><span class="t">${esc(extra.titulo.toLowerCase())}</span><span class="c">a mano</span></a></li>` : "")).join("");
    const arts = B.capitulos.reduce((n, c) => n + c.arts.length, 0);
    return `<section class="indice"><p class="rot">Índice</p><h1>Del <em>reglamento</em></h1>
      <p class="ayuda">Cada artículo se cita por capítulo y número: «art. 4:6». Se cita completo o no se cita.</p>
      <ol class="toc">${filas}</ol>
      <div class="resumen"><span>${B.capitulos.length} capítulos</span><span>${arts} artículos</span><span>${totalLapiz} anotaciones en lápiz</span></div></section>`;
  }

  function articulos(c, reservadoCap) {
    return c.arts.map((a, i) => {
      const id = `${c.id}:${i + 1}`;
      const cls = ["art", a.s ? "sub" : ""].join(" ");
      const capitular = i === 0 && !reservadoCap ? " capitular" : "";
      return `<div class="${cls}" id="art-${c.id}-${i + 1}"><a class="num" href="#/cap/${c.id}/${i + 1}">${id}</a><p class="t${capitular}">${esc(a.t)}</p>${a.l ? `<p class="glosa lapiz">${esc(a.l)}</p>` : ""}</div>`;
    }).join("");
  }

  async function capitulo(id, art) {
    if (id === "4bis") return capReservado(art);
    const c = capPorId(id);
    if (!c) return noExiste();
    guardar(LS.marca, c.id);
    pagina(paginaCap(c));
    const i = B.capitulos.indexOf(c), ant = B.capitulos[i - 1], sig = B.capitulos[i + 1];
    return `<article class="cap">
      <span class="cinta" aria-hidden="true" title="Marcador"></span>
      <div class="encab"><div><p class="rot">Capítulo ${c.n}</p><h1>${esc(c.titulo.split(" ").slice(0, -1).join(" "))} <em>${esc(c.titulo.split(" ").slice(-1)[0])}</em></h1>
        <p class="epi">${esc(c.epi)}</p></div>${c.lapiz ? `<span class="nota-cap lapiz">${esc(c.lapiz)}</span>` : "<span></span>"}</div>
      ${herramientas()}
      <div class="arts">${articulos(c)}</div>
      <nav class="pasar">${ant ? `<a href="#/cap/${ant.id}">← ${ant.n} · ${esc(ant.titulo)}</a>` : `<a href="#/">← Portada</a>`}${sig ? `<a href="#/cap/${sig.id}">${sig.n} · ${esc(sig.titulo)} →</a>` : `<a href="#/avisos">Hojas sueltas →</a>`}</nav>
    </article>`;
  }

  async function capReservado() {
    const c = await traerReservado();
    if (!c) return noExiste();
    pagina("—");
    return `<article class="cap reservado">
      <p class="rot">Capítulo ${esc(c.n)}</p><span class="sello-r">${esc(c.sello)}</span>
      <div class="encab"><div><h1>${esc(c.titulo)}</h1><p class="epi">${esc(c.epi)}</p></div><span class="nota-cap lapiz">${esc(c.lapiz)}</span></div>
      ${herramientas()}
      <div class="arts">${articulos(c, true)}</div>
      <p class="cierre lapiz">${esc(c.cierre)}</p>
      <nav class="pasar"><a href="#/cap/4">← IV · Del silencio</a><a href="#/cap/5">V · Del anuncio →</a></nav>
    </article>`;
  }

  function noExiste() {
    pagina("—");
    return `<section class="inexistente"><p class="rot">Sin capítulo</p><h1 style="font:400 40px/1 var(--serif);margin:0 0 10px">Ese capítulo no existe.</h1>
      <p>El índice impreso va del I al VII. Volvé al <a href="#/indice">índice</a>.</p></section>`;
  }

  const herramientas = () => `<div class="herr">
      <button class="boton" type="button" data-accion="lapiz">${document.body.classList.contains("sin-lapiz") ? "Mostrar lápiz" : "Ocultar lápiz"}</button>
      <button class="boton" type="button" data-accion="goma">Borrar anotaciones</button></div>`;

  /* ---------- buscador ---------- */
  const indiceBusqueda = B.capitulos.flatMap((c) => [
    ...c.arts.map((a, i) => ({ c, i: i + 1, txt: a.t, mano: false })),
    ...c.arts.map((a, i) => (a.l ? { c, i: i + 1, txt: a.l, mano: true } : null)).filter(Boolean),
  ]);
  function buscar() {
    pagina(58);
    return `<section class="busca"><p class="rot">Buscador del ejemplar</p><h1>Buscar <em>en el reglamento</em></h1>
      <form class="campo-busca" id="f-busca" role="search"><input id="q" type="search" autocomplete="off" placeholder="una palabra, un artículo («4:6»)…" aria-label="Buscar"><button class="boton lleno" type="submit">Buscar</button></form>
      <p class="ayuda">Busca en los artículos y en las anotaciones del ejemplar. Sin tildes también encuentra.</p>
      <div id="hallazgo"></div><ul class="resultados" id="res"></ul></section>`;
  }
  function marcar(txt, q) {
    if (!q) return esc(txt);
    const n = norm(txt), i = n.indexOf(q);
    if (i < 0) return esc(txt);
    /* la normalización conserva largo salvo símbolos: se marca sobre el texto original cuando coincide la posición */
    const plano = txt.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const j = plano.indexOf(q);
    return j < 0 ? esc(txt) : `${esc(txt.slice(0, j))}<mark>${esc(txt.slice(j, j + q.length))}</mark>${esc(txt.slice(j + q.length))}`;
  }
  function listar(qCrudo) {
    const q = norm(qCrudo);
    const res = $("#res");
    if (!res) return 0;
    if (q.length < 3) { res.innerHTML = ""; return 0; }
    const ref = qCrudo.trim().match(/^(\d)\s*[:.]\s*(\d{1,2})$/);
    const hits = ref ? indiceBusqueda.filter((h) => !h.mano && h.c.id === ref[1] && h.i === +ref[2]) : indiceBusqueda.filter((h) => norm(h.txt).includes(q));
    res.innerHTML = hits.slice(0, 40).map((h) => `<li><a href="#/cap/${h.c.id}/${h.i}"><span class="n">${h.c.id}:${h.i}</span><span class="x${h.mano ? " mano" : ""}">${h.mano ? esc(h.txt) : marcar(h.txt, q)}</span><span class="donde">${h.mano ? "lápiz · " : ""}cap. ${h.c.n} · ${esc(h.c.titulo)}</span></a></li>`).join("");
    return hits.length;
  }
  function montarBuscador(inicial) {
    const f = $("#f-busca"), q = $("#q");
    q.addEventListener("input", () => { $("#hallazgo").innerHTML = ""; listar(q.value); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const n = listar(q.value);
      const hz = $("#hallazgo");
      hz.innerHTML = "";
      // La página no sabe qué búsquedas abren algo: calcula la huella y pregunta si existe ese archivo.
      let pase = null;
      const r = norm(q.value);
      history.replaceState(null, "", location.pathname + location.search + "#/buscar/" + encodeURIComponent(q.value.trim()));
      if (r) {
        try {
          const resp = await fetch(`sello/${huella("biblia-azul|ejemplar-0412|" + r)}.json`, { cache: "no-store" });
          if (resp.ok) pase = await resp.json();
        } catch { /* sin red */ }
      }
      if (pase && pase.t) {
        guardar(LS.llave, pase.t);
        reservado = null;
        hz.innerHTML = `<div class="hallazgo"><p>${esc(pase.eco || "")}</p><a class="boton lleno" href="#/cap/4bis">Abrir capítulo IV bis</a></div>`;
      } else if (!n) {
        hz.innerHTML = `<p class="vacio">Sin resultados en este ejemplar.</p>`;
      }
    });
    if (inicial) { q.value = inicial; f.requestSubmit(); }
    else q.focus({ preventScroll: true });
  }

  /* ---------- práctica de anuncio (cap. V) ---------- */
  const UN = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  const DEC = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const CEN = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
  const palabras = (n) => {
    n = Math.max(0, Math.min(999, Math.round(n)));
    if (n === 0) return "cero";
    if (n === 100) return "cien";
    const c = Math.floor(n / 100), r = n % 100;
    const rr = r < 30 ? UN[r] : DEC[Math.floor(r / 10)] + (r % 10 ? " y " + UN[r % 10] : "");
    return [CEN[c], rr].filter(Boolean).join(" ");
  };
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function anuncio() {
    pagina(31);
    const ops = B.conjuros.map((c, i) => `<option value="${i}">${esc(c.n)}${c.r ? " (reacción)" : ""}</option>`).join("") + `<option value="otro">Otro…</option>`;
    return `<section class="anuncio"><p class="rot">Capítulo V · práctica</p><h1>Práctica de <em>anuncio</em></h1>
      <p class="ayuda">Armá la fórmula del art. 5:3 y decila en voz alta mientras mantenés apretado. La barra marca el ritmo reglamentario: si soltás antes, el anuncio queda cortado.</p>
      <div class="grilla">
        <form class="form" id="f-anuncio" autocomplete="off">
          <div class="dos">
            <label>Nombre<input id="a-nombre" value="Ilyra" maxlength="24"></label>
            <label>Cuello<select id="a-cuello">${B.cuellos.map((c, i) => `<option value="${i}"${i === 3 ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
          </div>
          <label>Conjuro<select id="a-conjuro">${ops}</select></label>
          <div class="dos" id="a-otro" hidden>
            <label>Nombre del conjuro<input id="a-otro-n" placeholder="Telaraña" maxlength="30"></label>
            <label>Alcance (pies, 0 = toque)<input id="a-otro-a" type="number" min="0" max="999" step="5" value="60"></label>
          </div>
          <label id="a-obj-l">Objetivo<input id="a-obj" value="el blanco tres" maxlength="40"></label>
          <div class="cita"><b>Art. 5:4</b> El anuncio cortado no vale. <b>Art. 5:5</b> Los conjuros de reacción se anuncian al tomar la guardia.</div>
        </form>
        <div>
          <div class="formula" id="a-formula" aria-live="polite"></div>
          <div class="barra" id="a-barra"><i></i></div>
          <button class="mantener" id="a-mantener" type="button"><span>Mantener y decir</span><small id="a-tiempo">—</small></button>
          <p class="veredicto" id="a-veredicto">Nadie lanza hasta que el anuncio termina.</p>
          <p class="rot" style="margin-top:18px">Bitácora de este dispositivo</p>
          <ul class="bitacora" id="a-bitacora"></ul>
        </div>
      </div></section>`;
  }

  function montarAnuncio() {
    const el = (id) => $("#" + id);
    let palabrasF = [], necesita = 0, inicio = 0, raf = 0, completo = false, sosteniendo = false;

    function formula() {
      const nombre = el("a-nombre").value.trim() || "Cadete";
      const cuello = B.cuellos[+el("a-cuello").value];
      const v = el("a-conjuro").value;
      const otro = v === "otro";
      el("a-otro").hidden = !otro;
      const c = otro ? { n: el("a-otro-n").value.trim() || "Telaraña", a: +el("a-otro-a").value || 0 } : B.conjuros[+v];
      el("a-obj-l").hidden = !!(c.r || c.yo);
      let txt, extra = "";
      if (c.r) {
        txt = `${nombre}, ${cuello}. En guardia con ${c.n}.`;
        extra = `Para levantarla: «${nombre}, ${cuello}. Levanto la guardia.»`;
      } else {
        const alc = c.a ? `${mayus(palabras(c.a))} pies.` : "Toque.";
        const obj = c.yo ? "Sobre mí." : `Sobre ${el("a-obj").value.trim() || "el blanco"}.`;
        txt = `${nombre}, ${cuello}. Anuncio ${c.n}. ${alc} ${obj} Ahora.`;
      }
      palabrasF = txt.split(" ");
      necesita = Math.max(2200, palabrasF.length * 330);
      el("a-formula").classList.remove("listo");
      el("a-formula").innerHTML = palabrasF.map((w) => `<span class="w">${esc(w)}</span>`).join(" ") + (extra ? `<span class="guardia-off">${esc(extra)}</span>` : "");
      el("a-tiempo").textContent = `${(necesita / 1000).toFixed(1).replace(".", ",")} s · ${palabrasF.length} palabras`;
      pintarBarra(0, "");
    }
    function pintarBarra(p, estado) {
      const b = el("a-barra");
      b.className = "barra" + (estado ? " " + estado : "");
      b.firstElementChild.style.width = `${Math.min(100, p * 100)}%`;
    }
    function decir(n) {
      el("a-formula").querySelectorAll(".w").forEach((s, i) => s.classList.toggle("dicha", i < n));
    }
    function paso() {
      const p = (performance.now() - inicio) / necesita;
      decir(Math.floor(p * palabrasF.length));
      pintarBarra(p, p >= 1 ? "ok" : "");
      if (p >= 1 && !completo) {
        completo = true;
        el("a-formula").classList.add("listo");
        el("a-veredicto").className = "veredicto ok";
        el("a-veredicto").textContent = "Anuncio completo. Podés soltar y lanzar.";
      }
      if (sosteniendo) raf = requestAnimationFrame(paso);
    }
    function empezar(e) {
      if (sosteniendo) return;
      e.preventDefault();
      sosteniendo = true; completo = false; inicio = performance.now();
      el("a-mantener").classList.add("activo");
      el("a-veredicto").className = "veredicto";
      el("a-veredicto").textContent = "Decilo en voz alta.";
      raf = requestAnimationFrame(paso);
    }
    function soltar() {
      if (!sosteniendo) return;
      sosteniendo = false;
      cancelAnimationFrame(raf);
      el("a-mantener").classList.remove("activo");
      const t = performance.now() - inicio;
      const seg = (t / 1000).toFixed(1).replace(".", ",");
      const texto = palabrasF.join(" ");
      if (completo) {
        el("a-veredicto").className = "veredicto ok";
        el("a-veredicto").textContent = `Anuncio válido · ${seg} s. Podés lanzar.`;
      } else {
        const n = Math.max(1, Math.floor((t / necesita) * palabrasF.length));
        pintarBarra(t / necesita, "mal");
        el("a-veredicto").className = "veredicto mal";
        el("a-veredicto").textContent = `Anuncio cortado en «${palabrasF[Math.min(n, palabrasF.length) - 1]}». No vale (art. 5:4). Si lanzás ahora, lanzaste sin anunciar.`;
      }
      const reg = JSON.parse(leer(LS.anuncios) || "[]");
      const h = new Date();
      reg.unshift({ h: `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`, f: texto, ok: completo });
      guardar(LS.anuncios, JSON.stringify(reg.slice(0, 6)));
      bitacora();
    }
    function bitacora() {
      const reg = JSON.parse(leer(LS.anuncios) || "[]");
      el("a-bitacora").innerHTML = reg.length
        ? reg.map((r) => `<li><span>${esc(r.h)}</span><span>${esc(r.f)}</span><span class="e${r.ok ? "" : " mal"}">${r.ok ? "válido" : "cortado"}</span></li>`).join("")
        : `<li><span>—</span><span>Sin anuncios todavía.</span><span></span></li>`;
    }
    const b = el("a-mantener");
    b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch { /* puntero sintético */ } empezar(e); });
    b.addEventListener("pointerup", soltar);
    b.addEventListener("pointercancel", soltar);
    b.addEventListener("lostpointercapture", soltar);
    b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) empezar(e); });
    b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") soltar(); });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    $("#f-anuncio").addEventListener("input", formula);
    $("#f-anuncio").addEventListener("submit", (e) => e.preventDefault());
    formula();
    bitacora();
  }

  /* ---------- hojas sueltas ---------- */
  function avisos() {
    pagina(64);
    return `<section class="sueltas"><p class="rot">Hojas sueltas</p><h1>Circulares <em>del Rectorado</em></h1>
      <p class="ayuda">Encontradas entre las páginas del ejemplar. Las circulares se guardan en el ejemplar hasta el fin del trimestre.</p>
      <div class="pila">${B.avisos.map((a) => `<article class="circular"><div class="cab"><span>${esc(a.n)}</span><span>${esc(a.fecha)} · año 7</span></div><h2>${esc(a.titulo)}</h2><p>${esc(a.t)}</p><p class="firma">Rectorado · Blue Bible Academy</p></article>`).join("")}</div></section>`;
  }

  /* ---------- enrutado ---------- */
  async function ruta() {
    const partes = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
    const [r, a, b] = partes;
    let html, montar = null;
    if (!r) html = portada();
    else if (r === "indice") html = await indice();
    else if (r === "cap") html = await capitulo(a, b);
    else if (r === "buscar") { html = buscar(); montar = () => montarBuscador(a ? decodeURIComponent(a) : ""); }
    else if (r === "anuncio") { html = anuncio(); montar = montarAnuncio; }
    else if (r === "avisos") html = avisos();
    else html = noExiste();
    vista.innerHTML = html;
    document.querySelectorAll(".menu a").forEach((x) => { if (x.dataset.r === r) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
    if (montar) montar();
    if (r === "cap" && b) {
      const t = document.getElementById(`art-${a}-${b}`);
      if (t) { t.classList.add("marcado"); t.scrollIntoView({ block: "center" }); }
    } else window.scrollTo(0, 0);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-accion]");
    if (!b) return;
    if (b.dataset.accion === "lapiz") {
      const sin = document.body.classList.toggle("sin-lapiz");
      guardar(LS.lapiz, sin ? "1" : null);
      b.textContent = sin ? "Mostrar lápiz" : "Ocultar lápiz";
    }
    if (b.dataset.accion === "goma") {
      const g = $("#goma");
      g.textContent = "Res. 3/112: las anotaciones de un ejemplar reasignado no se borran. Informalas y seguí leyendo (art. 1:5).";
      g.hidden = false;
      clearTimeout(g._t);
      g._t = setTimeout(() => { g.hidden = true; }, 4200);
    }
  });
  window.addEventListener("hashchange", ruta);
  $("#num-ej").textContent = B.ejemplar;
  ruta();
})();
