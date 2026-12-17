# Le pare-feu de Windows laisse-t-il entrer les téléphones du Wi-Fi ? Lancé par le gardien (lib/gardien/pare-feu.mjs).
#
#   pare-feu.ps1              dit où on en est, sans aucun droit particulier : « etat ouvert » ou « etat ferme », et
#                             « autre <nom> » quand un antivirus a son propre pare-feu
#   pare-feu.ps1 -Autoriser   prévient la personne, laisse Windows lui demander son accord, puis redit où on en est
#   pare-feu.ps1 -Enlever     à la désinstallation : enlève la règle, s'il y en a une
#
# Un seul programme reçoit les droits d'administrateur : netsh, celui de Windows. Il ajoute ou enlève une règle, et s'arrête.
param([switch]$Autoriser, [switch]$Enlever)

$ErrorActionPreference = 'Stop'
$node = Join-Path (Split-Path -Parent $PSScriptRoot) 'node.exe'
$nom = 'Trombine'

# Les nôtres seulement : un autre compte de ce PC peut avoir sa règle, du même nom, pour son propre programme.
function NosRegles {
    $entrante = 1
    @((New-Object -ComObject HNetCfg.FwPolicy2).Rules |
        Where-Object { $_.ApplicationName -eq $node -and $_.Direction -eq $entrante -and $_.Enabled })
}

function EstOuvert {
    $regles = @(NosRegles) # une seule règle sort de la fonction toute nue, et ne sait pas dire qu'elle est une
    $permises = @($regles | Where-Object { $_.Action -eq 1 })
    $permises.Count -gt 0 -and $permises.Count -eq $regles.Count # une règle qui bloque l'emporterait
}

# Windows demande l'accord de la personne. Un « Non » est une réponse comme une autre, et non une panne.
function Regler([string]$Ordre) {
    $netsh = Join-Path $env:SystemRoot 'System32\netsh.exe'
    try { Start-Process $netsh "advfirewall firewall $Ordre" -Verb RunAs -Wait -WindowStyle Hidden } catch { $null = $_ }
}

# Devant tout, même le diaporama en plein écran. Et c'est ce clic qui permet à la question de Windows de passer devant aussi :
# demandée par un programme qui tourne derrière, elle attendrait dans la barre des tâches, que le plein écran cache.
function Prevenir {
    $texte = @(
        'Pour le Wi-Fi, ce PC doit laisser entrer les téléphones de ton réseau.'
        'Windows va te demander si tu es d''accord : réponds « Oui ». Il ne le demandera plus.'
        'Il veut un mot de passe que tu n''as pas ? Annule : « Par Internet » marche sans.'
    ) -join "`n`n"
    $okAnnuler = 1; $information = 64; $devantTout = 4096 + 65536; $secondes = 300
    (New-Object -ComObject WScript.Shell).Popup($texte, $secondes, $nom, $okAnnuler + $information + $devantTout) -eq 1
}

if ($Enlever) {
    if (NosRegles) { Regler "delete rule name=`"$nom`" program=`"$node`"" }
} elseif ($Autoriser -and -not (EstOuvert) -and (Prevenir)) {
    Regler "add rule name=`"$nom`" dir=in action=allow program=`"$node`" protocol=TCP localport=8420,8421 remoteip=localsubnet profile=any"
}

# En UTF-8, sans changer l'alphabet de la console : la désinstallation s'en sert aussi pour ses messages.
function Repondre([string[]]$Lignes) {
    $octets = [Text.Encoding]::UTF8.GetBytes(($Lignes -join "`n") + "`n")
    [Console]::OpenStandardOutput().Write($octets, 0, $octets.Length)
}
$autre = Get-CimInstance -Namespace root/SecurityCenter2 -ClassName FirewallProduct -ErrorAction SilentlyContinue | Select-Object -First 1
Repondre "etat $(if (EstOuvert) { 'ouvert' } else { 'ferme' })", $(if ($autre) { "autre $($autre.displayName)" })
