# Ce PC sait-il créer son propre Wi-Fi ? Essaie les deux méthodes de Windows, et garde un compte rendu.
#
#   powershell -ExecutionPolicy Bypass -File outils\essai-wifi.ps1
#
# 1. Wi-Fi Direct, celle du programme (borne\borne.ps1) : marche sans aucune connexion.
# 2. Le « point d'accès mobile » des réglages de Windows : il lui faut une connexion à partager. Son nom et son mot de
#    passe ne sont ni changés, ni écrits dans le compte rendu.
#
# Rien n'est installé, et chaque Wi-Fi ouvert ici est refermé à la fin.
# Essaie le programme installé, et non celui du dépôt.
param([int]$Patience = 120)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
$ouvreur = Join-Path $env:LOCALAPPDATA 'Programs\Trombine\programme\borne\borne.ps1'
if (-not (Test-Path $ouvreur)) { throw 'Trombine n''est pas installé sur ce PC.' }
$nom = 'Photos essai'
$cle = -join (1..10 | ForEach-Object { 'abcdefghjkmnpqrstuvwxyz23456789'[(Get-Random -Maximum 31)] })
$dossier = Join-Path $env:USERPROFILE 'Trombine'
$rapport = Join-Path $dossier 'essai-wifi.txt'
New-Item -ItemType Directory -Force $dossier | Out-Null
Set-Content $rapport "Essai du $(Get-Date -Format 'dd/MM/yyyy HH:mm')" -Encoding utf8

function Noter([string]$Texte, [string]$Couleur = 'Gray') {
    Dire $Texte $Couleur
    Add-Content $rapport $Texte -Encoding utf8
}

# Les appareils qui ont reçu une adresse sur le Wi-Fi de ce PC.
function Relies {
    @(Get-NetNeighbor -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object { $_.IPAddress -like '192.168.137.*' -and $_.IPAddress -notmatch '\.(1|255)$' -and $_.State -ne 'Unreachable' })
}

function AttendreTelephone([string]$Reseau, [string]$MotDePasse) {
    Dire
    Dire "  Relie un téléphone au Wi-Fi « $Reseau », mot de passe : $MotDePasse" 'Cyan'
    Dire "  S'il demande d'y rester sans Internet (regarder aussi ses notifications), répondre « Oui » ou « Continuer ». Entrée pour passer à la suite."
    foreach ($seconde in 1..$Patience) {
        if (Relies) { return "un téléphone relié en $seconde s, adresse $((Relies)[0].IPAddress)" }
        if ([Environment]::UserInteractive -and -not [Console]::IsInputRedirected -and [Console]::KeyAvailable) {
            [void][Console]::ReadKey($true)
            return 'aucun téléphone : passé'
        }
        Start-Sleep -Seconds 1
    }
    'aucun téléphone ne s''est relié'
}

Noter "Windows : $((Get-CimInstance Win32_OperatingSystem).Caption) $([Environment]::OSVersion.Version)"
foreach ($carte in Get-NetAdapter -Physical -ErrorAction SilentlyContinue) {
    Noter "Carte : $($carte.InterfaceDescription), $($carte.Status), pilote $($carte.DriverVersion) du $($carte.DriverDate)"
}
$directe = @(Get-NetAdapter -IncludeHidden -ErrorAction SilentlyContinue | Where-Object InterfaceDescription -like '*Wi-Fi Direct*')
Noter "Cartes Wi-Fi Direct : $($directe.Count)"

# Si un téléphone se relie mais n'ouvre pas la page, c'est souvent là que ça se voit.
function NoterAdresses {
    $adresses = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.InterfaceAlias -in $directe.Name }
    Noter "   adresse de ce PC sur son Wi-Fi : $(if ($adresses) { $adresses.IPAddress -join ', ' } else { 'aucune' })"
}

Noter ''
Noter '1. Wi-Fi Direct, sans Internet' 'White'
$demande = New-Object Diagnostics.ProcessStartInfo 'powershell.exe'
$demande.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$ouvreur`""
$demande.UseShellExecute = $false
$demande.RedirectStandardInput = $true
$demande.RedirectStandardOutput = $true
$demande.EnvironmentVariables['BORNE_NOM'] = $nom
$demande.EnvironmentVariables['BORNE_CLE'] = $cle
$borne = [Diagnostics.Process]::Start($demande)
$lecture = $borne.StandardOutput.ReadLineAsync()
$nouvelle = if ($lecture.Wait(30000)) { $lecture.Result } else { 'aucune réponse en 30 s' }
Noter "   réponse : $nouvelle" $(if ($nouvelle -like 'ouverte*') { 'Green' } else { 'Yellow' })
if ($nouvelle -like 'ouverte*') {
    NoterAdresses
    Noter "   $(AttendreTelephone $nom $cle)"
    NoterAdresses
}
$suite = if ($lecture.IsCompleted) { $borne.StandardOutput.ReadToEndAsync() }
$borne.StandardInput.Close()
if (-not $borne.WaitForExit(5000)) { $borne.Kill() }
# Chaque appareil accepté (« arrivee »), refusé ou parti pendant l'essai.
if ($suite -and $suite.Wait(3000)) { $suite.Result -split '\r?\n' | Where-Object { $_ } | ForEach-Object { Noter "   $_" } }

Noter ''
Noter '2. Point d''accès mobile de Windows' 'White'
try {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    $attendre = [WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
    } | Select-Object -First 1
    $resultat = [Windows.Networking.NetworkOperators.NetworkOperatorTetheringOperationResult, Windows.Networking.NetworkOperators, ContentType = WindowsRuntime]
    $connexion = [Windows.Networking.Connectivity.NetworkInformation, Windows.Networking.Connectivity, ContentType = WindowsRuntime]::GetInternetConnectionProfile()
    if (-not $connexion) { throw 'ce PC n''a pas Internet, rien à partager' }
    $partage = [Windows.Networking.NetworkOperators.NetworkOperatorTetheringManager, Windows.Networking.NetworkOperators, ContentType = WindowsRuntime]::CreateFromConnectionProfile($connexion)
    $tache = $attendre.MakeGenericMethod($resultat).Invoke($null, @($partage.StartTetheringAsync()))
    [void]$tache.Wait(20000)
    $etat = $tache.Result.Status
    Noter "   réponse : $etat, $($partage.MaxClientCount) appareils au plus" $(if ("$etat" -eq 'Success') { 'Green' } else { 'Yellow' })
    if ("$etat" -eq 'Success') {
        $acces = $partage.GetCurrentAccessPointConfiguration()
        Noter "   $(AttendreTelephone $acces.Ssid $acces.Passphrase)"
        [void]$attendre.MakeGenericMethod($resultat).Invoke($null, @($partage.StopTetheringAsync())).Wait(10000)
    }
} catch {
    Noter "   impossible : $($_.Exception.Message)" 'Yellow'
}

Dire
Dire "Compte rendu : $rapport" 'Green'
