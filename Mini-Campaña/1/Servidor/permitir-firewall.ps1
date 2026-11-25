# Abre en el firewall de Windows los puertos del servidor de la campaña, solo para la red local.
# Se corre una vez (y de nuevo si cambiás un puerto en config.json). Pide permiso de administrador.
$aqui = $PSScriptRoot
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) {
    Start-Process powershell -Verb RunAs -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"")
    return
}
$cfg = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json
$puertos = @([int]$cfg.puerto) + @($cfg.sitios | Where-Object { $_.puertoIp } | ForEach-Object { [int]$_.puertoIp }) | Select-Object -Unique

# Reemplaza también las reglas viejas de la Hoja del Once
Get-NetFirewallRule -DisplayName 'Hoja del Once*' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
Get-NetFirewallRule -DisplayName 'Campaña web*' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
New-NetFirewallRule -DisplayName 'Campaña web (páginas)' -Direction Inbound -Protocol TCP `
    -LocalPort $puertos -RemoteAddress LocalSubnet -Action Allow -Profile Any | Out-Null
New-NetFirewallRule -DisplayName 'Campaña web (nombres .local)' -Direction Inbound -Protocol UDP `
    -LocalPort 5353 -RemoteAddress LocalSubnet -Action Allow -Profile Any | Out-Null

Write-Host "Listo: puertos $($puertos -join ', ') y 5353 abiertos solo para la red local." -ForegroundColor Green
Read-Host 'Enter para salir'
