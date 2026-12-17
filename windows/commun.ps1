# Ce que l'installation et la désinstallation ont en commun : où tout se trouve, et comment arrêter le programme.

. (Join-Path $PSScriptRoot 'dire.ps1')

# Dans le compte de la personne : rien n'y demande les droits d'administrateur.
$cible = Join-Path $env:LOCALAPPDATA 'Programs\Trombine'
# Jusqu'à la 0.5.0, il était installé pour tout le PC.
$ancienne = Join-Path $env:ProgramFiles 'Trombine'
$programme = Join-Path $cible 'programme'
$node = Join-Path $programme 'node.exe'
$tunnel = Join-Path $programme 'cloudflared.exe'
$arret = Join-Path $programme 'arret'
$bureau = [Environment]::GetFolderPath('Desktop', 'Create') # OneDrive l'a parfois déplacé
$menu = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Trombine'
$pareFeu = Join-Path $programme 'borne\pare-feu.ps1'
# Ce que Windows montre dans « Applications installées ».
$fiche = 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'

function Etape($texte) { Dire "  - $texte" }

# Ne vise que nos programmes : un autre node.exe ouvert sur ce PC n'est pas touché.
function ArreterLeProgramme {
    if (-not (Test-Path $programme)) { return }
    New-Item -ItemType File -Path $arret -Force | Out-Null # lancer.cmd ne le relance pas
    Get-Process node, cloudflared -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -in $node, $tunnel } | Stop-Process -Force
    Start-Sleep -Seconds 3
}
