"""Carpeta del Máster: servidor local que lee y escribe el vault de Obsidian.

Uso:  python dm-app/server.py   (abre http://127.0.0.1:8787)
      DM_PORT=9000 python dm-app/server.py --no-browser
"""
import json
import mimetypes
import os
import re
import shutil
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

APP_DIR = os.path.dirname(os.path.abspath(__file__))
VAULT = os.path.realpath(os.environ.get("DM_VAULT") or os.path.dirname(APP_DIR))
SESSIONS_DIR = os.path.join(VAULT, "Sesiones")
IMAGES_DIR = os.path.join(VAULT, "Imagenes")
TRASH_DIR = os.path.join(VAULT, ".trash")  # misma papelera que usa Obsidian
PORT = int(os.environ.get("DM_PORT", "8787"))
SKIP_DIRS = {"dm-app", "Templates"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
STATIC = {"index.html", "app.css", "app.js", "graph.js", "vendor/marked.min.js"}
MAX_UPLOAD = 25 * 1024 * 1024
BAD_NAME = re.compile(r'[\\/:*?"<>|#^\[\]]')


class ApiError(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code


# ---------------------------------------------------------------- vault

def scan_notes():
    notes = []
    for d, dirs, files in os.walk(VAULT):
        dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS and not x.startswith("."))
        for f in files:
            if not f.endswith(".md"):
                continue
            full = os.path.join(d, f)
            rel = os.path.relpath(full, VAULT).replace("\\", "/")
            with open(full, encoding="utf-8") as fh:
                text = fh.read()
            notes.append({
                "path": rel,
                "abs": full,
                "title": f[:-3],
                "folder": os.path.dirname(rel),
                "mtime": os.path.getmtime(full),
                "content": text,
            })
    notes.sort(key=lambda n: n["path"].lower())
    return notes


def vault_path(rel, must_be_md=True):
    rel = (rel or "").replace("\\", "/").strip("/")
    if not rel:
        raise ApiError(400, "ruta vacía")
    full = os.path.realpath(os.path.join(VAULT, rel))
    if not full.startswith(VAULT + os.sep):
        raise ApiError(400, "ruta fuera del vault")
    parts = os.path.relpath(full, VAULT).split(os.sep)
    if any(p.startswith(".") for p in parts) or parts[0] == "dm-app":
        raise ApiError(400, "carpeta protegida")
    if must_be_md and not full.endswith(".md"):
        raise ApiError(400, "solo archivos .md")
    if must_be_md and BAD_NAME.search(os.path.basename(full)[:-3]):
        raise ApiError(400, 'el nombre no puede tener \\ / : * ? " < > | # ^ [ ]')
    return full


def save_note(rel, content, mode="update", mtime=None):
    """mode: create (falla si existe) | update (falla si no existe) | upsert.
    mtime: si viene, falla cuando el archivo cambió en disco desde que se abrió."""
    full = vault_path(rel)
    exists = os.path.exists(full)
    if mode == "create" and exists:
        raise ApiError(409, f"ya existe {rel}")
    if mode == "update" and not exists:
        raise ApiError(404, f"no existe {rel}")
    if exists and mtime is not None and abs(os.path.getmtime(full) - float(mtime)) > 0.01:
        raise ApiError(409, "la nota cambió afuera de la app (¿Obsidian?). Recargá antes de guardar.")
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)
    return {"path": os.path.relpath(full, VAULT).replace("\\", "/"), "mtime": os.path.getmtime(full)}


def trash_note(rel):
    full = vault_path(rel)
    if not os.path.exists(full):
        raise ApiError(404, f"no existe {rel}")
    os.makedirs(TRASH_DIR, exist_ok=True)
    dest = os.path.join(TRASH_DIR, os.path.basename(full))
    if os.path.exists(dest):
        stem, ext = os.path.splitext(dest)
        dest = f"{stem} {time.strftime('%Y%m%d-%H%M%S')}{ext}"
    shutil.move(full, dest)
    return {"trashed": os.path.relpath(dest, VAULT).replace("\\", "/")}


def save_image(name, data):
    name = os.path.basename(unquote(name or "")).strip()
    stem, ext = os.path.splitext(name)
    ext = ext.lower()
    if ext not in IMAGE_EXT:
        raise ApiError(400, "formato no soportado (png, jpg, webp, gif)")
    stem = BAD_NAME.sub("", stem).strip() or "imagen"
    os.makedirs(IMAGES_DIR, exist_ok=True)
    candidate, i = f"{stem}{ext}", 1
    while os.path.exists(os.path.join(IMAGES_DIR, candidate)):
        candidate = f"{stem} {i}{ext}"
        i += 1
    with open(os.path.join(IMAGES_DIR, candidate), "wb") as fh:
        fh.write(data)
    return {"name": candidate}


def find_file(name):
    """Resuelve un embed tipo ![[imagen.png]] por nombre, como hace Obsidian."""
    name = os.path.basename(name).lower()
    for d, dirs, files in os.walk(VAULT):
        dirs[:] = [x for x in dirs if not x.startswith(".")]
        for f in files:
            if f.lower() == name:
                return os.path.join(d, f)
    return None


# ---------------------------------------------------------------- sesiones

def session_files():
    out = []
    if os.path.isdir(SESSIONS_DIR):
        for f in os.listdir(SESSIONS_DIR):
            m = re.fullmatch(r"Sesion_(\d+)\.md", f)
            if m:
                out.append((int(m.group(1)), f))
    return sorted(out)


def current_session():
    files = session_files()
    if not files:
        return new_session()
    n, f = files[-1]
    with open(os.path.join(SESSIONS_DIR, f), encoding="utf-8") as fh:
        return {"number": n, "path": f"Sesiones/{f}", "content": fh.read()}


def new_session():
    files = session_files()
    n = (files[-1][0] if files else 0) + 1
    os.makedirs(SESSIONS_DIR, exist_ok=True)
    with open(os.path.join(SESSIONS_DIR, f"Sesion_{n}.md"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("#Sesion \n\n")
    index = os.path.join(VAULT, "Project Moon.md")
    if os.path.exists(index):
        with open(index, encoding="utf-8") as fh:
            idx = fh.read()
        if f"[[Sesion_{n}]]" not in idx and "## Sesiones" in idx:
            with open(index, "a", encoding="utf-8", newline="\n") as fh:
                fh.write(("" if idx.endswith("\n") else "\n") + f"- [[Sesion_{n}]]\n")
    return current_session()


def append_to_session(text):
    s = current_session()
    content = s["content"]
    sep = "" if content.endswith("\n") or not content else "\n"
    with open(vault_path(s["path"]), "a", encoding="utf-8", newline="\n") as fh:
        fh.write(sep + text.rstrip() + "\n")
    return current_session()


# ---------------------------------------------------------------- http

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body, ctype="application/json; charset=utf-8"):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode("utf-8")
        elif isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def guarded(self, fn):
        try:
            fn()
        except ApiError as e:
            self.send(e.code, {"error": str(e)})
        except Exception as e:  # noqa: BLE001
            self.send(500, {"error": f"{type(e).__name__}: {e}"})

    def do_GET(self):
        self.guarded(self._get)

    def do_POST(self):
        self.guarded(self._post)

    def _get(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        rel = u.path.lstrip("/") or "index.html"
        if rel in STATIC:
            with open(os.path.join(APP_DIR, rel), "rb") as fh:
                ctype = mimetypes.guess_type(rel)[0] or "application/octet-stream"
                if ctype.startswith("text/") or rel.endswith(".js"):
                    ctype += "; charset=utf-8"
                return self.send(200, fh.read(), ctype)
        if u.path == "/api/notes":
            return self.send(200, scan_notes())
        if u.path == "/api/session":
            return self.send(200, current_session())
        if u.path == "/api/file":
            f = find_file(q.get("name", [""])[0])
            if not f:
                raise ApiError(404, "imagen no encontrada")
            with open(f, "rb") as fh:
                return self.send(200, fh.read(), mimetypes.guess_type(f)[0] or "application/octet-stream")
        raise ApiError(404, "ruta desconocida")

    def _post(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        length = int(self.headers.get("Content-Length") or 0)
        if u.path == "/api/upload":
            if length > MAX_UPLOAD:
                raise ApiError(413, "imagen demasiado grande (máx. 25 MB)")
            return self.send(200, save_image(q.get("name", [""])[0], self.rfile.read(length)))
        data = json.loads(self.rfile.read(length) or b"{}")
        if u.path == "/api/note/save":
            return self.send(200, save_note(data.get("path"), data.get("content", ""),
                                            data.get("mode", "update"), data.get("mtime")))
        if u.path == "/api/note/trash":
            return self.send(200, trash_note(data.get("path")))
        if u.path == "/api/session/append":
            text = (data.get("text") or "").strip()
            if not text:
                raise ApiError(400, "texto vacío")
            return self.send(200, append_to_session(text))
        if u.path == "/api/session/new":
            return self.send(200, new_session())
        raise ApiError(404, "ruta desconocida")


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    url = f"http://127.0.0.1:{PORT}"
    print(f"Carpeta del Máster en {url}  (vault: {VAULT})  — Ctrl+C para cerrar")
    if "--no-browser" not in sys.argv:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
