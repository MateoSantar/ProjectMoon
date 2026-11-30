"""Panel de admin del servidor de la campaña.

Escucha SOLO en 127.0.0.1 (nunca en el wifi, aunque el servidor esté en modo wifi):
los jugadores no pueden entrar. Se entra con contraseña (la primera vez se crea), y las
acciones además piden un token que va dentro de la página.

Uso:  python panel.py [--puerto 8762] [--sin-navegador]
      python panel.py --borrar-clave      (si te olvidaste la contraseña: la próxima vez pide crear otra)
"""
from __future__ import annotations

import argparse
import hashlib
import hmac
import io
import json
import os
import re
import secrets
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

AQUI = Path(__file__).resolve().parent
SERVIDOR = AQUI.parent
VAULT = SERVIDOR.parent.parent.parent
PS1 = SERVIDOR / "servidor.ps1"
CONFIG = SERVIDOR / "config.json"
CONFIG_LOCAL = SERVIDOR / "config.local.json"
PANEL_LOCAL = AQUI / "panel.local.json"  # contraseña (hash), nombres de dispositivos, sesión de juego (no se commitea)
CODIGOS = AQUI / "codigos.json"

TOKEN = secrets.token_urlsafe(24)
CANDADO = threading.Lock()  # una acción del servidor por vez
SESIONES: dict[str, float] = {}  # cookie → vencimiento
DURACION_SESION = 12 * 3600
FALLOS: list[float] = []
ITERACIONES = 300_000
ESTATICOS = re.compile(r"\.(css|js|mjs|map|woff2?|ttf|otf|png|jpe?g|gif|webp|svg|ico|mp3|ogg|wav|m4a)$", re.I)
CREATE_NO_WINDOW = 0x08000000


# ---------- utilidades ----------
def leer_json(ruta: Path, defecto):
    try:
        return json.loads(ruta.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError):
        return defecto


def escribir_json(ruta: Path, datos) -> None:
    ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def config() -> dict:
    cfg = leer_json(CONFIG, {})
    for k, v in leer_json(CONFIG_LOCAL, {}).items():
        if k != "sitios":
            cfg[k] = v
    return cfg


def carpeta_logs() -> Path:
    return Path(config().get("nginx", "")) / "logs"


def correr_servidor(accion: str, timeout: int = 90) -> tuple[bool, str]:
    cmd = [
        "powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
        f"[Console]::OutputEncoding=[Text.Encoding]::UTF8; & '{PS1}' {accion}",
    ]
    # La salida va a un archivo y no a una tubería: en modo wifi el servidor deja corriendo mdns.py,
    # que heredaría la tubería y el panel se quedaría esperando a que se cierre (no se cierra nunca).
    with tempfile.TemporaryFile() as out:
        try:
            r = subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=out, stderr=subprocess.STDOUT,
                               timeout=timeout, cwd=SERVIDOR, creationflags=CREATE_NO_WINDOW)
        except subprocess.TimeoutExpired:
            return False, f"«{accion}» tardó más de {timeout} s."
        out.seek(0)
        salida = out.read().decode("utf-8", "replace").strip()
    return r.returncode == 0, salida


def lanzar_admin(script: str) -> None:
    # Los dos scripts piden permiso de administrador solos (aparece el aviso de Windows).
    subprocess.Popen(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(SERVIDOR / script)],
        cwd=SERVIDOR, creationflags=CREATE_NO_WINDOW,
    )


def rutas_escondidas(carpeta: Path) -> list[str]:
    """Subcarpetas con index.html: abren solas en /<carpeta>/ y nadie las enlaza."""
    try:
        return sorted(d.name for d in carpeta.iterdir() if d.is_dir() and (d / "index.html").exists())
    except OSError:
        return []


def cola(ruta: Path, bytes_max: int, desde: int = 0) -> list[str]:
    try:
        with open(ruta, "rb") as f:
            f.seek(0, io.SEEK_END)
            tam = f.tell()
            ini = max(desde if desde <= tam else 0, tam - bytes_max)
            f.seek(ini)
            datos = f.read()
    except OSError:
        return []
    lineas = datos.decode("utf-8", "replace").splitlines()
    if ini > 0 and ini != desde and lineas:
        lineas = lineas[1:]  # la primera quedó cortada
    return lineas


# ---------- contraseña y sesiones ----------
def hay_clave() -> bool:
    return bool(leer_json(PANEL_LOCAL, {}).get("clave"))


def _derivar(clave: str, sal: bytes, it: int) -> bytes:
    return hashlib.pbkdf2_hmac("sha256", clave.encode("utf-8"), sal, it)


def guardar_clave(clave: str) -> None:
    if len(clave) < 6:
        raise ValueError("La contraseña tiene que tener al menos 6 caracteres.")
    sal = secrets.token_bytes(16)
    local = leer_json(PANEL_LOCAL, {})
    local["clave"] = {"sal": sal.hex(), "hash": _derivar(clave, sal, ITERACIONES).hex(), "iter": ITERACIONES}
    escribir_json(PANEL_LOCAL, local)


def clave_correcta(clave: str) -> bool:
    c = leer_json(PANEL_LOCAL, {}).get("clave")
    if not c:
        return False
    return hmac.compare_digest(_derivar(clave, bytes.fromhex(c["sal"]), int(c["iter"])).hex(), c["hash"])


def frenado() -> bool:
    ahora = time.time()
    FALLOS[:] = [t for t in FALLOS if ahora - t < 60]
    return len(FALLOS) >= 5


def nueva_cookie() -> str:
    t = secrets.token_urlsafe(32)
    SESIONES[t] = time.time() + DURACION_SESION
    return t


def sesion_valida(cookie_header: str | None) -> bool:
    for parte in (cookie_header or "").split(";"):
        k, _, v = parte.strip().partition("=")
        if k == "panel_sesion" and SESIONES.get(v, 0) > time.time():
            return True
    return False


def cookie_actual(cookie_header: str | None) -> str | None:
    for parte in (cookie_header or "").split(";"):
        k, _, v = parte.strip().partition("=")
        if k == "panel_sesion":
            return v
    return None


# ---------- códigos ----------
def _variantes(fuente: Path) -> list[str]:
    d = leer_json(fuente, {})
    for clave in ("respuestas", "ritmos"):
        v = d.get(clave)
        if isinstance(v, dict):
            return list(v.keys())
        if isinstance(v, list):
            return [x if isinstance(x, str) else json.dumps(x, ensure_ascii=False) for x in v]
    return []


def catalogo() -> list[dict]:
    return leer_json(CODIGOS, {}).get("secretos", [])


def codigos() -> dict:
    cfg = config()
    wifi = cfg.get("red") == "wifi"
    sitios = {s["nombre"].lower(): s for s in cfg.get("sitios", [])}
    salida = []
    for i, c in enumerate(catalogo()):
        s = sitios.get(c["sitio"], {})
        base = f"http://{c['sitio']}.{'local' if wifi else 'localhost'}/"
        llave = ""
        if c.get("llave"):
            try:
                llave = (VAULT / c["llave"]).read_text(encoding="utf-8").strip()
            except OSError:
                llave = ""
        def url(sufijo):
            if not sufijo or ("{llave}" in sufijo and not llave):
                return None
            return base + sufijo.replace("{llave}", llave)
        variantes = _variantes(VAULT / c["fuente"]) if c.get("fuente") else []
        if c.get("hilo"):
            existe = (VAULT / "Corps/Black Knives/Hoja del Once/silicio/hilos" / f"{c['hilo']}.json").exists()
            variantes = [c["hilo"]] if existe else []
        salida.append({
            "id": i, "sitio": c["sitio"], "titulo": s.get("titulo", c["sitio"]), "secreto": c["secreto"],
            "tipo": c.get("tipo", ""), "codigo": c["codigo"], "donde": c.get("donde", ""), "pista": c.get("pista", ""),
            "revela": c.get("revela", ""), "variantes": ["(vacío)" if v == "" else v for v in variantes],
            "abrir": url(c.get("abrir")), "cerrar": url(c.get("cerrar")), "guia": bool(c.get("guia")),
            "falta": bool(c.get("fuente")) and not (VAULT / c["fuente"]).exists(),
        })
    return {"codigos": salida}


def huellas_por_sitio() -> dict[str, list[dict]]:
    m: dict[str, list[dict]] = {}
    for c in catalogo():
        if c.get("huellas"):
            m.setdefault(c["sitio"], []).append(c)
    return m


def intento(sitio: str, ruta: str, huellas: dict) -> dict | None:
    """¿La visita es un intento de código? Devuelve el secreto que se probó."""
    if not ruta.endswith(".json"):
        return None
    for c in huellas.get(sitio, []):
        pref = f"/{c['huellas'].strip('/')}/"
        if ruta.startswith(pref):
            if c.get("hilo"):
                nombre = ruta[len(pref):-5].lower()
                if nombre != c["hilo"] and any(x.get("hilo") == nombre for x in huellas[sitio]):
                    continue
            return c
    return None


# ---------- estado ----------
def estado() -> dict:
    ok, salida = correr_servidor("json", timeout=60)
    try:
        datos = json.loads(salida[salida.index("{"):])
    except ValueError:
        return {"andando": False, "error": salida or "No pude leer el estado del servidor.", "sitios": []}
    for s in datos.get("sitios") or []:
        declaradas = set(s.get("rutas") or [])
        s["escondidas"] = [r for r in rutas_escondidas(Path(s["carpeta"])) if r not in declaradas]
    datos["configLocal"] = leer_json(CONFIG_LOCAL, {})
    datos["hora"] = datetime.now().strftime("%H:%M:%S")
    return datos


def mapa_sitios() -> dict[str, dict]:
    """host → sitio, para la actividad."""
    cfg = config()
    m = {}
    for s in cfg.get("sitios", []):
        nombre = s["nombre"].lower()
        carpeta = VAULT / s["carpeta"]
        info = {
            "nombre": nombre,
            "titulo": s.get("titulo", nombre),
            "secretas": set((s.get("rutas") or {}).keys()) | set(rutas_escondidas(carpeta)),
        }
        for h in (f"{nombre}.local", f"{nombre}.localhost", (s.get("dominio") or "").lower()):
            if h:
                m[h] = info
        if s.get("principal"):
            m["*"] = info
    return m


def actividad(limite: int = 400) -> dict:
    local = leer_json(PANEL_LOCAL, {})
    nombres = {"127.0.0.1": "Esta PC", **local.get("dispositivos", {})}
    desde = int(local.get("desde", 0))
    sitios = mapa_sitios()
    huellas = huellas_por_sitio()
    eventos, dispositivos = [], {}
    for linea in cola(carpeta_logs() / "campania-access.log", 2_000_000, desde):
        partes = linea.split("|", 7)
        if len(partes) != 8:
            continue  # formato viejo
        ip, hora, host, metodo, uri, codigo, _bytes, agente = partes
        ruta = uri.split("?", 1)[0]
        if agente.startswith(("campania-sonda", "curl/")):
            continue  # chequeos del propio servidor
        if ESTATICOS.search(ruta) or ruta == "/favicon.ico":
            continue
        host = host.split(":")[0].lower()
        sitio = sitios.get(host) or (sitios.get("*") if re.fullmatch(r"[\d.]+", host) else None)
        primera = ruta.strip("/").split("/", 1)[0]
        secreta = bool(sitio and primera and primera in sitio["secretas"])
        try:
            t = datetime.fromisoformat(hora)
        except ValueError:
            continue
        cod = int(codigo) if codigo.isdigit() else 0
        ev = {
            "hora": t.strftime("%H:%M:%S"), "dia": t.strftime("%d/%m"), "ts": t.timestamp(),
            "ip": ip, "dispositivo": nombres.get(ip), "sitio": sitio["titulo"] if sitio else host,
            "host": host, "ruta": ruta, "codigo": cod,
            "secreta": secreta, "movil": bool(re.search(r"Android|iPhone|iPad|Mobile", agente)),
        }
        c = intento(sitio["nombre"], ruta, huellas) if sitio else None
        if c:
            acerto = cod in (200, 304)
            nombre_sec = c["secreto"]
            if c.get("hilo"):
                probado = ruta.rsplit("/", 1)[-1][:-5]
                nombre_sec = c["secreto"] if acerto else f"Canal de Sangre de Silicio · probó «{probado}»"
            ev["intento"] = {"secreto": nombre_sec, "acerto": acerto}
            ev["secreta"] = True
        eventos.append(ev)
        d = dispositivos.setdefault(ip, {"ip": ip, "nombre": nombres.get(ip), "visitas": 0, "secretas": 0,
                                         "sitios": {}, "ultima": 0, "movil": ev["movil"],
                                         "resueltos": [], "fallos": 0})
        d["visitas"] += 1
        d["secretas"] += ev["secreta"]
        if c:
            if ev["intento"]["acerto"]:
                if ev["intento"]["secreto"] not in d["resueltos"]:
                    d["resueltos"].append(ev["intento"]["secreto"])
            else:
                d["fallos"] += 1
        d["sitios"][ev["sitio"]] = d["sitios"].get(ev["sitio"], 0) + 1
        d["ultima"] = max(d["ultima"], ev["ts"])
    ahora = time.time()
    for d in dispositivos.values():
        d["hace"] = int(ahora - d["ultima"])
    return {
        "eventos": eventos[-limite:][::-1],
        "dispositivos": sorted(dispositivos.values(), key=lambda d: -d["ultima"]),
        "desde": datetime.fromtimestamp(local["desdeHora"]).strftime("%d/%m %H:%M") if local.get("desdeHora") else None,
    }


def nueva_sesion() -> None:
    local = leer_json(PANEL_LOCAL, {})
    try:
        local["desde"] = (carpeta_logs() / "campania-access.log").stat().st_size
    except OSError:
        local["desde"] = 0
    local["desdeHora"] = time.time()
    escribir_json(PANEL_LOCAL, local)


def toda_la_actividad() -> None:
    local = leer_json(PANEL_LOCAL, {})
    local.pop("desde", None)
    local.pop("desdeHora", None)
    escribir_json(PANEL_LOCAL, local)


def nombrar(ip: str, nombre: str) -> None:
    if not re.fullmatch(r"[\d.:a-fA-F]{3,45}", ip):
        raise ValueError("IP inválida")
    local = leer_json(PANEL_LOCAL, {})
    disp = local.setdefault("dispositivos", {})
    nombre = nombre.strip()[:40]
    if nombre:
        disp[ip] = nombre
    else:
        disp.pop(ip, None)
    escribir_json(PANEL_LOCAL, local)


def cambiar_red(red: str) -> tuple[bool, str]:
    if red not in ("local", "wifi"):
        raise ValueError("red inválida")
    local = leer_json(CONFIG_LOCAL, {})
    local["red"] = red
    escribir_json(CONFIG_LOCAL, local)
    ok, salida = correr_servidor("estado", timeout=60)
    if "PRENDIDO" in salida:
        return correr_servidor("reiniciar")
    return True, f"Modo {red} guardado. Se aplica cuando prendas el servidor."


def svg_qr(url: str) -> bytes:
    import qrcode
    import qrcode.image.svg

    qr = qrcode.QRCode(border=2, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(url)
    qr.make(fit=True)
    buf = io.BytesIO()
    qr.make_image(image_factory=qrcode.image.svg.SvgPathFillImage).save(buf)
    return buf.getvalue()


# ---------- HTTP ----------
class Panel(BaseHTTPRequestHandler):
    server_version = "PanelCampania"

    def log_message(self, *a):  # silencio en la consola
        pass

    def _host_valido(self) -> bool:
        # Evita que una página de afuera le hable al panel cambiando el DNS (rebinding).
        host = (self.headers.get("Host") or "").lower()
        return host in self.server.hosts_validos

    def _logueado(self) -> bool:
        return sesion_valida(self.headers.get("Cookie"))

    def _enviar(self, codigo: int, cuerpo: bytes, tipo: str, extra: dict | None = None) -> None:
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(cuerpo)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(cuerpo)

    def _json(self, datos, codigo: int = 200, extra: dict | None = None) -> None:
        self._enviar(codigo, json.dumps(datos, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8", extra)

    def _redirigir(self, a: str) -> None:
        self.send_response(303)
        self.send_header("Location", a)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def _pagina(self, archivo: str, reemplazos: dict) -> None:
        html = (AQUI / archivo).read_text(encoding="utf-8")
        for k, v in reemplazos.items():
            html = html.replace(k, v)
        self._enviar(200, html.encode("utf-8"), "text/html; charset=utf-8")

    def do_GET(self):
        if not self._host_valido():
            return self._enviar(403, b"Host no permitido", "text/plain")
        url = urlparse(self.path)
        q = parse_qs(url.query)
        if url.path in ("/panel.css", "/panel.js"):
            tipo = "text/css" if url.path.endswith(".css") else "text/javascript"
            return self._enviar(200, (AQUI / url.path[1:]).read_bytes(), f"{tipo}; charset=utf-8")
        if url.path == "/login":
            if self._logueado():
                return self._redirigir("/")
            return self._pagina("login.html", {"{{MODO}}": "entrar" if hay_clave() else "crear"})
        if not self._logueado():
            if url.path.startswith("/api/"):
                return self._json({"error": "sesion"}, 401)
            return self._redirigir("/login")
        if url.path in ("/", "/index.html"):
            return self._pagina("index.html", {"{{TOKEN}}": TOKEN})
        if url.path == "/api/qr":
            u = (q.get("u") or [""])[0]
            if not re.fullmatch(r"https?://[\w.\-:/]{1,200}", u):
                return self._enviar(400, b"URL invalida", "text/plain")
            return self._enviar(200, svg_qr(u), "image/svg+xml")
        if self.headers.get("X-Panel-Token") != TOKEN:
            return self._json({"error": "token"}, 403)
        if url.path == "/api/estado":
            return self._json(estado())
        if url.path == "/api/actividad":
            return self._json(actividad())
        if url.path == "/api/codigos":
            return self._json(codigos())
        if url.path == "/api/log":
            cual = (q.get("cual") or ["error"])[0]
            archivo = {"error": "campania-error.log", "acceso": "campania-access.log"}.get(cual)
            if not archivo:
                return self._json({"error": "log desconocido"}, 400)
            return self._json({"lineas": cola(carpeta_logs() / archivo, 60_000)[-200:]})
        return self._json({"error": "no existe"}, 404)

    def _leer(self) -> dict:
        largo = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(min(largo, 10_000)) or b"{}")

    def _login(self, ruta: str):
        try:
            datos = self._leer()
        except ValueError:
            return self._json({"error": "JSON inválido"}, 400)
        clave = str(datos.get("clave", ""))
        if ruta == "/api/crear-clave":
            if hay_clave():
                return self._json({"error": "Ya hay una contraseña."}, 409)
            try:
                guardar_clave(clave)
            except ValueError as e:
                return self._json({"error": str(e)}, 400)
        else:
            if frenado():
                return self._json({"error": "Demasiados intentos. Esperá un minuto."}, 429)
            if not clave_correcta(clave):
                FALLOS.append(time.time())
                time.sleep(0.8)
                return self._json({"error": "Contraseña incorrecta."}, 401)
        cookie = nueva_cookie()
        return self._json({"ok": True}, extra={
            "Set-Cookie": f"panel_sesion={cookie}; HttpOnly; SameSite=Strict; Path=/; Max-Age={DURACION_SESION}"})

    def do_POST(self):
        if not self._host_valido():
            return self._json({"error": "host"}, 403)
        ruta = urlparse(self.path).path
        if ruta in ("/api/login", "/api/crear-clave"):
            return self._login(ruta)
        if not self._logueado():
            return self._json({"error": "sesion"}, 401)
        if self.headers.get("X-Panel-Token") != TOKEN:
            return self._json({"error": "token"}, 403)
        try:
            datos = self._leer()
        except ValueError:
            return self._json({"error": "JSON inválido"}, 400)
        try:
            if ruta == "/api/salir":
                SESIONES.pop(cookie_actual(self.headers.get("Cookie")) or "", None)
                return self._json({"ok": True}, extra={"Set-Cookie": "panel_sesion=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"})
            if ruta == "/api/cambiar-clave":
                if not clave_correcta(str(datos.get("actual", ""))):
                    time.sleep(0.8)
                    return self._json({"error": "La contraseña actual no es esa."}, 400)
                guardar_clave(str(datos.get("nueva", "")))
                actual = cookie_actual(self.headers.get("Cookie"))
                for t in [t for t in SESIONES if t != actual]:
                    SESIONES.pop(t)  # cierra las otras sesiones
                return self._json({"ok": True})
            if ruta == "/api/accion":
                accion = datos.get("accion")
                if accion not in ("iniciar", "detener", "reiniciar"):
                    return self._json({"error": "acción inválida"}, 400)
                if not CANDADO.acquire(timeout=1):
                    return self._json({"ok": False, "salida": "Ya hay otra acción en curso."}, 409)
                try:
                    ok, salida = correr_servidor(accion)
                finally:
                    CANDADO.release()
                return self._json({"ok": ok, "salida": salida})
            if ruta == "/api/red":
                with CANDADO:
                    ok, salida = cambiar_red(datos.get("red", ""))
                return self._json({"ok": ok, "salida": salida})
            if ruta == "/api/admin":
                script = {"dominios": "dominios.ps1", "firewall": "permitir-firewall.ps1"}.get(datos.get("script"))
                if not script:
                    return self._json({"error": "script inválido"}, 400)
                lanzar_admin(script)
                return self._json({"ok": True, "salida": f"Lancé {script}. Aceptá el aviso de administrador de Windows."})
            if ruta == "/api/abrir":
                sitio = next((s for s in config().get("sitios", []) if s["nombre"] == datos.get("nombre")), None)
                if not sitio:
                    return self._json({"error": "sitio desconocido"}, 400)
                os.startfile(VAULT / sitio["carpeta"])  # noqa: S606 (solo carpetas de config.json)
                return self._json({"ok": True})
            if ruta == "/api/guia":
                cat = catalogo()
                i = datos.get("id")
                if not isinstance(i, int) or not 0 <= i < len(cat) or not cat[i].get("guia"):
                    return self._json({"error": "guía desconocida"}, 400)
                os.startfile(VAULT / cat[i]["guia"])  # noqa: S606 (solo guías de codigos.json)
                return self._json({"ok": True})
            if ruta == "/api/dispositivo":
                nombrar(str(datos.get("ip", "")), str(datos.get("nombre", "")))
                return self._json({"ok": True})
            if ruta == "/api/sesion":
                (toda_la_actividad if datos.get("todo") else nueva_sesion)()
                return self._json({"ok": True})
        except ValueError as e:
            return self._json({"error": str(e)}, 400)
        return self._json({"error": "no existe"}, 404)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--puerto", type=int, default=8762)
    p.add_argument("--sin-navegador", action="store_true")
    p.add_argument("--borrar-clave", action="store_true", help="borra la contraseña; al abrir el panel pide crear otra")
    p.add_argument("--datos", help="otro archivo en lugar de panel.local.json (para pruebas)")
    a = p.parse_args()
    if a.datos:
        global PANEL_LOCAL
        PANEL_LOCAL = Path(a.datos)
    if a.borrar_clave:
        local = leer_json(PANEL_LOCAL, {})
        local.pop("clave", None)
        escribir_json(PANEL_LOCAL, local)
        print("Contraseña borrada. La próxima vez que abras el panel te pide crear una nueva.")
        return 0
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", a.puerto), Panel)
    except OSError:
        print(f"El puerto {a.puerto} está ocupado: ¿ya está abierto el panel? Probá http://127.0.0.1:{a.puerto}/")
        if not a.sin_navegador:
            webbrowser.open(f"http://127.0.0.1:{a.puerto}/")
        return 1
    srv.hosts_validos = {f"127.0.0.1:{a.puerto}", f"localhost:{a.puerto}"}
    url = f"http://127.0.0.1:{a.puerto}/"
    print(f"Panel del servidor en {url}  (solo esta PC). Ctrl+C para cerrarlo.")
    if not a.sin_navegador:
        threading.Timer(0.6, webbrowser.open, (url,)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
