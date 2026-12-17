# De la 0.5.0, installée pour tout le PC, à celle-ci, dans le compte : une seule autorisation, et rien ne se perd.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-remplacement.ps1 -Kit <dossier Trombine>
#
# Pour l'intégration continue : télécharge la 0.5.0 publiée, l'installe et la remplace. La machine doit être jetable.
param([Parameter(Mandatory)][string]$Kit)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
$ancienne = Join-Path $env:ProgramFiles 'Trombine'
$installe = Join-Path $env:LOCALAPPDATA 'Programs\Trombine'
$photos = Join-Path $env:USERPROFILE 'Trombine\photos'

function Verifier([string]$Quoi, [scriptblock]$Controle) {
    foreach ($tentativeDeVerifier in 1..40) {
        try { if (& $Controle) { Dire "  bon   : $Quoi"; return } } catch { $derniere = $_ }
        Start-Sleep -Seconds 1
    }
    throw "ÉCHEC : $Quoi $derniere"
}
function Repond { (curl.exe -s --max-time 2 http://localhost:8420/sante) -eq 'trombine' }
function NotreNode([string]$Ou) { Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$Ou\*" } }

$zip = Join-Path $env:TEMP 'Trombine-0.5.0.zip'
curl.exe --fail --location --silent --show-error --output $zip https://github.com/jls42/trombine/releases/download/v0.5.0/Trombine.zip
Expand-Archive $zip (Join-Path $env:TEMP 'trombine-0.5.0') -Force
cmd /c "`"$(Join-Path $env:TEMP 'trombine-0.5.0\Trombine\INSTALLER.cmd')`" <nul" | Out-Null
cmd /c call "$ancienne\DEMARRER.cmd"
Verifier 'la 0.5.0 est installée pour tout le PC, et tourne' { (Repond) -and (NotreNode $ancienne) }
New-Item -ItemType Directory -Force $photos | Out-Null
Set-Content (Join-Path $photos 'souvenir.txt') 'gardé'

$sortie = cmd /c "`"$(Join-Path $Kit 'INSTALLER.cmd')`" <nul"
$sortie | ForEach-Object { Dire "    $_" }
Verifier 'la nouvelle est dans le compte' { Test-Path (Join-Path $installe 'programme\node.exe') }
Verifier 'il ne reste rien de l''ancienne' {
    $restes = @(
        (Join-Path $ancienne 'programme')
        (Join-Path $env:PUBLIC 'Desktop\Trombine.lnk')
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Trombine')
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'
    ) | Where-Object { Test-Path $_ }
    if ($restes) { throw "il reste : $restes" }
    -not (NotreNode $ancienne)
}
Verifier 'une seule règle de pare-feu, pour la nouvelle' {
    $regles = @(Get-NetFirewallRule -DisplayName 'Trombine')
    $regles.Count -eq 1 -and ($regles | Get-NetFirewallApplicationFilter).Program -eq (Join-Path $installe 'programme\node.exe')
}
Verifier 'les photos sont toujours là' { Test-Path (Join-Path $photos 'souvenir.txt') }
cmd /c call "$installe\DEMARRER.cmd"
Verifier 'elle se lance, déjà autorisée : rien à redemander' {
    (Repond) -and (Invoke-RestMethod 'http://localhost:8420/api/ecran/adresse').etat -eq 'ouverte'
}
cmd /c "`"$installe\DESINSTALLER.cmd`" -SansQuestion <nul" | ForEach-Object { Dire "    $_" }
Verifier 'et se désinstalle, avec sa règle' {
    -not (Test-Path $installe) -and -not (Get-NetFirewallRule -DisplayName 'Trombine' -ErrorAction SilentlyContinue)
}
Remove-Item (Join-Path $photos 'souvenir.txt')
Dire 'Le remplacement se passe bien.' 'Green'
