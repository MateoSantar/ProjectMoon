/* Gran Coliseo · Secretaría de Arena
   Parámetros: ?ahora=AAAA-MM-DDTHH:MM fuerza la hora (para el máster y las pruebas).
               ?cerrar borra lo guardado en este dispositivo. */
(() => {
  "use strict";
  const D = window.COLISEO;
  const $ = (s, r = document) => r.querySelector(s);
  const q = new URLSearchParams(location.search);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ahn = (n) => n.toLocaleString("es-AR") + " ahn";
  const miles = (n) => n.toLocaleString("es-AR");
  const DIAS = ["lun", "mar", "mie", "jue", "vie", "sab", "dom"];
  const DIAS_L = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const DIAS_C = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  if (q.has("cerrar")) {
    ["coliseo-entradas", "coliseo-ofrecimientos", "coliseo-archivo"].forEach((k) => localStorage.removeItem(k));
  }
  const guardado = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } };

  /* ---------- reloj ---------- */
  let desfase = 0;
  if (q.get("ahora")) { const t = new Date(q.get("ahora")); if (!isNaN(t)) desfase = t - Date.now(); }
  const ahora = () => new Date(Date.now() + desfase);
  const lunes = (base = ahora()) => { const d = new Date(base); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const fechaDe = (dia, hora, semana = 0) => { const d = lunes(); d.setDate(d.getDate() + dia + semana * 7); const [h, m] = hora.split(":").map(Number); d.setHours(h, m, 0, 0); return d; };
  const hoy = () => (ahora().getDay() + 6) % 7;
  const termino = (dia, hora) => fechaDe(dia, hora).getTime() + 60 * 60 * 1000 < ahora().getTime();

  function proximoJuicio() {
    const t = ahora().getTime();
    for (let s = 0; s < 2; s++) for (const d of D.cartelera) for (const ev of d.eventos) {
      if (ev.tipo !== "juicio") continue;
      const f = fechaDe(d.dia, ev.hora, s);
      if (f.getTime() + 60 * 60 * 1000 > t) return { ev, dia: d.dia, fecha: f, enCurso: f.getTime() <= t };
    }
    return null;
  }
  const dos = (n) => String(n).padStart(2, "0");
  function cuenta(pj) {
    if (!pj) return { txt: "—", vivo: false };
    if (pj.enCurso) return { txt: "En la arena", vivo: true };
    let s = Math.max(0, Math.floor((pj.fecha - ahora()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return { txt: (d ? `${d}<small>d</small> ` : "") + `${dos(h)}:${dos(m)}:${dos(x)}`, vivo: false };
  }
  const cuandoTxt = (pj) => {
    if (!pj) return "";
    const dias = Math.round((lunes(pj.fecha) - lunes()) / 864e5) / 7;
    const pref = pj.dia === hoy() && dias === 0 ? "Hoy" : `${DIAS_L[pj.dia]} ${pj.fecha.getDate()}`;
    return `${pref} · ${pj.ev.hora} · Arena mayor<br>Puertas a las 10:30 · cierran 11:45`;
  };

  /* ---------- tribunas ---------- */
  function vendidas(t, pj) {
    if (t.cerrada) return 0;
    const compras = guardado("coliseo-entradas").filter((e) => pj && e.causa === pj.ev.causa && e.tribuna === t.id).reduce((a, e) => a + e.cant, 0);
    if (!pj) return 0;
    if (pj.enCurso) return t.cap;
    const h = Math.max(0, (pj.fecha - ahora()) / 36e5);
    const f = t.base + (1 - t.base) * Math.exp(-h / t.ritmo);
    return Math.min(t.cap, Math.round(t.cap * f) + compras);
  }
  const puertasCerradas = (pj) => pj && (pj.enCurso || pj.fecha - ahora() < 15 * 60 * 1000);

  /* ---------- piezas ---------- */
  const luchador = (id) => D.luchadores.find((l) => l.id === id);
  const racha = (r) => `<span class="racha" title="Últimos combates">${[...r].map((c) => `<i class="${c}">${c}</i>`).join("")}</span>`;
  const recordTxt = (r) => r[2] ? `${r[0]}–${r[1]}–${r[2]}` : `${r[0]}–${r[1]}`;
  const partes = (ev) => ev.titulo.split(" c/ ");
  const nombreParte = (p) => {
    const l = luchador(p.campeon);
    const camp = l && !/persona/.test(p.como) ? `<small>Campeón: <a href="#/luchador/${l.id}">${esc(l.nombre)}</a> · ${recordTxt(l.record)}</small>` : "";
    const nom = l && /persona/.test(p.como) ? `<a href="#/luchador/${l.id}">${esc(p.nombre)}</a>` : esc(p.nombre);
    return { nom, sub: `${esc(p.detalle)} · ${esc(p.como)}`, camp };
  };
  const duelo = (ev, cls = "") => {
    const a = nombreParte(ev.actora), b = nombreParte(ev.demandada);
    return `<div class="${cls}"><div class="parte"><small>Actora · ${a.sub}</small><h4>${a.nom}</h4>${a.camp}</div><div class="vs">c/</div><div class="parte d"><small>Demandada · ${b.sub}</small><h4>${b.nom}</h4>${b.camp}</div></div>`;
  };

  /* ---------- vistas ---------- */
  function vPortada() {
    const pj = proximoJuicio();
    const ev = pj.ev;
    const [pa, pb] = partes(ev);
    const vend = D.tribunas.filter((t) => !t.cerrada && t.id !== "palcos");
    const tot = vend.reduce((a, t) => a + t.cap, 0), ven = vend.reduce((a, t) => a + vendidas(t, pj), 0);
    const b = luchador("bruna-ossek");
    const sem = D.cartelera.map((d) => d.eventos.map((e) => ({ d: d.dia, e }))).flat();
    const c = cuenta(pj);
    return `<div class="portada">
      <section class="hero">
        <p class="rot n">Próximo Juicio de Carne · Causa ${ev.causa}</p>
        <h2>${esc(pa)}<span class="c">contra</span>${esc(pb)}</h2>
        <div class="reloj"><span class="falta">${pj.enCurso ? "Se está peleando" : "Falta"}</span><div class="cifras ${c.vivo ? "vivo" : ""}" id="cuenta">${c.txt}</div><span class="cuando">${cuandoTxt(pj)}</span></div>
      </section>
      <section class="causa">
        <p class="rot">Las partes</p>
        ${duelo(ev, "partes")}
        <p class="monto">${esc(ev.reclamo)} <b>${esc(ev.siPierde)}</b></p>
        <div class="lleno"><div><span>Tribunas generales</span><span>${miles(ven)} / ${miles(tot)}</span></div><div class="barra"><i style="width:${(ven / tot * 100).toFixed(1)}%"></i></div></div>
        <p><a class="boton claro" style="color:var(--cal);border-color:var(--cal)" href="#/tribunas">Sacar entrada</a></p>
      </section>
      <div class="columnas">
        <section class="agenda ancho">
          <h3 class="bloque">La semana <small><a href="#/cartelera">cartelera completa</a></small></h3>
          ${sem.map(({ d, e }) => `<a class="fila ${termino(d, e.hora) ? "paso" : ""} ${d === hoy() ? "hoy" : ""}" href="#/cartelera/${DIAS[d]}"><div class="d">${DIAS_C[d]}<small>${e.hora}</small></div><div><span class="tag ${e.tipo}">${tipoTxt(e.tipo)}</span><b>${esc(e.titulo)}</b></div></a>`).join("")}
        </section>
        <section class="campeona">
          <p class="rot n">Campeona vigente</p>
          <p class="nom"><a href="#/luchador/${b.id}">${esc(b.nombre)}</a></p>
          <p class="rot">«${esc(b.apodo)}» · ${esc(b.raza)} · Distrito ${b.distrito}</p>
          <p class="rec">${recordTxt(b.record)}<small>en 7 años · ${racha(b.ultimos)}</small></p>
          <p style="margin:0">${esc(b.bio.split(". ").slice(0, 2).join(". "))}.</p>
          <p class="letrachica">${esc(b.letrachica)}</p>
        </section>
        <section>
          <h3 class="bloque">Sentencias <small>semana pasada</small></h3>
          <ul class="sent">${D.sentencias.map((s) => `<li><span class="c">${s.causa}</span><div><b>${esc(s.partes)}</b><br>${esc(s.fallo)}</div></li>`).join("")}</ul>
        </section>
      </div>
    </div>`;
  }
  const tipoTxt = (t) => ({ juicio: "Juicio", titulo: "Título", ritual: "Ritual", exhibicion: "Exhibición", acto: "Acto" }[t] || t);

  function vCartelera(arg) {
    const di = Math.max(0, DIAS.indexOf(arg));
    const dia = arg ? di : hoy();
    const lu = lunes();
    const tabs = DIAS.map((k, i) => { const f = new Date(lu); f.setDate(lu.getDate() + i); const tiene = D.cartelera[i].eventos.some((e) => e.tipo === "juicio" || e.tipo === "titulo"); return `<a href="#/cartelera/${k}" class="${i === dia ? "on" : ""} ${i === hoy() ? "hoy" : ""} ${tiene ? "tiene" : ""}"><b>${DIAS_C[i]}</b><small>${f.getDate()}</small><i></i></a>`; }).join("");
    const evs = D.cartelera[dia].eventos;
    const pj = proximoJuicio();
    return `<div class="titulo-seccion"><h1>Cartelera</h1><p>Semana del ${lu.getDate()}/${lu.getMonth() + 1} · año 7 d.F. · ■ = hay combate con causa</p></div>
      <nav class="dias" aria-label="Días">${tabs}</nav>
      <div class="cartelera-layout"><div>
      <p class="rot n" style="margin-bottom:10px">${DIAS_L[dia]}${dia === hoy() ? " · hoy" : ""}</p>
      ${evs.length ? evs.map((e) => evento(e, dia)).join("") : `<p class="vacio">Sin combates</p>`}
      </div>
      <aside>
        <h3 class="bloque">Próximo Juicio</h3>
        <p class="mono" style="font-size:13px;margin:0 0 6px">Causa ${pj.ev.causa} · ${esc(pj.ev.titulo)}</p>
        <div class="reloj" style="border:0;padding:0;margin:0"><div class="cifras ${cuenta(pj).vivo ? "vivo" : ""}" id="cuenta" style="font-size:64px">${cuenta(pj).txt}</div><span class="cuando">${cuandoTxt(pj)}</span></div>
        <h3 class="bloque" style="margin-top:22px">Cómo se lee</h3>
        <p style="margin:0 0 8px"><span class="tag juicio">Juicio</span>Causa con partes. Lo que se pierde se pierde.</p>
        <p style="margin:0 0 8px"><span class="tag titulo">Título</span>Defensa del cinturón del Coliseo.</p>
        <p style="margin:0 0 8px"><span class="tag">Exhibición</span>Combate sin causa. Paga la tribuna.</p>
        <p style="margin:0"><span class="tag">Ritual</span>Cerrado al público.</p>
      </aside></div>`;
  }
  function evento(e, dia) {
    const paso = termino(dia, e.hora);
    if (e.tipo === "juicio" || e.tipo === "titulo") {
      return `<article class="evento"><header><span class="hora">${e.hora}</span><p class="rot"><span class="tag ${e.tipo}">${tipoTxt(e.tipo)}</span>Causa ${e.causa}</p><h3>${esc(e.titulo)}</h3></header>
        <div class="cuerpo">${duelo(e, "duelo")}
          <p>${esc(e.reclamo)}</p><p><b>${esc(e.siPierde)}</b></p>
          <dl><dt>Firma</dt><dd>${esc(e.escribano)}</dd><dt>Armas</dt><dd>de la armería del Coliseo</dd></dl>
          ${paso && e.resultado ? `<div class="resultado"><p class="rot">Resultado</p>${esc(e.resultado)}</div>` : ""}
        </div></article>`;
    }
    return `<article class="evento"><header><span class="hora">${e.hora}</span><p class="rot"><span class="tag">${tipoTxt(e.tipo)}</span></p><h3>${esc(e.titulo)}</h3></header><div class="cuerpo"><p>${esc(e.texto)}</p></div></article>`;
  }

  let filtro = "todos";
  function vLuchadores() {
    const F = { todos: () => true, carne: (l) => l.categoria === "Carne", ajustada: (l) => l.categoria === "Ajustada", sueldo: (l) => !!l.tarifa, retirados: (l) => l.categoria === "Retirado" };
    const lista = D.luchadores.slice().sort((a, b) => b.record[0] - a.record[0]).filter(F[filtro]);
    const btn = (k, t) => `<button type="button" data-filtro="${k}" aria-pressed="${filtro === k}">${t}</button>`;
    return `<div class="titulo-seccion"><h1>Luchadores</h1><p>Récords homologados por la Secretaría de Arena</p></div>
      <div class="filtros">${btn("todos", "Todos")}${btn("carne", "Carne")}${btn("ajustada", "Ajustada")}${btn("sueldo", "Campeones a sueldo")}${btn("retirados", "Retirados")}</div>
      <div class="plantel">${lista.map((l) => `<a class="ficha" href="#/luchador/${l.id}"><span class="num">${l.distrito}</span><div class="tx">
        <h3>${esc(l.nombre)}</h3><span class="meta">${esc(l.raza)}${l.apodo ? " · «" + esc(l.apodo) + "»" : ""}</span>
        <span class="rcd">${recordTxt(l.record)}<small>${l.cicatrices} cicatrices</small></span>${racha(l.ultimos)}
        <span class="meta">${l.tarifa ? "A sueldo: " + esc(l.tarifa) : esc(l.arma)}</span></div><span class="tag cat ${l.categoria === "Carne" ? "" : ""}">${esc(l.categoria)}</span></a>`).join("") || `<p class="vacio">Nadie</p>`}</div>`;
  }
  function vLuchador(id) {
    const l = luchador(id);
    if (!l) return v404();
    const prox = [];
    D.cartelera.forEach((d) => d.eventos.forEach((e) => { if (e.actora && (e.actora.campeon === id || e.demandada.campeon === id) && !termino(d.dia, e.hora)) prox.push({ d: d.dia, e }); }));
    return `<a class="volver" href="#/luchadores">Luchadores</a>
      <div class="perfil"><section class="cartel">
        <span class="apodo">${l.apodo ? "«" + esc(l.apodo) + "» · " : ""}${esc(l.categoria)}${l.campeona ? " · campeona vigente" : ""}</span>
        <h2>${esc(l.nombre)}</h2>
        <p class="rec">${recordTxt(l.record)}<small>ganados · perdidos${l.record[2] ? " · empates" : ""}</small></p>
        <div>${racha(l.ultimos)}</div>
        ${l.letrachica ? `<p class="letrachica">${esc(l.letrachica)}</p>` : ""}
      </section>
      <div style="display:grid;gap:16px">
        <dl class="datos"><div><dt>Raza</dt><dd>${esc(l.raza)}</dd></div><div><dt>Distrito</dt><dd>${l.distrito}</dd></div><div><dt>Cicatrices</dt><dd>${l.cicatrices}</dd></div><div><dt>Categoría</dt><dd>${esc(l.categoria)}</dd></div>
          <div style="grid-column:1/-1"><dt>Arma</dt><dd>${esc(l.arma)}</dd></div><div style="grid-column:1/-1;border-bottom:0"><dt>Pelea por otros</dt><dd>${l.tarifa ? esc(l.tarifa) : "No"}</dd></div></dl>
        <p class="bio">${esc(l.bio)}</p>
        <section><h3 class="bloque">En cartelera</h3>${prox.length ? prox.map(({ d, e }) => `<p style="margin:0 0 6px"><a href="#/cartelera/${DIAS[d]}">${DIAS_L[d]} ${e.hora}</a> · <span class="tag ${e.tipo}">${tipoTxt(e.tipo)}</span>${esc(e.titulo)}</p>`).join("") : `<p class="tenue" style="margin:0">Nada esta semana.</p>`}</section>
      </div></div>`;
  }

  /* ----- tribunas ----- */
  let selTribuna = "cantera-s", cant = 1;
  function arco(cx, cy, r1x, r1y, r2x, r2y, a0, a1) {
    const p = (rx, ry, a) => `${(cx + rx * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy + ry * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    const g = a1 - a0 > 180 ? 1 : 0;
    return `M${p(r2x, r2y, a0)} A${r2x} ${r2y} 0 ${g} 1 ${p(r2x, r2y, a1)} L${p(r1x, r1y, a1)} A${r1x} ${r1y} 0 ${g} 0 ${p(r1x, r1y, a0)}Z`;
  }
  const colorOcup = (f, cerrada) => cerrada ? "#3f6b4a" : f >= 1 ? "#6f695f" : f >= .8 ? "#ff5a1f" : f >= .5 ? "#ffb08f" : "#e9e4da";
  function mapa(pj) {
    const S = { "cantera-n": [128, 94, 192, 142, 220, 320], "cantera-s": [128, 94, 192, 142, 40, 140], "forja-e": [128, 94, 192, 142, -40, 40], "forja-o": [128, 94, 192, 142, 140, 220] };
    const cx = 200, cy = 150;
    let out = "";
    for (const t of D.tribunas) {
      const f = t.cerrada ? 0 : vendidas(t, pj) / t.cap;
      const fill = colorOcup(f, t.cerrada);
      const segs = S[t.id] ? [S[t.id]] : t.id === "palcos" ? [[96, 70, 124, 91, 120, 420]] : [[96, 70, 124, 91, 60, 120]];
      segs.forEach(([a, b, c, d, a0, a1]) => { out += `<path d="${arco(cx, cy, a, b, c, d, a0, a1)}" fill="${fill}" data-t="${t.id}" tabindex="0" role="button" aria-label="${esc(t.nombre)}" class="${selTribuna === t.id ? "sel" : ""}"/>`; });
    }
    const lab = (txt, a, rx, ry, claro) => `<text x="${(cx + rx * Math.cos(a * Math.PI / 180)).toFixed(1)}" y="${(cy + ry * Math.sin(a * Math.PI / 180) + 4).toFixed(1)}" text-anchor="middle" class="${claro ? "claro" : ""}">${txt}</text>`;
    const cl = (id) => { const t = D.tribunas.find((x) => x.id === id); const f = vendidas(t, pj) / t.cap; return f >= 1 || t.cerrada; };
    out += `<ellipse cx="${cx}" cy="${cy}" rx="90" ry="66" fill="#d8c8a6" stroke="#141210" stroke-width="3"/><text x="${cx}" y="${cy + 14}" text-anchor="middle" class="arena-t">ARENA</text>`;
    out += lab("Cantera N", 270, 160, 118, cl("cantera-n")) + lab("Cantera S", 90, 160, 118, cl("cantera-s")) + lab("Forja E", 0, 160, 118, cl("forja-e")) + lab("Forja O", 180, 160, 118, cl("forja-o"));
    out += lab("Partes", 90, 110, 80, true) + lab("Palcos", 270, 110, 80, cl("palcos"));
    return `<svg viewBox="0 0 400 300" role="group" aria-label="Plano de tribunas">${out}</svg>
      <div class="leyenda"><span><i style="background:#e9e4da"></i>hay lugar</span><span><i style="background:#ffb08f"></i>más de la mitad</span><span><i style="background:#ff5a1f"></i>últimos</span><span><i style="background:#6f695f"></i>agotado</span><span><i style="background:#3f6b4a"></i>solo partes</span></div>`;
  }
  function vTribunas() {
    const pj = proximoJuicio();
    const cerr = puertasCerradas(pj);
    const t = D.tribunas.find((x) => x.id === selTribuna);
    const queda = t.cap - vendidas(t, pj);
    const max = t.cerrada ? 0 : Math.min(t.id === "palcos" ? 1 : 4, queda);
    if (cant > max) cant = Math.max(1, max);
    const mias = guardado("coliseo-entradas").slice().reverse();
    return `<div class="titulo-seccion"><h1>Tribunas</h1><p>Causa ${pj.ev.causa} · ${esc(pj.ev.titulo)} · ${DIAS_L[pj.dia]} ${pj.ev.hora}</p></div>
      <div class="boleteria">
        <section class="mapa-col"><div class="mapa">${mapa(pj)}</div>
          <div class="reloj" style="border-top-width:3px"><span class="falta">Cierra la boletería en</span><div class="cifras ${cuenta(pj).vivo ? "vivo" : ""}" id="cuenta" style="font-size:clamp(44px,9vw,72px)">${cuenta(pj).txt}</div></div></section>
        <section><h3 class="bloque">Ocupación <small>en vivo</small></h3><ul class="lista-tribunas">${D.tribunas.map((x) => {
          const v = vendidas(x, pj), f = x.cerrada ? 0 : v / x.cap, ag = !x.cerrada && v >= x.cap;
          return `<li><button type="button" data-t="${x.id}" aria-pressed="${x.id === selTribuna}"><b>${esc(x.nombre)}</b><span class="p">${x.precio ? ahn(x.precio) : "sin cargo"}</span>
            <span class="q"><span><i style="width:${(f * 100).toFixed(1)}%"></i></span><span class="${ag ? "agotado" : ""}">${x.cerrada ? "con libreta de parte" : ag ? "AGOTADO" : "quedan " + miles(x.cap - v)}</span></span></button></li>`;
        }).join("")}</ul></section>
        <form class="compra" id="compra" autocomplete="off">
          <p class="rot n">${esc(t.tipo)}</p><h3>${esc(t.nombre)}</h3>
          ${t.cerrada ? `<p>${esc(t.cerrada)}</p>` : cerr ? `<p class="sello">Puertas cerradas</p><p class="nota-compra">La boletería cierra a las 11:45. El que llega tarde mira desde la calle.</p>` : queda <= 0 ? `<p class="sello">Agotado</p><p class="nota-compra">Probá otra tribuna. La reventa en la explanada no es asunto de la Secretaría.</p>` : `
          <label>${t.id === "palcos" ? "Palcos" : "Entradas"} <span class="cantidad"><button type="button" data-cant="-1" aria-label="Menos">−</button><output id="cant">${cant}</output><button type="button" data-cant="1" aria-label="Más">+</button></span></label>
          <label>A nombre de<input type="text" id="c-nombre" maxlength="40" placeholder="Como figura en la libreta o la licencia"></label>
          <label class="check"><input type="checkbox" id="c-fora"> Soy de otro sector</label>
          <label class="check"><input type="checkbox" id="c-cica"> Voy a mostrar una cicatriz en la boletería</label>
          <div class="total"><span class="rot">Total</span><b id="c-total">${ahn(t.precio * cant)}</b></div>
          <p class="error" id="c-error"></p>
          <button class="boton" type="submit">Sacar entrada</button>
          <p class="nota-compra">Máximo ${t.id === "palcos" ? "un palco" : "cuatro entradas"} por persona. El forastero paga el doble, salvo que muestre una cicatriz (art. X).</p>`}
        </form>
      </div>
      <section class="entradas"><h3 class="bloque" style="margin-top:22px">Mis entradas <small>guardadas en este teléfono</small></h3>
        ${mias.length ? mias.map((e) => `<div class="entrada"><div class="cuerpo"><span>Gran Coliseo · Causa ${e.causa}</span><b>${esc(e.nombreTribuna)}</b><span>${esc(e.nombre)} · ${e.cant} ${e.cant > 1 ? "lugares" : "lugar"} · ${ahn(e.total)}</span><span>${esc(e.cuando)} · puertas 10:30</span></div><div class="talon"><span>N.º</span><span class="n">${e.n}</span><span class="barras"></span><span>${e.codigo}</span></div></div>`).join("") : `<p class="tenue" style="margin:0">Todavía no sacaste ninguna.</p>`}
      </section>`;
  }
  function precioTotal() {
    const t = D.tribunas.find((x) => x.id === selTribuna);
    const f = $("#c-fora"), c = $("#c-cica");
    const doble = f && f.checked && !(c && c.checked);
    return t.precio * cant * (doble ? 2 : 1);
  }

  /* ----- bolsa de campeones ----- */
  const normal = (t) => t.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
  function vCampeones() {
    const abiertas = D.bolsa.filter((o) => !o.cerrada);
    const mias = guardado("coliseo-ofrecimientos").slice().reverse();
    return `<div class="titulo-seccion"><h1>Bolsa de campeones</h1><p>Partes que buscan quien pelee por ellas · Ventanilla 3</p></div>
      <div class="bolsa">
        ${D.bolsa.map((o) => `<article class="oferta ${o.cerrada ? "cerrada" : ""}"><p class="rot n">Causa ${esc(o.causa)}</p><h3>${esc(o.parte)}</h3><p>${esc(o.texto)}</p>
          <p class="paga">${esc(o.paga)}</p><dl><dt>Categoría</dt><dd>${esc(o.categoria)}</dd><dt>Vence</dt><dd>${esc(o.vence)}</dd></dl></article>`).join("")}
        <div class="form-col">
          <form class="form" id="ofrecer" autocomplete="off">
            <p class="rot" style="color:#b9b2a5">Formulario B · Secretaría de Arena</p>
            <h3>Ofrecerse como campeón</h3>
            <label>Por qué parte<select id="o-parte">${abiertas.map((o) => `<option value="${o.id}">${esc(o.parte)}</option>`).join("")}</select></label>
            <label>Nombre<input type="text" id="o-nombre" maxlength="40"></label>
            <div class="dos">
              <label>Raza<select id="o-raza">${["Orco", "Semiorco", "Humano", "Dracónido", "Enano", "Elfo", "Mediano", "Gnomo", "Forjado", "Otra"].map((r) => `<option>${r}</option>`).join("")}</select></label>
              <label>Categoría<select id="o-cat"><option>Carne</option><option>Ajustada</option></select></label>
              <label>De dónde<select id="o-origen"><option value="5">Sector 5</option><option value="otro">Otro sector</option></select></label>
              <label>Licencia<select id="o-lic"><option value="">Sin licencia</option>${[9, 8, 7, 6, 5, 4, 3, 2, 1].map((g) => `<option value="${g}">Fixer grado ${g}</option>`).join("")}</select></label>
            </div>
            <label>Oficina (si tenés)<input type="text" id="o-ofi" maxlength="40"></label>
            <p class="error" id="o-error"></p>
            <button class="boton" type="submit">Presentar</button>
          </form>
          <div id="constancias" style="display:grid;gap:14px;margin-top:14px">${mias.map(constancia).join("")}</div>
        </div>
      </div>`;
  }
  function constancia(c) {
    return `<div class="constancia"><span class="sello">Recibido</span><p class="rot n">Constancia n.º ${c.n}</p><h3>${esc(c.nombre)}</h3>
      <p>${esc(c.raza)}, categoría ${esc(c.cat)}, se ofrece como campeón de <b>${esc(c.parte)}</b> (causa ${esc(c.causa)}).</p>
      <p>Paga: ${esc(c.paga)}. Presentarse en la Ventanilla 3 mañana a las 08:00 con libreta o licencia. Las armas propias se dejan en la puerta. Si la parte no acepta antes del vencimiento (${esc(c.vence)}), la constancia caduca.</p>
      ${c.obs ? `<p class="obs">${esc(c.obs)}</p>` : ""}</div>`;
  }

  function vReglamento() {
    return `<div class="titulo-seccion"><h1>Reglamento</h1><p>Del Gran Coliseo · vigente desde el año 1 d.F.</p></div>
      <ol class="reglas">${D.reglamento.map((r) => `<li><span class="n">${r.n}</span><div><h3>${esc(r.titulo)}</h3><p>${esc(r.texto)}</p></div></li>`).join("")}</ol>`;
  }

  /* ----- archivo (solo con llave) ----- */
  async function vArchivo() {
    const llave = localStorage.getItem("coliseo-archivo");
    if (!llave) return v404();
    let A = null;
    try { const r = await fetch(`a/${encodeURIComponent(llave)}.json`, { cache: "no-store" }); if (r.ok) A = await r.json(); } catch { /* sin red */ }
    if (!A) { localStorage.removeItem("coliseo-archivo"); return v404(); }
    return `<div class="archivo"><p class="sello">No difundir</p>
      <div class="titulo-seccion"><h1>${esc(A.titulo)}</h1><p>${esc(A.sub)}</p></div>
      <p class="intro">${esc(A.intro)}</p>
      <table class="t-cel"><tr><th>N.º</th><th>Fecha</th><th>Causa</th><th>Rival</th><th>Última entrada registrada</th></tr>
        ${A.asientos.map((x) => `<tr><td>${x.n}</td><td>${esc(x.fecha)}</td><td>${esc(x.causa)}</td><td>${esc(x.rival)}<br><span style="color:#8f897d">${esc(x.detalle)}</span></td><td class="${x.foso ? "foso" : ""}">${esc(x.ultima)}</td></tr>`).join("")}</table>
      <div class="cel">${A.asientos.map((x) => `<article class="${x.foso ? "foso" : ""}"><b>${x.n} · ${esc(x.rival)}</b>${esc(x.fecha)} · causa ${esc(x.causa)}<br>${esc(x.detalle)}<br>Última entrada: ${esc(x.ultima)}</article>`).join("")}</div>
      <p class="resto">${esc(A.resto)}</p>
      <section class="libro"><h3>${esc(A.libro.titulo)}</h3>${A.libro.lineas.map((l) => `<p>${esc(l)}</p>`).join("")}</section>
      <section class="prox"><h3>${esc(A.proximo.titulo)}</h3>${A.proximo.lineas.map((l) => `<p>${esc(l)}</p>`).join("")}</section>
      <p class="firma">${esc(A.firma)}</p></div>`;
  }

  const v404 = () => `<div class="titulo-seccion"><h1>404</h1><p>Esa sección no existe.</p></div><p><a class="boton" href="#/">Volver a la cartelera</a></p>`;

  /* ---------- enrutado ---------- */
  let vistaActual = "";
  async function ruta() {
    const [, v = "", arg = ""] = (location.hash || "#/").split("/");
    const mapaV = { "": vPortada, cartelera: vCartelera, luchadores: vLuchadores, luchador: vLuchador, tribunas: vTribunas, campeones: vCampeones, reglamento: vReglamento, archivo: vArchivo };
    const f = mapaV[v] || v404;
    const html = await f(decodeURIComponent(arg));
    $("#vista").innerHTML = html;
    vistaActual = v;
    const nav = v === "" ? "portada" : v === "luchador" ? "luchadores" : v;
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.v === nav));
  }
  function repintar() { const y = scrollY; ruta().then(() => scrollTo(0, y)); }

  /* ---------- eventos ---------- */
  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filtro]");
    if (f) { filtro = f.dataset.filtro; repintar(); return; }
    const t = e.target.closest("[data-t]");
    if (t && vistaActual === "tribunas") { selTribuna = t.dataset.t; cant = 1; repintar(); return; }
    const c = e.target.closest("[data-cant]");
    if (c) {
      const tr = D.tribunas.find((x) => x.id === selTribuna), pj = proximoJuicio();
      const max = Math.min(tr.id === "palcos" ? 1 : 4, tr.cap - vendidas(tr, pj));
      cant = Math.min(max, Math.max(1, cant + Number(c.dataset.cant)));
      $("#cant").textContent = cant; $("#c-total").textContent = ahn(precioTotal());
      return;
    }
    const lc = e.target.closest(".letrachica");
    if (lc) tocarLetra(lc);
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest("path[data-t]");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selTribuna = t.dataset.t; cant = 1; repintar(); }
    if (e.key === "Escape" && !$("#archivo-puerta").hidden) cerrarPuerta();
  });
  document.addEventListener("change", (e) => { if (e.target.id === "c-fora" || e.target.id === "c-cica") $("#c-total").textContent = ahn(precioTotal()); });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "compra") {
      e.preventDefault();
      const nombre = $("#c-nombre").value.trim();
      if (!nombre) { $("#c-error").textContent = "Falta a nombre de quién. Sin nombre no se entra."; return; }
      const pj = proximoJuicio(), t = D.tribunas.find((x) => x.id === selTribuna);
      if (puertasCerradas(pj) || t.cap - vendidas(t, pj) < cant) { repintar(); return; }
      const lista = guardado("coliseo-entradas");
      const n = String(1000 + Math.floor(Math.random() * 9000));
      const ini = t.nombre.split(" ").map((w) => w[0]).join("").toUpperCase();
      lista.push({ causa: pj.ev.causa, tribuna: t.id, nombreTribuna: t.nombre, cant, nombre, total: precioTotal(), n, codigo: `GC-${pj.ev.causa}-${ini}`, cuando: `${DIAS_L[pj.dia]} ${pj.fecha.getDate()} · ${pj.ev.hora}` });
      guardar("coliseo-entradas", lista);
      cant = 1; repintar();
    }
    if (e.target.id === "ofrecer") {
      e.preventDefault();
      const o = D.bolsa.find((x) => x.id === $("#o-parte").value);
      const nombre = $("#o-nombre").value.trim(), cat = $("#o-cat").value, origen = $("#o-origen").value, lic = $("#o-lic").value, ofi = $("#o-ofi").value.trim();
      const err = (t) => { $("#o-error").textContent = t; };
      if (!nombre) return err("Falta el nombre.");
      if (!o.categoria.includes(cat)) return err(`${o.parte} busca campeón de categoría ${o.categoria}.`);
      if (origen === "otro" && !lic) return err("Un forastero sin licencia de fixer no puede ser campeón (art. IX).");
      let obs = "";
      const of = normal(ofi).replace(/ /g, "");
      if (lic && of.includes("lighthouse")) obs = "Observación: la oficina Light House figura en el Registro como Plaga Urbana. Necesita el aval de una cuadrilla del sector antes del Juicio (art. IX).";
      else if (lic && ofi) obs = `Observación: la Secretaría consulta la clasificación de «${ofi}» en el Registro. Si es Plaga Urbana o más, hace falta aval de una cuadrilla del sector.`;
      else if (origen === "otro") obs = "Observación: forastero. Entra por la puerta 4 y paga su tribuna como cualquiera.";
      const lista = guardado("coliseo-ofrecimientos");
      lista.push({ n: "GC-B-" + (2000 + Math.floor(Math.random() * 7000)), nombre, raza: $("#o-raza").value, cat, parte: o.parte, causa: o.causa, paga: o.paga, vence: o.vence, obs });
      guardar("coliseo-ofrecimientos", lista);
      repintar();
    }
  });

  /* ---------- la letra chica ---------- */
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

  let toques = 0, ultimo = 0;
  function tocarLetra(el) {
    const t = Date.now();
    toques = t - ultimo < 1500 ? toques + 1 : 1; ultimo = t;
    el.classList.add("toque"); setTimeout(() => el.classList.remove("toque"), 160);
    if (toques >= 3) { toques = 0; abrirPuerta(); }
  }
  function abrirPuerta() { $("#archivo-puerta").hidden = false; $("#archivo-eco").textContent = ""; $("#archivo-resp").value = ""; $("#archivo-resp").focus(); }
  function cerrarPuerta() { $("#archivo-puerta").hidden = true; }
  const malas = ["Esa frase no figura.", "No. El intento queda registrado.", "La Secretaría no reconoce esa frase."];
  let intentos = 0;
  // La página no conoce la frase: calcula la huella de lo escrito y pregunta si existe ese archivo.
  async function probar(texto) {
    let pase = null;
    try {
      const r = await fetch(`puerta/${huella("coliseo|archivo|" + normal(texto))}.json`, { cache: "no-store" });
      if (r.ok) pase = await r.json();
    } catch { /* sin red: cuenta como mal */ }
    return pase && pase.t ? pase : null;
  }
  $("#archivo-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pase = await probar($("#archivo-resp").value);
    if (pase) {
      localStorage.setItem("coliseo-archivo", pase.t);
      $("#archivo-eco").textContent = pase.eco || "";
      setTimeout(() => { cerrarPuerta(); location.hash = "#/archivo"; }, 900);
    } else {
      $("#archivo-eco").textContent = malas[intentos++ % malas.length];
      const caja = $(".modal-caja"); caja.classList.remove("sacude"); void caja.offsetWidth; caja.classList.add("sacude");
    }
  });
  $("#archivo-irse").addEventListener("click", cerrarPuerta);
  $("#archivo-puerta").addEventListener("click", (e) => { if (e.target.id === "archivo-puerta") cerrarPuerta(); });

  /* ---------- arranque ---------- */
  $("#avisos").innerHTML = [...D.avisos, ...D.avisos].map((a) => `<span>${esc(a)}</span>`).join("");
  $("#pie-lema").textContent = D.lema;
  $("#pie-seguridad").textContent = D.seguridad;
  window.addEventListener("hashchange", () => { ruta(); scrollTo(0, 0); });
  setInterval(() => {
    const el = $("#cuenta"); if (!el) return;
    const c = cuenta(proximoJuicio()); el.innerHTML = c.txt; el.classList.toggle("vivo", c.vivo);
  }, 1000);
  // ?frase=… prueba la frase al cargar (para el máster y las capturas).
  if (q.get("frase")) probar(q.get("frase")).then((p) => { if (p) { localStorage.setItem("coliseo-archivo", p.t); } ruta(); });
  else ruta();
})();
