$c = "C:\Program Files\Craft Anything\craft-anything-cli.exe"
$p = "C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\auditoria.cany"
$b = "C:\Users\Pc\craft\out\ejemplos-artcraft"
$t = "C:\Users\Pc\craft\out\ejemplos-artcraft\CraftAnything\trabajo"
$bj = "$b\PdfCraft\BJ-7 rellenado.pdf"
$ho = "$b\DesignCraft\la-hoja-del-once.pdf"
$sv = "$b\VectorCraft\mapa-nueva-ciudad.svg"
$dx = "$b\WordCraft\Contrato CF-12.docx"
$out = @()
function Invoke-Ev($etiqueta, [string[]]$args2) {
    $r = & $c --project $p --deep @args2 --output-format json 2>&1 | Out-String
    try { $j = $r | ConvertFrom-Json; $script:out += [pscustomobject]@{etiqueta = $etiqueta; id = $j.id; resumen = $j.summary } }
    catch { $script:out += [pscustomobject]@{etiqueta = $etiqueta; id = "ERROR"; resumen = $r.Substring(0, [Math]::Min(300, $r.Length)) } }
}
# BJ-7
foreach ($q in "/ByteRange", "/Type/Sig", "/JavaScript", "/AcroForm", "Mesa de Portaci", "/Subtype/Text", "/Subtype/Underline", "MP-0417") {
    Invoke-Ev "BJ7 crudo: $q" @("native-bytes-find", "--path", $bj, "--text", $q)
}
foreach ($q in "MP-0417", "MP-0522", "excepciones vigentes", "RESERVADO", "AFMakeNumber", "AFSimple_Calculate") {
    Invoke-Ev "BJ7 flujos descomprimidos: $q" @("native-bytes-find", "--path", "$t\bj7_flujos.txt", "--text", $q)
}
Invoke-Ev "BJ7 firma openssl" @("core-text-read", "--path", "$t\firma_openssl.txt")
Invoke-Ev "Inspección pymupdf 1" @("core-text-read", "--path", "$t\inspeccion.txt", "--limit", "140")
Invoke-Ev "Inspección pymupdf 2" @("core-text-read", "--path", "$t\inspeccion2.txt", "--limit", "80")
# DOCX
Invoke-Ev "DOCX inventario" @("core-archive-show", "--path", $dx)
Invoke-Ev "DOCX core.xml" @("core-text-read", "--path", "$t\docx\docProps\core.xml")
Invoke-Ev "DOCX custom.xml" @("core-text-read", "--path", "$t\docx\docProps\custom.xml")
Invoke-Ev "DOCX comments.xml" @("core-text-read", "--path", "$t\docx\word\comments.xml")
foreach ($q in "<w:delText", "<w:ins ", "<w:del ", "w:author=", "commentRangeStart") {
    Invoke-Ev "DOCX document.xml: $q" @("native-bytes-find", "--path", "$t\docx\word\document.xml", "--text", $q)
}
# Hoja del Once
foreach ($q in "/FontFile2", "/Subtype/Image", "/DCTDecode", "/JavaScript", "/Author", "/Annots", "DesignCraft") {
    Invoke-Ev "Hoja crudo: $q" @("native-bytes-find", "--path", $ho, "--text", $q)
}
# SVG
Invoke-Ev "SVG lectura" @("core-text-read", "--path", $sv, "--limit", "40")
foreach ($q in "font-family=", "@font-face", "<image", "<script", "<metadata", "<!--", "data-vc-", "<title>") {
    Invoke-Ev "SVG: $q" @("native-bytes-find", "--path", $sv, "--text", $q)
}
$out | ConvertTo-Json | Out-File -Encoding utf8 "$t\evidencias.json"
$out | Format-Table -AutoSize -Wrap | Out-String -Width 250
