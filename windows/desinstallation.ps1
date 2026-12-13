# Enlève le programme : lancé par DESINSTALLER.cmd, ou depuis « Applications installées » dans les Paramètres de Windows.
#
# En deux temps. D'abord ce qui est au PC, avec les droits administrateur : le programme, le pare-feu, les icônes. Puis ce
# qui est à la personne, avec les siens : ses photos, si elle le demande, le profil d'Edge du diaporama, et le dossier que
# installer.ps1 a laissé dans ses Téléchargements.
param([switch]$SansQuestion, [switch]$PartieDuPC)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'commun.ps1')
Set-Location $env:TEMP # un dossier ouvert ne s'efface pas
$donnees = Join-Path $env:USERPROFILE 'Trombine'
$profilEdge = Join-Path $env:LOCALAPPDATA 'Trombine'
$kit = Join-Path $env:USERPROFILE 'Downloads\Trombine'

function EnleverDuPC {
    ArreterLeProgramme
    Get-NetFirewallRule -DisplayName $regle -ErrorAction SilentlyContinue | Remove-NetFirewallRule
    foreach ($nom in 'Trombine', 'Photos de Trombine') {
        Remove-Item (Join-Path $bureau "$nom.lnk"), (Join-Path $bureau "$nom.cmd") -Force -ErrorAction SilentlyContinue
    }
    Remove-Item $menu, $fiche -Recurse -Force -ErrorAction SilentlyContinue
    if (Test-Path $cible) { Remove-Item $cible -Recurse -Force }
}

function DemanderLesPhotos {
    $nombre = @(Get-ChildItem (Join-Path $donnees 'photos') -File -ErrorAction SilentlyContinue).Count
    if ($nombre -eq 0 -or $SansQuestion) { return $false }
    Dire "  Les photos de tes soirées ($nombre) sont dans $donnees."
    $reponse = Read-Host '  Pour les effacer aussi, écris EFFACER. Pour les garder, appuie seulement sur Entrée'
    $reponse.Trim() -ceq 'EFFACER'
}

function EnleverDuCompte([bool]$avecLesPhotos) {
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
    $droits = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    $administrateur = $droits.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    if ($PartieDuPC) { EnleverDuPC; exit 0 }

    Dire
    Dire 'Désinstallation de Trombine' 'Green'
    $avecLesPhotos = DemanderLesPhotos
    if ($administrateur) { EnleverDuPC }
    else {
        Dire '  Windows demande l''autorisation de continuer : clique sur Oui.'
        $moi = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -PartieDuPC' -f $PSCommandPath
        Start-Process powershell.exe -ArgumentList $moi -Verb RunAs -Wait
    }
    if (Test-Path $cible) { throw 'le programme est encore là. Ferme le diaporama, puis recommence.' }
    EnleverDuCompte $avecLesPhotos
    Etape 'programme, pare-feu et icônes : enlevés'
    if ($avecLesPhotos) { Etape 'photos et réglages : effacés' }
    elseif (Test-Path $donnees) { Etape "photos et réglages : gardés dans $donnees" }
    Dire
    Dire 'C''est fait. Il ne reste rien du programme sur ce PC.' 'Green'
} catch {
    Dire
    Dire "La désinstallation n'a pas abouti : $($_.Exception.Message)" 'Red'
    if ($PartieDuPC) { Start-Sleep -Seconds 8 } # cette fenêtre se ferme seule
    exit 1
}
