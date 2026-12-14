---
name: rolea2-a-vault
description: Exportar al vault de Obsidian las notas, anotaciones de sesión e imágenes que el máster escribió o subió en la app Rolea2 (base SQLite en %APPDATA%\ar.rolea2.app). Usala siempre que el usuario pida «exportá las notas de Rolea2», «pasá lo de Rolea2 al vault», «sincronizá Rolea2», «traé las anotaciones de la sesión», «dónde están las notas de Rolea2» o algo parecido, aunque no nombre la app.
---

# Rolea2 → vault

Rolea2 no guarda archivos sueltos: todo vive en una base SQLite.

| Qué | Dónde |
|---|---|
| Notas, carpetas, campañas | `%APPDATA%\ar.rolea2.app\carpeta.db` (+ `-wal` / `-shm`: los cambios recientes están en el `-wal`) |
| Adjuntos (imágenes, PDF, audio) | `%APPDATA%\ar.rolea2.app\archivos\<campaña>\<uuid>\<ruta>` (columna `asset.storage_key`) |
| Log | `%LOCALAPPDATA%\ar.rolea2.app\logs\Rolea2.log` |
| Programa | `%LOCALAPPDATA%\Rolea2\rolea2.exe`, `rolea2-cli.exe` |

Tablas útiles: `campana(id, nombre)`, `nota(campana_id, ruta, contenido, updated_at, papelera_at)` (se saltean las que tienen `papelera_at`), `asset(campana_id, ruta, storage_key, sha256, size)`, `carpeta(campana_id, ruta)`. Las tablas `musica_*` y `mesa_*` son del reproductor y de la mesa de combate: no se exportan.

## Campañas y adónde va cada cosa

- **`project-moon`**: es un espejo del vault entero desde la raíz. Las rutas valen tal cual.
- **`mini-campana`**: tiene copias de `Mini-Campaña/`, `Corps/` y `Anormalidades/` (van tal cual) y además notas propias de Rolea2 (`Anotaciones/`, `Sesiones/`, `Mapas/`, `Musica/`…). Lo propio va a la carpeta de su sesión, `Mini-Campaña/Sesión <N>/`, según la tabla `sesiones` del script. **No adivines la sesión por el nombre de la nota**: en Rolea2 están corridos («Notas Sesion_2» es de la sesión 1 y «Sesion 3», de la 2). Las anotaciones de juego quedan como `Sesión <N>/Notas.md`: en la tabla van como `(sesión, "Notas.md")`. Una nota nueva que no está en la tabla cae en `Mini-Campaña/Anotaciones/`: preguntale al usuario de qué sesión es, sumala a `sesiones` y volvé a correr el script.
- Rolea2 guarda las rutas viejas del vault (`Mini-Campaña/1/…`, de antes de pasar a `Sesión 1/`). El script las traduce (`RENOMBRES` y `RUTAS_EN_TEXTO`), así que una nota que solo difiere en esas rutas cuenta como igual. También traduce lo que salió de la sesión 1 a `Mini-Campaña/` (Servidor, Lore, Videos, Imagenes). Si se vuelve a reorganizar el vault, agregá el cambio ahí.
- Si aparece una campaña nueva, el script la saltea y avisa: agregale una regla en `CAMPANAS` dentro de `scripts/exportar.py` (preguntale al usuario dónde va en el vault).

## Flujo

1. **Prueba** (no escribe nada):
   `python .claude/skills/rolea2-a-vault/scripts/exportar.py`
2. Mostrale al usuario la lista (`NOTA` / `ARCHIVO` / `CONFLICTO`) y los destinos.
3. **Exportar**: el mismo comando con `--escribir`.
4. Leé lo que se copió y contale al usuario en dos líneas qué trajo.

El script:
- Abre la base **en solo lectura** (puede estar Rolea2 abierto).
- **Nunca pisa** una nota que ya existe en el vault: si difiere, la marca `CONFLICTO` y no la toca (respeta «no editar notas existentes sin que el usuario lo pida»). Solo con `--forzar --escribir`, y solo si el usuario lo pidió para esa nota. Mejor: mostrá el diff y que decida.
- Saltea lo que ya está en el vault aunque tenga otro nombre (compara por SHA-256; p. ej. los mapas de `Mapas/Sesión 1/` ya están como `Mini-Campaña/Sesión 1/Imagenes/mapas/s1-*.png`).
- Saltea las notas que solo tienen etiquetas (`#Sesion`) y el índice que Rolea2 arma de la campaña (`Mini-Campaña.md`). `--vacias` las incluye.
- Saltea `Musica/` (temas de terceros, pesados). `--musica` la incluye, pero ojo: el nombre del archivo puede nombrar las inspiraciones, que no van en el vault (ver CLAUDE.md). Si se incluye, renombralo.
- Escribe las notas en UTF-8 con CRLF, como el resto del vault, y el texto **tal cual** lo escribió el máster (no corregir ortografía ni enlaces).

## Ojo con

- Los wikilinks de las anotaciones de la Mini-Campaña (`[[Sesion_2]]`) resuelven por nombre y pueden caer en `Sesiones/` de la partida principal, que es otra continuidad. Avisale al usuario; no los cambies sin pedido.
- No commitear sin pedido.
