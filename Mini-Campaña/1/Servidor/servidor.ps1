# Servidor de la campaña: sirve todas las webs de config.json en el wifi.
# Uso (desde esta carpeta):  .\servidor iniciar | detener | reiniciar | estado | sitios
param([ValidateSet('iniciar', 'detener', 'reiniciar', 'estado', 'sitios', 'json')][string]$accion = 'estado')
$ErrorActionPreference = 'Stop'

$aqui    = $PSScriptRoot
$vault   = (Resolve-Path (Join-Path $aqui '..\..\..')).Path
$cfg     = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json
# config.local.json (no se commitea): lo propio de cada PC, como la carpeta de nginx o el modo de red.
$cfgLocal = Join-Path $aqui 'config.local.json'
if (Test-Path $cfgLocal) {
    $extra = Get-Content -Raw -Encoding UTF8 $cfgLocal | ConvertFrom-Json
    foreach ($p in $extra.PSObject.Properties) {
        if ($p.Name -eq 'sitios') { continue }
        $cfg | Add-Member -NotePropertyName $p.Name -NotePropertyValue $p.Value -Force
    }
}
$ng     = ($cfg.nginx -replace '\\', '/').TrimEnd('/')
$exe     = "$ng/nginx.exe"
$confDir = "$ng/conf/campania"
$conf    = "$confDir/nginx.conf"
$pidFile = "$ng/logs/campania.pid"
$mdnsPid = "$ng/logs/campania-mdns.pid"
$www     = "$ng/www"
$puerto  = [int]$cfg.puerto
# «local» (por defecto): solo esta PC. «wifi»: también los teléfonos de la red.
$local   = ($cfg.red -ne 'wifi')
$escucha = if ($local) { '127.0.0.1:' } else { '' }
if (-not (Test-Path $exe)) { throw "No encuentro nginx en '$ng'. Revisá «nginx» en config.json." }

# ---------- lectura de config ----------
function Get-Sitios {
    $lista = @()
    $hayPrincipal = [bool]($cfg.sitios | Where-Object { $_.principal })
    $i = 0
    foreach ($s in $cfg.sitios) {
        $nombre = $s.nombre.ToLower()
        if ($nombre -notmatch '^[a-z0-9-]+$') { throw "Nombre de sitio inválido: '$($s.nombre)' (solo minúsculas, números y guiones)." }
        $carpeta = Join-Path $vault $s.carpeta
        if (-not (Test-Path $carpeta)) { throw "No existe la carpeta del sitio $nombre`: $carpeta" }
        $rutas = @()
        if ($s.rutas) {
            foreach ($r in $s.rutas.PSObject.Properties) {
                $dir = Join-Path $vault $r.Value
                if (-not (Test-Path $dir)) { throw "No existe la carpeta de la ruta /$($r.Name)/ de $nombre`: $dir" }
                $rutas += [pscustomobject]@{ ruta = $r.Name.Trim('/'); carpeta = $dir }
            }
        }
        $dom = $null
        if ($s.dominio) {
            $dom = "$($s.dominio)".Trim().ToLower()
            if ($dom -notmatch '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)*$') { throw "Dominio inválido en $nombre`: '$($s.dominio)' (ejemplos: azarex, the-body, hoja.once)." }
        }
        $lista += [pscustomobject]@{
            nombre    = $nombre
            titulo    = if ($s.titulo) { $s.titulo } else { $nombre }
            carpeta   = $carpeta
            principal = if ($hayPrincipal) { [bool]$s.principal } else { $i -eq 0 }
            puertoIp  = if ($s.puertoIp) { [int]$s.puertoIp } else { $null }
            dominio   = $dom
            rutas     = $rutas
        }
        $i++
    }
    return $lista
}

function Get-IpLocal {
    $interfaz = $cfg.interfaz
    if ($interfaz -match '^\d{1,3}(\.\d{1,3}){3}$') { return $interfaz }
    $confs = Get-NetIPConfiguration | Where-Object { $_.IPv4Address -and $_.NetAdapter.Status -eq 'Up' }
    if ($interfaz -and $interfaz -ne 'auto') {
        $c = $confs | Where-Object { $_.InterfaceAlias -eq $interfaz } | Select-Object -First 1
        if (-not $c) { throw "No hay una interfaz conectada llamada '$interfaz'." }
    } else {
        $c = $confs | Where-Object { $_.IPv4DefaultGateway -and $_.InterfaceAlias -notmatch 'vEthernet|Tailscale|VirtualBox|VMware|Loopback|ZeroTier|Hamachi' } | Select-Object -First 1
        if (-not $c) { throw 'No encontré una red con salida. ¿Está conectado el wifi?' }
    }
    return $c.IPv4Address[0].IPAddress
}

function Test-Andando {
    if (-not (Test-Path $pidFile)) { return $false }
    $v = "$(Get-Content $pidFile -ErrorAction SilentlyContinue)".Trim()
    if ($v -notmatch '^\d+$' -or [int]$v -le 0) { return $false }
    return [bool](Get-Process -Id ([int]$v) -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -eq 'nginx' })
}

function Invoke-Nginx([string[]]$extra) {
    # nginx escribe por stderr aunque todo esté bien: que PowerShell no lo tome como error
    $ErrorActionPreference = 'Continue'
    Push-Location $ng
    try { $out = & $exe -p "$ng/" -c $conf @extra 2>&1 | ForEach-Object { "$_" }; $ok = ($LASTEXITCODE -eq 0) }
    finally { Pop-Location }
    return [pscustomobject]@{ ok = $ok; salida = $out }
}

# ---------- armado ----------
function Set-Enlaces($sitios) {
    # nginx en Windows se lleva mal con tildes, eñes y espacios: cada carpeta se ve por un enlace simple en www/
    New-Item -ItemType Directory -Force $www | Out-Null
    Get-ChildItem $www -Force | Where-Object { $_.Attributes -match 'ReparsePoint' } | ForEach-Object { $_.Delete() }
    foreach ($s in $sitios) {
        New-Item -ItemType Junction -Path "$www/$($s.nombre)" -Target $s.carpeta | Out-Null
        foreach ($r in $s.rutas) { New-Item -ItemType Junction -Path "$www/$($s.nombre)--$($r.ruta)" -Target $r.carpeta | Out-Null }
    }
}

function Write-Conf($sitios) {
    $bloques = foreach ($s in $sitios) {
        $listen = "        listen      $escucha$puerto$(if ($s.principal) { ' default_server' });"
        if ($s.puertoIp) { $listen += "`n        listen      $escucha$($s.puertoIp);" }
        $rutas = foreach ($r in $s.rutas) {
@"

        # Ruta escondida: /$($r.ruta)/
        location = /$($r.ruta) { return 301 /$($r.ruta)/; }
        location /$($r.ruta)/ {
            alias "$www/$($s.nombre)--$($r.ruta)/";
            index index.html;
            add_header Cache-Control "no-store";
            add_header X-Robots-Tag "noindex";
        }
"@
        }
@"

    # $($s.titulo)
    server {
$listen
        server_name $($s.nombre).local $($s.nombre).localhost$(if ($s.dominio) { " $($s.dominio)" });
        root        "$www/$($s.nombre)";
        index       index.html;
        add_header  Cache-Control "no-cache";
        absolute_redirect off;
        location ~ /\. { deny all; }
        location / { try_files `$uri `$uri/ =404; }$($rutas -join '')
    }
"@
    }
    $texto = @"
# Generado por servidor.ps1 a partir de config.json. No editar a mano.
worker_processes  1;
error_log  logs/campania-error.log warn;
pid        logs/campania.pid;

events { worker_connections 256; }

http {
    include       ../mime.types;
    default_type  application/octet-stream;
    charset       utf-8;
    charset_types text/css application/javascript application/json text/plain;
    server_tokens off;
    server_names_hash_bucket_size 64;
    autoindex     off;
    sendfile      off;
    # Formato que lee el panel de admin (actividad por sitio y por dispositivo)
    log_format    campania '`$remote_addr|`$time_iso8601|`$host|`$request_method|`$request_uri|`$status|`$body_bytes_sent|`$http_user_agent';
    access_log    logs/campania-access.log campania;
$($bloques -join '')
}
"@
    New-Item -ItemType Directory -Force $confDir | Out-Null
    [IO.File]::WriteAllText($conf, $texto, (New-Object Text.UTF8Encoding $false))
}

function Get-Puertos($sitios) { @($puerto) + @($sitios | Where-Object { $_.puertoIp } | ForEach-Object { $_.puertoIp }) | Select-Object -Unique }

# ---------- acciones ----------
function Start-Servidor {
    $sitios = Get-Sitios
    $ip = if ($local) { '127.0.0.1' } else { Get-IpLocal }
    Set-Enlaces $sitios
    Write-Conf $sitios
    $t = Invoke-Nginx @('-t')
    if (-not $t.ok) { $t.salida | Write-Host; throw 'La configuración de nginx tiene un error (arriba el detalle).' }

    if (Test-Andando) {
        Invoke-Nginx @('-s', 'reload') | Out-Null
        Write-Host 'nginx ya estaba andando: recargué la configuración.'
    } else {
        if (Test-Path $pidFile) { Remove-Item $pidFile -Force }
        foreach ($p in (Get-Puertos $sitios)) {
            $ocupado = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
            if ($ocupado) { throw "El puerto $p ya lo usa otro programa (PID $($ocupado[0].OwningProcess)). ¿Quedó prendido un servidor viejo?" }
        }
        Start-Process -FilePath $exe -ArgumentList @('-p', "`"$ng/`"", '-c', "`"$conf`"") -WorkingDirectory $ng -WindowStyle Hidden
        Start-Sleep -Milliseconds 800
        if (-not (Test-Andando)) { throw "nginx no arrancó. Mirá $ng/logs/campania-error.log" }
    }

    # nombres .local
    if (Test-Path $mdnsPid) {
        $v = Get-Process -Id ([int](Get-Content $mdnsPid)) -ErrorAction SilentlyContinue
        if ($v) { Stop-Process -Id $v.Id -Force }
        Remove-Item $mdnsPid
    }
    if ($cfg.mdns -and -not $local) {
        $nombres = $sitios | ForEach-Object { "$($_.nombre).local" }
        $py = Start-Process -FilePath $cfg.python -PassThru -WindowStyle Hidden `
            -ArgumentList (@("`"$aqui\mdns.py`"", '--ip', $ip, '--puerto', $puerto) + $nombres) `
            -RedirectStandardOutput "$ng/logs/campania-mdns.log" -RedirectStandardError "$ng/logs/campania-mdns.err"
        Set-Content $mdnsPid $py.Id
    }

    # QR
    $qrDir = Join-Path $aqui 'qr'
    New-Item -ItemType Directory -Force $qrDir | Out-Null
    Get-ChildItem $qrDir -Filter *.svg | Remove-Item
    if (-not $local) { foreach ($s in $sitios) {
        foreach ($u in (Get-Urls $s $ip)) {
            & $cfg.python "$aqui\qr.py" $u.url (Join-Path $qrDir "$($u.qr).svg") --sin-terminal
        }
    } }
    Show-Estado
    if (-not $local -and -not (Get-NetFirewallRule -DisplayName 'Campaña web*' -ErrorAction SilentlyContinue)) {
        Write-Host '  OJO: el firewall de Windows todavía no deja entrar a otros dispositivos.' -ForegroundColor Red
        Write-Host '  Corré una vez .\permitir-firewall.ps1 (pide permiso de administrador).' -ForegroundColor Red
    }
}

function Get-Urls($s, $ip) {
    $suf = if ($puerto -eq 80) { '' } else { ":$puerto" }
    if ($local) {
        $base = "http://$($s.nombre).localhost$suf/"
        $u = @([pscustomobject]@{ que = 'nombre'; url = $base; qr = $null })
        foreach ($r in $s.rutas) { $u += [pscustomobject]@{ que = "/$($r.ruta)/"; url = "$base$($r.ruta)/"; qr = $null } }
        if ($s.dominio) { $u += [pscustomobject]@{ que = 'dominio'; url = "http://$($s.dominio)$suf/"; qr = $null } }
        return $u
    }
    $u = @([pscustomobject]@{ que = 'nombre'; url = "http://$($s.nombre).local$suf/"; qr = "$($s.nombre)-nombre" })
    $base = if ($s.principal) { "http://$ip$suf/" } elseif ($s.puertoIp) { "http://$($ip):$($s.puertoIp)/" } else { $null }
    if ($base) {
        $u += [pscustomobject]@{ que = 'IP'; url = $base; qr = "$($s.nombre)-ip" }
        foreach ($r in $s.rutas) { $u += [pscustomobject]@{ que = "/$($r.ruta)/"; url = "$base$($r.ruta)/"; qr = "$($s.nombre)-$($r.ruta)-ip" } }
    }
    return $u
}

function Stop-Servidor {
    if (Test-Andando) { Invoke-Nginx @('-s', 'quit') | Out-Null; Write-Host 'nginx: apagado.' }
    else { Write-Host 'nginx: no estaba andando.' }
    if (Test-Path $pidFile) { Start-Sleep -Milliseconds 500; if (-not (Test-Andando)) { Remove-Item $pidFile -Force -ErrorAction SilentlyContinue } }
    if (Test-Path $mdnsPid) {
        $p = Get-Process -Id ([int](Get-Content $mdnsPid)) -ErrorAction SilentlyContinue
        if ($p) { Stop-Process -Id $p.Id -Force }
        Remove-Item $mdnsPid
        Write-Host 'nombres .local: apagados.'
    }
}

function Test-Dominio([string]$d) {
    $hosts = "$env:SystemRoot\System32\drivers\etc\hosts"
    return [bool](Select-String -Path $hosts -Pattern "^\s*127\.0\.0\.1\s+$([regex]::Escape($d))\s*$" -Quiet -ErrorAction SilentlyContinue)
}

function Get-Codigo($u) {
    $ruta = ([uri]$u.url).AbsolutePath
    return & curl.exe -s -o NUL -m 3 -A 'campania-sonda' -w '%{http_code}' -H "Host: $(([uri]$u.url).Host)" "http://127.0.0.1:$(if ($u.que -eq 'IP' -or $u.que -like '/*') { ([uri]$u.url).Port } else { $puerto })$ruta"
}

# Estado en JSON para el panel de admin (panel\panel.py)
function Show-Json {
    $andando = Test-Andando
    $ip = if ($local) { '127.0.0.1' } else { try { Get-IpLocal } catch { $null } }
    $error1 = $null
    $sitios = @()
    try {
        foreach ($s in (Get-Sitios)) {
            $urls = foreach ($u in (Get-Urls $s $ip)) {
                [pscustomobject]@{ que = $u.que; url = $u.url; codigo = $(if ($andando) { "$(Get-Codigo $u)" } else { $null }) }
            }
            $sitios += [pscustomobject]@{
                nombre = $s.nombre; titulo = $s.titulo; carpeta = $s.carpeta; principal = $s.principal
                dominio = $s.dominio; dominioEnHosts = $(if ($s.dominio) { Test-Dominio $s.dominio } else { $null })
                rutas = @($s.rutas | ForEach-Object { $_.ruta }); urls = @($urls)
            }
        }
    } catch { $error1 = "$_" }
    $fw = [bool](Get-NetFirewallRule -DisplayName 'Campaña web*' -ErrorAction SilentlyContinue)
    [pscustomobject]@{
        andando = $andando; red = $(if ($local) { 'local' } else { 'wifi' }); ip = $ip; puerto = $puerto
        nginx = $ng; firewall = $fw; error = $error1; sitios = $sitios
    } | ConvertTo-Json -Depth 6 -Compress
}

function Show-Estado {
    $andando = Test-Andando
    Write-Host ''
    Write-Host "  SERVIDOR DE LA CAMPAÑA · $(if ($andando) { 'PRENDIDO' } else { 'APAGADO' })" -ForegroundColor $(if ($andando) { 'Yellow' } else { 'DarkGray' })
    if ($local) {
        $ip = '127.0.0.1'
        Write-Host '  Modo local: solo esta PC. La red wifi no puede entrar.' -ForegroundColor DarkGray
    } else {
        $ip = try { Get-IpLocal } catch { $null }
        if ($ip) { Write-Host "  Modo wifi · IP de esta PC: $ip" -ForegroundColor DarkGray }
    }
    foreach ($s in (Get-Sitios)) {
        Write-Host ''
        Write-Host "  $($s.titulo)$(if ($s.principal -and -not $local) { '  (principal: responde también por IP)' })"
        foreach ($u in (Get-Urls $s $ip)) {
            $codigo = ''
            if ($andando) {
                $codigo = Get-Codigo $u
                $codigo = if ($codigo -eq '200') { '[ok]' } else { "[$codigo]" }
                if ($u.que -eq 'dominio' -and -not (Test-Dominio $s.dominio)) { $codigo += '  (falta en hosts: corré dominios.ps1)' }
            }
            Write-Host ("    {0,-10} {1}  {2}" -f $u.que, $u.url, $codigo)
        }
    }
    Write-Host ''
    if ($andando -and -not $local) { Write-Host "  QR en: $(Join-Path $aqui 'qr')" -ForegroundColor DarkGray }
    $perfil = if ($ip -and -not $local) { Get-NetConnectionProfile -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceAlias -eq (Get-NetIPAddress -IPAddress $ip -ErrorAction SilentlyContinue).InterfaceAlias } }
    if ($perfil) { Write-Host "  Red: $($perfil.Name) · perfil $($perfil.NetworkCategory)" -ForegroundColor DarkGray }
    Write-Host ''
}

function Show-Sitios {
    foreach ($s in (Get-Sitios)) {
        Write-Host "$($s.nombre).local  →  $($s.carpeta)"
        foreach ($r in $s.rutas) { Write-Host "    /$($r.ruta)/  →  $($r.carpeta)" }
    }
}

switch ($accion) {
    'iniciar'   { Start-Servidor }
    'detener'   { Stop-Servidor }
    'reiniciar' { Stop-Servidor; Start-Sleep -Milliseconds 800; Start-Servidor }
    'estado'    { Show-Estado }
    'sitios'    { Show-Sitios }
    'json'      { Show-Json }
}
