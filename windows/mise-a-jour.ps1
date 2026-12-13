# Prend la dernière version publiée, si ce PC ne l'a pas déjà. Les photos et les réglages ne bougent pas.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$publiee = 'https://github.com/jls42/trombine/releases/latest/download'
if ($env:TROMBINE_SOURCE) { $publiee = $env:TROMBINE_SOURCE }

try {
    $ici = (Get-Content (Join-Path $PSScriptRoot 'version.txt')).Trim()
    Write-Host ''
    Write-Host "Trombine $ici" -ForegroundColor Green
    try { $derniere = (Invoke-RestMethod "$publiee/version.txt" -TimeoutSec 20).Trim() }
    catch { throw 'impossible de joindre la page du projet. Vérifie que ce PC a Internet, puis recommence.' }
    if ($derniere -eq $ici) {
        Write-Host 'C''est déjà la dernière version : rien à faire.'
        exit 0
    }
    Write-Host "Nouvelle version : $derniere. Le diaporama, s'il tourne, va s'arrêter."
    Invoke-RestMethod "$publiee/installer.ps1" -TimeoutSec 20 | Invoke-Expression
} catch {
    Write-Host "La mise à jour n'a pas abouti : $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
