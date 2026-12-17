# Smart App Control, actif d'office sur des Windows 11 récents, refuse les programmes qu'il ne connaît pas. Ici, la même
# politique, fournie avec Windows, est posée sur la machine : tout doit marcher quand même.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-protection.ps1 -Kit <dossier Trombine>
#
# Pour l'intégration continue : la politique reste, la machine doit être jetable.
param([Parameter(Mandatory)][string]$Kit)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
$installe = Join-Path $env:LOCALAPPDATA 'Programs\Trombine'
$programme = Join-Path $installe 'programme'
$inconnue = Join-Path $env:TEMP 'inconnue.dll'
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

# Windows note chaque refus, et la personne le voit passer dans un message de « Sécurité Windows ». Ici, ceux qui nous regardent.
$journaux = 'Microsoft-Windows-CodeIntegrity/Operational', 'Microsoft-Windows-AppLocker/MSI and Script', 'Microsoft-Windows-AppLocker/EXE and DLL'
function Refus([datetime]$Depuis, [string]$Motif) {
    Start-Sleep -Seconds 3 # il les écrit un peu après
    foreach ($journal in $journaux) {
        Get-WinEvent -FilterHashtable @{ LogName = $journal; StartTime = $Depuis } -ErrorAction SilentlyContinue |
            Where-Object { $_.Level -in 2, 3 -and $_.Message -match $Motif } |
            ForEach-Object { "$($_.Id) $(($_.Message -split '\r?\n' | Where-Object { $_ } | Select-Object -First 1))" }
    }
}

Installer
$avant = Reponse
Add-Type -TypeDefinition 'public class Inconnue { }' -OutputAssembly $inconnue
Verifier 'sans la protection, un programme inconnu est accepté' (-not (Refusee $inconnue))
Proteger
$depuis = Get-Date
Verifier 'avec elle, il est refusé' (Refusee $inconnue)
$temoins = @(Refus $depuis 'inconnue\.dll')
$temoins | Select-Object -First 3 | ForEach-Object { Dire "    $_" }
Verifier 'et Windows le note (le contrôle est donc réel)' ($temoins.Count -gt 0)

$depuis = Get-Date
Installer
Verifier "le Wi-Fi répond pareil ($("$avant".Trim()))" ((Reponse) -eq $avant)
foreach ($outil in 'node.exe', 'cloudflared.exe') {
    $version = & (Join-Path $programme $outil) --version
    Verifier "$outil est accepté ($version)" ($LASTEXITCODE -eq 0)
}
cmd /c call "$installe\DEMARRER.cmd"
Verifier 'Trombine se lance' ((curl.exe -s --max-time 5 http://localhost:8420/sante) -eq 'trombine')
$route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object RouteMetric | Select-Object -First 1
$ip = (Get-NetIPAddress -InterfaceIndex $route.ifIndex -AddressFamily IPv4 | Select-Object -First 1).IPAddress
& (Join-Path $PSScriptRoot 'essai-accord.ps1') -Installe $installe -Ip $ip
cmd /c "`"$(Join-Path $installe 'DESINSTALLER.cmd')`" -SansQuestion <nul" | Out-Null
Verifier 'la désinstallation va au bout' (-not (Test-Path $installe))
$refus = @(Refus $depuis 'Trombine|powershell|csc\.exe|borne')
$refus | ForEach-Object { Dire "    $_" 'Yellow' }
Verifier 'du début à la fin, Windows n''a rien refusé : aucun message n''inquiète la personne' ($refus.Count -eq 0)
Dire 'Tout marche avec Smart App Control.' 'Green'
