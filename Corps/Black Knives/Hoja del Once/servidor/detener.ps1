# Apaga la Hoja del Once: nginx y los nombres .local.
$aqui = $PSScriptRoot
$cfg  = Get-Content -Raw -Encoding UTF8 (Join-Path $aqui 'config.json') | ConvertFrom-Json
$ng   = ($cfg.nginx -replace '\\', '/').TrimEnd('/')
$conf = "$ng/conf/hoja/nginx.conf"

if ("$(Get-Content "$ng/logs/hoja.pid" -ErrorAction SilentlyContinue)".Trim() -match '^\d+$') {
    Push-Location $ng
    & "$ng/nginx.exe" -p "$ng/" -c $conf -s quit 2>&1 | Out-Null
    Pop-Location
    Write-Host 'nginx: apagado.'
} else { Write-Host 'nginx: no estaba andando.' }

$mdnsPid = "$ng/logs/hoja-mdns.pid"
if (Test-Path $mdnsPid) {
    $p = Get-Process -Id ([int](Get-Content $mdnsPid)) -ErrorAction SilentlyContinue
    if ($p) { Stop-Process -Id $p.Id -Force }
    Remove-Item $mdnsPid
    Write-Host 'mDNS: apagado.'
}
