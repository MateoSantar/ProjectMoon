"""Pruebas end-to-end de la Carpeta del Máster (Playwright + Edge)."""
import re
from urllib.parse import quote

import pytest
from playwright.sync_api import expect

from conftest import broken_images, horizontal_overflow, shot


def note_url(path):
    return "/#/n/" + quote(path, safe="")


def stat_value(scope, label):
    """Valor de una caja del ribbon por su etiqueta exacta (CA, Puntos de golpe, ...)."""
    return scope.locator(".ribbon .stat").filter(has=scope.page.locator(".k", has_text=re.compile(f"^{label}$", re.I))).locator(".v")


def open_note(page, path):
    page.goto(note_url(path))
    expect(page.locator("#content .hero h1")).to_be_visible()


# ------------------------------------------------------------------ carpeta

def test_inicio(page):
    page.goto("/")
    expect(page.locator(".page-head h2")).to_have_text("La Nueva Ciudad")
    expect(page.locator("#tabs button.on")).to_have_text("Carpeta")
    expect(page.locator("#content .grid").first.locator(".card")).to_have_count(8)  # Sinners
    expect(page.locator("#tree a", has_text="Enemigos")).to_be_visible()
    expect(page.locator("#sessionMeta")).to_contain_text("Sesión 6")
    assert broken_images(page) == []
    shot(page, "01-inicio")


def test_carpeta_enemigos(page):
    page.goto("/#/f/" + quote("Personajes/Enemigos", safe=""))
    expect(page.locator(".page-head h2")).to_have_text("Enemigos")
    cards = page.locator("#content a.card")
    assert cards.count() >= 30
    norn = page.locator("a.card", has_text="Nornerius Tenebrae")
    expect(norn.locator("img")).to_be_visible()
    expect(norn.locator(".cstats")).to_contain_text("CA 18")
    expect(page.locator("a.card", has_text="Kromer").locator(".dead")).to_have_text("MUERTO")
    expect(page.locator("#tree a.on")).to_contain_text("Enemigos")
    page.wait_for_load_state("networkidle")
    assert broken_images(page) == []
    shot(page, "02-carpeta-enemigos")


@pytest.mark.parametrize("path,ca,pg,abil", [
    ("Personajes/Enemigos/Nornerius Tenebrae.md", "18", "120", ["16", "14", "16", "10", "12", "14"]),  # viñetas
    ("Personajes/Enemigos/Clan Shiroi Tori/Guerrero Azul.md", "14", "24", ["10", "17", "12", "11", "14", "10"]),  # tabla horizontal
    ("Personajes/Enemigos/Kromer.md", "17", "136", ["14", "12", "18", "16", "14", "18"]),  # tabla vertical
    ("Personajes/Enemigos/Hein.md", "22", "112", ["10", "14", "16", "12", "14", "20"]),  # "Clase de Armadura (CA):"
])
def test_ficha_stats(page, path, ca, pg, abil):
    open_note(page, path)
    expect(stat_value(page.locator("#content"), "CA")).to_have_text(ca)
    expect(stat_value(page.locator("#content"), "Puntos de golpe")).to_have_text(pg)
    expect(page.locator("#content .abil .ab .v")).to_have_text(abil)
    # lo que se muestra arriba no se repite en el cuerpo
    body = page.locator("#content .md").inner_text()
    assert not re.search(r"(?im)^\s*(fuerza|destreza)\b[:|\s]*\d", body), body[:400]
    assert "FUERZA" not in body
    assert broken_images(page) == []
    shot(page, "03-ficha-" + re.sub(r"\W+", "-", path.split("/")[-1][:-3]).lower())


def test_subtitulo_solo_si_encabeza_la_nota(page):
    open_note(page, "Personajes/Enemigos/Nornerius Tenebrae.md")
    expect(page.locator("#content .hero .subtitle")).to_contain_text("El Espadachín Traicionado")
    open_note(page, "Personajes/Enemigos/Clan Shiroi Tori/Aoi Tori.md")
    expect(page.locator("#content .hero .subtitle")).to_have_count(0)  # «## 🏹 Acciones» es una sección, no un subtítulo
    expect(page.locator("#content .md h2").first).to_contain_text("Acciones")


def test_ficha_jugador_y_texto_original(page):
    open_note(page, "Personajes/Jugadores/Nous.md")
    facts = page.locator("#content .facts")
    expect(facts.locator("dt")).to_contain_text(["Jugador", "Clase", "Nacimiento", "Raza"])
    expect(facts.locator("dd").first).to_have_text("Ima")
    expect(page.locator("#content .dropzone")).to_be_visible()  # sin retrato: zona para soltar
    shot(page, "04-ficha-jugador")
    page.click("[data-act=raw]")
    expect(page.locator("#content .md")).to_contain_text("Jugador: Ima")
    expect(page.locator("[data-act=raw]")).to_have_text("Ver ficha")


def test_wikilink_y_volver(page):
    open_note(page, "Personajes/Enemigos/Nornerius Tenebrae.md")
    page.locator("#content .md a.wl", has_text="El Clan Shiroi Tori").first.click()
    expect(page.locator("#content .hero h1")).to_have_text("El Clan Shiroi Tori")
    page.click("[data-act=back]")
    expect(page.locator("#content .hero h1")).to_have_text("Nornerius Tenebrae")


def test_busqueda(page):
    page.goto("/")
    page.keyboard.press("/")
    expect(page.locator("#search")).to_be_focused()
    page.keyboard.type("kromer")
    expect(page.locator(".results-list a").first).to_contain_text("Kromer")
    shot(page, "05-busqueda")
    page.keyboard.press("Enter")
    expect(page.locator("#content .hero h1")).to_have_text("Kromer")


def test_crear_enemigo_con_retrato(page, vault):
    page.goto("/#/nuevo/enemigo")
    expect(page.locator(".segs button.on")).to_have_text("Enemigo")
    page.fill("input[name=name]", "Fixer de Prueba")
    page.fill("input[name=desc]", "Humanoide (Fixer), Neutral")
    page.fill("input[name=ca]", "16 (gabardina)")
    page.fill("input[name=hp]", "58 (9d8 + 18)")
    page.fill("input[name=cr]", "5")
    page.fill("input[name=fue]", "18")
    page.fill("input[name=des]", "15")
    expect(page.locator("[data-mod=fue]")).to_have_text("+4")
    page.fill("textarea[name=acciones]", "### Golpe de Martillo\n* +7 al ataque, 2d6+4 contundente")
    with page.expect_file_chooser() as fc:
        page.click("#crImg [data-img=change]")
    fc.value.set_files(str(vault / "Imagenes" / "Dadinho.png"))
    expect(page.locator("#crImg img")).to_be_visible()
    prev = page.locator("#crPrev")
    expect(prev.locator("h1")).to_have_text("Fixer de Prueba")
    expect(stat_value(prev, "CA")).to_have_text("16")
    expect(prev.locator(".portrait img")).to_be_visible()
    shot(page, "06-crear-enemigo")

    page.click("#crSave")
    expect(page).to_have_url(re.compile(r"#/n/"))
    expect(page.locator("#content .hero h1")).to_have_text("Fixer de Prueba")
    expect(page.locator("#content .abil .ab .v").first).to_have_text("18")
    expect(page.locator("#content .portrait img")).to_be_visible()
    assert broken_images(page) == []
    shot(page, "07-ficha-creada")

    md = (vault / "Personajes" / "Enemigos" / "Fixer de Prueba.md").read_text(encoding="utf-8")
    assert md.startswith("#Enemigo ")
    assert "![[Fixer de Prueba.png|300]]" in md
    assert "| 18 (+4) | 15 (+2) | 10 (0) |" in md
    assert "## ⚔ Acciones" in md
    assert (vault / "Imagenes" / "Fixer de Prueba.png").exists()


def test_nombre_invalido_y_duplicado(page):
    page.goto("/#/nuevo/nota")
    page.fill("input[name=name]", "Kromer?")
    expect(page.locator("#crErr")).to_contain_text("no puede tener")
    page.select_option("select[name=folder]", "Personajes/Enemigos")
    page.fill("input[name=name]", "Kromer")
    expect(page.locator("#crErr")).to_contain_text("Ya existe")
    page.click("#crSave")
    expect(page).to_have_url(re.compile(r"#/nuevo/"))


def test_editar_y_guardar(page, vault):
    path = "Lugares/MoreGunSon.md"
    open_note(page, path)
    page.click("[data-act=edit]")
    ta = page.locator("#edText")
    expect(ta).to_be_visible()
    ta.press("Control+End")
    ta.type("\n\nNota agregada desde la app.")
    expect(page.locator("#edStatus")).to_have_text("Cambios sin guardar")
    expect(page.locator("#edPrev")).to_contain_text("Nota agregada desde la app.")
    shot(page, "08-editor")
    ta.press("Control+s")
    expect(page.locator("#content .hero h1")).to_have_text("MoreGunSon")
    assert "Nota agregada desde la app." in (vault / path).read_text(encoding="utf-8")


def test_retrato_en_ficha_existente_y_papelera(page, vault):
    path = "Personajes/Enemigos/Guido.md"
    open_note(page, path)
    with page.expect_file_chooser() as fc:
        page.click("#content .dropzone")
    fc.value.set_files(str(vault / "Imagenes" / "Yin Yang.png"))
    expect(page.locator("#content .portrait img")).to_be_visible()
    assert "![[Guido.png|300]]" in (vault / path).read_text(encoding="utf-8")
    page.click("[data-act=trash]")
    expect(page).to_have_url(re.compile(r"#/f/"))
    assert not (vault / path).exists()
    assert (vault / ".trash" / "Guido.md").exists()


# ------------------------------------------------------------------ notas

def test_notas_idea_rapida_y_sesion(page, vault):
    page.goto("/#/notas/s6")
    expect(page.locator("#tabs button.on")).to_have_text("Notas")
    expect(page.locator("#ntBar h2")).to_have_text("Sesión 6")
    expect(page.locator("#ntSide .recap")).to_contain_text("Asesino del Tiempo")

    page.fill("#ntCapture", "Que Roland aparezca en el concierto de Luana")
    page.press("#ntCapture", "Enter")
    expect(page.locator("#toast")).to_have_text("Idea guardada")
    ideas = (vault / "Anotaciones" / "Ideas.md").read_text(encoding="utf-8")
    assert ideas == "#Ideas\n\n- Que Roland aparezca en el concierto de Luana\n"

    ta = page.locator("#ntText")
    ta.press("Control+End")
    ta.type("Hilos abiertos: [[Dadinho]] sigue suelto y [[Luana]] canta el sábado.")
    expect(page.locator("#ntStatus")).to_contain_text("Guardado", timeout=5000)
    saved = (vault / "Anotaciones" / "Notas Sesion_6.md").read_text(encoding="utf-8")
    assert saved.startswith("#Anotacion [[Sesion_6]]")
    assert "[[Dadinho]] sigue suelto" in saved
    expect(page.locator("#ntSide .mention", has_text="Dadinho")).to_be_visible()
    expect(page.locator(".nt-item.on .pip.has")).to_have_count(1)
    page.wait_for_load_state("networkidle")
    assert broken_images(page) == []
    shot(page, "09-notas-sesion")

    page.click("#ntBar [data-v=read]")
    expect(page.locator("#ntBody .md a.wl", has_text="Dadinho")).to_be_visible()
    shot(page, "10-notas-lectura")


def test_notas_anotacion_libre(page, vault):
    page.goto("/#/notas/ideas")
    page.prompt_answer = "Arco de El Puño"
    page.click("#ntNew")
    expect(page.locator("#ntBar h2")).to_have_text("Arco de El Puño")
    page.locator("#ntText").press("Control+End")
    page.locator("#ntText").type("Dadinho quiere el Sector 3.")
    expect(page.locator("#ntStatus")).to_contain_text("Guardado", timeout=5000)
    assert (vault / "Anotaciones" / "Arco de El Puño.md").exists()
    expect(page.locator(".nt-group .nt-item", has_text="Arco de El Puño")).to_be_visible()


# ------------------------------------------------------------------ mesa

def test_mesa_combate_dados_y_sobrecarga(page):
    page.goto("/#/mesa")
    expect(page.locator("#tabs button.on")).to_have_text("Mesa")
    page.fill("#addName", "Guerrero Azul")
    page.fill("#addQty", "2")
    page.click("#addBtn")
    page.fill("#addName", "Aoi Tori")
    page.press("#addName", "Enter")
    expect(page.locator(".cb")).to_have_count(3)
    page.click("#addParty")
    expect(page.locator(".cb.pj")).to_have_count(8)
    page.click("#rollInit")
    assert page.locator("#diceLog li").count() == 3

    azul = page.locator(".cb", has_text="Guerrero Azul 1")
    azul.locator("input[data-f=delta]").fill("10")
    azul.locator("input[data-f=delta]").press("Enter")
    expect(page.locator(".cb", has_text="Guerrero Azul 1").locator(".hpnum")).to_have_text("14 / 24")
    cond = page.locator(".cb", has_text="Guerrero Azul 1").locator("input[data-f=cond]")
    cond.fill("Derribado")
    cond.press("Enter")
    expect(page.locator(".cb", has_text="Guerrero Azul 1").locator(".chip")).to_have_text("Derribado")

    page.click("#nextTurn")
    expect(page.locator(".cb.active")).to_have_count(1)
    page.click("#diceBtns [data-s='20']")
    page.fill("#diceExpr", "2d6+3")
    page.press("#diceExpr", "Enter")
    expect(page.locator("#diceLog li").first.locator(".d")).to_contain_text("2d6[")

    dante = page.locator("#party li", has_text="Dante")
    dante.locator("[data-a=plus]").click()
    dante.locator("[data-a=plus]").click()
    expect(page.locator("#party li", has_text="Dante").locator(".dc")).to_have_text("CD 15")
    page.locator("#party li", has_text="Dante").locator("[data-a=overload]").click()
    expect(page.locator("#party li", has_text="Dante").locator(".dc")).to_have_text("CD 10")

    expect(page.locator(".cb.pj").first.locator(".hpbar i.unk")).to_have_count(1)  # PJ sin HP: barra neutra
    page.locator(".cb", has_text="Aoi Tori").locator("[data-a=open]").click()
    expect(page.locator("#mesaNote .hero h1")).to_have_text("Aoi Tori")
    page.wait_for_load_state("networkidle")
    assert broken_images(page) == []
    shot(page, "11-mesa")

    page.reload()  # el combate sobrevive a recargar
    expect(page.locator(".cb")).to_have_count(11)


def test_al_combate_desde_carpeta(page):
    open_note(page, "Personajes/Enemigos/El Puño/Dadinho.md")
    page.click("[data-act=fight]")
    expect(page.locator("#toast")).to_contain_text("Dadinho al combate")
    page.click("#tabs [data-tab=mesa]")
    expect(page.locator(".cb", has_text="Dadinho").locator(".hpnum")).to_have_text("230 / 230")


# ------------------------------------------------------------------ grafo

def wait_graph_still(page):
    page.wait_for_function("() => window.dmGraph && window.dmGraph.alpha() === 0", timeout=15000)


def test_grafo_global(page):
    page.goto("/#/grafo")
    expect(page.locator("#tabs button.on")).to_have_text("Grafo")
    wait_graph_still(page)
    c = page.evaluate("dmGraph.count()")
    assert c["nodes"] >= 120 and c["links"] >= 150, c
    expect(page.locator("#gStats")).to_contain_text(f"{c['nodes']} notas · {c['links']} enlaces")
    # el canvas tiene algo dibujado
    painted = page.evaluate("""() => { const c = document.getElementById('gCanvas');
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 0) n++; return n; }""")
    assert painted > 2000, painted
    shot(page, "13-grafo-global")

    # hover: tooltip con datos de la ficha
    p = page.evaluate("dmGraph.screen('Nornerius Tenebrae')")
    page.mouse.move(p["x"], p["y"])
    expect(page.locator("#gTip")).to_contain_text("Nornerius Tenebrae")
    expect(page.locator("#gTip")).to_contain_text("CA 18")
    shot(page, "14-grafo-hover")

    # resaltar por búsqueda
    page.fill("#gSearch", "sector")
    expect(page.locator("#gStats")).to_contain_text("coinciden")

    # clic en un nodo abre la ficha
    page.fill("#gSearch", "")
    page.mouse.click(p["x"], p["y"])
    expect(page.locator("#content .hero h1")).to_have_text("Nornerius Tenebrae")


def test_grafo_filtros(page):
    page.goto("/#/grafo")
    wait_graph_still(page)
    total = page.evaluate("dmGraph.count().nodes")
    page.uncheck("#gOrphans")
    sin_huerfanas = page.evaluate("dmGraph.count().nodes")
    assert sin_huerfanas < total
    page.locator("#gLegend button", has_text="Lugares").click()
    expect(page.locator("#gLegend button", has_text="Lugares")).to_have_class(re.compile("off"))
    assert page.evaluate("dmGraph.count().nodes") < sin_huerfanas
    page.reload()  # los filtros se recuerdan
    expect(page.locator("#gLegend button", has_text="Lugares")).to_have_class(re.compile("off"))
    expect(page.locator("#gOrphans")).not_to_be_checked()


def test_grafo_local_desde_ficha(page):
    open_note(page, "Personajes/Enemigos/Nornerius Tenebrae.md")
    page.click("[data-act=graph]")
    expect(page.locator("#gTitle")).to_contain_text("Nornerius Tenebrae")
    wait_graph_still(page)
    n1 = page.evaluate("dmGraph.count().nodes")
    assert 2 <= n1 < 30, n1
    shot(page, "15-grafo-local")
    page.fill("#gDepth", "2")
    page.wait_for_function(f"() => dmGraph.count().nodes > {n1}")
    page.click("#gGlobal")
    expect(page.locator("#gTitle")).to_have_text("Grafo")


# ------------------------------------------------------------------ visual

@pytest.mark.parametrize("hash,name", [
    ("#/inicio", "inicio"),
    ("#/n/" + quote("Personajes/Enemigos/Nornerius Tenebrae.md", safe=""), "ficha"),
    ("#/nuevo/jugador", "crear"),
    ("#/notas/ideas", "notas"),
    ("#/mesa", "mesa"),
    ("#/grafo", "grafo"),
])
def test_movil_sin_scroll_horizontal(browser, base_url, hash, name):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, base_url=base_url, is_mobile=True)
    pg = ctx.new_page()
    pg.goto("/" + hash)
    pg.wait_for_load_state("networkidle")
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(__import__("conftest").SHOTS / f"12-movil-{name}.png"))
    overflow = horizontal_overflow(pg)
    tree_visible = pg.locator("#tree").is_visible()
    legend_visible = pg.locator("#gLegend").is_visible()
    ctx.close()
    assert overflow <= 1, f"{name}: {overflow}px de scroll horizontal"
    if name in ("ficha", "crear"):
        assert not tree_visible, "en móvil el árbol no debería tapar la ficha"
    if name == "grafo":
        assert not legend_visible, "en móvil los filtros del grafo arrancan plegados"
