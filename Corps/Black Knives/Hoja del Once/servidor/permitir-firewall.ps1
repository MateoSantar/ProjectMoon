# Abre en el firewall de Windows los puertos de la Hoja del Once, solo para la red local.
# Se corre una sola vez. Pide permiso de administrador.
$aqui = $PSScriptRoot
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) {
    Start-Process powershell -Verb RunAs -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"")
    return
}
$cfg = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json

Get-NetFirewallRule -DisplayName 'Hoja del Once*' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
New-NetFirewallRule -DisplayName 'Hoja del Once (web)' -Direction Inbound -Protocol TCP `
    -LocalPort @([int]$cfg.puerto, [int]$cfg.puertoChat) -RemoteAddress LocalSubnet -Action Allow -Profile Any | Out-Null
New-NetFirewallRule -DisplayName 'Hoja del Once (nombres .local)' -Direction Inbound -Protocol UDP `
    -LocalPort 5353 -RemoteAddress LocalSubnet -Action Allow -Profile Any | Out-Null

Write-Host "Listo: puertos $($cfg.puerto), $($cfg.puertoChat) y 5353 abiertos solo para la red local." -ForegroundColor Green
Write-Host 'Podés cerrar esta ventana.'
Read-Host 'Enter para salir'
