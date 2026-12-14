(() => {
  "use strict";
  const A = window.AZAREX;
  const $ = (s, r = document) => r.querySelector(s);
  const params = new URLSearchParams(location.search);
  const YA = params.has("ya");
  if (YA) document.documentElement.classList.add("ya");

  /* ---------- utilidades ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normalizar = (t) => String(t).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
  const leer = (k, def) => { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

  // ?cerrar olvida el registro de la tapada en este dispositivo; ?olvidar borra todo lo guardado
  if (params.has("cerrar")) localStorage.removeItem("azarex-tapada");
  if (params.has("olvidar")) ["azarex-tapada", "azarex-racha", "azarex-libro"].forEach((k) => localStorage.removeItem(k));
  const llaveTapada = () => { const v = localStorage.getItem("azarex-tapada") || ""; return /^[0-9a-f]{24}$/.test(v) ? v : null; };

  /* azar: ?semilla=N lo vuelve repetible (para el máster o para probar) */
  let semilla = Number(params.get("semilla")) || (params.has("demo") ? 21 : 0);
  const rnd = semilla
    ? () => { semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0; let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    : Math.random;
  const entre = (a, b) => a + Math.floor(rnd() * (b - a + 1));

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

  /* ---------- la racha (tréboles) ---------- */
  const MAX_RACHA = 7;
  let medidaRecien = false;
  let racha = leer("azarex-racha", null);
  if (racha === null || params.has("demo")) { racha = entre(2, 5); medidaRecien = true; guardar("azarex-racha", racha); }
  const trebol = (apagado) => `<svg class="trebol${apagado ? " apagado" : ""}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.3"/><circle cx="13.5" cy="6.5" r="4.3"/><circle cx="6.5" cy="13.5" r="4.3"/><circle cx="13.5" cy="13.5" r="4.3"/></svg>`;
  function pintarRacha(cambio) {
    racha = Math.max(0, Math.min(MAX_RACHA, racha));
    guardar("azarex-racha", racha);
    const el = $("#racha");
    el.innerHTML = `<span class="racha-rot">Tu racha</span><span class="racha-tr">${Array.from({ length: Math.max(racha, 3) }, (_, i) => trebol(i >= racha)).join("")}</span><b class="racha-n">${racha}</b>`;
    if (cambio) { el.classList.remove("late", "baja"); void el.offsetWidth; el.classList.add(cambio > 0 ? "late" : "baja"); }
  }

  /* ---------- cartas ---------- */
  const PALOS = ["♠", "♥", "♦", "♣"];
  const VALORES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const nuevoMazo = () => {
    const m = [];
    PALOS.forEach((p) => VALORES.forEach((v) => m.push({ v, p })));
    for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
    return m;
  };
  const total = (mano) => {
    let t = 0, ases = 0;
    mano.forEach((c) => { if (c.v === "A") { ases++; t += 11; } else t += ["J", "Q", "K"].includes(c.v) ? 10 : Number(c.v); });
    while (t > 21 && ases) { t -= 10; ases--; }
    return t;
  };
  const esBlackjack = (mano) => mano.length === 2 && total(mano) === 21;
  const carta = (c, tapada) => {
    if (tapada) return `<span class="carta tapa${c.nueva ? " entra" : ""}" aria-label="Carta tapada"></span>`;
    const roja = c.p === "♥" || c.p === "♦";
    return `<span class="carta${roja ? " roja" : ""}${c.nueva ? " entra" : ""}" aria-label="${c.v} de ${c.p}"><b>${c.v}</b><i>${c.p}</i><em>${c.p}</em></span>`;
  };
  const nombreCarta = (c) => `${c.v}${c.p}`;

  /* ---------- el juego ---------- */
  const ORD = ["PRIMERA", "SEGUNDA", "TERCERA", "CUARTA", "QUINTA"];
  let J = null;          // la partida en curso (sobrevive a los cambios de vista)
  const libroPropio = () => leer("azarex-libro", []);
  const folioNuevo = () => `8-T-${1207 + libroPropio().length}`;

  function nuevaPartida(modelo, cliente, cortesia) {
    J = {
      fase: "cortar", modelo, cliente, cortesia, folio: folioNuevo(), mazo: [], mano: 0,
      jug: [], casa: [], pegado: false, doblado: false, aviso: "", clausulas: [], extras: [], corte: 0,
    };
  }
  const robar = () => { if (J.mazo.length < 12) J.mazo = nuevoMazo(); const c = J.mazo.pop(); c.nueva = true; return c; };

  function cortar() {
    J.mazo = nuevoMazo();
    J.corte = entre(9, 44);
    J.aviso = `Corte en la carta ${J.corte}. Saludo correcto.`;
    repartir();
  }
  function repartir() {
    J.jug = [robar(), robar()];
    J.casa = [robar(), robar()];
    J.pegado = false; J.doblado = false; J.tapada = true; J.fase = "mano";
    if (esBlackjack(J.jug) || esBlackjack(J.casa)) { J.tapada = false; resolver(); }
  }
  function pedir() {
    J.jug.push(robar());
    const t = total(J.jug);
    if (t > 21) resolver();
    else if (t === 21) plantarse();
  }
  function doblar() {
    if (J.jug.length !== 2) return;
    J.doblado = true;
    J.jug.push(robar());
    if (total(J.jug) > 21) resolver(); else plantarse();
  }
  function pegarTrebol() {
    if (J.pegado || racha < 1) return;
    racha--; pintarRacha(-1);
    J.pegado = true;
    const vieja = J.jug.pop();
    J.jug.push(robar());
    J.aviso = `Pegaste un trébol. El ${nombreCarta(vieja)} vuelve al mazo.`;
    if (total(J.jug) > 21) resolver();
  }
  function plantarse() {
    J.tapada = false;
    J.fase = "casa";
    const paso = () => {
      if (total(J.casa) < 17) {
        J.casa.push(robar());
        if (instantaneo()) return paso();
        pintar(); setTimeout(paso, 520);
      } else { resolver(); if (!instantaneo()) pintar(); }
    };
    if (instantaneo()) paso(); else { pintar(); setTimeout(paso, 520); }
  }
  const instantaneo = () => YA || J.demo;

  function resolver() {
    J.tapada = false;
    const tj = total(J.jug), tc = total(J.casa);
    const m = A.modelos.find((x) => x.id === J.modelo);
    const cl = m.clausulas[J.mano];
    let quien, nota, aviso;
    if (tj > 21) {
      quien = "casa"; nota = `El cliente se pasa con ${tj}`;
      racha--; pintarRacha(-1);
      aviso = "Te pasaste. La casa extrae un trébol.";
    } else if (esBlackjack(J.jug) && !esBlackjack(J.casa)) {
      quien = "cliente"; nota = "Blackjack del cliente";
      racha++; pintarRacha(1);
      aviso = "Blackjack. La mesa te devuelve un trébol.";
    } else if (esBlackjack(J.jug) && esBlackjack(J.casa)) {
      quien = "susp"; nota = "Blackjack de los dos";
      aviso = "Los dos con blackjack. La cláusula queda en suspenso.";
    } else if (esBlackjack(J.casa)) {
      quien = "casa"; nota = "Blackjack de la casa";
      aviso = "Blackjack de la casa.";
    } else if (tc > 21) {
      quien = "cliente"; nota = `Cliente ${tj} · la casa se pasa con ${tc}`;
      aviso = "La casa se pasa. La cláusula es tuya.";
    } else if (tj > tc) {
      quien = "cliente"; nota = `Cliente ${tj} · Casa ${tc}`; aviso = "Ganaste la mano. La cláusula es tuya.";
    } else if (tc > tj) {
      quien = "casa"; nota = `Cliente ${tj} · Casa ${tc}`; aviso = "La casa gana la mano y redacta.";
    } else {
      quien = "susp"; nota = `Cliente ${tj} · Casa ${tc}`; aviso = "Empate. La cláusula queda en suspenso.";
    }
    if (J.doblado) nota += " · doblada";
    if (J.pegado) nota += " · con trébol";
    const c = { i: J.mano, tema: cl.tema, quien, texto: quien === "cliente" ? cl.cliente : quien === "casa" ? cl.casa : "", nota: `Mano ${J.mano + 1} · ${nota}` };
    J.clausulas.push(c);
    if (J.doblado && quien === "cliente") {
      const previa = [...J.clausulas].reverse().find((x) => x !== c && x.quien === "casa" && !x.tachada);
      if (previa) {
        const original = A.modelos.find((x) => x.id === J.modelo).clausulas[previa.i];
        previa.tachada = previa.texto; previa.texto = original.cliente; previa.quien = "cliente"; previa.nota += ` · reescrita en la mano ${J.mano + 1}`;
        aviso += ` Doblaste: reescribís la cláusula ${ORD[previa.i].toLowerCase()}.`;
      } else aviso += " Doblaste, pero no hay cláusula de la casa para reescribir.";
    }
    if (J.doblado && quien === "casa") {
      J.extras.push(A.extras[J.extras.length % A.extras.length]);
      aviso += " Doblaste y perdiste: la casa agrega una cláusula.";
    }
    J.aviso = aviso;
    J.fase = "resultado";
  }
  function siguiente() {
    J.mano++;
    J.aviso = "";
    if (J.mano >= 5) cerrar(); else repartir();
  }
  function cerrar() {
    const m = A.modelos.find((x) => x.id === J.modelo);
    J.clausulas.forEach((c) => {
      if (c.quien === "susp") { c.quien = "cierre"; c.texto = m.clausulas[c.i].casa; c.nota += " · redactada por la casa al cierre"; }
    });
    J.fase = "cierre";
    J.aviso = "Las cinco manos están jugadas. Las cláusulas en suspenso las redactó la casa.";
  }
  const cuenta = (lista) => {
    const n = (q) => lista.filter((c) => (q === "casa" ? c.quien === "casa" || c.quien === "cierre" : c.quien === q)).length;
    const p = [];
    const cli = n("cliente"), ca = n("casa");
    if (cli >= ca) p.push(`Cliente ${cli}`, `Casa ${ca}`); else p.push(`Casa ${ca}`, `Cliente ${cli}`);
    return p.join(" · ");
  };
  function firmar() {
    const m = A.modelos.find((x) => x.id === J.modelo);
    const libro = libroPropio();
    libro.unshift({
      folio: J.folio, cliente: J.cliente, objeto: m.objeto, resultado: cuenta(J.clausulas), estado: "Firmado en la mesa", propio: true,
      clausulas: J.clausulas.map((c) => `${ORD[c.i]} (${c.tema}). ${c.texto}`).concat(J.extras.map((e) => `ADICIONAL. ${e}`)).concat(J.cortesia ? [`DE CORTESÍA. ${A.cortesia}`] : []),
    });
    guardar("azarex-libro", libro);
    J.fase = "firmado";
    J.aviso = "Firmado. Que la suerte esté de su lado.";
  }
  function levantarse() {
    const m = A.modelos.find((x) => x.id === J.modelo);
    const libro = libroPropio();
    libro.unshift({ folio: J.folio, cliente: J.cliente, objeto: m.objeto, resultado: `Abandonado en la mano ${J.mano + 1}`, estado: "Insulto registrado", propio: true, clausulas: [] });
    guardar("azarex-libro", libro);
    J = null;
  }

  /* ---------- piezas de la mesa ---------- */
  const arco = () => `<svg class="arco" viewBox="0 0 1000 150" aria-hidden="true">
      <path id="arco-a" d="M60 18 Q500 178 940 18" fill="none"/>
      <path id="arco-b" d="M170 58 Q500 196 830 58" fill="none"/>
      <text class="arco-t1"><textPath href="#arco-a" startOffset="50%" text-anchor="middle">LA CASA SE PLANTA EN 17 · EMPATE: REDACTA LA CASA</textPath></text>
      <text class="arco-t2"><textPath href="#arco-b" startOffset="50%" text-anchor="middle">BLACKJACK DEVUELVE UN TRÉBOL</textPath></text>
    </svg>`;
  const mazo = (grande) => `<div class="mazo${grande ? " grande" : ""}" role="button" tabindex="0" aria-label="Mazo de la mesa. Arrastrá a través del mazo para cortar.">
      <span class="mazo-pila"></span><span class="mazo-tajo" aria-hidden="true"></span>
    </div>`;

  function contratoHTML() {
    const m = A.modelos.find((x) => x.id === J.modelo);
    const filas = m.clausulas.map((cl, i) => {
      const c = J.clausulas.find((x) => x.i === i);
      if (!c) return `<li class="cl vacia${i === J.mano && J.fase !== "cortar" ? " en-juego" : ""}"><span class="ord">${ORD[i]}</span><span class="tema">${esc(cl.tema)}</span><p>${i === J.mano && J.fase !== "cortar" ? "Se juega en esta mano." : `Se juega en la mano ${i + 1}.`}</p></li>`;
      const marca = { cliente: "Cliente", casa: "Casa", susp: "Suspenso", cierre: "Casa · cierre" }[c.quien];
      return `<li class="cl ${c.quien}${c.nueva !== false ? " escrita" : ""}"><span class="ord">${ORD[i]}</span><span class="tema">${esc(cl.tema)}</span><span class="marca">${marca}</span>
        ${c.tachada ? `<p class="tachada">${esc(c.tachada)}</p>` : ""}
        <p>${c.quien === "susp" ? "<i>En suspenso. La redacta la casa al cierre.</i>" : esc(c.texto)}</p><small>${esc(c.nota)}</small></li>`;
    }).join("");
    const extras = J.extras.map((e) => `<li class="cl casa extra escrita"><span class="ord">ADICIONAL</span><span class="tema">Agregada por la casa</span><span class="marca">Casa</span><p>${esc(e)}</p></li>`).join("");
    const cort = J.cortesia ? `<li class="cl casa extra"><span class="ord">DE CORTESÍA</span><span class="tema">Trébol adelantado</span><span class="marca">Casa</span><p>${esc(A.cortesia)}</p></li>` : "";
    J.clausulas.forEach((c) => { c.nueva = false; });
    const firmado = J.fase === "firmado";
    return `<article class="contrato${firmado ? " firmado" : ""}" aria-label="Contrato de mesa">
      <header class="ct-cab">
        <p class="ct-folio"><span>Contrato de mesa</span><span>N.º ${esc(J.folio)}</span></p>
        <h2>Contrato de Trato</h2>
        <p class="ct-partes">Entre <b>Azarex Corporation</b>, en adelante <i>la casa</i>, y <b>${esc(J.cliente)}</b>, en adelante <i>el cliente</i>.</p>
        <p class="ct-objeto">Objeto: ${esc(m.objeto)}.</p>
      </header>
      <ol class="ct-cl">${filas}${extras}${cort}</ol>
      <footer class="ct-firmas">
        <div><span class="linea">Crupier 0-8812</span><small>Por la casa</small></div>
        <div><span class="linea">${firmado ? `<span class="firma-cli">${esc(J.cliente)}</span>` : ""}</span><small>El cliente</small></div>
      </footer>
      ${firmado ? `<div class="sello" aria-hidden="true"><span>Firmado en la mesa</span><b>21</b><span>Azarex · piso 40</span></div>` : ""}
    </article>`;
  }

  function panoHTML() {
    const tc = J.tapada ? "?" : total(J.casa);
    const tj = total(J.jug);
    const jugando = J.fase === "mano";
    const puedeDoblar = jugando && J.jug.length === 2;
    const puedePegar = jugando && !J.pegado && racha > 0;
    let acciones = "";
    if (jugando) acciones = `<div class="acciones">
        <button type="button" class="acc prim" data-acc="pedir">Pedir</button>
        <button type="button" class="acc" data-acc="plantarse">Plantarse</button>
        <button type="button" class="acc" data-acc="doblar" ${puedeDoblar ? "" : "disabled"}>Doblar</button>
        <button type="button" class="acc trebol-btn" data-acc="pegar" ${puedePegar ? "" : "disabled"}>${trebol()} Pegar un trébol</button>
      </div>`;
    else if (J.fase === "resultado") acciones = `<div class="acciones una"><button type="button" class="acc prim" data-acc="siguiente">${J.mano >= 4 ? "Cerrar el trato" : `Repartir la mano ${J.mano + 2}`}</button></div>`;
    else if (J.fase === "cierre") acciones = `<div class="acciones una"><button type="button" class="acc prim" data-acc="firmar">Firmar en la mesa</button></div>`;
    else if (J.fase === "firmado") acciones = `<div class="acciones una"><a class="acc prim" href="#/libro">Ver el Libro de tratos</a><button type="button" class="acc" data-acc="otra">Otro trato</button></div>`;
    else if (J.fase === "casa") acciones = `<div class="acciones una"><span class="acc espera">La casa juega…</span></div>`;
    const ultima = J.clausulas[J.clausulas.length - 1];
    const resultado = J.fase === "resultado" && ultima ? ` res-${ultima.quien}` : "";
    const enJuego = J.fase === "mano" || J.fase === "casa" || J.fase === "resultado";
    return `<section class="pano${resultado}" aria-label="Paño de la mesa">
      <div class="pano-cab"><span>Mesa 21 · Trato ${esc(J.folio)}</span><span>${J.fase === "cierre" || J.fase === "firmado" ? "Cinco manos jugadas" : `Mano ${J.mano + 1} de 5`}</span></div>
      ${enJuego ? `
      <div class="lado casa-lado"><span class="lado-rot">Casa</span><div class="cartas">${J.casa.map((c, i) => carta(c, i === 1 && J.tapada)).join("")}</div><span class="tot${J.tapada ? " q" : ""}">${tc}</span></div>
      ${arco()}
      <div class="lado"><span class="lado-rot">${esc(J.cliente)}</span><div class="cartas">${J.jug.map((c) => carta(c)).join("")}</div><span class="tot${tj > 21 ? " pasado" : ""}">${tj}</span></div>` : `${arco()}<p class="pano-fin">${J.fase === "firmado" ? "Trato firmado." : "Trato listo para firmar."}</p>`}
      <p class="aviso" aria-live="polite">${esc(J.aviso || (jugando ? `En juego: cláusula ${ORD[J.mano].toLowerCase()}, ${A.modelos.find((x) => x.id === J.modelo).clausulas[J.mano].tema.toLowerCase()}.` : ""))}</p>
      ${acciones}
      <div class="pano-pie">${mazo(false)}<span>Mazo · corte en la ${J.corte || "—"}</span>${enJuego ? `<button type="button" class="levantarse" data-acc="levantarse">Levantarse de la mesa</button>` : ""}</div>
    </section>`;
  }

  function vistaMesa() {
    const C = $("#contenido");
    if (!J) {
      const sinRacha = racha < 1;
      C.innerHTML = `<section class="elegir">
        <div class="elegir-cab">
          <p class="rot">Mesa 21 · libre</p>
          <h1>Elegí qué venís a tratar</h1>
          <p class="bajada">Cinco manos. Cada mano redacta una cláusula. Lo que se gana en la mesa se firma en la mesa.</p>
        </div>
        <form class="elegir-form" id="elegir">
          <ol class="modelos">${A.modelos.map((m, i) => `
            <li><label class="modelo">
              <input type="radio" name="modelo" value="${m.id}" ${i === 0 ? "checked" : ""}>
              <span class="modelo-n">${String(i + 1).padStart(2, "0")}</span>
              <span class="modelo-t"><b>${esc(m.nombre)}</b><span>${esc(m.bajada)}</span></span>
            </label></li>`).join("")}
          </ol>
          <div class="elegir-lado">
            <label class="campo"><span>A nombre de</span><input name="cliente" maxlength="40" placeholder="Nombre, oficina o firma" required></label>
            ${sinRacha
              ? `<p class="seco">Tu racha está en cero. La casa no sienta a nadie sin tréboles.</p>
                 <button type="submit" class="btn" name="cortesia" value="1">Pedir un trébol de cortesía y sentarse</button>
                 <p class="chico">El trébol de cortesía agrega una cláusula de la casa al contrato.</p>`
              : `<button type="submit" class="btn">Sentarse a la mesa</button>
                 <p class="chico">Te sentás con ${racha} ${racha === 1 ? "trébol" : "tréboles"}. La casa no se mide.</p>`}
          </div>
        </form>
      </section>`;
      $("#elegir").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const cortesia = sinRacha;
        if (cortesia) { racha = 1; pintarRacha(1); }
        nuevaPartida(f.get("modelo"), String(f.get("cliente")).trim() || "Cliente sin nombre", cortesia);
        vistaMesa();
      });
      return;
    }
    if (J.fase === "cortar") {
      C.innerHTML = `<section class="mesa">
        <section class="pano cortar" aria-label="Paño de la mesa">
          <div class="pano-cab"><span>Mesa 21 · Trato ${esc(J.folio)}</span><span>Antes de repartir</span></div>
          ${arco()}
          <h2 class="cortar-t">Cortá la baraja</h2>
          <p class="aviso">Es el saludo. Arrastrá el dedo a través del mazo, de izquierda a derecha.</p>
          ${mazo(true)}
          <p class="chico">Sin mouse ni pantalla táctil: elegí el mazo y apretá Enter.</p>
        </section>
        ${contratoHTML()}
      </section>`;
      return;
    }
    C.innerHTML = `<section class="mesa">${panoHTML()}${contratoHTML()}</section>`;
    J.jug.concat(J.casa).forEach((c) => { c.nueva = false; });
  }

  /* acciones del paño (delegadas) */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acc]");
    if (!b || !J || b.disabled) return;
    const acc = b.dataset.acc;
    if (acc === "pedir" && J.fase === "mano") pedir();
    else if (acc === "plantarse" && J.fase === "mano") return plantarse();
    else if (acc === "doblar" && J.fase === "mano") { doblar(); if (J.fase === "casa") return; }
    else if (acc === "pegar" && J.fase === "mano") pegarTrebol();
    else if (acc === "siguiente" && J.fase === "resultado") siguiente();
    else if (acc === "firmar" && J.fase === "cierre") firmar();
    else if (acc === "otra") { J = null; }
    else if (acc === "levantarse") {
      if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.textContent = "Es un insulto. ¿Te levantás igual?"; return; }
      levantarse(); location.hash = "#/libro"; return;
    }
    pintar();
  });

  /* ---------- el corte: de izquierda a derecha saluda; al revés llama al jefe de mesa ---------- */
  document.addEventListener("pointerdown", (e) => {
    const m = e.target.closest(".mazo");
    if (!m) return;
    const r = m.getBoundingClientRect();
    const rel = (ev) => (ev.clientX - r.left) / r.width;
    const x0 = rel(e);
    let izq = x0 < 0.25, der = x0 > 0.75, orden = [];
    if (izq) orden.push("i"); if (der) orden.push("d");
    const tajo = $(".mazo-tajo", m);
    m.setPointerCapture(e.pointerId);
    const mover = (ev) => {
      const x = rel(ev);
      if (x < 0.25 && !izq) { izq = true; orden.push("i"); }
      if (x > 0.75 && !der) { der = true; orden.push("d"); }
      const a = Math.max(0, Math.min(1, Math.min(x0, x))), b = Math.max(0, Math.min(1, Math.max(x0, x)));
      tajo.style.left = `${a * 100}%`; tajo.style.width = `${(b - a) * 100}%`;
    };
    const soltar = () => {
      m.removeEventListener("pointermove", mover);
      m.removeEventListener("pointerup", soltar);
      m.removeEventListener("pointercancel", soltar);
      tajo.style.width = "0";
      if (izq && der) corte(orden[0] === "d" ? "reves" : "derecho", m);
      else { m.classList.remove("toque"); void m.offsetWidth; m.classList.add("toque"); }
    };
    m.addEventListener("pointermove", mover);
    m.addEventListener("pointerup", soltar);
    m.addEventListener("pointercancel", soltar);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#jefe").hidden) cerrarJefe();
    const m = e.target.closest && e.target.closest(".mazo");
    if (m && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); corte("derecho", m); }
  });
  function corte(sentido, m) {
    if (navigator.vibrate) navigator.vibrate(30);
    m.classList.add("cortado");
    if (sentido === "reves") return abrirJefe();
    if (J && J.fase === "cortar") { setTimeout(() => { cortar(); pintar(); }, instantaneo() ? 0 : 380); return; }
    if (J) { J.aviso = "Ya cortaste. La baraja está en juego."; pintar(); }
  }

  /* ---------- jefe de mesa: la página no sabe la clave, pregunta si existe su huella ---------- */
  const malas = [
    "La clave no corresponde a este turno.",
    "Clave rechazada. El crupier mira al piso 40.",
    "Rechazada. Un jefe de mesa no se equivoca dos veces.",
  ];
  let intentos = 0;
  function abrirJefe() {
    $("#jefe").hidden = false;
    $("#jefe-eco").textContent = ""; $("#jefe-clave").value = "";
    setTimeout(() => $("#jefe-clave").focus(), 50);
  }
  function cerrarJefe() { $("#jefe").hidden = true; document.querySelectorAll(".mazo.cortado").forEach((m) => m.classList.remove("cortado")); }
  async function probarClave(texto) {
    let pase = null;
    try {
      const r = await fetch(`puerta/${huella("azarex|tapada|" + normalizar(texto))}.json`, { cache: "no-store" });
      if (r.ok) pase = await r.json();
    } catch { /* sin red: cuenta como mal */ }
    return pase && pase.t ? pase : null;
  }
  $("#jefe-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pase = await probarClave($("#jefe-clave").value);
    if (pase) {
      localStorage.setItem("azarex-tapada", pase.t);
      $("#jefe-eco").textContent = pase.eco || "";
      setTimeout(() => { cerrarJefe(); location.hash = "#/tapada"; }, instantaneo() ? 0 : 900);
    } else {
      $("#jefe-eco").textContent = malas[intentos++ % malas.length];
      const caja = $(".jefe-caja"); caja.classList.remove("sacude"); void caja.offsetWidth; caja.classList.add("sacude");
    }
  });
  $("#jefe-volver").addEventListener("click", cerrarJefe);
  $("#jefe").addEventListener("click", (e) => { if (e.target.id === "jefe") cerrarJefe(); });

  /* ---------- registro de la tapada (se carga solo con la llave) ---------- */
  function cargarTapada() {
    return new Promise((ok, mal) => {
      if (window.TAPADA) return ok();
      const s = document.createElement("script");
      s.src = `t/${llaveTapada()}.js`; s.onload = ok; s.onerror = mal;
      document.head.appendChild(s);
    });
  }
  async function vistaTapada() {
    if (!llaveTapada()) { location.hash = "#/"; return; }
    try { await cargarTapada(); }
    catch { localStorage.removeItem("azarex-tapada"); location.hash = "#/"; return; }
    const T = window.TAPADA;
    document.body.classList.add("en-tapada");
    $("#contenido").innerHTML = `<section class="tapada">
      <header class="tp-cab">
        <p class="rot intrusa">${esc(T.rotulo)}</p>
        <h1>${esc(T.titulo)}</h1>
        <p class="bajada">${esc(T.bajada)}</p>
      </header>
      <div class="tp-grilla">
        <section class="tp-log">
          <h2 class="tit">Mesa 21 · esta noche</h2>
          <ol>${T.log.map((l) => `<li class="${l.marca ? "marca" : ""}"><time>${esc(l.hora)}</time><p>${esc(l.texto)}</p></li>`).join("")}</ol>
        </section>
        <section class="tp-trato">
          <h2 class="tit">${esc(T.trato.titulo)}</h2>
          <dl>${T.trato.datos.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
          <ol class="tp-manos">${T.trato.manos.map((m) => `<li><b>${esc(m.n)}</b><p>${esc(m.texto)}</p><span class="${m.gana === "Casa" ? "casa" : ""}">${esc(m.gana)}</span></li>`).join("")}</ol>
          <div class="tp-clausulas"><h3>Cláusulas firmadas</h3>${T.trato.clausulas.map((c) => `<p>${esc(c)}</p>`).join("")}</div>
          <p class="tp-nota">${esc(T.trato.nota)}</p>
        </section>
        <aside class="tp-lado">
          <h2 class="tit">Parches de mesa</h2>
          ${T.parches.map((p) => `<p>${esc(p)}</p>`).join("")}
          <p class="tp-cierre">${esc(T.cierre)}</p>
          <p><a class="btn sec" href="#/">Volver a la Sala</a></p>
        </aside>
      </div>
    </section>`;
  }

  /* ---------- vistas públicas ---------- */
  const pips = (n) => `<span class="pips" aria-label="Mano ${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  function vistaSala() {
    const enCurso = J && J.fase !== "firmado";
    $("#contenido").innerHTML = `
      <section class="sala-hero">
        <div class="hero-txt">
          <p class="rot">${esc(A.casa.piso)}</p>
          <h1>Para tratar con Azarex <em>se juega.</em></h1>
          <p class="bajada">No hay otra ventanilla. Elegí un trato, cortá la baraja y jugá cinco manos de blackjack contra la casa. Cada mano redacta una cláusula.</p>
          <p class="hero-acc"><a class="btn" href="#/mesa">${enCurso ? "Volver a tu mesa" : "Sentarse a una mesa"}</a><a class="btn sec" href="#/reglamento">Leer el reglamento</a></p>
        </div>
        <div class="medicion">
          <p class="rot">Medición al entrar al piso</p>
          <p class="med-n">${racha}<small>${racha === 1 ? "trébol" : "tréboles"}</small></p>
          <p class="med-tr">${Array.from({ length: MAX_RACHA }, (_, i) => trebol(i >= racha)).join("")}</p>
          <p class="chico">${medidaRecien ? "Te midieron al entrar. " : ""}${racha === 0 ? "Racha en cero: la casa no te sienta sin un trébol de cortesía." : racha <= 2 ? "Racha baja. El Mostrador 14 tasa y vende tréboles." : "Racha suficiente para sentarse."} La casa no se mide.</p>
        </div>
      </section>
      <section class="tablero" aria-label="Mesas abiertas">
        <h2 class="tit">Mesas abiertas <small>Casino Central · piso 40</small></h2>
        <div class="filas">${A.mesas.map((m) => `
          <div class="fila est-${m.estado.replace(/\s/g, "-")}">
            <span class="f-n${m.n.length > 2 ? " largo" : ""}">${esc(m.n)}</span>
            <span class="f-t"><b>${esc(m.trato)}</b><span>${esc(m.cliente)}</span></span>
            <span class="f-m">${m.mano ? pips(m.mano) : ""}</span>
            <span class="f-e">${esc(m.estado)}</span>
          </div>`).join("")}
        </div>
      </section>
      <div class="sala-bajo">
        <section class="pizarra">
          <h2 class="tit">Pizarra del Strip</h2>
          ${A.pizarra.map((p) => `<article><span class="desde">${esc(p.desde)}</span><p>${esc(p.texto)}</p></article>`).join("")}
        </section>
        <section class="costumbres">
          <h2 class="tit">Costumbres del 8</h2>
          <ul>${A.costumbres.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        </section>
      </div>`;
  }

  function vistaLibro() {
    const propios = libroPropio();
    const fila = (t) => `<details class="asiento${t.propio ? " propio" : ""}"${t.clausulas && t.clausulas.length ? "" : " data-vacio"}>
        <summary>
          <span class="a-folio">${esc(t.folio)}</span>
          <span class="a-cli"><b>${esc(t.cliente)}</b><span>${esc(t.objeto)}</span></span>
          <span class="a-res">${esc(t.resultado)}</span>
          <span class="a-est">${esc(t.estado)}</span>
        </summary>
        ${t.clausulas && t.clausulas.length ? `<ol class="a-cl">${t.clausulas.map((c) => `<li>${esc(c)}</li>`).join("")}</ol>` : `<p class="a-nada">${t.nota ? esc(t.nota) : t.propio ? "Sin cláusulas: el cliente se levantó antes de terminar." : "El texto completo se consulta en el piso 40."}</p>`}
      </details>`;
    $("#contenido").innerHTML = `<section class="libro">
      <header class="libro-cab">
        <p class="rot">Registro público · ${esc(A.casa.anio)}</p>
        <h1>Libro de tratos</h1>
        <p class="bajada">Todo trato jugado en una Mesa de Trato queda asentado. Los tuyos están arriba, marcados en rojo.</p>
      </header>
      ${propios.length ? `<h2 class="tit">Tus tratos</h2><div class="asientos">${propios.map(fila).join("")}</div>` : ""}
      <h2 class="tit">Jugados hoy en el Casino Central</h2>
      <div class="asientos">${A.libro.map(fila).join("")}</div>
    </section>`;
  }

  function vistaReglamento() {
    $("#contenido").innerHTML = `<section class="reglamento">
      <header class="libro-cab">
        <p class="rot">Reglamento de las Mesas de Trato</p>
        <h1>Cómo se trata con la casa</h1>
      </header>
      <div class="reg-grilla">
        <ol class="reglas">${A.reglamento.map((r, i) => `<li><span class="r-n">${String(i + 1).padStart(2, "0")}</span><p>${esc(r)}</p></li>`).join("")}</ol>
        <aside class="reg-lado">
          <h2 class="tit">El corte</h2>
          <svg class="corte-dib" viewBox="0 0 240 120" role="img" aria-label="El corte se hace de izquierda a derecha a través del mazo">
            <rect x="70" y="22" width="100" height="76" rx="6" fill="#efe8d6"/><rect x="66" y="26" width="100" height="76" rx="6" fill="#d8cfb8"/><rect x="62" y="30" width="100" height="76" rx="6" fill="#e2452b"/>
            <rect x="68" y="36" width="88" height="64" rx="3" fill="none" stroke="#efe8d6" stroke-width="2"/>
            <path d="M20 68 H214" stroke="#efe8d6" stroke-width="3" stroke-dasharray="7 6"/><path d="M204 58 L220 68 L204 78" fill="none" stroke="#efe8d6" stroke-width="3"/>
          </svg>
          <p>De izquierda a derecha, de un borde del mazo al otro. Se hace una vez, antes de la primera mano.</p>
          <h2 class="tit">Valores</h2>
          <table class="valores">
            <tr><td>As</td><td>1 u 11</td></tr><tr><td>2 a 10</td><td>Lo que dice</td></tr><tr><td>J · Q · K</td><td>10</td></tr><tr><td>Blackjack</td><td>As y una carta de 10, en las dos primeras</td></tr>
          </table>
        </aside>
      </div>
    </section>`;
  }

  function vistaJuegos() {
    const S = A.salon, G = A.juegos;
    const tabla = (filas, cls) => `<table class="valores ${cls || ""}">${filas.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("")}</table>`;
    $("#contenido").innerHTML = `<section class="juegos">
      <header class="libro-cab">
        <p class="rot">Salón del Casino Central · reglas de la casa</p>
        <h1>Los juegos del salón</h1>
        <p class="bajada">${esc(S.bajada)}</p>
      </header>
      <ol class="reglas j-gen">${S.reglas.map((r, i) => `<li><span class="r-n">${String(i + 1).padStart(2, "0")}</span><p>${esc(r)}</p></li>`).join("")}</ol>
      <nav class="j-ir" aria-label="Juegos">${G.map((j) => `<button type="button" class="btn sec" data-ir="j-${j.id}">${esc(j.nombre)}</button>`).join("")}</nav>
      ${G.map((j) => `
      <article class="juego" id="j-${j.id}">
        <header>
          <p class="rot">${esc(j.mesa)}</p>
          <h2 class="j-nom">${esc(j.nombre)}</h2>
          <p class="bajada">${esc(j.resumen)}</p>
        </header>
        <div class="reg-grilla">
          <div>
            <h3 class="tit">Cómo se juega</h3>
            <ol class="reglas">${j.como.map((r, i) => `<li><span class="r-n">${String(i + 1).padStart(2, "0")}</span><p>${esc(r)}</p></li>`).join("")}</ol>
          </div>
          <aside class="reg-lado">
            <h3 class="tit">Paga</h3>
            ${tabla(j.paga)}
            ${j.extra ? `<h3 class="tit j-extra">${esc(j.extra.titulo)}</h3>${tabla(j.extra.filas, j.id === "maquinas" ? "rodillos" : "")}` : ""}
            <p class="j-trebol">${trebol(!j.trebol.startsWith("Pegar"))}<span>${esc(j.trebol)}</span></p>
            <p class="j-cost"><b>Costumbre</b> ${esc(j.costumbre)}</p>
          </aside>
        </div>
      </article>`).join("")}
    </section>`;
    $("#contenido").querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => {
      const d = document.getElementById(b.dataset.ir);
      if (d) d.scrollIntoView({ behavior: YA ? "auto" : "smooth", block: "start" });
    }));
  }

  /* ---------- router ---------- */
  const SECCIONES = [["", "Sala"], ["mesa", "Mesa"], ["libro", "Libro de tratos"], ["reglamento", "Reglamento"], ["juegos", "Juegos"]];
  function pintarSecciones(activa) {
    const lista = SECCIONES.concat(llaveTapada() ? [["tapada", "Tapada"]] : []);
    $("#secciones").innerHTML = lista.map(([id, n]) => `<a href="#/${id}" class="${id === activa ? "activa" : ""}${id === "tapada" ? " intrusa" : ""}"${id === activa ? ' aria-current="page"' : ""}>${n}</a>`).join("");
  }
  let vistaActual = "";
  function pintar() {
    if (vistaActual === "mesa") vistaMesa();
  }
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "").split("/")[0];
    document.body.classList.remove("en-tapada");
    const v = ["mesa", "libro", "reglamento", "juegos", "tapada"].includes(h) ? h : "";
    const cambio = v !== vistaActual;
    vistaActual = v;
    pintarSecciones(v);
    if (v === "mesa") vistaMesa();
    else if (v === "libro") vistaLibro();
    else if (v === "reglamento") vistaReglamento();
    else if (v === "juegos") vistaJuegos();
    else if (v === "tapada") vistaTapada();
    else vistaSala();
    if (cambio && location.hash) { window.scrollTo({ top: 0 }); $("#contenido").focus({ preventScroll: true }); }
  }

  /* ---------- tiempo en el piso (no hay relojes en el Strip) ---------- */
  let inicio = Number(sessionStorage.getItem("azarex-inicio")) || Date.now();
  try { sessionStorage.setItem("azarex-inicio", String(inicio)); } catch { /* nada */ }
  const tic = () => {
    const s = Math.floor((Date.now() - inicio) / 1000);
    $("#tiempo").textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
  };

  /* ---------- demostración para capturas: ?demo=juego|cierre|firmado ---------- */
  function demo(hasta) {
    nuevaPartida("averiguacion", "Light House", false);
    if (hasta === "cortar") return;
    J.demo = true;
    cortar();
    const objetivo = hasta === "juego" ? 3 : 5;
    while (J.clausulas.length < objetivo) {
      if (J.fase === "mano") {
        if (J.jug.length === 2 && total(J.jug) === 11) doblar();
        else if (total(J.jug) < 17) { pedir(); continue; }
        else plantarse();
      }
      if (J.fase === "resultado" && J.clausulas.length < objetivo) siguiente();
    }
    if (hasta === "juego") siguiente();
    else { if (J.fase === "resultado") siguiente(); if (hasta === "firmado") firmar(); }
    J.demo = false;
  }

  /* ---------- arranque ---------- */
  $("#piso").textContent = `${A.casa.piso} · ${A.casa.anio}`;
  $("#lema").textContent = A.casa.lema;
  pintarRacha();
  if (params.get("demo")) demo(params.get("demo"));
  ruta();
  window.addEventListener("hashchange", ruta);
  tic(); setInterval(tic, 1000);
  // ?clave=… prueba una clave de jefe de mesa sin pasar por el corte (para el máster)
  if (params.get("clave")) probarClave(params.get("clave")).then((p) => { if (p) { localStorage.setItem("azarex-tapada", p.t); if (location.hash === "#/tapada") ruta(); else location.hash = "#/tapada"; } });
})();
