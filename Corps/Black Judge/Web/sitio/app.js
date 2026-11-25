/* Black Judge · Torre Tribunal 9 · vistas de la torre */
(() => {
  "use strict";
  const BJ = window.BJ, C = window.BJC;
  const { $, esc, ord, ahn, dos, hhmm, ahora } = C;
  const vista = $("#vista");

  $("#pie-doctrina").textContent = `«${BJ.doctrina}»`;
  $("#cab-torre").innerHTML = `${BJ.torre} <span class="cab-nido">· Nido del Sector 2</span>`;

  /* ---------- reloj de la cabecera ---------- */
  function reloj() {
    const m = ahora();
    $("#reloj-cab").textContent = `${hhmm(m)} · día ${C.diaDelAnio()} · año ${BJ.anio} d.F.`;
    const r = $("#tab-reloj");
    if (r) r.textContent = `${hhmm(m)}`;
  }

  /* ---------- VESTÍBULO ---------- */
  function vestibulo() {
    const dia = C.generarDia(), m = ahora();
    const enSala = dia.filter((c) => C.estado(c, m).clave === "sala").length;
    const top = BJ.requisitorias.filter((r) => r.recompensa && !r.capturado).sort((a, b) => b.recompensa - a.recompensa)[0];
    vista.innerHTML = `
      <section class="hall">
        <p class="hall-grabado">${esc(BJ.doctrina)}</p>
        <h1 class="hall-titulo">Cada Norma rota es un pecado.<br>El Secretario anota uno por cada una.</h1>
        ${C.regla(null)}
        <ul class="hall-umbrales">
          ${BJ.umbrales.map((u) => `<li><b>${u.desde === u.hasta ? u.desde : u.hasta > 50 ? u.desde + " o más" : u.desde + "–" + u.hasta}</b> ${esc(u.texto)}</li>`).join("")}
        </ul>
      </section>

      <section class="directorio" aria-label="Directorio de la torre">
        <h2 class="rotulo-piedra">Directorio</h2>
        <a class="dir dir-registro" href="#/registro">
          <span class="dir-planta">P1</span>
          <span class="dir-obj papel-blanco"><small>Oficina del Registro de Fixers</small><b>Consultá tu cuenta</b><em>Número de licencia → grado, sanciones y pecados.</em><span class="sello-azul mini">REGISTRO</span></span>
        </a>
        <a class="dir dir-audiencias" href="#/audiencias">
          <span class="dir-planta">P2</span>
          <span class="dir-obj chapa"><small>Planta de audiencias</small><b>${enSala} en sala</b><em>${BJ.tablero.salas} salas · juicio menor de ${BJ.tablero.minutos} minutos</em></span>
        </a>
        <a class="dir dir-requisitorias" href="#/requisitorias">
          <span class="dir-planta">P0</span>
          <span class="dir-obj salmon"><small>Requisitorias · edición ${BJ.edicion}</small><b>${esc(top.nombre)}</b><em>${ahn(top.recompensa)} · ${ord(top.norma)} Norma</em></span>
        </a>
      </section>

      <section class="seccion-org" aria-labelledby="org-t">
        <h2 class="rotulo-piedra" id="org-t">Organigrama · tocá un cargo</h2>
        <div id="org"></div>
      </section>`;
    C.organigrama($("#org"));
  }

  /* ---------- ORGANIGRAMA ---------- */
  function organigramaVista(id) {
    vista.innerHTML = `
      <section class="seccion-org solo">
        <p class="hall-grabado">Planta alta</p>
        <h1 class="titulo-piedra">Organigrama de Black Judge</h1>
        <p class="bajada">Arriba El Juez. Abajo los siete Abogados, uno por Norma. Cada uno fue un Pecador: tuvo su cuenta, lo cazaron y El Juez no lo sentenció. Lo tomó. En la calle les dicen <b>los Sinners</b>.</p>
        <div id="org"></div>
        <p class="bajada chica">No hay retiro. Nadie deja Black Judge. <a href="sinners/">Planta alta completa →</a></p>
      </section>`;
    C.organigrama($("#org"), { alTocar: (x) => { history.replaceState(null, "", `#/organigrama/${x}`); C.abrirFicha(x); } });
    if (id) C.abrirFicha(id);
  }

  /* ---------- REGISTRO ---------- */
  const limpiar = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, "");
  function registro(num) {
    const semana = BJ.licencias.filter((l) => l.pecados.length && !l.tipoOficina).slice(0, 4);
    vista.innerHTML = `
      <section class="registro papel-blanco hoja">
        <header class="reg-cab">
          <p class="reg-sub">Black Judge · Oficina del Registro de Fixers · Planta 1</p>
          <h1>Consulta pública <span>de licencias</span></h1>
        </header>
        <div class="reg-cuerpo">
          <div class="reg-col">
            <form class="reg-form" id="reg-form" autocomplete="off">
              <label for="reg-num">Paso 1 · número de licencia</label>
              <div class="reg-campo"><input id="reg-num" placeholder="FX-00-0000-000" value="${esc(num || "")}" spellcheck="false"><button>Consultar</button></div>
              <p class="reg-ayuda">El número está grabado en la placa del fixer y en todo contrato válido. Un fixer que no lo muestra no tiene licencia.</p>
            </form>
            <div id="reg-res"></div>
          </div>
          <aside class="reg-lado">
            <div class="reg-caja">
              <p class="reg-sub">Sanciones publicadas</p>
              <table class="reg-tabla">
                ${semana.map((l) => `<tr><td><a href="#/registro/${l.numero}">${l.numero}</a></td><td>${esc(BJ.normas[l.pecados.at(-1).norma].corta)} · ${ord(l.pecados.at(-1).norma)}</td></tr>`).join("")}
              </table>
            </div>
            <div class="reg-caja">
              <p class="reg-sub">Trámite</p>
              <h3>Permiso de portación</h3>
              <ol class="reg-pasos">
                <li>Licencia grado 6 o superior, con 0 pecados.</li>
                <li>Arma inscripta por un taller autorizado. El número de serie va en la solicitud.</li>
                <li>Arancel anual: 300.000 ahn. No se devuelve si se rechaza.</li>
                <li>Entrevista en la torre. Turno en 9 a 30 días.</li>
              </ol>
              <p class="reg-ayuda">La licencia de fixer no habilita a portar. Portar sin permiso es un pecado de la 7.ª Norma.</p>
            </div>
          </aside>
        </div>
      </section>`;
    $("#reg-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const n = $("#reg-num").value.trim();
      history.replaceState(null, "", `#/registro/${encodeURIComponent(n.toUpperCase())}`);
      consultar(n);
    });
    if (num) consultar(num);
  }

  function consultar(texto) {
    const res = $("#reg-res");
    const l = BJ.licencias.find((x) => limpiar(x.numero) === limpiar(texto));
    if (!l) {
      res.innerHTML = `<div class="reg-ficha nada"><p class="reg-sub">Sin resultado</p><p>No hay licencia con el número <b>${esc(texto.toUpperCase())}</b> en el Registro. Revisá los guiones y el sector.</p><p class="reg-ayuda">Presentar una licencia que no existe es un pecado de la 3.ª Norma.</p></div>`;
      return;
    }
    const n = l.pecados.length;
    const u = C.umbralDe(n);
    const sello = l.estado === "vigente" ? ["vigente", "Vigente"] : l.estado === "baja" ? ["baja", "Baja"] : ["suspendida", "Suspendida"];
    const v = C.ventanilla;
    const tarifa = v ? Object.fromEntries(v.tarifas.map(([k, p]) => [k, p])) : null;

    // quién la va a buscar
    const normas = [...new Set(l.pecados.map((p) => p.norma))];
    let quien;
    if (n === 0) quien = `<div class="quien juez"><span class="sello-negro" aria-hidden="true"><span>BJ</span></span><p><b>Nadie.</b> Cuenta en cero.<br>${l.estado === "vigente" && !l.tipoOficina ? "Apto para encargos de El Juez · 0 encargos asignados." : "Sin causas abiertas."}</p></div>`;
    else {
      const ab = normas.map((k) => C.abogadoDe(k)).map((a) => `<li><b>${esc(a.nombre)}</b></li>`).join("");
      const sobre = n >= 8 ? `<p class="quien-alto"><b>Hein, Fiscal.</b> Va en persona.</p>` : n >= 5 ? `<p class="quien-alto"><b>Landamea, Alguacil.</b> No avisa.</p>` : "";
      quien = `<div class="quien">${sobre}<p>${n >= 5 ? "Las causas siguen a cargo de:" : "Causa abierta. La lleva:"}</p><ul>${ab}</ul></div>`;
    }

    res.innerHTML = `
      <article class="reg-ficha ${sello[0]}">
        <header>
          <h2>${esc(l.numero)}</h2>
          <span class="estampa ${sello[0]}">${sello[1]}</span>
        </header>
        ${l.baja ? `<p class="reg-baja">${esc(l.baja)}. Una licencia dada de baja no habilita contratos. Si alguien la presenta, denuncialo.</p>` : ""}
        <dl class="reg-datos">
          ${l.tipoOficina
            ? `<div><dt>Oficina</dt><dd>${esc(l.oficina)} (S${l.sector})</dd></div>
               <div><dt>Clasificación</dt><dd class="rojo">${esc(l.clasificacion)}</dd></div>
               <div><dt>Integrantes</dt><dd>${esc(l.integrantes)}</dd></div>`
            : `<div><dt>Titular</dt><dd>${l.titular ? esc(l.titular) : "<i>Reservado a pedido de la oficina</i>"}</dd></div>
               <div><dt>Grado</dt><dd>${l.grado}</dd></div>
               <div><dt>Oficina</dt><dd>${esc(l.oficina)} (S${l.sector})</dd></div>`}
          <div><dt>Contratos cerrados</dt><dd>${l.contratos}</dd></div>
          <div><dt>Portación</dt><dd>${esc(l.portacion)}</dd></div>
          <div><dt>Umbral</dt><dd>${esc(u.nombre)}</dd></div>
        </dl>
        <section class="cuenta">
          <h3>Cuenta de pecados</h3>
          <div class="cuenta-num"><span class="cuenta-n">${n}</span>${C.palotes(n)}</div>
          ${C.regla(n)}
          ${quien}
          ${n ? `<table class="pecados">
            <thead><tr><th>#</th><th>Norma</th><th>Hecho</th><th>Fecha</th></tr></thead>
            <tbody>${l.pecados.map((p, i) => `<tr>
              <td>${i + 1}</td>
              <td><b>${ord(p.norma)}</b><small>${esc(C.abogadoDe(p.norma).nombre)}</small></td>
              <td>${esc(p.hecho)}${tarifa ? `<small class="conmuta">V.13 · ${esc(tarifa[ord(p.norma)] || "—")}</small>` : ""}</td>
              <td class="mono">${esc(p.fecha)}</td></tr>`).join("")}</tbody></table>` : ""}
        </section>
        <section class="historial">
          <h3>Historial en el Registro</h3>
          <ul>${l.historial.map(([f, t]) => `<li><span class="mono">${esc(f)}</span><span>${esc(t)}</span></li>`).join("")}</ul>
        </section>
        <p class="reg-pie mono">Consulta ${dos(Math.floor(Math.random() * 90) + 10)}-${Date.now() % 100000} · La cuenta no prescribe y no se borra cambiando de sector.</p>
      </article>`;
    res.scrollIntoView({ block: "nearest" });
  }

  /* ---------- AUDIENCIAS ---------- */
  let tabTimer = null;
  function audiencias() {
    vista.innerHTML = `
      <section class="tablero chapa">
        <span class="remache a"></span><span class="remache b"></span><span class="remache c"></span><span class="remache d"></span>
        <header class="tab-cab">
          <div><p class="tab-sub">Black Judge · ${esc(BJ.torre)} · Planta 2</p><h1>Audiencias en curso</h1></div>
          <div class="tab-reloj"><b id="tab-reloj">--:--</b><small>Día ${C.diaDelAnio()} · año ${BJ.anio}</small></div>
        </header>
        <div class="tab-cifras" id="tab-cifras"></div>
        <div class="tab-normas" id="tab-normas"></div>
        <div class="tab-filas" id="tab-filas" role="table"></div>
        <div class="tab-info">
          <div><h3>Testigos citados</h3><p>${esc(BJ.tablero.testigos)}</p></div>
          <div><h3>Familiares</h3><p>${esc(BJ.tablero.familiares)}</p></div>
          <div><h3>Plantas</h3><ul class="plantas"><li><b>P.0</b> Ingreso, control y depósito de armas</li><li><b>P.1</b> Registro de Fixers</li><li><b>P.2</b> Salas 01–${BJ.tablero.salas}</li><li><b>P.A</b> Los Abogados · solo con citación</li></ul></div>
        </div>
        <div class="marquesina" aria-hidden="true"><span>${BJ.tablero.marquesina.join(" · ")} · ${BJ.tablero.marquesina.join(" · ")} ·&nbsp;</span></div>
        <p class="tab-pie">Tablero informativo. El estado oficial de cada causa es el que figura en la sentencia impresa.</p>
      </section>`;
    pintarTablero();
    clearInterval(tabTimer);
    tabTimer = setInterval(() => { if ($("#tab-filas")) pintarTablero(); else clearInterval(tabTimer); }, 4000);
  }

  function pintarTablero() {
    const dia = C.generarDia(), m = ahora();
    const T = BJ.tablero;
    const abierto = m >= C.aMin(T.abre) && m < C.aMin(T.cierra);
    const con = dia.map((c) => ({ c, e: C.estado(c, m) }));
    $("#tab-reloj").textContent = hhmm(m);
    const dictadas = con.filter((x) => x.e.clave === "dictada").length;
    const salaAhora = con.filter((x) => x.e.clave === "sala");
    const buscados = con.filter((x) => (x.e.clave === "alguacil" || x.e.clave === "fiscal"));
    $("#tab-cifras").innerHTML = `
      <div><b>${dictadas.toLocaleString("es-AR").replace(/,/g, ".")}</b><small>Sentencias hoy · esta torre</small></div>
      <div><b>${salaAhora.length}/${T.salas}</b><small>Salas ocupadas</small></div>
      <div><b>${dos(T.minutos)}:00</b><small>Juicio menor</small></div>
      <div><b>${buscados.length}</b><small>Rebeldías del día</small></div>`;
    $("#tab-normas").innerHTML = BJ.abogados.map((a) => {
      const k = dia.filter((c) => c.norma === a.norma && c.inicio <= m).length;
      return `<div class="${a.vacia ? "apagada" : ""}"><span>${ord(a.norma)}</span><b>${a.vacia ? "—" : k}</b><small>${esc(a.nombre)}</small></div>`;
    }).join("");

    // qué se muestra: en sala (las que terminan antes primero), las próximas, las recién dictadas y alguna rebeldía
    const pr = (x) => x.c.inicio;
    const sala = salaAhora.sort((a, b) => (a.c.inicio + a.c.dura) - (b.c.inicio + b.c.dura)).slice(0, 6);
    const espera = con.filter((x) => x.e.clave === "espera" && x.c.inicio - m < 20).sort((a, b) => pr(a) - pr(b)).slice(0, 3);
    const dict = con.filter((x) => x.e.clave === "dictada" && m - (x.c.inicio + x.c.dura) < 12).sort((a, b) => pr(b) - pr(a)).slice(0, 3);
    const reb = buscados.filter((x) => m - x.c.inicio < 60).slice(-2);
    let filas = [...sala, ...espera, ...reb, ...dict];
    if (!abierto) filas = con.filter((x) => x.e.clave !== "espera").slice(-6).reverse();

    $("#tab-filas").innerHTML = (abierto ? "" : `<p class="tab-cerrado">Planta cerrada. Las salas abren a las ${T.abre}.</p>`) +
      `<div class="tab-fila tab-head" role="row"><span>Sala</span><span>Causa</span><span>Imputado · cargo</span><span>Hora</span><span>Estado</span></div>` +
      filas.map(({ c, e }) => {
        const ab = C.abogadoDe(c.norma);
        const quien = e.clave === "fiscal" || (c.pecados >= 8 && !c.rebelde) ? "Fiscal Hein" : e.clave === "alguacil" ? "Alguacil Landamea" : `${ab.nombre}`;
        return `<div class="tab-fila est-${e.clave}" role="row">
          <span class="t-sala">${c.rebelde && e.clave !== "espera" ? "—" : dos(c.sala)}</span>
          <span class="t-num">${c.numero}</span>
          <span class="t-imp"><b>${esc(c.imputado)}</b><em>${esc(c.cargo)}</em><small>${esc(quien)} · <b>${c.pecados} pecado${c.pecados > 1 ? "s" : ""}</b></small>
            ${e.clave === "sala" ? `<i class="barra"><i style="width:${Math.min(100, e.p * 100).toFixed(1)}%"></i></i>` : ""}</span>
          <span class="t-hora">${hhmm(c.inicio)}</span>
          <span class="t-est">${esc(e.txt)}</span>
        </div>`;
      }).join("");
  }

  /* ---------- REQUISITORIAS ---------- */
  const silueta = (tipo) => {
    const cabeza = tipo === "grupo"
      ? `<circle cx="34" cy="44" r="11"/><path d="M14 92c0-16 9-26 20-26s20 10 20 26z"/><circle cx="66" cy="44" r="11"/><path d="M46 92c0-16 9-26 20-26s20 10 20 26z"/><circle cx="50" cy="38" r="12"/><path d="M28 100c0-18 10-28 22-28s22 10 22 28z"/>`
      : `<circle cx="50" cy="40" r="17"/><path d="M18 100c0-24 14-38 32-38s32 14 32 38z"/>${tipo === "gorra" ? `<path d="M30 33c0-14 9-20 20-20s20 6 20 20z"/><rect x="28" y="30" width="44" height="5"/>` : tipo === "pelo" ? `<path d="M32 40c-2-18 8-24 18-24s20 6 18 24c-3-8-9-11-18-11s-15 3-18 11z"/>` : ""}`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><pattern id="pt" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#1d1714" opacity=".35"/></pattern></defs><rect width="100" height="100" fill="url(#pt)"/><g fill="#2b211d">${cabeza}</g><g stroke="#1d1714" opacity=".25">${[20, 40, 60, 80].map((y) => `<line x1="0" x2="100" y1="${y}" y2="${y}"/>`).join("")}</g></svg>`;
  };
  function quienCaza(r) {
    if (r.pecados >= 8) return "Va el Fiscal en persona";
    if (r.pecados >= 5) return r.porCabeza ? "Los busca el Alguacil" : "Lo busca el Alguacil";
    return `Causa abierta · cita ${C.abogadoDe(r.norma).nombre}`;
  }
  function requisitorias() {
    const D = BJ.denuncia;
    const tarjeta = (r, i) => {
      const ab = C.abogadoDe(r.norma);
      return `<article class="req${r.principal ? " principal" : ""}${r.capturado ? " capturado" : ""}">
        <figure class="req-foto">${silueta(r.silueta)}<figcaption>Causa ${esc(r.causa)}${r.principal ? " · sin foto de frente" : ""}</figcaption></figure>
        <div class="req-txt">
          <h3>${esc(r.nombre)}</h3>
          <p class="req-sub">${esc(r.sub)}</p>
          ${r.principal ? `<p class="req-hecho">${esc(r.hecho)}</p>` : ""}
          <dl>
            ${r.senias ? `<div><dt>Señas</dt><dd>${esc(r.senias)}</dd></div>` : ""}
            ${r.principal ? "" : `<div><dt>Cargo</dt><dd>${esc(r.hecho)}</dd></div>`}
            <div><dt>Norma</dt><dd>${ord(r.norma)} · ${r.pecados} pecados</dd></div>
            ${r.visto ? `<div><dt>Visto</dt><dd>${esc(r.visto)}</dd></div>` : ""}
          </dl>
          ${r.capturado ? `<p class="req-capt">${esc(r.capturado)}</p>` : `
          <p class="req-premio">${ahn(r.recompensa)}<small>${r.porCabeza ? "c/u" : esc(r.condicion || "")}</small></p>
          <p class="req-firma">Firma: ${esc(ab.nombre)}</p>
          <p class="req-caza">${quienCaza(r)}</p>
          <div class="req-botones"><button type="button" data-den="${i}">Denunciar avistaje</button><button type="button" data-rec="${i}">Reclamar recompensa</button></div>`}
        </div>
      </article>`;
    };
    vista.innerHTML = `
      <section class="pliego salmon">
        <span class="cinta c1"></span><span class="cinta c2"></span>
        <header class="pl-cab">
          <p class="pl-linea"><span>Edición ${BJ.edicion} · año ${BJ.anio} d.F.</span><span>Se pega en los 12 sectores</span></p>
          <p class="pl-sub">Black Judge · Sección Prófugos</p>
          <h1>Requisitorias</h1>
          <p class="pl-bajada">Toda persona que tenga noticia del paradero de estas personas debe informarlo.</p>
        </header>
        <p class="pl-aviso">${esc(D.aviso)} <b>${esc(D.regla)}</b></p>
        <div class="pl-grilla">${BJ.requisitorias.map(tarjeta).join("")}</div>
        <footer class="pl-pie">
          <div><h3>Cómo denunciar</h3><p>En persona, en cualquier oficina del Registro, o por línea las 24 horas. Se pide número de causa, lugar y hora del avistaje.</p><p class="pl-linea-t">Línea ${esc(D.linea)}</p></div>
          <div><h3>Para fixers</h3><ul><li>La captura cuenta como contrato cerrado en tu historial.</li><li>${esc(D.muerto)}</li><li>Con 5 pecados el prófugo es del Alguacil; con 8, del Fiscal. Cobrás igual si llegás antes.</li></ul></div>
          <div><h3>Quién firma</h3><p>Cada requisitoria la firma el Abogado de la Norma rota. Arriba de los siete está El Juez. Lo que firman no se apela.</p></div>
        </footer>
        <p class="pl-fin">Retirar o tapar este pliego antes del lunes es una falta.</p>
      </section>`;
    vista.querySelectorAll("[data-den]").forEach((b) => b.addEventListener("click", () => formulario(BJ.requisitorias[b.dataset.den], "denuncia")));
    vista.querySelectorAll("[data-rec]").forEach((b) => b.addEventListener("click", () => formulario(BJ.requisitorias[b.dataset.rec], "reclamo")));
  }

  /* ---------- formulario y comprobante ---------- */
  function abrirModal(html) {
    $("#modal-cuerpo").innerHTML = html;
    $("#modal").hidden = false;
    document.body.classList.add("sin-scroll");
  }
  function cerrarModal() { $("#modal").hidden = true; document.body.classList.remove("sin-scroll"); }
  $("#modal-cerrar").addEventListener("click", cerrarModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") cerrarModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modal").hidden) cerrarModal(); });

  function formulario(r, tipo) {
    const den = tipo === "denuncia";
    abrirModal(`
      <form class="form-req salmon" id="form-req" autocomplete="off">
        <p class="pl-sub">${den ? "Denuncia de avistaje" : "Reclamo de recompensa"} · causa ${esc(r.causa)}</p>
        <h2>${esc(r.nombre)}</h2>
        ${den ? `
          <label>Lugar<input name="lugar" required placeholder="Sector, calle, referencia"></label>
          <label>Hora<input name="hora" required placeholder="HH:MM" value="${hhmm(ahora())}"></label>
          <label>Qué viste<textarea name="que" rows="3" placeholder="Ropa, con quién, hacia dónde"></textarea></label>
          <label>Tu licencia (opcional)<input name="lic" placeholder="FX-00-0000-000"></label>`
        : `
          <label>Tu licencia de fixer<input name="lic" required placeholder="FX-00-0000-000"></label>
          <label>Entrega<select name="entrega"><option value="vida">Con vida</option><option value="muerto">Sin vida</option><option value="datos">Datos que llevaron a la captura</option></select></label>
          ${r.porCabeza ? `<label>Cabezas<input name="cabezas" type="number" min="1" max="9" value="1"></label>` : ""}`}
        <p class="form-aviso">${esc(BJ.denuncia.regla)}</p>
        <button type="submit">${den ? "Emitir denuncia" : "Emitir comprobante"}</button>
      </form>`);
    $("#form-req").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      comprobante(r, tipo, f);
    });
  }

  function comprobante(r, tipo, f) {
    const den = tipo === "denuncia";
    const ab = C.abogadoDe(r.norma);
    const lic = f.lic ? BJ.licencias.find((l) => limpiar(l.numero) === limpiar(f.lic)) : null;
    const semilla = [...(r.causa + JSON.stringify(f) + Date.now())].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const nro = `${den ? "D" : "R"}-2-${String(semilla % 1000000).padStart(6, "0")}`;
    const m = ahora();
    const notas = [];
    let monto = "—";
    if (!den) {
      const cab = r.porCabeza ? Math.max(1, Number(f.cabezas) || 1) : 1;
      const base = r.recompensa * cab;
      monto = f.entrega === "muerto" ? ahn(base / 2) : f.entrega === "datos" ? `hasta ${ahn(base)}` : ahn(base);
      if (f.entrega === "muerto") notas.push(BJ.denuncia.muerto);
    }
    if (f.lic && !lic) notas.push("Licencia no encontrada en el Registro. El pago se hace contra documento, en ventanilla.");
    if (lic) {
      const n = lic.pecados.length;
      if (lic.estado === "baja") notas.push("Licencia dada de baja. El Registro no paga a licencias inactivas y abre causa por su uso.");
      else if (lic.estado === "suspendida") notas.push("Licencia suspendida. El pago queda retenido hasta que se levante la sanción.");
      if (n >= 8) notas.push(`El reclamante tiene ${n} pecados. Presentarse en el Registro es presentarse ante el Fiscal.`);
      else if (n >= 5) notas.push(`El reclamante tiene ${n} pecados. El Alguacil fue notificado de este comprobante.`);
      else if (n > 0) notas.push(`El reclamante tiene causa abierta (${n}). El pago puede quedar retenido.`);
      else if (!den) notas.push("Cuenta en cero. La captura suma al historial como contrato cerrado.");
    }
    abrirModal(`
      <div class="comprobante">
        <div class="comp-talon">
          <p class="comp-sub">Black Judge · Registro · ${den ? "Denuncia" : "Comprobante de reclamo"}</p>
          <p class="comp-nro">${nro}</p>
          <dl>
            <div><dt>Causa</dt><dd>${esc(r.causa)} · ${esc(r.nombre)}</dd></div>
            <div><dt>Norma</dt><dd>${ord(r.norma)} · firma ${esc(ab.nombre)}</dd></div>
            ${den ? `<div><dt>Lugar</dt><dd>${esc(f.lugar)}</dd></div><div><dt>Hora</dt><dd>${esc(f.hora)}</dd></div>${f.que ? `<div><dt>Detalle</dt><dd>${esc(f.que)}</dd></div>` : ""}`
                  : `<div><dt>Entrega</dt><dd>${f.entrega === "vida" ? "Con vida" : f.entrega === "muerto" ? "Sin vida" : "Datos"}</dd></div><div><dt>Monto</dt><dd class="comp-monto">${monto}</dd></div>`}
            <div><dt>Reclamante</dt><dd>${lic ? esc(lic.numero) + (lic.titular ? " · " + esc(lic.titular) : "") : f.lic ? esc(f.lic.toUpperCase()) : "Particular"}</dd></div>
            <div><dt>Emitido</dt><dd>${hhmm(m)} · día ${C.diaDelAnio()} · año ${BJ.anio} d.F.</dd></div>
          </dl>
          ${notas.map((t) => `<p class="comp-nota">${esc(t)}</p>`).join("")}
          <p class="comp-regla">${esc(BJ.denuncia.regla)}</p>
          <span class="sello-azul">REGISTRO<br><small>${esc(BJ.torre)}</small></span>
        </div>
        <p class="comp-pie">Presentá este número en cualquier oficina del Registro. Sin número no hay pago.</p>
        <div class="comp-botones"><button type="button" onclick="window.print()">Imprimir</button></div>
      </div>`);
  }

  /* ---------- rutas ---------- */
  function ruta() {
    const h = location.hash.replace(/^#\/?/, "");
    const [p, x] = [h.split("/")[0], decodeURIComponent(h.split("/").slice(1).join("/"))];
    C.cerrarFicha();
    if (!$("#modal").hidden) cerrarModal();
    const actual = { organigrama: "organigrama", audiencias: "audiencias", registro: "registro", requisitorias: "requisitorias" }[p] || "vestibulo";
    document.querySelectorAll(".ascensor a").forEach((a) => a.classList.toggle("activa", a.dataset.p === actual));
    document.body.dataset.planta = actual;
    if (actual === "organigrama") organigramaVista(x);
    else if (actual === "audiencias") audiencias();
    else if (actual === "registro") registro(x);
    else if (actual === "requisitorias") requisitorias();
    else vestibulo();
    if (!x) window.scrollTo(0, 0);
  }

  C.cargarVentanilla().then(() => { ruta(); });
  window.addEventListener("hashchange", ruta);
  reloj();
  setInterval(reloj, 1000);
})();
