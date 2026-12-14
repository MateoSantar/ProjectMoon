"""Guion del máster · Capítulo 2 «La casa siempre gana» → un HTML autocontenido (fuentes e imágenes adentro)."""
import base64, io, os, sys
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).parent
FUENTES = Path(r'C:\Users\Pc\orca\ProjectMoon\.claude\skills\hojas-nueva-ciudad\assets\fonts')
IMGS = Path(r'C:\Users\Pc\craft\in')
SALIDA = AQUI / 'guion.html'


def b64(p):
    return base64.b64encode(Path(p).read_bytes()).decode()


def img(clave, pie):
    src = IMGS / f'c2_{clave}-11.png'
    if not src.exists():
        print('FALTA imagen', clave)
        return ''
    im = Image.open(src).convert('RGB')
    im.thumbnail((1400, 1400))
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=80, optimize=True)
    data = base64.b64encode(buf.getvalue()).decode()
    return f'<figure class="ilus"><img src="data:image/jpeg;base64,{data}" alt=""><figcaption>{pie}</figcaption></figure>'


def fuente(nombre, archivo, peso, estilo='normal'):
    return (f"@font-face{{font-family:'{nombre}';src:url(data:font/ttf;base64,{b64(FUENTES / archivo)}) format('truetype');"
            f"font-weight:{peso};font-style:{estilo}}}")


CSS = """
:root{--negro:#0c0c0d;--chapa:#151517;--borde:#2a2a2e;--hueso:#d6cbb6;--tenue:#8d8577;--rojo:#d0262c;--rojo2:#8e1b1b;--oro:#9c7a35;--azul:#5b7c99}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--negro);color:var(--hueso);font:16px/1.6 'Plex',system-ui,sans-serif}
a{color:var(--oro)}
.barra{position:fixed;top:0;left:0;bottom:0;width:250px;overflow:auto;background:#0a0a0b;border-right:1px solid var(--borde);padding:22px 16px;font:12px/1.5 'Mono',monospace}
.barra b{display:block;color:var(--rojo);letter-spacing:.18em;margin-bottom:12px}
.barra a{display:block;color:var(--tenue);text-decoration:none;padding:3px 0}
.barra a:hover{color:var(--hueso)}
.barra a.sub{padding-left:12px;font-size:11px}
main{margin-left:250px;max-width:1000px;padding:0 48px 120px}
@media(max-width:900px){.barra{display:none}main{margin-left:0;padding:0 18px 80px}}
.tapa{position:relative;margin:0 -48px 40px;min-height:430px;display:flex;align-items:flex-end;padding:40px 48px;border-bottom:2px solid var(--rojo)}
.tapa img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.tapa .velo{position:absolute;inset:0;background:linear-gradient(transparent 30%,var(--negro))}
.tapa div.t{position:relative}
.rotulo{font:12px 'Mono',monospace;letter-spacing:.3em;color:var(--rojo);text-transform:uppercase}
h1,h2,h3,h4{font-family:'Chakra',sans-serif;line-height:1.15;margin:1.4em 0 .5em}
h1{font-size:54px;margin:.2em 0;letter-spacing:.02em}
h2{font-size:30px;border-bottom:1px solid var(--borde);padding-bottom:8px;margin-top:2.2em}
h2 .n{color:var(--rojo);font-size:16px;display:block;font-family:'Mono',monospace;letter-spacing:.25em}
h3{font-size:21px;color:#efe6d4}
h4{font-size:16px;color:var(--oro);letter-spacing:.05em;text-transform:uppercase}
p{margin:.6em 0}
.sug{font:10px 'Mono',monospace;letter-spacing:.15em;color:var(--oro);border:1px solid var(--oro);padding:1px 5px;vertical-align:middle;margin-left:6px}
.leer{border-left:3px solid var(--hueso);background:#18171a;padding:12px 18px;margin:14px 0;font-style:italic;color:#ece3d0}
.leer:before{content:'LEER EN VOZ ALTA';display:block;font:10px 'Mono',monospace;letter-spacing:.25em;color:var(--tenue);font-style:normal;margin-bottom:4px}
.master{border:1px solid var(--rojo2);background:#1a0f10;padding:12px 18px;margin:14px 0}
.master:before{content:'SOLO MÁSTER';display:block;font:10px 'Mono',monospace;letter-spacing:.25em;color:var(--rojo);margin-bottom:4px}
.nota{border:1px solid var(--borde);background:var(--chapa);padding:12px 18px;margin:14px 0}
.nota b.t{display:block;font:11px 'Mono',monospace;letter-spacing:.2em;color:var(--oro);text-transform:uppercase;margin-bottom:4px}
.pj{border-left:3px solid var(--azul);background:#11161b;padding:10px 16px;margin:12px 0}
.pj b.t{display:block;font:11px 'Mono',monospace;letter-spacing:.2em;color:var(--azul);margin-bottom:3px}
table{width:100%;border-collapse:collapse;margin:12px 0;font-size:14.5px}
th{font:11px 'Mono',monospace;letter-spacing:.15em;text-transform:uppercase;color:var(--tenue);text-align:left;border-bottom:1px solid var(--rojo2);padding:6px 8px}
td{border-bottom:1px solid var(--borde);padding:7px 8px;vertical-align:top}
td:first-child{white-space:nowrap;color:var(--oro);font-family:'Mono',monospace}
.ilus{margin:22px 0}
.ilus img{width:100%;display:block;border:1px solid var(--borde)}
.ilus figcaption{font:11px 'Mono',monospace;letter-spacing:.12em;color:var(--tenue);margin-top:6px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
@media(max-width:800px){.grid2{grid-template-columns:1fr}}
.bloque{border:1px solid var(--oro);background:#141210;padding:14px 18px;margin:16px 0}
.bloque .nom{font:700 22px 'Chakra',sans-serif;color:#efe6d4}
.bloque .tipo{font-style:italic;color:var(--tenue);font-size:14px;margin-bottom:8px}
.bloque .sec{font:11px 'Mono',monospace;letter-spacing:.2em;color:var(--rojo);margin:10px 0 4px;text-transform:uppercase}
ul,ol{padding-left:22px}li{margin:.25em 0}
.indice{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:20px 0}
@media(max-width:800px){.indice{grid-template-columns:1fr 1fr}}
.indice a{display:block;border:1px solid var(--borde);background:var(--chapa);padding:12px;text-decoration:none;color:var(--hueso)}
.indice a span{display:block;font:11px 'Mono',monospace;color:var(--rojo);letter-spacing:.2em}
.blk{font-family:Consolas,'Courier New',monospace}
.reloj{font-family:'Mono',monospace;color:var(--rojo)}
"""

C = []  # contenido


def add(s):
    C.append(s)


# ───────────────────────── TAPA ─────────────────────────
tapa_img = img('portada', '')
tapa_src = tapa_img.split('src="')[1].split('"')[0] if tapa_img else ''
add(f'''<section class="tapa">{f'<img src="{tapa_src}" alt="">' if tapa_src else ''}<div class="velo"></div><div class="t">
<div class="rotulo">Mini-campaña · Light House · Guion del máster</div>
<h1>Capítulo 2 · La casa siempre gana</h1>
<div class="rotulo" style="color:var(--hueso)">Sector 8 · Azarex · Sesiones 3 a 6 (aprox.) · Jefa final: Ivo / La Reina del Odio</div>
</div></section>''')

add('''<div class="indice">
<a href="#prep"><span>00</span>Antes de jugar</a>
<a href="#s3"><span>01 · SESIÓN 3</span>Los Callejones del 8</a>
<a href="#s4"><span>02 · SESIÓN 4</span>El Nido: las mesas altas</a>
<a href="#s5"><span>03 · SESIÓN 5</span>El Anexo Norte</a>
<a href="#s6"><span>04 · SESIÓN 6</span>El último show</a>
<a href="#red"><span>05</span>La capa de Red (E.G.O)</a>
<a href="#pnj"><span>06</span>Reparto</a>
<a href="#cierre"><span>07</span>Después del capítulo</a>
</div>''')

# ───────────────────────── 00 PREP ─────────────────────────
add('''<h2 id="prep"><span class="n">00</span>Antes de jugar</h2>
<p>Con las sesiones 1 y 2 terminó el primer capítulo: entregaron lo de Orlando, subieron de nivel, Kai echó a Fen y a Red, encontraron un registro de la Reina del Odio y se enteraron de que <b>Kaz está en el Sector 8</b>. Ese dato es viejo: Kaz pasó por el 8 y siguió viaje. Este capítulo es el de <b>Shoko</b> (Ivo está en el casino principal) y de <b>Veil</b> (Kaz ya no está, y Karésh se fijó en él).</p>
<p><b>La idea que ordena todo:</b> el capítulo es una <b>función</b>. Afuera, los Callejones pagan con suerte. Adentro, el Nido paga con público. La Reina está calma mientras la sala esté llena; el final llega cuando la sala se vacía.</p>

<div class="nota"><b class="t">Decisiones de este guion · cambiá lo que no te cierre</b>
<ul>
<li><b>Kaz</b> (decidido): lo mandaron al <b>Sector 9</b> (Transhumanism &amp; Upgrade) a investigar <b>cómo supo Sangre de Silicio de la hija de Orlando</b>. Lo que encuentre generó <b>tensión entre Azarex y T&amp;U</b>: Azarex le fiaba baterías a Sangre de Silicio (el remito de la sesión 1, firmado «K.»), y Sangre de Silicio salió de los programas de T&amp;U. Más adelante va a haber un <b>arco de guerra entre corporaciones</b>: <b>no está escrito</b>, no lo adelantes. En el 8 solo quedó su rastro: pasó por ahí, dejó un mensaje para Veil y siguió al 9.</li>
<li><b>Veil y Karésh</b> <span class="sug">SUGERENCIA</span>: la idol pidió un cuerpo nuevo, «lindo», que cante. Karésh busca candidatos entre los músicos del 8, y uno que tocaba en la esquina de siempre tiene pelo plateado. Veil es el candidato de esta temporada.</li>
<li><b>Las ruinas de E Corp</b> (el Anexo Norte) están bajo el casino principal. De ahí salió la Reina original, Laetitia (la suerte de Azarex) y la <b>capa de Red</b>, que es un E.G.O. Se bajan <b>después del meet-and-greet</b>, cuando Shoko ya sospecha.</li>
<li><b>La pelea final</b> tiene dos lugares posibles: el <b>escenario</b> (pública) o el <b>meet-and-greet</b> (íntima). La elige cómo jugaron.</li>
<li><b>Red y Fen</b> están trabajando como si nada en las mesas altas. No son enemigos de este capítulo salvo que los PJ lo fuercen.</li>
</ul></div>

<div class="grid2">
<div class="nota"><b class="t">Nivel y ritmo</b>
<p>El grupo arranca en nivel 6. Proponé subir a <b>nivel 7 al salir del Anexo Norte</b>: la Reina está pensada para 4 PJ de nivel 7 (VD 10, dos barras).</p>
<p>Cuatro sesiones es una guía. Si una se alarga, el Anexo se puede cortar a la mitad (nivel 2) y retomar.</p></div>
<div class="nota"><b class="t">Material que ya tenés</b>
<ul>
<li>Fichas: <i>La Reina del Odio (Ivo)</i>, <i>Ivo</i>, <i>Red</i>, <i>Fen Shuffler</i>, <i>Kai</i>.</li>
<li>Rangos de Azarex: Crupier, Jefe de Mesa, Cobrador de las Familias, Jefe de Sala, Gerente de Piso.</li>
<li>Archivo de E Corp (Sesión 1/Documentos): registros EC-01 a EC-12 y el archivo especial.</li>
<li>Registros 0-01-04 (la Reina) y F-01-36 (Laetitia).</li>
</ul></div>
</div>

<div class="master">En lo que se entregue a los jugadores no se nombra que E Corp contenía estas entidades, ni sus clases, ni que Azarex las usa. Las placas de las celdas van corruptas (█). La Voz se llama Carmen solo acá.</div>
''')

# ───────────────────────── SESIÓN 3 ─────────────────────────
add('<h2 id="s3"><span class="n">01 · SESIÓN 3</span>Los Callejones del 8</h2>')
add('''<div class="nota"><b class="t">En corto</b>Light House llega al 8 siguiendo el registro de la Reina que encontraron en la sesión 2 (y el rumor de Kaz). Para entrar al Nido hace falta una invitación a las mesas altas, y la única forma de tenerla es ser otros. La sesión termina en el portón, con una mano de blackjack.</div>''')

add('''<h3>Escena 1 · Llegada: el afiche</h3>
<div class="leer">El WARP Train los deja en una estación que huele a perfume barato y a lluvia vieja. Todo el Sector 8 parece prendido a la vez: carteles, fichas pintadas en el piso, música de tres casinos pisándose. Y en cada pared la misma chica, sonriendo para nadie: traje rosa, tiara de plumas, orejas apenas puntiagudas. «¡ESTA NOCHE Y TODAS LAS NOCHES!». Tiene un hilo rojo atado al meñique.</div>
<ul>
<li>Nadie hace preguntas del afiche: es la idol nueva del casino principal, «la que nunca cancela».</li>
<li><b>Shoko</b>: no lo nota todavía. Si el jugador pregunta por el afiche, Percepción CD 15: el hilo rojo. No le digas nada más; dejá que lo relacione solo.</li>
<li>Kai (por radio) les da el contrato: <i>«El registro que encontraron apunta al casino principal de Azarex. Averigüen qué es y quién lo tiene. Discreción: Azarex cobra todo.»</i></li>
<li>Si Veil le pregunta por Kaz: <i>«Kaz está en una misión. No es de ustedes.»</i> Y corta.</li>
<div class="master">Kai sabe dónde está Kaz y por qué. No lo dice porque la investigación en el 9 toca a T&amp;U y a Azarex a la vez, y Light House no puede quedar en el medio de dos corporaciones.</div>
</ul>''')

add(img('callejones', 'FIG. 01 · UNA CLÍNICA DE SUERTE EN LOS CALLEJONES DEL 8.'))
add('''<h3>Escena 2 · La clínica de suerte</h3>
<p>Una fila de gente gris sentada contra una pared, con tubos en los brazos y una ficha apretada en la mano. Venden su suerte para pagar intereses. Salen «como dormidos» (el mismo gris del cliente que pierde contra Fen).</p>
<ul>
<li><b>Para pagar la entrada</b> alguien del grupo puede vender suerte: 50.000 ahn por «una racha». Costo: hasta el final del capítulo, una vez por sesión el máster convierte un 20 natural suyo en un 1. Que lo elijan sabiendo.</li>
<li>Los tubos suben hacia el casino. <i>Si alguien los sigue con la vista</i>: no van al edificio de la clínica, van <b>para abajo</b>. Es la primera pista del Anexo.</li>
<li><b>Bonnie</b>: la máquina de extracción tiene compartimientos donde no deberían estar. Reconoce el diseño: no es de un taller de la Cámara. Es viejo, de antes.</li>
</ul>''')

add('''<h3>Escena 3 · La cobertura</h3>
<p>Para el portón del Nido hace falta una <b>delegación invitada</b>. Hay una que nunca llegó: tres compradores de contratos del <b>Sector 6</b>, gente de <b>Ark</b>, que el Registro dio por «demorados». Sus credenciales andan por los Callejones.</p>
<table><tr><th>Camino</th><th>Qué pasa</th><th>Qué deja</th></tr>
<tr><td>Black Knives</td><td>Un cobrador de los cuchillos tiene las credenciales y las vende a cambio de una parte de lo que ganen adentro (un tercio).</td><td>Una deuda abierta con Black Knives.</td></tr>
<tr><td>Las Familias del 8</td><td>Las tiene un Cobrador de las Familias, que se las juega al blackjack. Si pierden, se las da y les cobra después.</td><td>Un Cobrador que sabe quiénes son de verdad.</td></tr>
<tr><td>Robarlas</td><td>Están en un depósito de una casa de empeño, de noche, en los Callejones.</td><td>Una escena de sigilo justo en la Noche (ver escena 5).</td></tr></table>
<div class="pj"><b class="t">VEIL</b>Tiene que hacerse pasar por gente de Ark, el que compró su contrato. Cada vez que diga «el señor Ark», que el jugador tire Engaño con ventaja si lo dice con asco controlado. Si Ark se entera algún día de que alguien usó a su delegación en el 8, va a querer saber quién.</div>
<div class="pj"><b class="t">WHISTLE / HOWL</b>Imita voces. Si alguna vez escucharon hablar a uno de los delegados (una grabación en la casa de empeño, un mensaje de voz en la credencial), puede ser su voz en el portón. Es la mejor carta de la cobertura.</div>''')

add('''<h3>Escena 4 · El músico de la esquina</h3>
<p>Un músico callejero toca en la misma esquina donde tocaba Veil. Lo reconoce: <i>«¿Vos no eras el de la lira? Te fuiste de un día para el otro. Dicen que pagaste lo de Karésh. ¿Cómo hiciste?»</i></p>
<ul>
<li>Sabe que un fixer de traje de Light House pasó por el 8 hace unas semanas, con cara de no dormir, preguntando por gente del 9. Se tomó el WARP al Sector 9 al día siguiente.</li>
<li><b>El mensaje de Kaz</b>: le dejó al músico un sobre «para el de la lira, si vuelve». Adentro, una partitura vieja de Veil y una línea: <i>«No toques para Karésh. Estoy bien. Me voy al 9. No le preguntes a Kai.»</i></li>
<li><b>La Voz para Veil</b> <span class="sug">SUGERENCIA</span>: si Veil está al borde, este es el momento. Carmen, con voz de Kaz o de su padre: «¿Y si se fue sin vos?», «¿Y si no te dijo nada porque no quería que fueras?».</li>
<li>Si Veil toca con él (Interpretación CD 13), el músico le pasa algo más: <i>«Están buscando músicos. Pagan bien. Los que van, no vuelven a tocar acá.»</i></li>
</ul>''')

add('''<h3>Escena 5 · La Noche de los Callejones <span class="reloj">2:33 – 3:53</span></h3>
<p>Si todavía no tienen las credenciales, les toca la Noche en el 8. Las <b>Familias</b> cobran por una puerta cerrada: 5.000 ahn por cabeza, o un favor. Si no pagan, a la calle.</p>
<ul>
<li>Desde una ventana pueden ver algo que sale de caza: una figura con <b>capa roja</b> que camina tranquila entre los Sweepers. Los Sweepers no la tocan. Ella sí a ellos. Es Red. No se acerca.</li>
<li>Si están afuera: los Sweepers son letales desde la segunda oleada. Se corre o se encierra.</li>
</ul>''')

add(img('porton', 'FIG. 02 · EL PORTÓN DEL NIDO: NO PIDEN PAPELES, PIDEN UNA MANO.'))
add('''<h3>Escena 6 · El portón</h3>
<div class="leer">El portón del Nido no tiene ventanilla. Tiene una mesa de blackjack bajo un reflector, un crupier mediano con guantes blancos y dos de seguridad que no los miran a ellos: miran las manos. «Bienvenidos al Nido. Una mano, por favor. La casa no pide papeles: la casa los lee.»</div>
<ul>
<li><b>Una mano de blackjack</b>, representada por el que hable de jefe de la delegación: tres tiradas enfrentadas de Juego (o CAR) contra el crupier (+4). Si ganan 2 de 3, pasan como invitados.</li>
<li>Si pierden: <b>pasan igual</b>, pero quedan anotados como deudores de la casa (una ficha negra con su nombre falso). Al final del capítulo, alguien la va a querer cobrar.</li>
<li>Si hacen trampa y los descubren: no los echan. Los pasan, y un Jefe de Sala los sigue toda la noche.</li>
</ul>
<p><b>Fin de la sesión 3</b>: el portón se abre. Del otro lado, un salón tan grande que tiene clima propio. Al fondo, en un escenario, la idol saluda.</p>''')

# ───────────────────────── SESIÓN 4 ─────────────────────────
add('<h2 id="s4"><span class="n">02 · SESIÓN 4</span>El Nido: las mesas altas</h2>')
add('''<div class="nota"><b class="t">En corto</b>Adentro. Las mesas altas, donde se reparten contratos entre corporaciones, con Red repartiendo y Fen jugando. A Veil lo invitan a una audición. Shoko ve el show y hace la fila del meet-and-greet. Sale sabiendo algo que no puede decir en voz alta.</div>''')
add(img('mesa', 'FIG. 03 · LA MESA ALTA. RED REPARTE. FEN JUEGA ENFRENTE. LA SOMBRA DE RED SE MUEVE SOLA.'))

add('''<h3>Escena 1 · La mesa alta</h3>
<div class="leer">La mesa alta está en un entrepiso, detrás de una cuerda roja. La crupier no levanta la vista: pelo gris ceniza, capa roja con capucha encima del uniforme. «Hagan sus apuestas.» Enfrente, un tiefling de frac gris mezcla cartas con una mano mientras come aceitunas con la otra. Les sonríe como a viejos amigos. «Socio. Siéntense. La casa invita la primera.»</div>
<ul>
<li><b>Ninguno de los dos los reconoce en voz alta.</b> Kai los echó en la sesión 2, y los dos lo tienen presente. Están trabajando.</li>
<li><b>Red</b>: fórmulas de crupier y nada más. Si alguien la nombra: «Señor. La mesa.»</li>
<li><b>Fen</b> sabe que la delegación es falsa (los de Ark le debían plata y nunca pagaron). No dice nada: le conviene verlos jugar. En algún momento <b>les deja ganar una mano a propósito</b>. Es su forma de decir «hablemos».</li>
<li><b>La capa</b>: cuando Shoko pasa cerca, la capucha de Red gira sola hacia ella (d6 de «Lo que dice el Lobo»: «Ese.»). Shoko huele a lo mismo que la idol. Red mira a Shoko por primera vez.</li>
</ul>
<h4>Lo que se juega en la mesa alta</h4>
<table><tr><th>Apuesta</th><th>Si ganan</th><th>Si pierden</th></tr>
<tr><td>Información</td><td>Fen les dice dónde trabaja «el de Light House»: en el camarín de la idol.</td><td>Les debe un favor a Fen.</td></tr>
<tr><td>Acceso</td><td>Fen les marca la escalera que no figura en el plano (el Anexo).</td><td>La ficha negra del portón sube al doble.</td></tr>
<tr><td>Un contrato</td><td>Les dan un contrato real de Azarex, que sostiene la cobertura (y los mete en algo).</td><td>Fen se queda con algo de un PJ que él elija. Siempre elige algo con valor sentimental.</td></tr></table>
<p><b>La semilla</b> <span class="sug">SUGERENCIA</span>: antes de que se sienten, Fen termina una mano con un enviado de <b>T&amp;U</b> (traje militar sin insignias, código de barras en la nuca). Esta vez Fen no lo deja ganar. El enviado se levanta sin saludar: «Esto lo va a saber el Mayor.» Fen, a los PJ: «Mala racha, socio. La de ellos, no la mía.»</p>
<p>Cada apuesta: tres tiradas enfrentadas contra Fen (Juego +10). Si un PJ hace trampa, Fen se da cuenta con 15 o más en Perspicacia, y se ríe. No lo denuncia: le cobra.</p>''')

add('''<h3>Escena 2 · La audición</h3>
<p>Un Jefe de Sala se acerca a la mesa de la delegación con una tarjeta negra con una K dorada, y se la da a Veil, no al jefe de la delegación.</p>
<div class="leer">«El señor Karésh escuchó que entre ustedes viaja un músico. Le gustaría oírlo tocar. Mañana, en el salón privado del piso 40. Es una invitación.» Sonríe con todos los dientes. «Su cuenta con la casa está saldada, no se preocupe. Esto es otra cosa.»</div>
<div class="master"><p><b>Qué es</b>: la idol pidió un cuerpo nuevo, «lindo», que cante. Karésh audiciona músicos del 8 como candidatos. Reconoció a Veil por la lira y el pelo plateado: es el que le debía y alguien le pagó la deuda. No sabe que Veil viaja con una delegación falsa, o no le importa.</p>
<p><b>La audición</b>: Veil toca para Karésh y para alguien que mira desde atrás de una cortina rosa (la idol). Si toca bien (Interpretación CD 15), la cortina aplaude sola. Desde ese momento Veil es el candidato del cambio de cuerpo (sesión 6).</p></div>
<ul>
<li>Veil puede no ir. Entonces Karésh lo manda a buscar, con amabilidad, la noche del último show.</li>
<li>Si el mensaje de Kaz ya llegó («No toques para Karésh»), que el jugador decida sabiendo.</li>
<li>Instinto de Veil (sus respuestas de La Voz): si lo atrapan, escapa a toda costa, como con Ark. El piso 40 tiene una sola salida, y Red la conoce.</li>
</ul>''')

add('''<h3>Escena 3 · El show</h3>
<div class="leer">Se apagan las luces del salón y queda un solo reflector rosa. Ella baja flotando. «¡En nombre del Amor y la Justicia!» El público grita como si le fuera la vida. Canta bien. Baila mejor. Y en el último estribillo, cuando la música baja, dice algo que no está en la letra, muy bajito, al micrófono: «Tengo hambre.» El público aplaude. Creen que es parte del show.</div>
<ul>
<li><b>Shoko</b>: «Tengo hambre.» fue lo primero que Ivo le dijo en el callejón. Que el jugador lo note, o no. No le marques nada.</li>
<li>El público es la contención: barras de luz, carteles, gente que no se mueve de su butaca aunque termine el show. Algunos están grises, como los de la clínica.</li>
</ul>''')

add(img('meet', 'FIG. 04 · EL MEET-AND-GREET. SHOKO EN LA FILA.'))
add('''<h3>Escena 4 · El meet-and-greet</h3>
<p>Después del show, una sala chica con alfombra rosa, arco de globos y una mesa de firmas. Fila acordonada. Un Jefe de Sala controla la fila.</p>
<div class="leer">Cuando le toca a Shoko, la idol le agarra la mano con las dos manos, como a todos. «¡Gracias por venir! ¿Cómo te llamás?» Y antes de que Shoko conteste, se ríe de golpe y se tapa la cara con la mano. Después vuelve la sonrisa de idol, perfecta. «Perdón. No sé qué me pasó.»</div>
<ul>
<li>Es la risa de Ivo, la del callejón («PFFF… jajajaja»). Los nudillos marcados, la curita en la mejilla, el hilo rojo.</li>
<li><b>Lo que no tiene que pasar todavía</b>: que Shoko confirme que es Ivo. La idol no sabe quién es Shoko. Si Shoko dice «Ivo», la Reina hace salvación de SAB CD 15: si falla, se queda quieta un segundo largo y pregunta «¿Quién?». El Jefe de Sala corta la fila.</li>
<li><b>Afecto</b> (ficha de la Reina): arranca en 2. Lo que pase acá lo puede mover. Si alguien la trata con desprecio en la fila, baja. Si alguien le dedica tiempo de verdad, sube.</li>
<li><b>Si el grupo se precipita</b> (Shoko se la quiere llevar acá mismo, se cae la identidad falsa en la fila), <b>la pelea final puede empezar ahora</b> en el meet-and-greet: saltá a la sesión 6, versión B. Las ruinas quedan para después o no se bajan.</li>
</ul>
<p><b>Fin de la sesión 4</b>: a la salida, en el pasillo de servicio, los espera Red, sin la Cuchilla. La capa sigue mirando a Shoko. «Esa chica huele a lo mismo que esto.» Se toca la capa. «Si quieren saber qué es, bajen. A las 4 cambia el turno de seguridad. La escalera está detrás del camarín.» Red conoce todas las salidas de servicio del casino. No dice por qué los ayuda.</p>''')

# ───────────────────────── SESIÓN 5 ─────────────────────────
add('<h2 id="s5"><span class="n">03 · SESIÓN 5</span>El Anexo Norte (ruinas de E Corp)</h2>')
add('''<div class="nota"><b class="t">En corto</b>Bajo el casino principal hay una instalación de E Corp que Azarex encontró al construir su Nido y nunca declaró. De acá salieron la Reina original, la suerte del 8 y la capa de Red. Bajan a buscar cómo sacar a Ivo, y salen con eso, con una prueba que puede destruir a Azarex y, quizás, con un E.G.O.</div>''')
add(img('ruinas', 'FIG. 05 · EL ANEXO NORTE. CAÑERÍAS NUEVAS DE AZAREX ATORNILLADAS A LA MÁQUINA VIEJA.'))
add('''<div class="master">
<p><b>Qué es el Anexo Norte</b> <span class="sug">SUGERENCIA</span>: una instalación periférica de E Corp, de antes de La Fuga. La sede estaba en lo que hoy es el Sector 1, pero había depósitos y anexos más lejos, y este quedó tapado por la reconstrucción. Azarex lo encontró al construir y <b>nunca lo declaró</b>. Es el origen de la Res. 7-0405 de The Hand: «3.112 objetos de las ruinas de E Corp declarados, 9 retenidos». Los nueve retenidos son de acá.</p>
<p><b>Por qué importa</b>: si La Cabeza se entera, Azarex deja de existir (Sexta Norma: el laboratorio y su gente desaparecen). Una prueba sacada de acá es la palanca más grande que los PJ pueden tener contra Karésh o La Banca, y también lo más peligroso que pueden llevar encima.</p>
<p><b>Cómo funciona la suerte del 8</b>: las clínicas de los Callejones no extraen nada. Los tubos bajan hasta la celda de Laetitia: sus regalos dan suerte y después cobran. Azarex procesa los regalos y vende la racha; lo que cobran se lo quedan los que la compraron sin saber.</p></div>''')

add('''<h3>Entrada</h3>
<ul>
<li><b>El dato de Red</b>: escalera de servicio detrás del camarín, a las 4 (cambio de turno). Lo más limpio.</li>
<li><b>Fen</b> (si se lo ganaron): la escalera que no figura en el plano, desde la bodega.</li>
<li><b>Desde los Callejones</b>: los tubos de la clínica de suerte bajan a un túnel de servicio de E Corp que Black Knives conoce. Más largo y sucio, pero no pasa por el casino.</li>
<li><b>Siguiendo a Red</b> de noche: la capa la lleva hasta su celda vieja cada tanto. Si la siguen o ella los lleva, entran por donde entra ella.</li>
</ul>''')

add('''<h3>Nivel 1 · Oficinas</h3>
<p>Lo cotidiano. La seguridad de Azarex patrulla esta parte (2 Jefes de Mesa + 4 Crupieres de seguridad, o un Jefe de Sala): está acostumbrada a la ruina, no a intrusos.</p>
<ul><li>Registros para encontrar: <b>EC-01</b> folleto de bienvenida (recepción), <b>EC-02</b> memorándum de turnos, <b>EC-06</b> encuesta de bienestar.</li>
<li><b>EC-07</b> en un pasillo: «Si se corta la luz, no abra puertas aunque llame una voz conocida». Preparalo como trampa (ver más abajo).</li></ul>''')

add('''<h3>Nivel 2 · Generadores y depósito</h3>
<p>Hace falta la credencial <b>EC-11</b> (casillero del técnico de mantenimiento).</p>
<ul>
<li><b>EC-03</b> (sala de generadores): la energía no salía de los generadores.</li>
<li><b>Las cañerías de Azarex</b>: tubos de bronce nuevos atornillados a la máquina vieja, que suben hacia el casino. Es la prueba física. Fotografiarla o llevarse una válvula con el sello de Azarex basta.</li>
<li><b>EC-04 · Depósito 4-B</b>: inventario con 9 casillas tachadas a mano y el sello de Azarex encima (los «9 retenidos»). Una de las casillas dice <i>4-B-07 · prenda roja con capucha · RETIRADA</i>, con otra letra: <i>«no figura»</i>. Es la capa de Red.</li>
<li><b>Botín</b> <span class="sug">SUGERENCIA</span>: en el depósito queda un E.G.O que Azarex no supo usar, ligado a la Reina: un <b>cetro con moño</b>, Resonancia II. Sintonizarlo es con el sentimiento de la Reina: «que me necesiten». Si lo sintoniza Shoko, la Reina lo reconoce como suyo en la pelea final.</li>
</ul>
<div class="nota"><b class="t">Trampa · EC-07 «No abra aunque llame una voz conocida»</b>
<p>Se corta la luz. Detrás de una puerta sellada llama una voz: a Veil, la de <b>Kaz</b> («Veil, abrí, estoy atrapado»); a Shoko, la de <b>Ivo</b> («Shoko… tengo hambre»); a Bonnie, la de una mujer que casi reconoce («¿Jeremy?»). Perspicacia CD 14 para darse cuenta de que la voz no respira. Si abren: lo que hay del otro lado es una sala vacía y un golpe de frío que da 2 de Tensión a todos. Esto es la ruina, <b>no es La Voz</b>.</p></div>''')

add(img('celda_reina', 'FIG. 06 · LA CELDA DE LA REINA: UN TEATRO CHICO Y LOS CUERPOS QUE NO FUERON LINDOS.'))
add('''<h3>Nivel 3 · Contención</h3>
<h4>La celda de la Reina · placa «REGISTRO 0-█1-04»</h4>
<div class="leer">La celda no parece una celda. Es un teatro chico, con butacas para seis y un trono rosa bajo una luz de escenario que todavía funciona. Contra las paredes hay vitrinas. Adentro de cada una, una chica con traje de idol, quieta, con los ojos cerrados. Ninguna se parece a la otra. Todas tienen la misma pose.</div>
<ul>
<li>Son <b>los cuerpos anteriores</b>, los que dejaron de ser «lindos». Azarex los guarda porque no sabe qué hacer con ellos.</li>
<li><b>Shoko</b>: va a buscar a Ivo entre ellas. No está. Ivo es el cuerpo de ahora. Dejá que lo entienda sola.</li>
<li><b>El protocolo</b>: la otra mitad del registro que encontraron en la sesión 2. Cómo la calmaban: visitas frecuentes, atención, cariño. Y una línea a mano, de alguien de E Corp: <i>«No la aplaudan. Acompáñenla.»</i> Eso les da la herramienta para el final: el Afecto, y la diferencia entre aplaudirla y <b>llevársela</b>.</li>
<li><b>Bonnie</b> <span class="sug">SUGERENCIA</span>: el trono y las butacas son de un taller de atracciones, con compartimientos donde no deberían estar. Mismo diseño que los planos que vio en el Workshop de William. Queda abierto si William le vendió a Azarex.</li>
</ul>''')

add(img('celda_laetitia', 'FIG. 07 · LA CELDA DE LAETITIA, CONECTADA A LAS MÁQUINAS DE AZAREX.'))
add('''<h4>La celda de Laetitia · placa «F-01-3█»</h4>
<p>Activa. Un hada chiquita con un sombrero de bruja enorme, adentro de un cilindro de vidrio conectado a los tubos de Azarex. Se ríe todo el tiempo. El piso está lleno de cajitas de regalo.</p>
<ul>
<li><b>Las cajitas</b>: si alguien toca una, se le pega a la espalda (salvación de DES CD 15 para no tocarla al cruzar). Primeros días: ventaja en una tirada por día. Después… ver su registro. Es la escena de horror del nivel, sin combate.</li>
<li><b>Elección moral</b>: apagar la máquina corta la suerte de todo el Sector 8 de golpe. Las clínicas, las rachas compradas, y Fen, que «nunca perdió una mano que importara». Si la apagan, Fen se entera esa misma noche. Y viene a preguntar.</li>
</ul>''')

add(img('celda_capa', 'FIG. 08 · LA CELDA VACÍA DE LA CAPA. LA SOMBRA DE RED LEVANTA EL HACHA SOLA.'))
add('''<h4>La celda vacía · placa arrancada</h4>
<p>Marcas de garras en las cuatro paredes. La placa está arrancada; queda el tornillo y un número a medias: <i>F-01-█7</i>. Es la celda de la que salió la capa.</p>
<ul>
<li><b>Si Red está con ellos</b> (los trajo, o los siguió): la capa se calla por primera vez (d6 = 6, «Silencio total»). Red se queda quieta en la puerta. Su sombra no. La sombra entra sola, levanta un hacha que Red no levantó, y golpea la pared en el mismo lugar que las marcas.</li>
<li>Red puede contar acá, en dos frases, cómo la consiguió (ver <a href="#red">La capa de Red</a>). Es la única vez que habla de eso.</li>
</ul>''')

add('''<h4>Opcionales del nivel 3</h4>
<ul>
<li><b>La máquina que canta</b> (registro O-05-4█): sigue funcionando sola en una sala con eco. Un músico la oye y quiere tocar con ella. Es la tentación de <b>Veil</b> (Sabiduría CD 15 para irse; si falla, toca, y la máquina le pide más). No es La Voz. Si toca, la sala le devuelve la partitura de Kaz, nota por nota.</li>
<li><b>Las flores azules</b> (registro 0-03-88): una sala tranquila con una cruz que flota. Si alguien confiesa algo en voz alta, recupera todos sus dados de golpe y se le va la Tensión. Es el lugar para que Shoko diga lo del techo: «Le dije que fue repugnante. No era verdad.»</li>
<li><b>EC-12</b> en el fondo: «La luz que daban no era de ellos.» <b>EC-09</b> en una terminal de seguridad, si la energizan.</li>
</ul>
<p><b>Fin de la sesión 5</b>: salen por donde entraron. Arriba, el show de esa noche ya empezó. Suben a nivel 7.</p>''')

# ───────────────────────── SESIÓN 6 ─────────────────────────
add('<h2 id="s6"><span class="n">04 · SESIÓN 6</span>El último show</h2>')
add('''<div class="nota"><b class="t">En corto</b>Karésh hace el cambio de cuerpo, o los PJ vacían la sala para llevársela, o se les cae la identidad. Algo saca al público, y la Reina queda sola. Pelea final contra Ivo / La Reina del Odio en el <b>escenario</b> o en el <b>meet-and-greet</b>.</div>''')
add('''<h3>Qué la desata</h3>
<table><tr><th>Disparador</th><th>Dónde</th><th>Cómo empieza</th></tr>
<tr><td>El cambio de cuerpo</td><td>Escenario</td><td>Karésh anuncia «una sorpresa»: sube al escenario un músico de pelo plateado (Veil, si hizo la audición o lo atraparon; si no, otro músico). La Reina lo mira: «¿Acaso eso es un nuevo cuerpo? ¿Para mí?». Si es Veil, la sala tiene que vaciarse antes de que ella lo toque.</td></tr>
<tr><td>Vaciar la sala</td><td>Escenario</td><td>Los PJ, con el protocolo en la mano, deciden llevársela. Para eso tiene que irse la gente: humo, alarma, la máquina de Laetitia apagada (la suerte se corta y la gente se va gris). Afecto alto y alguien que «se la lleva» de verdad: la escena no puede terminar en brecha (ver ficha).</td></tr>
<tr><td>Se cae la identidad</td><td>Escenario</td><td>Seguridad desaloja la sala para agarrarlos. No sabe lo que desata.</td></tr>
<tr><td>Shoko en la fila</td><td>Meet-and-greet</td><td>Shoko la llama por su nombre, o alguien intenta sacarla de la sala de firmas. Seguridad cierra la puerta desde afuera.</td></tr></table>''')

add(img('final', 'FIG. 09 · LA SALA VACÍA. LA FORMA SERPIENTE Y EL CUERPO DE IVO EN EL PECHO.'))
add('''<div class="grid2">
<div class="nota"><b class="t">A · El escenario</b>
<p><b>Lugar</b>: escenario elevado (5 pies) con pasarela al centro; desde abajo, desventaja al chocar contra quien está arriba. Barras de luz y pantallas que se pueden tirar (acción, FUE o DES CD 13). Platea con gente huyendo (terreno difícil 2 rondas). Cabina de sonido atrás, a 60 pies.</p>
<p><b>Contador «La sala» (3 → 0)</b>, baja 1 por ronda si alguien asusta o despeja. Con 3–2, Forma Heroína haciendo show. Con 1, +2 Histeria por ronda. Con 0, Forma Serpiente.</p>
<p><b>Alrededor</b>: Fen apuesta desde un palco. Una vez por combate, si le ganaron una apuesta, una carta suya da ventaja o desventaja a una tirada. Red cubre la salida principal; con los reflectores hay <b>sombras duras</b> y la capa está más fuerte que nunca. La cabina: un PJ que la tome corta la música o la sube.</p></div>
<div class="nota"><b class="t">B · El meet-and-greet</b>
<p><b>Lugar</b>: sala chica (40 × 30 pies), mesa de firmas (cobertura media), fila de fans acordonada, puerta al camarín, una sola salida al pasillo y una de servicio.</p>
<p><b>Contador «Puertas»</b>: seguridad cierra desde afuera en la ronda 1. Abrir: FUE CD 18, el dato de Red o alguien de afuera (Red, Fen). Si es entre las 2:33 y las 3:53, la Reina no cruza una puerta cerrada: el camarín es refugio para quien llegue.</p>
<p><b>Lo íntimo</b>: los fans grises no se van aunque haya sangre; ese público mínimo la sostiene en Heroína un rato más. En el camarín está la <b>mochila de correo</b>: si Shoko la agarra, la Reina deja de atacar una ronda y pregunta «Eso es mío… ¿no?».</p></div>
</div>''')

add('''<h3>La pelea</h3>
<ul>
<li><b>3 Puntos de Escena</b> (final de arco). Ficha: <i>La Reina del Odio (Ivo)</i>, dos formas.</li>
<li><b>Lo que queda de Ivo</b> hace que todo gire alrededor de Shoko: nunca la marca Villano; «Los caga a palos» si alguien apresa o tira a Shoko; <b>Su nombre</b> (Shoko llama «Ivo»: SAB CD 15); <b>«Fue repugnante»</b> (si Shoko la impacta, +3 Histeria); <b>La mano</b> (empate en Choque entre las dos: «¿Por qué? ¿Te molestó?»).</li>
<li><b>Veil, el cuerpo nuevo</b>: si es el candidato, la Reina lo quiere a él (nunca lo marca Villano, pero intenta apresarlo: Atletismo enfrentado). Veil escapa a toda costa; si alguien del grupo queda atrapado en su lugar, lo defiende a como dé lugar.</li>
<li><b>Bonnie</b>: si la sala es el escenario, hay atracciones mecánicas del show (un conejo dorado gigante de utilería). Bonnie lo reconoce antes de que se mueva.</li>
<li><b>La Voz</b>: Carmen le habla a Ivo con la voz de Shoko. Si Ivo queda en el borde (primer Quiebre bajo la mitad de PG), la escena es de ella, no de los PJ: Shoko oye a la Reina contestarle a alguien que no está («¿Libre? ¿Con ella? …¿De verdad?»).</li>
</ul>''')

add('''<h3>Cómo puede terminar <span class="sug">ABIERTO</span></h3>
<table><tr><th>Final</th><th>Qué pasa</th></tr>
<tr><td>Se la llevan</td><td>Afecto alto, protocolo y alguien que se la lleva. La Reina se queda quieta en brazos de Shoko, sin saber qué contestar. Ivo no vuelve del todo, pero abre los ojos. Queda para el capítulo 3 qué es ahora.</td></tr>
<tr><td>La vencen</td><td>La idol cae en el escenario. Con la voz de Ivo: «¿Por qué? ¿Te molestó?». Lo que queda del cuerpo es de Ivo.</td></tr>
<tr><td>Distorsión</td><td>Si Ivo le dio la razón a La Voz: un final distinto, que decidís vos. Ivo se distorsiona dentro de la Reina.</td></tr>
<tr><td>Florece</td><td>Si Shoko niega a La Voz en el momento clave (por 5+): florece. El E.G.O Florecido de Shoko nace acá.</td></tr></table>''')

# ───────────────────────── RED ─────────────────────────
add('<h2 id="red"><span class="n">05</span>La capa de Red · E.G.O del Anexo Norte</h2>')
add('''<div class="master">
<p><b>Decidido</b>: la capa de Red es un <b>E.G.O Hallado</b> que salió de la celda F-01-█7 del Anexo Norte. Es el ítem 4-B-07 de los nueve retenidos, el que «no figura». Las habilidades de sombra de Red son de la capa.</p>
<p><b>Cómo la consiguió</b> <span class="sug">SUGERENCIA</span>: antes de ser crupier, Red hacía turnos de seguridad en el sótano. Una noche se cortó la luz en el depósito 4-B y, cuando volvió, tenía la capa puesta. No se acuerda de habérsela puesto. Azarex la busca desde entonces, pero no sabe qué forma tiene: «una prenda roja». Red la usa a la vista de todos, en la mesa, y la casa la deja. Fen paga para que nadie haga la cuenta.</p>
<p>El Lobo (Malzathor, el «rey») es la emoción que quedó en la tela: apetito. Sigue sin ser La Voz y no da Eco.</p></div>''')
add('''<div class="bloque">
<div class="nom">La Capa del Rey</div>
<div class="tipo">E.G.O Hallado · Resonancia III · capa · Contrabando (sin registrar) · sintonizada: Red</div>
<p><b>Sintonizar</b>: salvación de CAR CD 16 en un descanso corto, con ventaja si comparte el sentimiento (hambre, querer más). Si la sintoniza otro, el Lobo le habla a esa persona.</p>
<div class="sec">Lo que ya tenía (ficha de Red)</div>
<p><b>Sombra voraz</b>, <b>Sangre maldita</b>, <b>Mordisco del Lobo</b>, <b>Capa carmesí</b> (invisible 1 minuto, 1 vez por día) y <b>Ansia</b> (0–3). Sin la capa, Red las pierde todas y su CA baja a 15.</p>
<div class="sec">Nuevo · la sombra <span class="sug">SUGERENCIA</span></div>
<p><b>La sombra repite.</b> Una vez por turno, cuando Red impacta con la Cuchilla estando en penumbra u oscuridad, su sombra repite el golpe: otro ataque igual contra el mismo objetivo o contra una criatura a 5 pies de él. Mitad de daño (3d10 + 4 → 10). No se puede chocar. Red gana 1 de Ansia.</p>
<p><b>Sombra suelta</b> (acción adicional, recarga 5–6). La sombra se despega y se para en un espacio a 30 pies donde haya sombra. Hasta el inicio del próximo turno de Red, ella puede atacar desde su posición o desde la de la sombra, y <b>Cubrir la mesa</b> puede hacerlo la sombra (por Fen) sin que Red se mueva.</p>
<p><b>Lo que la sombra no puede</b>: en luz plena no hay sombra (de día en el casino casi no la usa). Un reflector, en cambio, hace sombras duras: en el escenario, la capa está más fuerte que nunca.</p>
<p><b>Daño por ronda</b> con la sombra: Multiataque 40 + 10 de la sombra (y Sangrado). Si Red pelea de verdad en el capítulo (no debería), contalo.</p>
</div>
<div class="nota"><b class="t">Para la ficha de Red</b>Hay que agregar «La sombra repite» y «Sombra suelta», y cambiar «No sabe de dónde salió la capa» por lo de arriba. Avisame y la regenero.</div>''')

# ───────────────────────── REPARTO ─────────────────────────
add('<h2 id="pnj"><span class="n">06</span>Reparto</h2>')
add('''<table><tr><th>Quién</th><th>Qué quiere</th><th>Dónde aparece</th></tr>
<tr><td>Ivo / la Reina</td><td>Que la necesiten. Ivo: ser libre, ser feliz con Shoko.</td><td>Afiches (S3), show y meet-and-greet (S4), final (S6).</td></tr>
<tr><td>Kaz (ausente)</td><td>Saber cómo supo Sangre de Silicio de la hija de Orlando.</td><td>No aparece: está en el Sector 9. Su mensaje, con el músico (S3).</td></tr>
<tr><td>Karésh</td><td>Que la idol no cancele nunca. Un cuerpo nuevo antes de que el viejo se rompa.</td><td>Audición de Veil en el piso 40 (S4). Baja solo para el cambio de cuerpo (S6). Usá el bloque de Gerente de Piso con Commander nivel 9 si pelea.</td></tr>
<tr><td>Fen Shuffler</td><td>Seguir ganando sin que nadie pregunte cómo. Que nadie encuentre la capa.</td><td>Mesa alta (S4), palco (S6). Si apagan a Laetitia, viene a preguntar.</td></tr>
<tr><td>Red</td><td>Que la capa se calle.</td><td>Calles de noche (S3), mesa alta y el dato de la escalera (S4), celda vacía (S5), salida del escenario (S6).</td></tr>
<tr><td>Kai</td><td>Que la oficina sobreviva. Que nadie más vuelva sola.</td><td>Por radio. No baja al 8.</td></tr>
<tr><td>Seguridad de Azarex</td><td>Que nadie toque a la idol.</td><td>Crupieres de seguridad, Jefes de Mesa, Jefe de Sala, Cobradores de las Familias (fichas de rango).</td></tr></table>''')

add('''<h3>d6 · Lo que pasa en el salón</h3>
<table><tr><th>d6</th><th>Escena</th></tr>
<tr><td>1</td><td>Un hombre gana una racha de seis manos y se pone a llorar. No sabe por qué.</td></tr>
<tr><td>2</td><td>Una camarera deja una bandeja con comida en la puerta de artistas, «para la chica». Nadie la retira.</td></tr>
<tr><td>3</td><td>Se corta la luz un segundo. Todo el salón aplaude, como si fuera parte del show.</td></tr>
<tr><td>4</td><td>Un Cobrador de las Familias saluda a Veil por su nombre real. Después se corrige: «Perdón. Lo confundí.»</td></tr>
<tr><td>5</td><td>En una pantalla pasan el show de anoche. En el último estribillo la idol mira a cámara un segundo de más.</td></tr>
<tr><td>6</td><td>Red pasa por al lado. Su sombra no la sigue enseguida.</td></tr></table>''')

# ───────────────────────── CIERRE ─────────────────────────
add('<h2 id="cierre"><span class="n">07</span>Después del capítulo</h2>')
add('''<ul>
<li><b>La prueba del Anexo</b>: si se la llevaron, tienen algo que puede borrar a Azarex. Venderla a The Hand, guardarla o usarla con Karésh es una decisión de grupo para el capítulo 3.</li>
<li><b>Ark</b> se entera de que alguien usó a su delegación en el 8.</li>
<li><b>Las deudas</b>: la ficha negra del portón, el tercio de Black Knives y el favor de Fen.</li>
<li><b>La suerte del 8</b>: si apagaron a Laetitia, el sector entero está en una mala racha, y alguien va a buscar a quién culpar.</li>
<li><b>Kaz en el Sector 9</b>: investiga cómo supo Sangre de Silicio de la hija de Orlando. Veil tiene su mensaje y Kai tiene la verdad. Gancho para el capítulo 3.</li>
<li><b>Azarex y T&amp;U</b>: la tensión entre las dos es la semilla del <b>arco de guerra entre corporaciones</b>, que <b>no está escrito</b>. Dejala crecer en el fondo: el enviado de T&amp;U de la mesa alta, rumores en el salón, un cargamento de baterías que no llega, seguridad de Azarex mirando con desconfianza a cualquiera con prótesis de serie.</li>
<li><b>Veil y Karésh</b>: si Veil sobrevivió a ser candidato, Karésh no se olvida de una cara.</li>
<li><b>Bonnie y el conejo dorado</b>: si William le vendió atracciones a Azarex, hay una dirección.</li>
</ul>''')

fuentes = ''.join([fuente('Chakra', 'CP-700.ttf', 700), fuente('Chakra', 'CP-500.ttf', 500),
                   fuente('Plex', 'PS-400.ttf', 400), fuente('Plex', 'PS-400i.ttf', 400, 'italic'),
                   fuente('Plex', 'PS-600.ttf', 600), fuente('Mono', 'PM-400.ttf', 400)])

barra = '''<nav class="barra"><b>CAPÍTULO 2</b>
<a href="#prep">00 · Antes de jugar</a>
<a href="#s3">01 · Los Callejones del 8</a>
<a href="#s4">02 · Las mesas altas</a>
<a href="#s5">03 · El Anexo Norte</a>
<a href="#s6">04 · El último show</a>
<a href="#red">05 · La capa de Red</a>
<a href="#pnj">06 · Reparto</a>
<a href="#cierre">07 · Después</a></nav>'''

html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Capítulo 2 · La casa siempre gana · Guion del máster</title><style>{fuentes}{CSS}</style></head>
<body>{barra}<main>{''.join(C).replace('█', '<span class="blk">█</span>')}</main></body></html>'''
SALIDA.write_text(html, encoding='utf-8')
print('ok', SALIDA, round(len(html) / 1e6, 2), 'MB')
