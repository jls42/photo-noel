# Installe, lance, arrête et met à jour le programme sous Windows, comme le ferait la personne.
#
# Sur un vrai PC, dans un PowerShell administrateur ouvert dans le dépôt, avec le chemin du dossier Trombine extrait :
#   powershell -ExecutionPolicy Bypass -File outils\essai-windows.ps1 -Kit <dossier Trombine>
# Il coupe, relance et désinstalle : un antivirus peut le prendre pour un virus. Il ne fait donc pas partie du kit.
#
# L'intégration continue s'en sert aussi. Les photos déjà présentes ne sont pas touchées.
# -MachineJetable : un compte au nom difficile, et un second appareil qui traverse le pare-feu. Change ses réglages.
param([Parameter(Mandatory)][string]$Kit, [string]$Captures = $env:TEMP, [switch]$MachineJetable)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
if ($MachineJetable) { $env:USERPROFILE = New-Item -ItemType Directory -Force (Join-Path $env:TEMP "Noëlle d'Été & co") }
$Kit = (Resolve-Path $Kit).ProviderPath
$installe = Join-Path $env:ProgramFiles 'Trombine'
$donnees = Join-Path $env:USERPROFILE 'Trombine'
$node = Join-Path $installe 'programme\node.exe'
$bureau = Join-Path $env:PUBLIC 'Desktop'

# Attend qu'une condition devienne vraie, 40 secondes au plus.
function Verifier([string]$Quoi, [scriptblock]$Controle) {
    # Le bloc contrôlé voit les variables d'ici : un nom banal remplacerait l'une des siennes.
    foreach ($tentativeDeVerifier in 1..40) {
        try { if (& $Controle) { Dire "  bon   : $Quoi"; return } } catch { $derniere = $_ }
        Start-Sleep -Seconds 1
    }
    # Qui tourne, lancé par qui, depuis quand : c'est souvent là qu'est la réponse.
    Get-CimInstance Win32_Process -Filter "name='node.exe' or name='cloudflared.exe' or name='cmd.exe'" |
        Sort-Object CreationDate | ForEach-Object {
            Dire ('    {0:HH:mm:ss} {1} (lancé par {2}) {3}' -f $_.CreationDate, $_.ProcessId, $_.ParentProcessId, $_.CommandLine)
        }
    throw "ÉCHEC : $Quoi $derniere"
}

# Comme un double-clic. INSTALLER.cmd finit par attendre une touche : l'entrée vide en tient lieu.
function Installer {
    $sortie = cmd /c "`"$(Join-Path $Kit 'INSTALLER.cmd')`" <nul"
    $sortie | ForEach-Object { Dire $_ }
    if (-not ($sortie -match "C'est pr")) { throw 'L''installation a échoué.' }
}

function Repond([string]$Hote) {
    (Invoke-WebRequest "http://${Hote}:8420/sante" -UseBasicParsing -TimeoutSec 3).Content -eq 'trombine'
}

function Compter { @((Invoke-RestMethod 'http://localhost:8420/api/ecran/liste').photos).Count }

# Deux : le gardien, et le programme qu'il enferme.
function NotreNode { Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $node } }

function LeProgramme {
    Get-CimInstance Win32_Process -Filter "name='node.exe'" |
        Where-Object { $_.ExecutablePath -eq $node -and $_.CommandLine -like '*serveur.mjs*' }
}

function Relier([string]$Voie) {
    Invoke-RestMethod 'http://localhost:8420/api/ecran/voie' -Method Post -Headers @{ 'X-Trombine' = 'ecran' } `
        -Body (@{ voie = $Voie } | ConvertTo-Json)
}

function Adresse { Invoke-RestMethod 'http://localhost:8420/api/ecran/adresse' }

Remove-Item (Join-Path $env:TEMP 'droits'), (Join-Path $env:TEMP 'cle-usb') -Recurse -Force -ErrorAction SilentlyContinue

Dire 'Demande de droits'
# Cette machine est déjà administrateur : dans la copie essayée, le premier passage fait comme si elle ne l'était pas.
foreach ($nom in 'Trombine (1)', "Fête de l'asso & co") {
    $copie = Join-Path $env:TEMP "droits\$nom"
    New-Item -ItemType Directory -Force "$copie\programme" | Out-Null
    $texte = Get-Content -Raw (Join-Path $Kit 'INSTALLER.cmd')
    $texte = $texte.Replace('fltmc >nul 2>&1', 'if "%~1"=="eleve" (ver >nul) else (cmd /c exit 1)').Replace('pause', 'rem')
    Set-Content "$copie\INSTALLER.cmd" $texte -Encoding ascii
    Set-Content "$copie\programme\installation.ps1" 'Set-Content (Join-Path $PSScriptRoot passe) oui'
    Start-Process "$copie\INSTALLER.cmd"
    Verifier "elle aboutit depuis « $nom »" { Test-Path "$copie\programme\passe" }
}

Dire 'Installation, depuis la racine d''une clé USB'
$cle = Join-Path $env:TEMP 'cle-usb'
Copy-Item $Kit $cle -Recurse
New-Item -ItemType File (Join-Path $cle 'photo de vacances.jpg') | Out-Null
$lecteur = 'P:', 'Q:', 'R:', 'S:' | Where-Object { -not (Test-Path "$_\") } | Select-Object -First 1
subst $lecteur $cle
$Kit = "$lecteur\"
Installer
Verifier 'programme installé' { Test-Path $node }
Verifier 'et rien d''autre de la clé' {
    (Test-Path (Join-Path $installe 'GUIDE.pdf')) -and -not (Test-Path (Join-Path $installe 'photo de vacances.jpg'))
}
Verifier 'aucun script d''essai : un antivirus les prend pour des virus' {
    -not (Get-ChildItem $Kit, $installe -Recurse -Filter 'essai*')
}
Verifier 'le Wi-Fi de ce PC est prêt à s''ouvrir' {
    powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $installe 'programme\borne\borne.ps1') -Preparer
    $LASTEXITCODE -eq 0
}
Verifier 'icônes sur le bureau' {
    (Test-Path (Join-Path $bureau 'Trombine.lnk')) -and (Test-Path (Join-Path $bureau 'Photos de Trombine.lnk'))
}
Verifier 'dans les applications de Windows et dans le menu Démarrer' {
    $fiche = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'
    $fiche.DisplayVersion -eq (Get-Content (Join-Path $Kit 'programme\version.txt')).Trim() -and
        @(Get-ChildItem (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Trombine') -Filter *.lnk).Count -eq 3
}
Verifier 'règle de pare-feu active, réseau local seulement' {
    $regle = Get-NetFirewallRule -DisplayName 'Trombine'
    $adresse = ($regle | Get-NetFirewallAddressFilter).RemoteAddress
    $ports = ($regle | Get-NetFirewallPortFilter).LocalPort
    $regle.Enabled -eq 'True' -and $regle.Action -eq 'Allow' -and $adresse -eq 'LocalSubnet' -and $ports -contains '8420'
}
# Ce que promet INSTALLATION.md : rien d'autre ne change sur ce PC.
function AuDemarrage {
    foreach ($racine in 'HKLM:\SOFTWARE', 'HKCU:\SOFTWARE', 'HKLM:\SOFTWARE\WOW6432Node') {
        foreach ($cle in 'Run', 'RunOnce') {
            $lignes = Get-Item "$racine\Microsoft\Windows\CurrentVersion\$cle" -ErrorAction SilentlyContinue
            $lignes.Property | Where-Object { $_ } | ForEach-Object { "démarrage $_ : $($lignes.GetValue($_))" }
        }
    }
}
function Traces {
    @(
        Get-CimInstance Win32_Service | ForEach-Object { "service $($_.Name) : $($_.PathName)" }
        Get-ScheduledTask | ForEach-Object { "tâche $($_.TaskName) : $($_.Actions.Execute) $($_.Actions.Arguments)" }
        AuDemarrage
        foreach ($ou in 'Machine', 'User') {
            [Environment]::GetEnvironmentVariables($ou).GetEnumerator() | ForEach-Object { "variable $($_.Key) : $($_.Value)" }
        }
    ) -like "*$installe*"
}
Verifier 'ni service, ni tâche planifiée, ni démarrage automatique' {
    $traces = @(Traces)
    if ($traces) { throw "il a posé : $($traces -join ', ')" }
    $true
}
if ($MachineJetable) {
    $auDemarrage = 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce'
    $null = New-Item $auDemarrage -ErrorAction SilentlyContinue
    Set-ItemProperty $auDemarrage 'essai' "$installe\DEMARRER.cmd"
    Verifier 'une trace posée exprès se voit (le contrôle est donc réel)' { @(Traces).Count -eq 1 }
    Remove-ItemProperty $auDemarrage 'essai'
}

Dire "Lancement par l'icône"
cmd /c "`"$installe\DEMARRER.cmd`""
Verifier 'le programme répond sur ce PC' { Repond 'localhost' }
Verifier 'il est enfermé' { (LeProgramme).CommandLine -like '*--permission*' }
# Pas Get-NetIPConfiguration : elle plante sur un PC dont deux cartes portent le même numéro.
$route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object RouteMetric | Select-Object -First 1
$ip = (Get-NetIPAddress -InterfaceIndex $route.ifIndex -AddressFamily IPv4 | Select-Object -First 1).IPAddress
Verifier "le programme répond à l'adresse du réseau ($ip)" { Repond $ip }
Verifier 'la page sécurisée répond, avec le certificat de ce PC' {
    (curl.exe -sk --max-time 3 https://localhost:8421/sante) -eq 'trombine' -and (Test-Path "$donnees\certificat.json")
}
Verifier 'Edge est ouvert sur le diaporama' {
    Get-CimInstance Win32_Process -Filter "name='msedge.exe'" | Where-Object { $_.CommandLine -like '*localhost:8420/ecran*' }
}
Verifier "il ne se connecte à personne en dehors de ce PC" {
    $ici = @((Get-NetIPAddress).IPAddress)
    -not (Get-NetTCPConnection -OwningProcess (NotreNode).Id -ErrorAction SilentlyContinue |
        Where-Object { $_.State -ne 'Listen' -and ($_.RemoteAddress -replace '^::ffff:') -notin $ici })
}
Verifier 'le journal donne la bonne adresse' { (Get-Content "$donnees\journal.log" -Encoding utf8) -match [regex]::Escape($ip) }

$edge = @("${env:ProgramFiles(x86)}", $env:ProgramFiles) | ForEach-Object { "$_\Microsoft\Edge\Application\msedge.exe" } |
    Where-Object { Test-Path $_ } | Select-Object -First 1
$capture = Join-Path $Captures 'ecran-windows.png'
& $edge --headless=new --user-data-dir="$env:TEMP\edge-essai" --window-size=1280,720 --virtual-time-budget=4000 --screenshot="$capture" http://localhost:8420/ecran | Out-Null
Verifier "la page s'affiche dans Edge" { (Get-Item $capture).Length -gt 20kb }

Dire 'Photo copiée à la main'
$avant = Compter
Copy-Item (Join-Path $Kit 'programme\node.exe') "$donnees\photos\pas-une-image.jpg"
Add-Type -AssemblyName System.Drawing
$image = New-Object System.Drawing.Bitmap 320, 240
$image.Save("$donnees\photos\essai à la main.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
Verifier 'elle passe au diaporama, le faux fichier non' {
    (Compter) -eq ($avant + 1)
}

Dire 'Arrêt brutal'
foreach ($quoi in 'le programme', 'le gardien et le programme') {
    $avantArret = (LeProgramme).ProcessId
    if ($quoi -eq 'le programme') { Stop-Process -Id $avantArret -Force } else { NotreNode | Stop-Process -Force }
    Verifier "$quoi : tout repart seul" { (LeProgramme).ProcessId -notin $null, $avantArret -and (Repond 'localhost') }
}

function Tunnels { @(Get-Process cloudflared -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$installe*" }) }

# Cloudflare donne l'adresse aussitôt, mais met parfois vingt minutes à la publier (cloudflared, ticket 1835). Ses propres
# serveurs de noms le disent. Les interroger d'abord évite aussi que ce PC retienne « inconnue » pendant une minute.
function EstPubliee([string]$Hote) {
    try {
        $serveur = (Resolve-DnsName 'trycloudflare.com' -Type NS | Where-Object NameHost | Select-Object -First 1).NameHost
        $null = Resolve-DnsName $Hote -Type A -Server $serveur -DnsOnly -ErrorAction Stop
        $true
    }
    # Toute autre panne que « ce nom n'existe pas » laisse l'essai se faire : il dira ce qui ne va pas.
    catch { $_.FullyQualifiedErrorId -notlike 'DNS_ERROR_RCODE_NAME_ERROR*' }
}

Dire 'Passage par Internet'
$null = Relier 'internet'
# Cloudflare refuse parfois une machine qui en ouvre trop, et celles de GitHub partagent leurs adresses : le programme
# réessaie alors pendant deux minutes. S'il n'y arrive pas, ce n'est pas lui qui est en cause.
$fin = (Get-Date).AddSeconds(200)
while ((Adresse).etat -ne 'ouverte' -and (Get-Date) -lt $fin) { Start-Sleep -Seconds 2 }
if ((Adresse).voie -ne 'internet') { Dire "  non essayé : $((Adresse).message)" 'Yellow' }
else {
    $url = (Adresse).url
    $dehors = ([uri]$url).GetLeftPart('Authority')
    $hote = ([uri]$url).Host
    $fin = (Get-Date).AddSeconds(120)
    while (-not (EstPubliee $hote) -and (Get-Date) -lt $fin) { Start-Sleep -Seconds 3 }
    if (EstPubliee $hote) {
        Verifier 'la page du téléphone répond depuis Internet' {
            $recu = curl.exe -s --max-time 5 "$dehors/sante"
            if ($LASTEXITCODE) { throw "(curl $LASTEXITCODE)" }
            $recu -eq 'trombine'
        }
        Verifier 'le grand écran, non' { (curl.exe -s -o NUL -w '%{http_code}' --max-time 5 "$dehors/ecran") -eq '403' }
    }
    else { Dire "  non essayé depuis Internet : Cloudflare n'a pas encore publié $hote" 'Yellow' }
    LeProgramme | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
    Verifier 'après un plantage, les téléphones retrouvent la même adresse' { (Adresse).url -eq $url -and (Adresse).etat -eq 'ouverte' }
    Verifier 'et un seul tunnel tourne' { (Tunnels).Count -eq 1 }
    $ancien = (Tunnels)[0].Id
    Get-CimInstance Win32_Process -Filter "name='node.exe'" |
        Where-Object { $_.ExecutablePath -eq $node -and $_.CommandLine -like '*gardien.mjs*' } |
        ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
    Verifier 'le gardien mort, son tunnel ne lui survit pas' { -not (Get-Process -Id $ancien -ErrorAction SilentlyContinue) }
    Verifier 'et tout repart seul' { (LeProgramme) -and (Repond 'localhost') }
    Verifier 'par Internet encore : la dernière voie choisie se rouvre' { (Adresse).voie -eq 'internet' }
}

Dire 'Wi-Fi de ce PC'
$null = Relier 'borne'
Verifier 'le tunnel s''est fermé' { -not (Tunnels) }
Verifier 'une réponse claire' { (Adresse).etat -eq 'ouverte' }
$borne = Adresse
if ($borne.voie -eq 'borne') { Dire "  OUVERT sur $($borne.url), Wi-Fi « $($borne.wifi.nom) »" 'Green' }
else { Dire "  impossible ici : $($borne.message)" 'Yellow' }
$null = Relier 'commun'
if ($MachineJetable) {
    & (Join-Path $PSScriptRoot 'essai-wifi.ps1') -Patience 2
    Verifier 'le diagnostic du Wi-Fi va au bout' { @((Get-Content "$donnees\essai-wifi.txt" -Encoding utf8) -match 'réponse : |impossible : ').Count -eq 2 }
}

Dire "Second double-clic sur l'icône"
cmd /c "`"$installe\DEMARRER.cmd`""
Verifier 'un seul programme tourne' { @(NotreNode).Count -eq 2 -and @(LeProgramme).Count -eq 1 -and (Repond 'localhost') }

Dire 'Mise à jour'
Installer
Verifier 'la photo est toujours là' { Test-Path "$donnees\photos\essai à la main.jpg" }
Verifier "l'ancien programme est bien arrêté" { -not (NotreNode) }
cmd /c "`"$installe\DEMARRER.cmd`""
Verifier 'la nouvelle version répond' { Repond 'localhost' }
Verifier 'et retrouve la photo' { (Compter) -eq ($avant + 1) }

if ($MachineJetable) { & (Join-Path $PSScriptRoot 'essai-pare-feu.ps1') }

Dire 'Quitter depuis l''écran'
$null = Invoke-RestMethod 'http://localhost:8420/api/ecran/quitter' -Method Post -Headers @{ 'X-Trombine' = 'ecran' }
Start-Sleep -Seconds 6
Verifier 'le programme est arrêté et ne repart pas' { -not (NotreNode) -and -not (Tunnels) }

Dire 'Désinstallation'
cmd /c "`"$installe\DEMARRER.cmd`""
Verifier 'le programme tourne encore quand on le désinstalle' { Repond 'localhost' }
$sortie = cmd /c "`"$installe\DESINSTALLER.cmd`" -SansQuestion <nul"
$sortie | ForEach-Object { Dire $_ }
Verifier 'il n''en reste rien' {
    $restes = @(
        $installe
        (Join-Path $env:LOCALAPPDATA 'Trombine')
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine'
        (Join-Path $env:ProgramData 'Microsoft\Windows\Start Menu\Programs\Trombine')
        (Join-Path $bureau 'Trombine.lnk')
        (Join-Path $bureau 'Photos de Trombine.lnk')
    ) | Where-Object { Test-Path $_ }
    if ($restes) { throw "il reste : $restes" }
    -not (NotreNode) -and -not (Get-NetFirewallRule -DisplayName 'Trombine' -ErrorAction SilentlyContinue)
}
Verifier 'sauf les photos' { Test-Path "$donnees\photos\essai à la main.jpg" }
if ($MachineJetable) {
    Copy-Item "$donnees\journal.log" (Join-Path $Captures 'journal-windows.log') # pour le lire après coup
    Installer
    'EFFACER' | powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $installe 'programme\desinstallation.ps1')
    Verifier 'et si on le demande, les photos partent aussi' { -not (Test-Path $donnees) -and -not (Test-Path $installe) }

    Dire 'La ligne du README'
    # Le ZIP vient d'ici et non de GitHub : c'est la version qui va être publiée qu'on essaie, pas la précédente.
    $publie = Join-Path $env:TEMP 'publie'
    New-Item -ItemType Directory -Force "$publie\Trombine" | Out-Null
    Copy-Item "$Kit\*" "$publie\Trombine" -Recurse -Force
    tar.exe -a -c -f "$publie\Trombine.zip" -C $publie Trombine
    $env:TROMBINE_SOURCE = 'file:///' + $publie.Replace('\', '/')
    # Une version d'avant est restée là, et quelque chose retient son dossier : un antivirus, une fenêtre ouverte.
    $telecharge = Join-Path $env:USERPROFILE 'Downloads\Trombine'
    New-Item -ItemType Directory -Force "$telecharge\programme" | Out-Null
    Set-Content "$telecharge\programme\essai.ps1" 'ancien'
    $occupant = Start-Process ping.exe '-n 600 127.0.0.1' -WorkingDirectory "$telecharge\programme" -WindowStyle Hidden -PassThru
    Verifier 'son dossier est retenu (le contrôle est donc réel)' {
        try { [IO.Directory]::Delete("$telecharge\programme", $true); $false } catch { $true }
    }
    Set-Content "$telecharge\programme\essai.ps1" 'ancien'
    & ([scriptblock]::Create((Get-Content -Raw (Join-Path $PSScriptRoot '..\windows\installer.ps1'))))
    Remove-Item Env:\TROMBINE_SOURCE
    Verifier 'elle télécharge, extrait et installe' {
        (Test-Path "$telecharge\INSTALLER.cmd") -and (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Trombine')
    }
    Verifier 'sans rien garder de la version d''avant' { -not (Test-Path "$telecharge\programme\essai.ps1") }
    Stop-Process -Id $occupant.Id -Force
    powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $installe 'programme\desinstallation.ps1') -SansQuestion
    Verifier 'la désinstallation emporte aussi le dossier des Téléchargements' { -not (Test-Path $telecharge) -and -not (Test-Path $installe) }
    New-Item -ItemType Directory -Force "$donnees\photos" | Out-Null
}

Remove-Item "$donnees\photos\essai à la main.jpg", "$donnees\photos\pas-une-image.jpg" -ErrorAction SilentlyContinue
subst $lecteur /D
Dire 'Tout est bon.' 'Green'
