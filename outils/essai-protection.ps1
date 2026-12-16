# Smart App Control, actif d'office sur des Windows 11 récents, refuse les programmes qu'il ne connaît pas. Ici, la même
# politique, fournie avec Windows, est posée sur la machine : tout doit marcher quand même.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-protection.ps1 -Kit <dossier Trombine>
#
# Pour l'intégration continue : la politique reste, la machine doit être jetable.
param([Parameter(Mandatory)][string]$Kit, [string]$Installeur)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
$programme = Join-Path $env:ProgramFiles 'Trombine\programme'
$dll = Join-Path $programme 'borne\borne.dll'
$rapport = Join-Path $env:USERPROFILE 'Trombine\essai-wifi.txt'

function Verifier([string]$Quoi, [bool]$Resultat) {
    if (-not $Resultat) { throw "ÉCHEC : $Quoi" }
    Dire "  bon   : $Quoi"
}

function Installer { cmd /c "`"$(Join-Path $Kit 'INSTALLER.cmd')`" <nul" | Out-Null }

# Ce que dit le Wi-Fi de ce PC. Cette machine n'a pas de carte : c'est la même réponse, avant et après, qui compte.
function Reponse {
    & (Join-Path $PSScriptRoot 'essai-wifi.ps1') -Patience 2 6>&1 | Out-Null
    @((Get-Content $rapport -Encoding utf8) -match 'réponse : ')[0]
}

# La marche à suivre de Microsoft pour partir de cet exemple : lui retirer une option réservée, et le renommer.
function Proteger {
    $exemple = Join-Path $env:SystemRoot 'schemas\CodeIntegrity\ExamplePolicies\SmartAppControl.xml'
    $fichier = Join-Path $env:TEMP 'protection.xml'
    [xml]$politique = Get-Content $exemple
    $reservee = $politique.SiPolicy.Rules.Rule | Where-Object Option -eq 'Enabled:Conditional Windows Lockdown Policy'
    [void]$reservee.ParentNode.RemoveChild($reservee)
    $politique.Save($fichier)
    Set-CIPolicyIdInfo -FilePath $fichier -PolicyName 'Essai' -ResetPolicyID | Out-Null
    $numero = ([xml](Get-Content $fichier)).SiPolicy.PolicyID
    ConvertFrom-CIPolicy $fichier (Join-Path $env:TEMP "$numero.cip") | Out-Null
    CiTool.exe --update-policy (Join-Path $env:TEMP "$numero.cip") -json | Out-Null
    Start-Sleep -Seconds 3
}

function Refusee([string]$Fichier) {
    powershell -NoProfile -Command "try { [void][Reflection.Assembly]::LoadFrom('$Fichier'); exit 0 } catch { exit 1 }"
    $LASTEXITCODE -eq 1
}

Installer
$avant = Reponse
Verifier 'sans la protection, borne.dll est acceptée' (-not (Refusee $dll))
Proteger
Verifier 'avec elle, borne.dll est refusée (le contrôle est donc réel)' (Refusee $dll)
Verifier "le Wi-Fi répond pourtant pareil ($("$avant".Trim()))" ((Reponse) -eq $avant)

Installer
Verifier 'une nouvelle installation se passe de borne.dll' (-not (Test-Path $dll))
Verifier 'le Wi-Fi répond toujours pareil' ((Reponse) -eq $avant)
foreach ($outil in 'node.exe', 'cloudflared.exe') {
    $version = & (Join-Path $programme $outil) --version
    Verifier "$outil est accepté ($version)" ($LASTEXITCODE -eq 0)
}
# L'installeur, lui, n'est pas signé : sous cette protection, il n'aboutit pas, et le README donne alors l'autre chemin. Si ce
# n'est plus vrai un jour, tant mieux : il faudra le dire dans le README. Il est lancé directement, et non comme d'un double-clic :
# un refus de Windows revient alors en erreur, au lieu d'ouvrir une fenêtre qui attend une réponse.
if ($Installeur) {
    $demande = New-Object Diagnostics.ProcessStartInfo (Resolve-Path $Installeur).Path, '/S'
    $demande.UseShellExecute = $false
    $passage = try { [Diagnostics.Process]::Start($demande) } catch { Dire "  Windows répond : $($_.Exception.GetBaseException().Message)" }
    $abouti = $passage -and $passage.WaitForExit(90000) -and $passage.ExitCode -eq 0
    if ($passage -and $passage.HasExited) { Dire "  code de fin : $($passage.ExitCode)" }
    if ($passage -and -not $passage.HasExited) { $passage.Kill() }
    Dire "  Installer-Trombine.exe sous cette protection : $(if ($abouti) { 'il aboutit, le README peut le dire' } else { 'il n''aboutit pas' })" 'Yellow'
}
cmd /c "`"$(Join-Path $env:ProgramFiles 'Trombine\DESINSTALLER.cmd')`" -SansQuestion <nul" | Out-Null
Verifier 'la désinstallation va au bout' (-not (Test-Path (Join-Path $env:ProgramFiles 'Trombine')))
Dire 'Tout marche avec Smart App Control.' 'Green'
