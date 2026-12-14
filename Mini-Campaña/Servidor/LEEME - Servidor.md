#Mini-Campaña #Web

# Servidor de la campaña

Sirve todas las webs de la campaña. Por defecto funciona **solo en esta PC** (`"red": "local"`): nadie del wifi puede entrar. Hoy sirve un sitio, la [[LEEME - Máster|Hoja del Once]], con el chat de Sangre de Silicio y la terminal de Entropy Corp.

## Uso

Abrí una terminal en esta carpeta. En el Explorador: escribí `cmd` en la barra de direcciones y apretá Enter.

```
servidor iniciar      prende todo (o recarga) y muestra las direcciones
servidor detener      apaga todo
servidor reiniciar    apaga y prende
servidor estado       ¿está prendido? prueba cada dirección
servidor sitios       qué carpeta sirve cada nombre y cada ruta
```

En PowerShell se antepone `.\`, por ejemplo `.\servidor iniciar`.

**Solo para el modo wifi, una vez:** `permitir-firewall.ps1` (clic derecho → *Ejecutar con PowerShell*; pide administrador). Volvé a correrlo si sumás un `puertoIp`.

## Local o wifi

| `"red"` en `config.json` | Quién entra | Direcciones |
|---|---|---|
| `"local"` (por defecto) | Solo esta PC. nginx escucha en `127.0.0.1` y no se anuncia nada en la red | `http://<nombre>.localhost/` |
| `"wifi"` | Los teléfonos del mismo wifi. Hace falta `permitir-firewall.ps1` una vez | `http://<nombre>.local/`, la IP y los QR |

Para cambiar de modo: editá `"red"` y corré `servidor reiniciar`.

## Agregar un sitio

En `config.json`, sumá un bloque a `"sitios"`:

```json
{ "nombre": "intranet", "titulo": "Intranet", "carpeta": "Corps/<Corp>/Intranet/sitio" }
```

Después corré `servidor iniciar` y el sitio abre en `http://intranet.localhost` (en modo wifi, `http://intranet.local`).

| Campo | Para qué |
|---|---|
| `nombre` | El nombre `.local`. Minúsculas, números y guiones |
| `titulo` | Cómo aparece en `servidor estado` |
| `carpeta` | La carpeta del sitio, desde la raíz del vault |
| `principal` | `true` en un solo sitio: es el que abre por IP |
| `dominio` | Opcional: un dominio propio que abre solo en esta PC, como `hoja.once`. Después de agregarlo o cambiarlo, corré `dominios.ps1` (pide administrador; escribe un bloque marcado en el archivo `hosts` de Windows y guarda una copia `hosts.campania.bak`). Para quitarlos: `dominios.ps1 -Quitar`. Usá terminaciones que no existan en internet (`.once`, `.ciudad`): `.green` o `.casino` son dominios reales |
| `puertoIp` | Opcional: un puerto propio para abrir este sitio por IP (`http://<IP>:8012`) |
| `rutas` | Rutas escondidas que salen de otra carpeta: `{ "silicio": "…/silicio" }` → `/silicio/` |

Para una ruta secreta dentro de un sitio no hace falta tocar nada: una carpeta `sitio/e762/` ya abre en `/e762/`.

## Si algo falla

- `servidor estado` muestra qué dirección no responde.
- Errores de nginx: `C:/Users/elgey/nginx-1.30.8/logs/campania-error.log`.
- La explicación completa, con ejercicios, está en `Curso - La web de la campaña.html`.
- Para páginas nuevas, usá la skill `paginas-nueva-ciudad`.
