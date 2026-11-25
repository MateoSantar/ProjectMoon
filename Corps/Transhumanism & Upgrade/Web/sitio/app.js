/* PROGRAMA DE MEJORA · lógica de la página. El contenido está en datos.js. */
(() => {
  const D = window.TYU;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const Q = new URLSearchParams(location.search);
  const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* modo privado */ } };
  const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  if (Q.has("cerrar")) ["tyu-aspirante", "tyu-legajo", "tyu-unidad", "tyu-turno", "tyu-sim", "tyu-nombre"].forEach((k) => guardar(k, null));
  if (Q.has("ya")) document.body.classList.add("ya");

  /* ---------- utilidades ---------- */
  const ahn = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tpl = (t) => String(t).replace("{quedan}", D.portal.plazasM5.quedan).replace("{total}", D.portal.plazasM5.total);
  const hash = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const normalizar = (t) => t.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
  const S = Object.fromEntries(D.series.map((s) => [s.cod, s]));

  // SHA-256 en JS puro: sin HTTPS el navegador no ofrece crypto.subtle.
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

  /* ---------- el número de aspirante: el sitio te asigna uno al entrar ---------- */
  let aspirante = leer("tyu-aspirante");
  if (!aspirante) {
    const r = (n) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, "0");
    aspirante = `T9-${r(4)}-${r(3)}`;
    guardar("tyu-aspirante", aspirante);
  }

  const barras = (semilla, alto = 40, leyenda = "") => {
    let x = 0, s = hash(semilla) % 233280, out = "";
    while (x < 296) { s = (s * 9301 + 49297) % 233280; const w = 1 + (s % 4); if ((s >> 3) % 3) out += `<rect x="${x}" y="0" width="${w}" height="${alto}" fill="currentColor"/>`; x += w + 1; }
    return `<svg viewBox="0 0 300 ${alto + 10}" aria-hidden="true">${out}${leyenda ? `<text x="0" y="${alto + 9}" font-family="tyu-mono,monospace" font-size="8" fill="currentColor" opacity=".7">${esc(leyenda)}</text>` : ""}</svg>`;
  };

  /* ---------- plano del cuerpo ---------- */
  const ZONAS = {
    ojo: { forma: `<circle cx="99" cy="47" r="6"/>`, et: ["V-1", 6, 40, 99, 47] },
    nuca: { forma: `<rect x="101" y="80" width="18" height="18"/>`, et: ["N-4", 188, 86, 119, 89] },
    torax: { forma: `<path d="M68 100 H152 L148 226 H72 Z"/>`, et: ["T-3", 188, 188, 146, 170] },
    columna: { forma: `<rect x="106" y="104" width="8" height="118"/>`, et: ["C-3", 188, 138, 114, 140] },
    brazoD: { forma: `<path d="M40 172 H64 V250 H62 V274 H42 V250 H40 Z"/>`, et: ["B-2", 6, 214, 40, 214] },
    brazoI: { forma: `<path d="M156 172 H180 V250 H178 V274 H158 V250 H156 Z"/>`, et: ["B-2", 188, 236, 180, 236] },
    piernas: { forma: `<path d="M74 252 H106 V404 H80 Z M114 252 H146 L140 404 H114 Z"/>`, et: ["L-2", 6, 330, 78, 330] },
  };
  const FIJAS = `<circle cx="110" cy="50" r="30"/><rect x="44" y="100" width="22" height="70"/><rect x="154" y="100" width="22" height="70"/><rect x="72" y="228" width="76" height="22"/>`;
  const PIEZA_DE_ZONA = { ojo: "V-1", nuca: "N-4", torax: "T-3", columna: "C-3", brazoD: "B-2D", brazoI: "B-2I", piernas: "L-2" };

  function cuerpo({ mejoras = new Set(), todo = false, resalta = [], toque = false } = {}) {
    const clase = (z) => `z ${todo || mejoras.has(z) ? "mejora" : "carne"}${resalta.includes(z) ? " resalta" : ""}`;
    const orden = ["torax", "columna", "nuca", "brazoD", "brazoI", "piernas", "ojo"];
    const partes = orden.map((z) => {
      const forma = ZONAS[z].forma.replace(/^<(\w+)/, `<$1 class="${clase(z)}"`);
      return toque ? `<g class="toque" data-pieza="${PIEZA_DE_ZONA[z]}" role="button" aria-label="${PIEZA_DE_ZONA[z]}">${forma}</g>` : forma;
    }).join("");
    const etiquetas = orden.map((z) => {
      const [t, x, y, cx, cy] = ZONAS[z].et; const on = todo || mejoras.has(z) || resalta.includes(z);
      const ax = x < 100 ? x + 20 : x - 3;
      return `<line class="cota" x1="${ax}" y1="${y - 3}" x2="${cx}" y2="${cy}"/><text x="${x}" y="${y}" class="${on ? "on" : ""}">${t}</text>`;
    }).join("");
    const alto = mejoras.has("piernas") || todo ? "1,84 m" : "1,71 m";
    const fijas = FIJAS.replace(/<(\w+) /g, `<$1 class="z ${todo ? "mejora" : "fija"}" `);
    // vértebras dibujadas sobre la columna
    const vert = Array.from({ length: 9 }, (_, i) => `<line x1="106" x2="114" y1="${112 + i * 13}" y2="${112 + i * 13}" stroke="${todo || mejoras.has("columna") ? "#fff" : "#3a4046"}" stroke-width=".8"/>`).join("");
    return `<svg class="cuerpo" viewBox="0 0 220 430" role="img" aria-label="Plano del cuerpo: partes de carne y partes del Programa">
      <defs><pattern id="trama-carne" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#efe4dc"/><line x1="0" y1="0" x2="0" y2="5" stroke="#b9907d" stroke-width="1.4"/></pattern></defs>
      ${fijas}${partes}${vert}${etiquetas}
      <line class="cota" x1="210" y1="20" x2="210" y2="404"/><line class="cota" x1="205" y1="20" x2="215" y2="20"/><line class="cota" x1="205" y1="404" x2="215" y2="404"/>
      <text x="150" y="420">ALTURA ${alto}</text><text x="6" y="420">${todo ? "M-5" : "FRENTE"}</text>
    </svg>`;
  }

  /* ---------- simulador: piezas y requisitos ---------- */
  const PIEZAS = [
    { id: "V-1", serie: "V-1", zona: "ojo", nombre: "Vigía · ojo derecho" },
    { id: "B-2D", serie: "B-2", zona: "brazoD", nombre: "Brazo de Carga · derecho" },
    { id: "B-2I", serie: "B-2", zona: "brazoI", nombre: "Brazo de Carga · izquierdo" },
    { id: "L-2", serie: "L-2", zona: "piernas", nombre: "Larguero · piernas" },
    { id: "C-3", serie: "C-3", zona: "columna", nombre: "Columna" },
    { id: "T-3", serie: "T-3", zona: "torax", nombre: "Fuelle · tórax" },
    { id: "N-4", serie: "N-4", zona: "nuca", nombre: "Nuca · receptor" },
    { id: "M-5", serie: "M-5", zona: "todo", nombre: "Conversión" },
  ];
  const P = Object.fromEntries(PIEZAS.map((p) => [p.id, p]));
  const seriesEn = (set) => new Set([...set].map((id) => P[id].serie));
  const falta = (id, set) => {
    for (const r of S[P[id].serie].requiere) {
      if (r === "tres") { const n = [...seriesEn(set)].filter((c) => c !== "N-4" && c !== "M-5").length; if (n < 3) return "requiere tres series"; }
      else if (!seriesEn(set).has(r)) return `requiere ${r}`;
    }
    return "";
  };
  const depurar = (set) => { let cambio = true; while (cambio) { cambio = false; for (const id of set) if (falta(id, set)) { set.delete(id); cambio = true; } } return set; };
  const cuentas = (set) => {
    const todo = set.has("M-5");
    let carne = 100, salario = D.portal.salarioBase, dias = 0, panol = 0;
    for (const id of set) { const s = S[P[id].serie]; salario += s.salario; if (s.dias) dias += s.dias; panol += s.panol; if (id !== "M-5") carne -= s.carne; }
    if (todo) carne = 0;
    return { carne: Math.max(0, carne), salario, dias, panol, todo };
  };

  /* ---------- franja, menú y pie ---------- */
  function marco() {
    $("#aspirante").textContent = aspirante;
    $("#cadencia").textContent = D.portal.cadencia;
    document.documentElement.style.setProperty("--paso", (60 / D.portal.cadencia).toFixed(3) + "s");
    const items = D.marquesina.map((t) => `<span>${esc(tpl(t))}</span>`).join("");
    $("#cinta").innerHTML = items + items;
    $("#pie-codigo").innerHTML = barras(aspirante, 40, `${aspirante} · REG. 9-R`);
    $("#pie-direccion").textContent = D.portal.direccion + ".";
  }
  const MENU = [["", "01", "Programa"], ["series", "02", "Series"], ["simulador", "03", "¿Cuánto cobrarías?"], ["turnos", "04", "Turnos"], ["familias", "05", "Familias"], ["reglamento", "06", "Reglamento"]];
  function menu(actual) {
    const items = MENU.slice();
    if (leer("tyu-legajo")) items.push(["legajo", "PE", "Legajo PE-6"]);
    $("#menu").innerHTML = items.map(([r, n, t]) => `<a href="#/${r}" class="${r === actual ? "on" : ""}${r === "legajo" ? " rojo" : ""}"><small>${n}</small>${t}</a>`).join("");
  }
  const hoja = (cod, html, clase = "") => `<section class="hoja ${clase}"><span class="form-cod">${cod}</span>${html}</section>`;

  /* ---------- vistas ---------- */
  function vistaPrograma() {
    const { total, quedan } = D.portal.plazasM5;
    return `<div class="envase">
      <section class="hero">
        <p class="rot">Ciclo ${D.portal.ciclo} · alistamiento abierto · ${D.portal.anio}</p>
        <h1 class="titulo">La carne humana <em>es debilidad.</em></h1>
        <div><p class="baj">Cada mejora sube tu salario. El Programa te la instala, te la mantiene y te la paga. Turnos de ${D.portal.horario}, de a una persona por box.</p>
        <p class="acciones" style="margin-top:14px"><a class="boton" href="#/simulador">¿Cuánto cobrarías?</a><a class="boton linea" href="#/turnos">Pedir turno</a></p></div>
      </section>
      <div class="cifras">${D.cifras.map((c) => `<div><strong>${esc(c.valor)}</strong><small>${esc(c.texto)}</small></div>`).join("")}</div>
      <div class="grilla lado">
        <div>${hoja("Form 9-C · Comunicados", `<h2 class="sub">Comunicados del ciclo <small>${D.comunicados.length} vigentes</small></h2>
          ${D.comunicados.map((c) => `<article class="comunicado"><span class="meta"><b>${esc(c.tipo)}</b> · ${esc(c.fecha)}</span><h3>${esc(c.titulo)}</h3><p>${esc(c.cuerpo)}</p></article>`).join("")}`)}</div>
        <div>
          ${hoja("Form 9-M · Plazas", `<h2 class="sub">Plazas de Conversión</h2><p class="baj"><b>${quedan}</b> de ${total} plazas M-5 libres en el ciclo ${D.portal.ciclo}.</p>
            <div class="plazas" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < total - quedan ? "tomada" : ""}"></i>`).join("")}</div>
            <p class="tenue mono" style="font-size:11px;margin:0">Rayado: plaza asignada por el comando.</p>`)}
          ${hoja("Form 9-T · Testimonios", `<h2 class="sub">Lo dicen los enlistados</h2>${D.testimonios.map((t) => `<blockquote class="testim">«${esc(t.texto)}»<cite>${esc(t.firma)}</cite></blockquote>`).join("")}`)}
        </div>
      </div>
      ${hoja("Form 9-A · Accesos", `<div class="grilla tres">
        <a class="atajo azul" href="#/simulador"><b>¿Cuánto cobrarías?</b><span>Elegí las partes. El Programa te dice cuánto valen.</span></a>
        <a class="atajo" href="#/series"><b>La escalera</b><span>Siete series, de un ojo a la Conversión.</span></a>
        <a class="atajo claro" href="#/familias"><b>Familias</b><span>Consultá el estado de una unidad con su número.</span></a>
      </div>`)}
    </div>`;
  }

  function curva() {
    let acum = D.portal.salarioBase; const pts = [["Base", acum]];
    D.series.forEach((s) => { acum += s.salario; pts.push([s.cod, acum]); });
    const max = acum, X = (i) => 30 + i * (540 / (pts.length - 1)), Y = (v) => 160 - (v / max) * 130;
    let d = `M${X(0)} ${Y(pts[0][1])}`; pts.forEach(([, v], i) => { if (i) d += ` H${X(i)} V${Y(v)}`; });
    return `<svg viewBox="0 0 640 190" role="img" aria-label="Salario mensual acumulado por serie, en miles de ahn">
      <line x1="20" y1="160" x2="630" y2="160" stroke="#c9cdc8"/><path d="${d} H630" fill="none" stroke="#0f1316" stroke-width="2.5"/>
      ${pts.map(([n, v], i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${n === "M-5" ? "#1849d6" : "#0f1316"}"/><text x="${X(i)}" y="180" font-size="11" text-anchor="middle" font-family="tyu-mono,monospace">${n}</text><text x="${X(i) + 6}" y="${Y(v) - 8}" font-size="11" font-family="tyu-mono,monospace" fill="${n === "M-5" ? "#1849d6" : "#59616a"}">${Math.round(v / 1000)}k</text>`).join("")}
    </svg>`;
  }

  function vistaSeries() {
    let acum = D.portal.salarioBase;
    const filas = D.series.map((s, i) => { acum += s.salario; return `<li class="escalon${s.cod === "M-5" ? " m5" : ""}" style="--i:${i}"><a href="#/serie/${s.cod.toLowerCase()}">
      <span class="cod">${s.cod}</span><b>${esc(s.nombre)}</b><span class="que">${esc(s.reemplaza)}</span>
      <span class="sal">+${ahn(s.salario)} ahn/mes<small>acumulado ${ahn(acum)} · ${esc(s.servicio)}</small></span></a></li>`; }).join("");
    const bajas = D.discontinuadas.map((s) => `<li class="escalon baja"><a href="#/familias" aria-label="${esc(s.nombre)}: ${esc(s.nota)}"><span class="cod">${s.cod}</span><b>${esc(s.nombre)}</b><span class="que">${esc(s.nota)}</span><span class="sal">—<small>sin plazas</small></span></a></li>`).join("");
    return `<div class="envase">
      ${hoja("Form 9-S · Series vigentes", `<p class="rot">La escalera del Programa · ciclo ${D.portal.ciclo}</p><h1 class="titulo">Un escalón <em>por vez.</em></h1>
        <p class="baj" style="margin:14px 0 18px">Cada serie pide la anterior. El salario base es de ${ahn(D.portal.salarioBase)} ahn por mes; cada mejora se suma y no se descuenta nunca. Tocá una serie para ver la ficha técnica.</p>
        <ol class="escalera">${filas}${bajas}</ol>`)}
      ${hoja("Form 9-S · Curva salarial", `<h2 class="sub">Salario por escalón <small>en miles de ahn por mes</small></h2><div class="curva">${curva()}</div>`)}
    </div>`;
  }

  function vistaSerie(cod) {
    const i = D.series.findIndex((s) => s.cod.toLowerCase() === cod);
    if (i < 0) return vistaSeries();
    const s = D.series[i], ant = D.series[i - 1], sig = D.series[i + 1];
    const todo = s.cod === "M-5";
    const zonas = todo ? [] : s.zona;
    return `<div class="envase">
      <div class="serie-cab"><p class="rot">Ficha técnica · serie ${i + 1} de ${D.series.length}</p><span class="cod">${s.cod}</span><h1>${esc(s.nombre)}</h1></div>
      <dl class="datos-serie">
        <div><dt>Salario</dt><dd>+${ahn(s.salario)} ahn/mes</dd></div>
        <div><dt>Recuperación</dt><dd>${s.dias ? s.dias + " días" : "Sin fecha de alta"}</dd></div>
        <div><dt>Carne retirada</dt><dd>${todo ? "Toda" : s.carne + " %"}</dd></div>
        <div><dt>Requisito</dt><dd>${esc(s.servicio)}</dd></div>
      </dl>
      <div class="grilla lado" style="padding-top:22px">
        <div>
          ${hoja("Form 9-S · Qué se reemplaza", `<h2 class="sub">Qué se reemplaza</h2><p class="baj">${esc(s.reemplaza)}</p>`)}
          ${hoja("Form 9-S · Prestaciones", `<h2 class="sub">Prestaciones</h2><ol class="lista-num">${s.ficha.map((f) => `<li>${esc(tpl(f))}</li>`).join("")}</ol>`)}
          ${hoja("Form 9-S · Efectos", `<h2 class="sub">Efectos conocidos</h2><ol class="lista-num contra">${s.contra.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>`)}
          ${hoja("Form 9-R · Destino", `<h2 class="sub">Qué pasa con lo que se retira</h2><p class="baj">${esc(s.original)}</p>${s.panol ? `<p class="baj tenue" style="margin-top:8px">Si la unidad es dada de baja, la pieza vuelve al pañol. Valor de devolución: ${ahn(s.panol)} ahn.</p>` : ""}`)}
        </div>
        <div><div class="plano">${cuerpo({ mejoras: new Set(zonas), todo, resalta: zonas })}</div>
          <p style="margin-top:12px"><a class="boton" href="#/simulador">Probarla en el simulador</a></p></div>
      </div>
      <nav class="pasos-serie" aria-label="Otras series">
        ${ant ? `<a class="boton linea" href="#/serie/${ant.cod.toLowerCase()}">← ${ant.cod} ${esc(ant.nombre)}</a>` : `<a class="boton linea" href="#/series">← La escalera</a>`}
        ${sig ? `<a class="boton" href="#/serie/${sig.cod.toLowerCase()}">${sig.cod} ${esc(sig.nombre)} →</a>` : `<a class="boton" href="#/turnos">Pedir turno →</a>`}
      </nav>
    </div>`;
  }

  /* ---------- ¿Cuánto cobrarías? ---------- */
  let sim = new Set();
  try { sim = new Set(JSON.parse(leer("tyu-sim") || "[]").filter((id) => P[id])); } catch { sim = new Set(); }
  if (Q.get("sim")) sim = new Set(Q.get("sim").split(",").map((x) => x.trim().toUpperCase()).filter((id) => P[id]));
  depurar(sim);

  // El nombre se borra letra por letra a medida que se va la carne.
  function nombreEnCuartel(nombre, carne, conNuca, todo) {
    const limpio = nombre.trim() || "Tu nombre";
    if (todo) return `<span>Nombre civil: en el archivo.</span><b>${esc(aspirante)}</b>`;
    const letras = [...limpio];
    const idx = letras.map((c, i) => i).filter((i) => letras[i] !== " ").sort((a, b) => hash(limpio + a) - hash(limpio + b));
    const tapar = new Set(idx.slice(0, Math.round(idx.length * (100 - carne) / 100)));
    const visto = letras.map((c, i) => (tapar.has(i) ? "▮" : esc(c))).join("");
    if (conNuca) return `<span>Así figurás en el cuartel:</span><b>${esc(aspirante)}</b><span><s>${visto}</s> · queda en el archivo</span>`;
    return `<span>Así figurás en el cuartel:</span><b>${visto}</b>`;
  }

  function vistaSimulador() {
    return `<div class="envase">
      ${hoja("Form 9-Q · Simulador de salario", `<p class="rot">¿Cuánto cobrarías?</p><h1 class="titulo">Elegí qué <em>cambiar.</em></h1>
        <p class="baj" style="margin-top:12px">Tocá una parte del plano o elegila de la lista. El Programa respeta el orden de la escalera: no se instala una serie sin la anterior.</p>`)}
      <div class="sim" id="sim"></div>
    </div>`;
  }
  function pintarSimulador() {
    const caja = $("#sim"); if (!caja) return;
    const c = cuentas(sim);
    const zonas = new Set([...sim].map((id) => P[id].zona));
    const frase = D.simulador.frases.slice().sort((a, b) => a.hasta - b.hasta).find((f) => c.carne <= f.hasta) || D.simulador.frases[0];
    const nombre = leer("tyu-nombre") || "";
    caja.innerHTML = `
      <div class="plano">${cuerpo({ mejoras: zonas, todo: c.todo, toque: true })}</div>
      <div class="lector">
        <div class="medidor carne"><small>Carne restante</small><strong>${c.carne} %</strong><div class="barra-carne" style="--c:${c.carne}%"><i></i></div></div>
        <div class="medidor sueldo"><small>Salario mensual</small><strong>${ahn(c.salario)} ahn</strong></div>
        <div class="ident"><label for="nombre">Nombre civil</label><input id="nombre" maxlength="40" autocomplete="off" value="${esc(nombre)}" placeholder="Escribí tu nombre">
          <div class="figura">${nombreEnCuartel(nombre, c.carne, sim.has("N-4"), c.todo)}</div></div>
        <p class="frase">${esc(frase.texto)}</p>
        <p class="tenue mono" style="font-size:11px;margin:8px 0 0">${esc(D.simulador.comparacion)}</p>
      </div>
      <div>
        <div class="piezas">${PIEZAS.map((p) => { const s = S[p.serie]; const f = sim.has(p.id) ? "" : falta(p.id, sim);
          return `<button type="button" class="pieza" data-pieza="${p.id}" aria-pressed="${sim.has(p.id)}" ${f ? "disabled" : ""}><span class="c">${p.serie}</span><b>${esc(p.nombre)}</b><small>${f ? esc(f) : s.dias ? s.dias + " días en el cuartel" : "sin fecha de alta"}</small><span class="m">+${ahn(s.salario)}</span></button>`; }).join("")}</div>
        <div class="recibo">Días en el cuartel: <b>${c.dias}${c.todo ? " + sin fecha de alta" : ""}</b><br>Piezas instaladas: <b>${sim.size}</b><br><span class="rojo">Si te dan de baja, el pañol recupera ${ahn(c.panol)} ahn en piezas.</span></div>
        <div class="sim-pie"><a class="boton" href="#/turnos" id="sim-turno" ${sim.size ? "" : 'aria-disabled="true"'}>Pedir turno con esto</a><button type="button" class="boton linea" id="sim-reset">Volver a la carne</button></div>
      </div>`;
  }
  function alternar(id) {
    if (!P[id]) return;
    if (sim.has(id)) sim.delete(id); else if (!falta(id, sim)) { sim.add(id); guardar("tyu-sim-ultima", P[id].serie); }
    depurar(sim); guardar("tyu-sim", JSON.stringify([...sim])); pintarSimulador();
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-pieza]");
    if (t && $("#sim")?.contains(t)) { alternar(t.dataset.pieza); return; }
    if (e.target.id === "sim-reset") { sim.clear(); guardar("tyu-sim", "[]"); pintarSimulador(); }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "nombre") return;
    guardar("tyu-nombre", e.target.value);
    const c = cuentas(sim); const fig = $(".figura"); if (fig) fig.innerHTML = nombreEnCuartel(e.target.value, c.carne, sim.has("N-4"), c.todo);
  });

  /* ---------- turnos ---------- */
  const T = D.turnos;
  const horas = (() => { const [h0, m0] = T.desde.split(":").map(Number), [h1, m1] = T.hasta.split(":").map(Number); const out = []; for (let m = h0 * 60 + m0; m <= h1 * 60 + m1; m += T.cadaMinutos) out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`); return out; })();
  const libre = (dia, hora) => hash(`${dia}|${hora}|c${D.portal.ciclo}`) % 100 >= 38;
  const box = (dia, hora) => (hash(`${hora}|${dia}|box`) % T.boxes) + 1;
  let diaSel = T.dias[3], horaSel = null;

  function comprobante(t) {
    const num = `${D.portal.ciclo}-${String(hash(t.dia + t.hora + t.quien) % 9000 + 1000)}`;
    return `<div class="comprobante"><span class="rot">Comprobante de turno · Cuartel Central de Mejora</span><span class="num">Nº ${num}</span>
      <dl><dt>Quién</dt><dd>${esc(t.quien)}</dd><dt>Serie</dt><dd>${esc(t.serie)} · ${esc(S[t.serie]?.nombre || "")}</dd><dt>Cuándo</dt><dd>${esc(t.dia)} ${esc(t.hora)}</dd><dt>Box</dt><dd>${t.serie === "M-5" ? 14 : box(t.dia, t.hora)}</dd><dt>Entrada</dt><dd>Puerta sur</dd><dt>Salida</dt><dd>Puerta norte</dd></dl>
      <div class="corte">${T.instrucciones.map(esc).join("<br>")}</div>
      <div style="color:var(--tinta)">${barras(num + t.quien, 34, `TURNO ${num}`)}</div>
      <p style="margin:0"><button type="button" class="boton linea" id="cancelar-turno">Cancelar el turno</button></p></div>`;
  }
  function vistaTurnos() {
    return `<div class="envase">${hoja("Form 9-T · Turnos", `<p class="rot">Cuartel Central de Mejora · ${T.boxes} boxes · ${D.portal.horario}</p><h1 class="titulo">Se entra <em>de a uno.</em></h1>
      <p class="baj" style="margin-top:12px">Elegí día y hora. Los turnos rayados ya están tomados. El box te lo asigna el cuartel.</p>`)}<div id="turnos"></div></div>`;
  }
  function pintarTurnos() {
    const caja = $("#turnos"); if (!caja) return;
    let actual = null; try { actual = JSON.parse(leer("tyu-turno") || "null"); } catch { actual = null; }
    if (actual) { caja.innerHTML = `<div class="grilla lado" style="padding-bottom:30px"><div>${comprobante(actual)}</div><div>${hoja("Form 9-T · Antes de venir", `<h2 class="sub">Antes de venir</h2><ol class="lista-num">${T.instrucciones.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`)}</div></div>`; return; }
    const ultima = leer("tyu-sim-ultima") || "V-1";
    caja.innerHTML = `<div class="grilla lado" style="padding-bottom:30px"><div>
      <div class="dias" role="group" aria-label="Día">${T.dias.map((d) => `<button type="button" data-dia="${d}" aria-pressed="${d === diaSel}">${d}</button>`).join("")}</div>
      <div class="horas" role="group" aria-label="Hora">${horas.map((h) => { const ok = libre(diaSel, h); return `<button type="button" data-hora="${h}" ${ok ? "" : "disabled"} aria-pressed="${h === horaSel}">${h}<small>${ok ? "libre" : "tomado"}</small></button>`; }).join("")}</div>
      <form class="form-turno" id="form-turno">
        <label>Número o nombre<input id="t-quien" required maxlength="40" value="${esc(aspirante)}"></label>
        <label>Serie<select id="t-serie">${D.series.map((s) => `<option value="${s.cod}" ${s.cod === ultima ? "selected" : ""}>${s.cod} · ${esc(s.nombre)}${s.cod === "M-5" ? " (evaluación, box 14)" : ""}</option>`).join("")}</select></label>
        <p class="tenue mono" id="t-elegido" style="font-size:12px;margin:0">${horaSel ? `${diaSel} ${horaSel} · box ${box(diaSel, horaSel)}` : "Elegí una hora libre."}</p>
        <p style="margin:0"><button class="boton" type="submit" ${horaSel ? "" : "disabled"}>Confirmar turno</button></p>
      </form></div>
      <div>${hoja("Form 9-T · Antes de venir", `<h2 class="sub">Antes de venir</h2><ol class="lista-num">${T.instrucciones.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`)}</div></div>`;
  }
  document.addEventListener("click", (e) => {
    const d = e.target.closest("[data-dia]"), h = e.target.closest("[data-hora]");
    if (d) { diaSel = d.dataset.dia; horaSel = null; pintarTurnos(); }
    if (h && !h.disabled) { horaSel = h.dataset.hora; const q = $("#t-quien")?.value, s = $("#t-serie")?.value; pintarTurnos(); if (q) $("#t-quien").value = q; if (s) $("#t-serie").value = s; }
    if (e.target.id === "cancelar-turno") { guardar("tyu-turno", null); horaSel = null; pintarTurnos(); }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "form-turno") {
      e.preventDefault(); if (!horaSel) return;
      guardar("tyu-turno", JSON.stringify({ dia: diaSel, hora: horaSel, quien: $("#t-quien").value.trim() || aspirante, serie: $("#t-serie").value }));
      pintarTurnos(); window.scrollTo({ top: 0 });
    }
    if (e.target.id === "form-consulta") { e.preventDefault(); consultar($("#c-num").value); }
  });
  if (Q.get("turno")) { const [dia, hora, serie] = Q.get("turno").split(","); if (T.dias.includes(dia) && horas.includes(hora) && S[serie]) guardar("tyu-turno", JSON.stringify({ dia, hora, serie, quien: aspirante })); }

  /* ---------- familias: consulta de unidad ---------- */
  function vistaFamilias() {
    return `<div class="envase"><div class="grilla lado">
      <div>${hoja("Form 9-F · Consulta de unidad", `<p class="rot">Familias</p><h1 class="titulo">Consultá <em>por número.</em></h1>
        <p class="baj" style="margin:12px 0 16px">El nombre civil no se usa en el cuartel. Escribí el número de la unidad: está tatuado en la nuca, debajo del código de barras.</p>
        <form class="consulta" id="form-consulta" autocomplete="off"><input id="c-num" placeholder="T9-0000-000" aria-label="Número de la unidad" maxlength="20" spellcheck="false"><button class="boton" type="submit">Consultar</button></form>
        <p class="nuca">${barras("nuca", 26)}<span>Así se ve en la nuca. El número va abajo, en letra chica.</span></p>
        <div id="c-res" aria-live="polite"></div>`)}</div>
      <div>${hoja("Form 9-F · Preguntas", `<h2 class="sub">Preguntas de las familias</h2><dl class="faq">${D.familias.map((f) => `<dt>${esc(f.p)}</dt><dd>${esc(f.r)}</dd>`).join("")}</dl>`)}</div>
    </div></div>`;
  }
  function fichaComun(n) {
    const num = `T9-${n.slice(2, 6)}-${n.slice(6)}`;
    const fijo = D.unidades[num];
    const h = hash(num);
    const tipos = [["En servicio", "servicio"], ["En servicio", "servicio"], ["En servicio", "servicio"], ["En recuperación", "servicio"], ["En reasignación", "baja"], ["Dado de baja", "baja"]];
    const [estado, clase] = fijo ? [fijo.estado, /servicio|recupera/i.test(fijo.estado) ? "servicio" : "baja"] : tipos[h % tipos.length];
    const lugar = { "En servicio": `Unidad ${(h >> 3) % 40 + 1} · ${["Llanura 9-C", "Base 9-7", "Fábrica de blindados 9-12", "Puesto de la Ruta 9"][(h >> 9) % 4]}`, "En recuperación": `Cuartel Central · box ${(h >> 5) % T.boxes + 1}`, "En reasignación": "Depósito de Bajas 9-D", "Dado de baja": "Depósito de Bajas 9-D · baja definitiva" }[estado] || "";
    const mej = D.series.slice(0, (h >> 7) % 5).map((s) => s.cod).join(", ") || "ninguna";
    const nota = { "En reasignación": "No recibe visitas ni correspondencia. La reasignación no tiene plazo.", "Dado de baja": "La placa civil se retira en la puerta sur, con documento de la familia.", "En recuperación": "Alta estimada según la serie. Las visitas esperan en el patio 2." }[estado] || "Las unidades en servicio no reciben llamadas.";
    const dia = (h >> 11) % 318 + 1, hh = String((h >> 4) % 24).padStart(2, "0"), mm = String((h >> 6) % 60).padStart(2, "0");
    return `<div class="ficha-unidad"><span class="num">${num}</span><span class="estado ${clase}">${esc(estado)}</span>
      <p>${esc(fijo ? fijo.detalle : lugar)}</p><p class="tenue">Mejoras: ${esc(fijo ? fijo.mejoras : mej)}</p><p class="tenue">Última lectura de código: día ${dia}, ${hh}:${mm}.</p><p>${esc(nota)}</p>
      <p class="mono tenue" style="font-size:10px">Consulta registrada a nombre del aspirante ${esc(aspirante)}.</p></div>`;
  }
  // La página no sabe qué números abren el legajo: calcula la huella y pregunta si existe ese archivo.
  async function consultar(texto, abrir = false) {
    const res = $("#c-res"); if (!res) return;
    const n = normalizar(texto);
    if (!n) return;
    let pase = null;
    try { const r = await fetch(`u/${huella("tyu|consulta|" + n)}.json`, { cache: "no-store" }); if (r.ok) pase = await r.json(); } catch { /* sin red */ }
    if (pase && pase.t) {
      guardar("tyu-legajo", pase.t); guardar("tyu-unidad", pase.unidad || "");
      res.innerHTML = `<div class="ficha-unidad restringida"><span class="num">${esc(texto.trim().toUpperCase())}</span><span class="estado">Consulta restringida</span><p>${esc(pase.eco || "")}</p><p><a class="boton rojo" href="#/legajo">Abrir legajo PE-6</a></p></div>`;
      menu("familias");
      if (abrir) { location.hash = "#/legajo"; }
      return;
    }
    let html;
    if (/^t9\d{7}$/.test(n)) html = fichaComun(n);
    else if (/^(t9)?p/.test(n)) html = `<div class="ficha-unidad"><span class="num">${esc(texto.trim().toUpperCase())}</span><span class="estado baja">Serie no válida</span><p>La Serie P está discontinuada. Las consultas sobre esa serie no se responden por esta vía.</p></div>`;
    else html = `<div class="ficha-unidad"><span class="num">${esc(texto.trim().toUpperCase())}</span><span class="estado">Número mal formado</span><p>Formato: T9-0000-000. Está tatuado en la nuca, debajo del código de barras.</p></div>`;
    res.innerHTML = html;
    const f = $(".ficha-unidad", res); f.classList.remove("sacude"); void f.offsetWidth; f.classList.add("sacude");
  }

  /* ---------- reglamento ---------- */
  function vistaReglamento() {
    const r = D.reglamento;
    return `<div class="envase">
      ${hoja("Form 9-A · Reglamentos", `<p class="rot">Reglamentos del Programa</p><h1 class="titulo">Lo que <em>firmás.</em></h1>`)}
      <div class="grilla dos">${Object.entries(r).map(([cod, x]) => hoja(`Reg. ${cod}`, `<h2 class="sub">${esc(x.titulo)}</h2><ol class="lista-num">${x.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>`)).join("")}</div>
      <div class="grilla dos">
        ${hoja("Form 9-D · Devoluciones", `<h2 class="sub">Devolución de piezas del Programa</h2><table class="tabla"><tr><th>Pieza</th><th>Se paga</th></tr>${D.devoluciones.map((d) => `<tr><td>${esc(d.pieza)}</td><td>${d.monto ? ahn(d.monto) + " ahn" : "consultar"}</td></tr>`).join("")}</table><p class="baj tenue" style="margin-top:10px;font-size:14px">${esc(D.devolucionNota)}</p>`)}
        ${hoja("Form 9-K · Costumbres", `<h2 class="sub">Costumbres del cuartel</h2><ol class="lista-num">${D.costumbres.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>`)}
      </div>
    </div>`;
  }

  /* ---------- legajo restringido (solo con la llave) ---------- */
  function vistaLegajo() {
    return `<div class="envase"><div class="legajo" id="legajo"><p class="rot">Consultando el archivo…</p></div></div>`;
  }
  async function pintarLegajo() {
    const caja = $("#legajo"); if (!caja) return;
    const llave = leer("tyu-legajo");
    const cerrado = () => { caja.innerHTML = `<p class="rot">Consulta restringida</p><h1>Sin acceso</h1><p class="sub-l">Este legajo no se abre desde acá. <a href="#/familias" style="color:#fff">Volver a Familias</a>.</p>`; };
    if (!llave || !/^[0-9a-f]{16,64}$/.test(llave)) return cerrado();
    let L = null;
    try { const r = await fetch(`p/${llave}.json`, { cache: "no-store" }); if (r.ok) L = await r.json(); } catch { /* sin red */ }
    if (!L) { guardar("tyu-legajo", null); menu("legajo"); return cerrado(); }
    const unidad = leer("tyu-unidad") || "";
    const bloque = (b) => {
      if (b.tipo === "tabla") return `<section><h2>${esc(b.titulo)}</h2><table class="tabla"><tr>${b.columnas.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>${b.filas.map((f) => `<tr class="${f[0] === unidad ? "esta" : ""}">${f.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></section>`;
      return `<section class="${b.tipo === "orden" ? "orden" : ""}"><h2>${esc(b.titulo)}</h2>${b.parrafos.map((p) => `<p>${esc(p)}</p>`).join("")}</section>`;
    };
    const tabla = L.bloques.filter((b) => b.tipo === "tabla").map(bloque).join("");
    const resto = L.bloques.filter((b) => b.tipo !== "tabla").map(bloque).join("");
    caja.innerHTML = `<p class="rot">${esc(L.codigo)}</p><h1>${esc(L.titulo)}</h1><p class="sub-l">${esc(L.sub)}</p>
      <div class="cols"><div>${resto}</div><div>${tabla}</div></div>
      <p class="pie-l">${esc(String(L.pie || "").replace("{aspirante}", aspirante))}</p>`;
  }

  /* ---------- rutas ---------- */
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b] = h.split("/");
    const vistas = { "": vistaPrograma, series: vistaSeries, simulador: vistaSimulador, turnos: vistaTurnos, familias: vistaFamilias, reglamento: vistaReglamento, legajo: vistaLegajo };
    let actual = a in vistas ? a : "";
    let html;
    if (a === "serie" && b) { actual = "series"; html = vistaSerie(b.toLowerCase()); }
    else html = vistas[actual]();
    menu(actual);
    $("#contenido").innerHTML = html;
    document.title = `${{ "": "Programa", series: "Series", simulador: "¿Cuánto cobrarías?", turnos: "Turnos", familias: "Familias", reglamento: "Reglamento", legajo: "Legajo" }[actual]} · Programa de Mejora`;
    if (actual === "simulador") pintarSimulador();
    if (actual === "turnos") pintarTurnos();
    if (actual === "legajo") pintarLegajo();
    if (actual === "familias" && Q.get("consulta") && !ruta.consultado) { ruta.consultado = true; $("#c-num").value = Q.get("consulta"); consultar(Q.get("consulta"), Q.has("abrir")); }
    if (h) { window.scrollTo({ top: 0 }); $("#contenido").focus({ preventScroll: true }); }
  }

  marco();
  ruta();
  window.addEventListener("hashchange", ruta);
})();
