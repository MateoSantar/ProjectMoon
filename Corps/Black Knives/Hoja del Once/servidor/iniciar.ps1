# Levanta la Hoja del Once (y el canal de Sangre de Silicio) en la red local.
# Uso:  powershell -ExecutionPolicy Bypass -File iniciar.ps1
# Todo se configura en config.json (al lado de este archivo).
$ErrorActionPreference = 'Stop'

$aqui   = $PSScriptRoot
$raiz   = Split-Path $aqui -Parent
$cfg    = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json
$ng     = ($cfg.nginx -replace '\\', '/').TrimEnd('/')
$exe    = Join-Path $ng 'nginx.exe'
if (-not (Test-Path $exe)) { throw "No encuentro nginx en '$ng'. Revisá «nginx» en config.json." }

# ---------- IP de esta PC ----------
function Get-IpLocal {
    param([string]$interfaz)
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
$ip = Get-IpLocal $cfg.interfaz

# ---------- carpetas con nombre simple para nginx ----------
$www = "$ng/www"
New-Item -ItemType Directory -Force $www | Out-Null
foreach ($par in @(@('hoja', (Join-Path $raiz 'sitio')), @('silicio', (Join-Path $raiz 'silicio')))) {
    $enlace = Join-Path $www $par[0]
    if (Test-Path $enlace) { (Get-Item $enlace).Delete() }
    New-Item -ItemType Junction -Path $enlace -Target $par[1] | Out-Null
}

# ---------- configuración de nginx ----------
$confDir = "$ng/conf/hoja"
New-Item -ItemType Directory -Force $confDir | Out-Null
$reemplazos = @{
    '{{PUERTO}}'      = [string]$cfg.puerto
    '{{PUERTO_CHAT}}' = [string]$cfg.puertoChat
    '{{NOMBRE}}'      = $cfg.nombre
    '{{SUB}}'         = $cfg.subdominioChat
    '{{RUTA}}'        = ($cfg.rutaChat.Trim('/'))
    '{{WWW}}'         = $www
    '{{CONF}}'        = $confDir
}
foreach ($par in @(@('nginx.plantilla.conf', 'nginx.conf'), @('silicio.plantilla.inc', 'silicio.inc'))) {
    $t = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui $par[0])
    foreach ($k in $reemplazos.Keys) { $t = $t.Replace($k, $reemplazos[$k]) }
    [IO.File]::WriteAllText("$confDir/$($par[1])", $t, (New-Object Text.UTF8Encoding $false))
}
$conf = "$confDir/nginx.conf"

Push-Location $ng
try {
    # nginx escribe por stderr aunque todo esté bien: que PowerShell no lo tome como error
    $ErrorActionPreference = 'Continue'
    $prueba = & $exe -p "$ng/" -c $conf -t 2>&1 | ForEach-Object { "$_" }
    $okConf = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = 'Stop'
    if (-not $okConf) { $prueba | Write-Host; throw 'La configuración de nginx tiene un error (arriba el detalle).' }

    $pidFile = "$ng/logs/hoja.pid"
    $corriendo = $false
    if (Test-Path $pidFile) {
        $viejo = "$(Get-Content $pidFile -ErrorAction SilentlyContinue)".Trim()
        if ($viejo -match '^\d+$' -and [int]$viejo -gt 0) {
            $corriendo = [bool](Get-Process -Id ([int]$viejo) -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -eq 'nginx' })
        }
        if (-not $corriendo) { Remove-Item $pidFile -Force }
    }
    if ($corriendo) {
        $ErrorActionPreference = 'Continue'
        & $exe -p "$ng/" -c $conf -s reload 2>&1 | Out-Null
        $ErrorActionPreference = 'Stop'
        Write-Host 'nginx ya estaba andando: recargué la configuración.'
    } else {
        foreach ($p in @($cfg.puerto, $cfg.puertoChat)) {
            $ocupado = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
            if ($ocupado) { throw "El puerto $p ya lo usa otro programa (PID $($ocupado[0].OwningProcess)). Cambiá el puerto en config.json." }
        }
        Start-Process -FilePath $exe -ArgumentList @('-p', "`"$ng/`"", '-c', "`"$conf`"") -WorkingDirectory $ng -WindowStyle Hidden
        Start-Sleep -Milliseconds 800
        if (-not (Test-Path $pidFile)) { throw "nginx no arrancó. Mirá $ng/logs/hoja-error.log" }
    }
} finally { Pop-Location }

# ---------- nombres .local (mDNS) ----------
$host1 = "$($cfg.nombre).local"
$host2 = "$($cfg.subdominioChat).$($cfg.nombre).local"
$host3 = "$($cfg.subdominioChat).local"
$mdnsPid = "$ng/logs/hoja-mdns.pid"
if (Test-Path $mdnsPid) {
    $v = Get-Process -Id ([int](Get-Content $mdnsPid)) -ErrorAction SilentlyContinue
    if ($v) { Stop-Process -Id $v.Id -Force }
    Remove-Item $mdnsPid
}
if ($cfg.mdns) {
    $py = Start-Process -FilePath $cfg.python -PassThru -WindowStyle Hidden `
        -ArgumentList @("`"$aqui\mdns.py`"", '--ip', $ip, '--puerto', $cfg.puerto, $host1, $host2, $host3) `
        -RedirectStandardOutput "$ng/logs/hoja-mdns.log" -RedirectStandardError "$ng/logs/hoja-mdns.err"
    Set-Content $mdnsPid $py.Id
}

# ---------- direcciones y QR ----------
$sufijo = if ([int]$cfg.puerto -eq 80) { '' } else { ":$($cfg.puerto)" }
$urlHoja    = "http://$host1$sufijo/"
$urlHojaIp  = "http://$ip$sufijo/"
$urlChat    = "http://$host1$sufijo/$($cfg.rutaChat.Trim('/'))/"
$urlChatIp  = "http://$($ip):$($cfg.puertoChat)/"

$qrDir = Join-Path $aqui 'qr'
New-Item -ItemType Directory -Force $qrDir | Out-Null
& $cfg.python "$aqui\qr.py" $urlHojaIp (Join-Path $qrDir 'hoja-ip.svg') --sin-terminal
& $cfg.python "$aqui\qr.py" $urlHoja   (Join-Path $qrDir 'hoja-nombre.svg') --sin-terminal
& $cfg.python "$aqui\qr.py" "$urlHojaIp$($cfg.rutaChat.Trim('/'))/" (Join-Path $qrDir 'silicio-ip.svg') --sin-terminal

Write-Host ''
Write-Host '  HOJA DEL ONCE · en el aire' -ForegroundColor Yellow
Write-Host "  Diario:   $urlHoja   (o $urlHojaIp)"
Write-Host "  Canal:    $urlChat   (o $urlHojaIp$($cfg.rutaChat.Trim('/'))/ · respaldo $urlChatIp)" -ForegroundColor DarkGray
Write-Host "  QR:       $qrDir"
Write-Host ''

$regla = Get-NetFirewallRule -DisplayName 'Hoja del Once*' -ErrorAction SilentlyContinue
if (-not $regla) {
    Write-Host '  OJO: el firewall de Windows todavía no deja entrar a otros dispositivos.' -ForegroundColor Red
    Write-Host '  Corré una vez permitir-firewall.ps1 (pide permiso de administrador).' -ForegroundColor Red
}
$perfil = Get-NetConnectionProfile -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceAlias -eq (Get-NetIPAddress -IPAddress $ip).InterfaceAlias }
if ($perfil) { Write-Host "  Red: $($perfil.Name) · perfil $($perfil.NetworkCategory)" -ForegroundColor DarkGray }
