/* Black Judge · Planta alta · Los Abogados */
(() => {
  "use strict";
  const BJ = window.BJ, C = window.BJC;
  const { $, esc, ord, hhmm, ahora } = C;

  function reloj() { $("#reloj-cab").textContent = `${hhmm(ahora())} · día ${C.diaDelAnio()} · año ${BJ.anio} d.F.`; }
  const rango = (u) => (u.desde === u.hasta ? u.desde : u.hasta > 50 ? u.desde + " o más" : u.desde + "–" + u.hasta);

  function pintar() {
    const dia = C.generarDia(), m = ahora();
    const enSala = (norma) => dia.find((c) => c.norma === norma && C.estado(c, m).clave === "sala");
    const dictadas = dia.map((c) => ({ c, e: C.estado(c, m) })).filter((x) => x.e.clave === "dictada").sort((a, b) => (a.c.inicio + a.c.dura) - (b.c.inicio + b.c.dura)).slice(-8).reverse();

    const puertas = BJ.abogados.map((a) => {
      if (a.vacia) return `
        <article class="puerta vacia" data-id="${a.id}" tabindex="0">
          <span class="luz"></span>
          <p class="p-norma">${ord(a.norma)}</p>
          <h3>${esc(a.nombre)}</h3>
          <p class="p-ley">${esc(BJ.normas[a.norma].texto)}</p>
          <div class="p-vacio"><span></span><span></span><span></span></div>
          <p class="p-estado">Sin causas</p>
        </article>`;
      const c = enSala(a.norma);
      return `
        <article class="puerta" data-id="${a.id}" tabindex="0">
          <span class="luz${c ? " encendida" : ""}"></span>
          <p class="p-norma">${ord(a.norma)}</p>
          <h3>${esc(a.nombre)}</h3>
          <p class="p-ley">${esc(BJ.normas[a.norma].texto)}</p>
          <p class="p-gente">${esc(a.gente)}</p>
          <div class="p-condena"><small>Condena pública</small>${esc(a.condena)}</div>
          <p class="p-cuenta">${C.palotes(a.cuenta)}<b>${a.cuenta}</b><small>pecados al ser tomado</small></p>
          <p class="p-estado">${c ? `En audiencia · sala ${String(c.sala).padStart(2, "0")}` : "Sin audiencia ahora"}</p>
        </article>`;
    }).join("");

    $("#vista").innerHTML = `
      <section class="pa-cab">
        <p class="hall-grabado">Planta alta · solo con citación</p>
        <h1 class="pa-titulo">Los Abogados</h1>
        <p class="pa-doctrina">«${esc(BJ.doctrina)}»</p>
        <div class="pa-texto">
          <p>Hay un Abogado por cada Norma de La Cabeza. Están debajo de El Juez y encima de todos los demás.</p>
          <p>Cada uno fue un Pecador. Tuvo su cuenta, pasó los umbrales y lo cazaron. Frente a El Juez no recibió sentencia: El Juez lo tomó. La pena no se perdonó. Se convirtió en el cargo.</p>
          <p>En la calle los llaman <b>los Sinners</b>. Black Judge usa el nombre.</p>
          <p class="pa-dicho">«Te tocó un Sinner.»</p>
        </div>
      </section>

      <section><h2 class="rotulo-piedra">Las siete puertas</h2><div class="puertas">${puertas}</div></section>

      <section class="pa-org"><h2 class="rotulo-piedra">Organigrama · tocá un cargo</h2><div id="org"></div></section>

      <section class="pa-dos">
        <div>
          <h2 class="rotulo-piedra">La cuenta</h2>
          ${C.regla(null)}
          <dl class="pa-umbrales">${BJ.umbrales.map((u) => `<div><dt>${rango(u)}</dt><dd>${esc(u.texto)}</dd></div>`).join("")}</dl>
          <p class="pa-nota">Cualquier Pecador con una cuenta alta puede terminar en esta planta. Nadie sabe qué ve El Juez para elegir. No hay retiro.</p>
        </div>
        <div>
          <h2 class="rotulo-piedra">Sentencias del día</h2>
          <ol class="pa-sent">${dictadas.length
            ? dictadas.map(({ c, e }) => `<li><span class="mono">${hhmm(c.inicio + c.dura)}</span><span><b>${esc(c.imputado)}</b> · ${esc(e.txt)}</span><span class="pa-sent-ab">${ord(c.norma)} · ${esc(C.abogadoDe(c.norma).nombre)}</span></li>`).join("")
            : `<li><span></span><span>Todavía no hay sentencias hoy.</span></li>`}</ol>
        </div>
      </section>`;
    C.organigrama($("#org"));
    document.querySelectorAll(".puerta").forEach((p) => {
      p.addEventListener("click", () => C.abrirFicha(p.dataset.id));
      p.addEventListener("keydown", (e) => { if (e.key === "Enter") C.abrirFicha(p.dataset.id); });
    });
    const id = location.hash.replace(/^#\/?/, "");
    if (id) C.abrirFicha(id);
  }

  C.cargarVentanilla().then(pintar);
  reloj();
  setInterval(reloj, 1000);
})();
