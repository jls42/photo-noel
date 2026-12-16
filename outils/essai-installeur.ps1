# Ouvre Installer-Trombine.exe comme le ferait la personne : un double-clic, et les boutons de ses fenêtres.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-installeur.ps1 -Installeur <Installer-Trombine.exe>
#
# Pour l'intégration continue : il installe, gêne et désinstalle, la machine doit être jetable.
param([Parameter(Mandatory)][string]$Installeur, [string]$Captures = $env:TEMP)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
Add-Type -AssemblyName System.Drawing, System.Windows.Forms, UIAutomationClient, UIAutomationTypes
$Installeur = (Resolve-Path $Installeur).ProviderPath
$installe = Join-Path $env:ProgramFiles 'Trombine'
$node = Join-Path $installe 'programme\node.exe'
$fiche = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'
$version = (Get-Content (Join-Path $PSScriptRoot '..\package.json') -Raw | ConvertFrom-Json).version

# Attend qu'une condition devienne vraie, deux minutes au plus.
function Verifier([string]$Quoi, [scriptblock]$Controle) {
    foreach ($tentativeDeVerifier in 1..120) {
        try { if (& $Controle) { Dire "  bon   : $Quoi"; return } } catch { $derniere = $_ }
        Start-Sleep -Seconds 1
    }
    Photographier 'installeur-echec'
    throw "ÉCHEC : $Quoi $derniere"
}

function Photographier([string]$Nom) {
    $ecran = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $image = New-Object System.Drawing.Bitmap $ecran.Width, $ecran.Height
    [System.Drawing.Graphics]::FromImage($image).CopyFromScreen($ecran.Location, [System.Drawing.Point]::Empty, $ecran.Size)
    $image.Save((Join-Path $Captures "$Nom.png"))
}

# La fenêtre de l'installeur, et tout ce qu'on y lit.
function Elements($Processus) {
    $sien = New-Object System.Windows.Automation.PropertyCondition(
        [System.Windows.Automation.AutomationElement]::ProcessIdProperty, $Processus.Id)
    [System.Windows.Automation.AutomationElement]::RootElement.FindAll('Descendants', $sien)
}

function Lire($Processus, [string]$Texte) { @(Elements $Processus | Where-Object { $_.Current.Name -like "*$Texte*" }).Count -gt 0 }

# Le bouton de droite porte le numéro 1 à toutes les pages : « Installer », puis « Fermer ».
function Continuer($Processus) {
    $bouton = Elements $Processus | Where-Object { $_.Current.AutomationId -eq '1' -and $_.Current.IsEnabled } | Select-Object -First 1
    Dire "  on touche « $($bouton.Current.Name) »"
    $bouton.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
}

function Repond { (curl.exe -s --max-time 2 http://localhost:8420/sante) -eq 'trombine' }
function NotreNode { Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $node } }

function EnSilence {
    $passage = Start-Process $Installeur '/S' -Wait -PassThru
    $passage.ExitCode
}

Dire "L'installeur"
Verifier "porte la version $version" { (Get-Item $Installeur).VersionInfo.ProductVersion.Trim() -eq $version }
$defender = Join-Path $env:ProgramFiles 'Windows Defender\MpCmdRun.exe'
if (Test-Path $defender) {
    $avis = & $defender -Scan -ScanType 3 -File $Installeur -DisableRemediation 2>&1
    Dire "  antivirus de Windows : $LASTEXITCODE, $(@($avis)[-1])"
    if ($LASTEXITCODE -eq 2 -and "$avis" -match 'found [1-9]') { throw 'ÉCHEC : l''antivirus de Windows le prend pour un virus.' }
}

Dire 'Un double-clic'
$ouvert = Start-Process $Installeur -PassThru
Verifier 'la première fenêtre dit ce qui va se passer' { Lire $ouvert 'Bienvenue dans Trombine' }
Photographier 'installeur-1'
Continuer $ouvert
Verifier 'il installe, et le raconte' { Lire $ouvert 'installé dans' }
Photographier 'installeur-2'
Verifier 'la dernière fenêtre dit que c''est prêt' { Lire $ouvert 'prêt !' }
Photographier 'installeur-3'
Verifier 'le programme est déclaré à Windows, avec sa version' { (Get-ItemProperty $fiche).DisplayVersion -eq $version }
Continuer $ouvert
Verifier 'et Trombine s''ouvre tout seul' { Repond }
Verifier 'l''installeur est parti, sans rien laisser derrière lui' {
    $ouvert.HasExited -and -not (Get-ChildItem $env:TEMP -Filter 'ns*.tmp' -Directory | Where-Object { Test-Path "$($_.FullName)\Trombine" })
}
Start-Sleep -Seconds 4
Photographier 'installeur-4'

Dire 'Par-dessus, pendant que Trombine tourne'
Verifier 'il tourne' { NotreNode }
$code = EnSilence
Verifier "la mise à jour aboutit ($code)" { $code -eq 0 -and -not (NotreNode) }

Dire 'Quand quelque chose coince'
$retenu = [IO.File]::Open((Join-Path $installe 'programme\icone.ico'), 'Open', 'Read', 'None')
Remove-Item $fiche -Recurse
(Get-Item (Join-Path $installe 'programme\version.txt')).LastWriteTime = '2001-01-01'
$code = EnSilence
$retenu.Dispose()
Dire "  fichier retenu : l'installeur rend $code, déclaré : $(Test-Path $fiche)"
Verifier 'il ne dit pas que c''est prêt quand ce ne l''est pas' { ($code -eq 0) -eq (Test-Path $fiche) }

$code = EnSilence
Verifier 'et on peut recommencer' { $code -eq 0 -and (Test-Path $fiche) }
cmd /c "`"$installe\DESINSTALLER.cmd`" -SansQuestion <nul" | Out-Null
Verifier 'la désinstallation habituelle enlève tout' { -not (Test-Path $installe) -and -not (Test-Path $fiche) }
Dire 'Tout est bon.' 'Green'
