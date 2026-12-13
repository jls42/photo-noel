# Ce que l'installation et la désinstallation ont en commun : où tout se trouve, et comment arrêter le programme.

$cible = Join-Path $env:ProgramFiles 'PhotoNoel'
$programme = Join-Path $cible 'programme'
$node = Join-Path $programme 'node.exe'
$tunnel = Join-Path $programme 'cloudflared.exe'
$arret = Join-Path $programme 'arret'
$bureau = Join-Path $env:PUBLIC 'Desktop'
$menu = Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Photos de Noël'
$regle = 'Photo de Noel'
# Ce que Windows montre dans « Applications installées ».
$fiche = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\PhotoNoel'

function Etape($texte) { Write-Host "  - $texte" }

# Ne vise que nos programmes : un autre node.exe ouvert sur ce PC n'est pas touché.
function Arreter-LeProgramme {
    if (-not (Test-Path $programme)) { return }
    New-Item -ItemType File -Path $arret -Force | Out-Null # lancer.cmd ne le relance pas
    Get-Process node, cloudflared -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -in $node, $tunnel } | Stop-Process -Force
    Start-Sleep -Seconds 3
}
