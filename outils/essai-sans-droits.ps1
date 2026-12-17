# Un compte ordinaire, sans aucun droit d'administrateur, installe Trombine, le lance et le désinstalle. C'est ce que promet le
# README. Les machines de l'intégration continue sont administrateur : sans cet essai, tout y marcherait même si c'était faux.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-sans-droits.ps1 -Kit <dossier Trombine>
#
# Pour l'intégration continue : crée un compte sur la machine, qui doit être jetable.
param([Parameter(Mandatory)][string]$Kit)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
$atelier = Join-Path $env:SystemDrive 'essai-sans-droits'
$recit = Join-Path $atelier 'recit.txt'
$nom = 'invite'

function Verifier([string]$Quoi, [bool]$Resultat) {
    if (-not $Resultat) { throw "ÉCHEC : $Quoi" }
    Dire "  bon   : $Quoi"
}

# Ce qu'une installation « pour tout le PC » aurait laissé.
function HorsDuCompte {
    @(
        (Join-Path $env:ProgramFiles 'Trombine')
        (Join-Path $env:PUBLIC 'Desktop\Trombine.lnk')
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Trombine')
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'
    ) | Where-Object { Test-Path $_ }
    Get-NetFirewallApplicationFilter | Where-Object { $_.Program -like '*\Trombine\*' } | ForEach-Object { "pare-feu : $($_.Program)" }
}

New-Item -ItemType Directory -Force $atelier | Out-Null
Copy-Item $Kit (Join-Path $atelier 'kit') -Recurse
# Le mot de passe ne sert qu'à ouvrir ce compte, le temps de l'essai.
$secret = New-Object Security.SecureString
foreach ($lettre in "aA1!$([guid]::NewGuid())".ToCharArray()) { $secret.AppendChar($lettre) }
New-LocalUser $nom -Password $secret | Out-Null
Add-LocalGroupMember -SID 'S-1-5-32-545' -Member $nom -ErrorAction SilentlyContinue
icacls $atelier /grant "${nom}:(OI)(CI)M" | Out-Null

# Ce que fait la personne. Le dossier de son compte n'est pas dans l'environnement hérité : on le remet.
Set-Content (Join-Path $atelier 'personne.ps1') -Encoding utf8 @'
$recit = Join-Path $PSScriptRoot 'recit.txt'
function Noter([string]$Ligne) { Add-Content $recit $Ligne -Encoding utf8 }
$env:USERPROFILE = [Environment]::GetFolderPath('UserProfile')
$env:LOCALAPPDATA = [Environment]::GetFolderPath('LocalApplicationData')
$env:APPDATA = [Environment]::GetFolderPath('ApplicationData')
$env:TEMP = Join-Path $env:LOCALAPPDATA 'Temp'
New-Item -ItemType Directory -Force $env:TEMP | Out-Null
$moi = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
Noter "admin $($moi.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator))"
try { New-Item (Join-Path $env:ProgramFiles 'intrus') -ItemType File -ErrorAction Stop | Out-Null; Noter 'intrus permis' } catch { Noter 'intrus refusé' }
$sortie = cmd /c "`"$(Join-Path $PSScriptRoot 'kit\INSTALLER.cmd')`" <nul"
$sortie | ForEach-Object { Noter "  $_" }
Noter "installation $([bool]($sortie -match "C'est pr"))"
$programme = Join-Path $env:LOCALAPPDATA 'Programs\Trombine\programme'
Noter "pare-feu $(powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $programme 'borne\pare-feu.ps1'))"
$lance = Start-Process cmd.exe "/c call `"$programme\lancer.cmd`"" -WindowStyle Hidden -PassThru
foreach ($seconde in 1..60) {
    $reponse = curl.exe -s --max-time 1 http://localhost:8420/sante
    if ($reponse) { break }
    Start-Sleep 1
}
Noter "réponse $reponse"
Noter "adresse $(curl.exe -s http://localhost:8420/api/ecran/adresse)"
$ecoute = (Get-NetTCPConnection -State Listen -LocalPort 8420, 8421 -ErrorAction SilentlyContinue).LocalAddress | Sort-Object -Unique
Noter "écoute $($ecoute -join ' ')"
curl.exe -s -X POST -H 'X-Trombine: ecran' http://localhost:8420/api/ecran/quitter | Out-Null
Start-Sleep 6
$sortie = powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $programme 'desinstallation.ps1') -SansQuestion
$sortie | ForEach-Object { Noter "  $_" }
Noter "reste $(Test-Path (Split-Path $programme))"
Noter 'fin'
'@

$compte = New-Object Management.Automation.PSCredential $nom, $secret
$script = "-NoProfile -ExecutionPolicy Bypass -File $(Join-Path $atelier 'personne.ps1')"
$passage = Start-Process powershell.exe $script -Credential $compte -LoadUserProfile -WorkingDirectory $atelier -PassThru
if (-not $passage.WaitForExit(240000)) { $passage.Kill(); Dire '  trop long : arrêté' 'Yellow' }
$dit = @(Get-Content $recit -Encoding utf8)
$dit | ForEach-Object { Dire "    $_" }

Verifier 'ce compte n''a aucun droit d''administrateur (le contrôle est donc réel)' ($dit -contains 'admin False' -and $dit -contains 'intrus refusé')
Verifier 'il installe Trombine' ($dit -contains 'installation True')
Verifier 'il sait lire le pare-feu : rien n''est autorisé' ([bool]($dit -match '^pare-feu etat ferme'))
Verifier 'Trombine se lance' ($dit -contains 'réponse trombine')
Verifier 'il demande l''accord au lieu de montrer un code' ([bool]($dit -match '^adresse .*"etat":"interdite"'))
Verifier 'et n''écoute que ce PC : aucune alerte de Windows' ([bool]($dit -match '^écoute (127\.0\.0\.1|::1|127\.0\.0\.1 ::1|::1 127\.0\.0\.1)$'))
Verifier 'il le désinstalle' ($dit -contains 'reste False' -and $dit -contains 'fin')
$dehors = @(HorsDuCompte)
Verifier "rien n'a été posé hors du compte $dehors" ($dehors.Count -eq 0)
Remove-LocalUser $nom
Dire 'Tout marche sans droits d''administrateur.' 'Green'
