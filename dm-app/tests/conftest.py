"""Fixtures: levanta el servidor contra una COPIA temporal del vault y abre Edge con Playwright.

Correr:  dm-app/.venv/Scripts/python -m pytest dm-app/tests -v
Capturas: dm-app/tests/screenshots/
"""
import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

APP_DIR = Path(__file__).resolve().parents[1]
REAL_VAULT = APP_DIR.parent
SHOTS = Path(__file__).resolve().parent / "screenshots"
IGNORED_CONSOLE = ("fonts.googleapis", "fonts.gstatic", "favicon")


def _free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="session")
def vault(tmp_path_factory):
    dest = tmp_path_factory.mktemp("vault") / "Rol"
    shutil.copytree(REAL_VAULT, dest, ignore=shutil.ignore_patterns(".git", "dm-app", ".trash", "__pycache__"))
    return dest


@pytest.fixture(scope="session")
def base_url(vault):
    port = _free_port()
    env = {**os.environ, "DM_VAULT": str(vault), "DM_PORT": str(port)}
    proc = subprocess.Popen([sys.executable, str(APP_DIR / "server.py"), "--no-browser"], env=env,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    url = f"http://127.0.0.1:{port}"
    for _ in range(50):
        try:
            urllib.request.urlopen(url, timeout=1)
            break
        except OSError:
            time.sleep(0.1)
    else:
        proc.kill()
        raise RuntimeError("el servidor no arrancó")
    yield url
    proc.terminate()
    proc.wait(5)


@pytest.fixture(scope="session")
def browser():
    SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", headless=True)
        yield b
        b.close()


@pytest.fixture
def page(browser, base_url):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, base_url=base_url)
    pg = ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    pg.on("console", lambda m: m.type == "error" and not any(x in m.text for x in IGNORED_CONSOLE)
          and errors.append(f"console: {m.text}"))
    pg.on("requestfailed", lambda r: not any(x in r.url for x in IGNORED_CONSOLE)
          and errors.append(f"requestfailed: {r.url} {r.failure}"))
    pg.prompt_answer = None  # un test puede fijar qué se responde a prompt()
    pg.on("dialog", lambda d: d.accept(pg.prompt_answer) if d.type == "prompt" and pg.prompt_answer else d.accept())
    pg.errors = errors
    yield pg
    ctx.close()
    assert not errors, "Errores en el navegador:\n" + "\n".join(errors)


def shot(page, name):
    page.wait_for_timeout(250)  # deja terminar la animación de entrada
    page.screenshot(path=str(SHOTS / f"{name}.png"))


def broken_images(page):
    return page.evaluate("""() => [...document.images]
        .filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0))
        .map(i => i.getAttribute('src'))""")


def horizontal_overflow(page):
    return page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
