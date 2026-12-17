# Enlève le programme : lancé par DESINSTALLER.cmd, ou depuis « Applications installées » dans les Paramètres de Windows.
# Tout est dans le compte de la personne : aucun droit particulier. Sauf pour refermer le pare-feu, si elle l'avait ouvert.
param([switch]$SansQuestion)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'commun.ps1')
Set-Location $env:TEMP # un dossier ouvert ne s'efface pas
$donnees = Join-Path $env:USERPROFILE 'Trombine'
$profilEdge = Join-Path $env:LOCALAPPDATA 'Trombine'
$kit = Join-Path $env:USERPROFILE 'Downloads\Trombine'

function RefermerLePareFeu {
    $etat = powershell -NoProfile -ExecutionPolicy Bypass -File $pareFeu
    if ($etat -notcontains 'etat ouvert') { return }
    Dire '  Tu avais laissé entrer les téléphones du Wi-Fi. Pour retirer ce droit, Windows demande ton accord : réponds « Oui ».'
    $etat = powershell -NoProfile -ExecutionPolicy Bypass -File $pareFeu -Enlever
    if ($etat -notcontains 'etat ouvert') { return }
    Dire '  ! Le pare-feu garde sa règle « Trombine ». Sans danger : elle ne vaut que pour un programme qui n''est plus là.' 'Yellow'
}

function EnleverLeProgramme {
    foreach ($nom in 'Trombine', 'Photos de Trombine') {
        Remove-Item (Join-Path $bureau "$nom.lnk"), (Join-Path $bureau "$nom.cmd") -Force -ErrorAction SilentlyContinue
    }
    Remove-Item $menu, $fiche -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item $cible -Recurse -Force
}

function DemanderLesPhotos {
    $nombre = @(Get-ChildItem (Join-Path $donnees 'photos') -File -ErrorAction SilentlyContinue).Count
    if ($nombre -eq 0 -or $SansQuestion) { return $false }
    Dire "  Les photos de tes soirées ($nombre) sont dans $donnees."
    $reponse = Read-Host '  Pour les effacer aussi, écris EFFACER. Pour les garder, appuie seulement sur Entrée'
    $reponse.Trim() -ceq 'EFFACER'
}

function EnleverLesDonnees([bool]$avecLesPhotos) {
    Get-CimInstance Win32_Process -Filter "name='msedge.exe'" |
        Where-Object { $_.CommandLine -like "*$profilEdge*" } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Seconds 1
    Remove-Item $profilEdge -Recurse -Force -ErrorAction SilentlyContinue
    # Le nôtre, et non un dossier du même nom que la personne aurait rangé là.
    if (Test-Path (Join-Path $kit 'programme\node.exe')) { Remove-Item $kit -Recurse -Force -ErrorAction SilentlyContinue }
    if ($avecLesPhotos) { Remove-Item $donnees -Recurse -Force }
}

try {
    Dire
    Dire 'Désinstallation de Trombine' 'Green'
    $avecLesPhotos = DemanderLesPhotos
    ArreterLeProgramme
    RefermerLePareFeu
    EnleverLeProgramme
    if (Test-Path $cible) { throw 'le programme est encore là. Ferme le diaporama, puis recommence.' }
    EnleverLesDonnees $avecLesPhotos
    Etape 'programme et icônes : enlevés'
    if ($avecLesPhotos) { Etape 'photos et réglages : effacés' }
    elseif (Test-Path $donnees) { Etape "photos et réglages : gardés dans $donnees" }
    Dire
    Dire 'C''est fait. Il ne reste rien du programme sur ce PC.' 'Green'
} catch {
    Dire
    Dire "La désinstallation n'a pas abouti : $($_.Exception.Message)" 'Red'
    exit 1
}
