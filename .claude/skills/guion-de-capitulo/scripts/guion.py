"""Librería del estilo «guion del máster» de La Nueva Ciudad: HTML autocontenido (fuentes e imágenes adentro).

Uso (ver references/ejemplo-capitulo2.py):
    import sys; sys.path.insert(0, r'<skill>/scripts')
    from guion import *
    g = Guion('Capítulo 3 · Título', barra_titulo='CAPÍTULO 3')
    g.tapa('img/portada.png', 'Mini-campaña · Light House · Guion del máster', 'Capítulo 3 · Título', 'Sector … · Sesiones … · Jefe final: …')
    g.add(h2('s7', '01 · SESIÓN 7', 'Título de la sesión'))   # también la suma a la barra lateral
    g.add(leer('Texto para leer en voz alta.'))
    g.add(figura('img/escena.png', 'FIG. 01 · PIE EN MAYÚSCULAS.'))
    g.guardar('guion.html')
"""
import base64, io
from pathlib import Path
from PIL import Image

FUENTES = Path(__file__).resolve().parents[3] / 'skills' / 'hojas-nueva-ciudad' / 'assets' / 'fonts'
if not FUENTES.exists():
    FUENTES = Path(r'C:\Users\Pc\orca\ProjectMoon\.claude\skills\hojas-nueva-ciudad\assets\fonts')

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
.blk{font-family:Consolas,'Courier New',monospace}
"""


def _b64(p):
    return base64.b64encode(Path(p).read_bytes()).decode()


def _fuente(nombre, archivo, peso, estilo='normal'):
    return (f"@font-face{{font-family:'{nombre}';src:url(data:font/ttf;base64,{_b64(FUENTES / archivo)}) format('truetype');"
            f"font-weight:{peso};font-style:{estilo}}}")


def fuentes_css():
    return ''.join([_fuente('Chakra', 'CP-700.ttf', 700), _fuente('Chakra', 'CP-500.ttf', 500),
                    _fuente('Plex', 'PS-400.ttf', 400), _fuente('Plex', 'PS-400i.ttf', 400, 'italic'),
                    _fuente('Plex', 'PS-600.ttf', 600), _fuente('Mono', 'PM-400.ttf', 400)])


def img_data(ruta, lado=1400, calidad=80):
    """PNG/JPG → data URI JPEG achicado (para que el HTML no pese de más)."""
    ruta = Path(ruta)
    if not ruta.exists():
        print('FALTA imagen', ruta)
        return ''
    im = Image.open(ruta).convert('RGB')
    im.thumbnail((lado, lado))
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=calidad, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()


# ── Componentes ──────────────────────────────────────────────
def figura(ruta, pie):
    d = img_data(ruta)
    return f'<figure class="ilus"><img src="{d}" alt=""><figcaption>{pie}</figcaption></figure>' if d else ''


def sug(texto='SUGERENCIA'):
    return f'<span class="sug">{texto}</span>'


def leer(texto):
    return f'<div class="leer">{texto}</div>'


def master(html):
    return f'<div class="master">{html}</div>'


def nota(titulo, html):
    return f'<div class="nota"><b class="t">{titulo}</b>{html}</div>'


def pj(nombre, html):
    return f'<div class="pj"><b class="t">{nombre}</b>{html}</div>'


def tabla(cabecera, filas):
    th = ''.join(f'<th>{c}</th>' for c in cabecera)
    tr = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in f) + '</tr>' for f in filas)
    return f'<table><tr>{th}</tr>{tr}</table>'


def grid2(a, b):
    return f'<div class="grid2">{a}{b}</div>'


def bloque(nombre, tipo, html):
    """Bloque de objeto/E.G.O/criatura corta. Dentro usá <div class="sec">TÍTULO</div> para subtítulos."""
    return f'<div class="bloque"><div class="nom">{nombre}</div><div class="tipo">{tipo}</div>{html}</div>'


def reloj(texto):
    return f'<span class="reloj">{texto}</span>'


class Guion:
    def __init__(self, titulo, barra_titulo):
        self.titulo, self.barra_titulo = titulo, barra_titulo
        self.partes, self.nav, self.tarjetas = [], [], []

    def add(self, html):
        self.partes.append(html)

    def tapa(self, ruta_img, rotulo, titulo, subtitulo):
        d = img_data(ruta_img, lado=1800) if ruta_img else ''
        imgtag = f'<img src="{d}" alt="">' if d else ''
        self.partes.insert(0, f'<section class="tapa">{imgtag}<div class="velo"></div><div class="t">'
                              f'<div class="rotulo">{rotulo}</div><h1>{titulo}</h1>'
                              f'<div class="rotulo" style="color:var(--hueso)">{subtitulo}</div></div></section>'
                              '<!--INDICE-->')

    def seccion(self, ancla, numero, titulo, tarjeta=True):
        """h2 numerado; se suma a la barra lateral y (si tarjeta) al índice de tarjetas de arriba."""
        self.nav.append((ancla, f'{numero.split(" ")[0]} · {titulo}'))
        if tarjeta:
            self.tarjetas.append((ancla, numero, titulo))
        self.add(f'<h2 id="{ancla}"><span class="n">{numero}</span>{titulo}</h2>')

    def guardar(self, salida):
        cuerpo = ''.join(self.partes).replace('█', '<span class="blk">█</span>')
        ind = '<div class="indice">' + ''.join(f'<a href="#{a}"><span>{n}</span>{t}</a>' for a, n, t in self.tarjetas) + '</div>'
        cuerpo = cuerpo.replace('<!--INDICE-->', ind) if '<!--INDICE-->' in cuerpo else ind + cuerpo
        barra = f'<nav class="barra"><b>{self.barra_titulo}</b>' + ''.join(f'<a href="#{a}">{t}</a>' for a, t in self.nav) + '</nav>'
        html = (f'<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                f'<title>{self.titulo}</title><style>{fuentes_css()}{CSS}</style></head><body>{barra}<main>{cuerpo}</main></body></html>')
        Path(salida).write_text(html, encoding='utf-8')
        print('ok', salida, round(len(html) / 1e6, 2), 'MB')
        return salida
