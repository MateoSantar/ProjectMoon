# Escribe en el archivo hosts de Windows los dominios propios de los sitios («dominio» en config.json),
# apuntando a esta misma PC (127.0.0.1). Pide permiso de administrador.
# Solo toca el bloque marcado «campaña»; el resto del archivo queda igual. Guarda una copia antes.
# Uso:  .\dominios.ps1            escribe o actualiza el bloque
#       .\dominios.ps1 -Quitar    borra el bloque
param([switch]$Quitar)

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) {
    $lista = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"")
    if ($Quitar) { $lista += '-Quitar' }
    Start-Process powershell -Verb RunAs -ArgumentList $lista
    return
}

$aqui  = $PSScriptRoot
$cfg   = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json
$hosts = "$env:SystemRoot\System32\drivers\etc\hosts"
$ini   = '# >>> campania (generado por dominios.ps1 del servidor de la campania; no editar a mano)'
$fin   = '# <<< campania'

$texto  = [IO.File]::ReadAllText($hosts)
Copy-Item $hosts "$hosts.campania.bak" -Force

# sacar el bloque viejo
$patron = "(?s)\r?\n?" + [regex]::Escape($ini) + ".*?" + [regex]::Escape($fin) + "\r?\n?"
$texto  = [regex]::Replace($texto, $patron, "`r`n").TrimEnd() + "`r`n"

$dominios = @($cfg.sitios | Where-Object { $_.dominio } | ForEach-Object { "$($_.dominio)".Trim().ToLower() }) | Select-Object -Unique
if (-not $Quitar -and $dominios.Count -gt 0) {
    $bloque = @($ini) + ($dominios | ForEach-Object { "127.0.0.1`t$_" }) + @($fin)
    $texto += "`r`n" + ($bloque -join "`r`n") + "`r`n"
}
[IO.File]::WriteAllText($hosts, $texto, (New-Object Text.UTF8Encoding $false))
ipconfig /flushdns | Out-Null

if ($Quitar -or $dominios.Count -eq 0) { Write-Host 'Listo: bloque de la campaña quitado del archivo hosts.' -ForegroundColor Green }
else { Write-Host "Listo: $($dominios -join ', ') apuntan a esta PC." -ForegroundColor Green }
Write-Host "Copia del hosts anterior: $hosts.campania.bak"
Read-Host 'Enter para salir'
