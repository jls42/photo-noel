# Le téléphone traverse le pare-feu de Windows, pas le PC quand il se parle à lui-même. Ici, un conteneur joue
# le téléphone : il a sa propre adresse, et sa demande arrive comme celle d'un autre appareil.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-pare-feu.ps1
#
# Pour l'intégration continue : demande Docker et un programme déjà lancé. Change le pare-feu de la machine.

$ErrorActionPreference = 'Stop'
# Dans le dossier du programme une fois assemblé, dans windows/ tant qu'il est dans le dépôt.
. ("$PSScriptRoot\dire.ps1", "$PSScriptRoot\..\windows\dire.ps1" | Where-Object { Test-Path $_ } | Select-Object -First 1)
$regle = 'Trombine'
# Un conteneur Windows doit avoir la même version que la machine.
$version = if ([Environment]::OSVersion.Version.Build -ge 26100) { 'ltsc2025' } else { 'ltsc2022' }
$image = "mcr.microsoft.com/windows/nanoserver:$version"

# Selon la machine, Docker démarre après la session, ou attend qu'on le lui demande.
Start-Service docker
foreach ($attente in 1..45) {
    cmd /c 'docker info >nul 2>&1'
    if ($LASTEXITCODE -eq 0) { break }
    Start-Sleep -Seconds 2
}
docker pull --quiet $image
$pc = docker network inspect nat --format '{{(index .IPAM.Config 0).Gateway}}'
if (-not $pc) { throw 'Docker ne répond pas : le pare-feu n''a pas été essayé.' }
Dire "Adresse du PC vue du conteneur : $pc"
Set-NetFirewallProfile -All -Enabled True -DefaultInboundAction Block

# Ce qu'obtient un autre appareil : la réponse du programme, ou le code d'échec de curl.
function Demander([int]$Port) {
    $adresse = if ($Port -eq 8421) { "https://${pc}:$Port/sante" } else { "http://${pc}:$Port/sante" }
    $reponse = docker run --rm $image curl.exe --silent --insecure --max-time 6 $adresse
    if ($reponse) { $reponse } else { "curl $LASTEXITCODE" }
}

function Verifier([string]$Quoi, [bool]$Resultat) {
    if (-not $Resultat) { throw "ÉCHEC : $Quoi" }
    Dire "  bon   : $Quoi"
}

try {
    Disable-NetFirewallRule -DisplayName $regle
    # 28 : la demande s'est perdue, ce que fait un pare-feu. Tout autre échec serait celui de l'essai.
    Verifier 'sans la règle, le pare-feu arrête le téléphone (le contrôle est donc réel)' ((Demander 8420) -eq 'curl 28')
} finally {
    Enable-NetFirewallRule -DisplayName $regle
}
Verifier 'avec la règle, le téléphone joint la page' ((Demander 8420) -eq 'trombine')
Verifier 'et la page sécurisée du filtre en direct' ((Demander 8421) -eq 'trombine')
Dire 'Le pare-feu laisse passer le téléphone.' 'Green'
