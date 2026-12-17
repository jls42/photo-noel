# Trombine tourne, et le pare-feu n'a pas encore d'accord : la question se pose-t-elle bien, et change-t-elle quelque chose ?
# Appelé par essai-windows.ps1, sur une machine jetable.
#
# La petite fenêtre qui prévient est touchée pour de vrai. Celle de Windows, qui la suit, ne se voit pas ici : sur cette machine,
# Windows accorde les droits sans rien demander. Elle est à essayer sur un vrai PC : voir windows\CLAUDE.md.
param([Parameter(Mandatory)][string]$Installe, [Parameter(Mandatory)][string]$Ip, [string]$Captures = $env:TEMP)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\windows\dire.ps1')
Add-Type -AssemblyName System.Drawing, System.Windows.Forms, UIAutomationClient, UIAutomationTypes
$node = Join-Path $Installe 'programme\node.exe'

function Verifier([string]$Quoi, [scriptblock]$Controle) {
    foreach ($tentativeDeVerifier in 1..40) {
        try { if (& $Controle) { Dire "  bon   : $Quoi"; return } } catch { $derniere = $_ }
        Start-Sleep -Seconds 1
    }
    Photographier 'accord-echec'
    throw "ÉCHEC : $Quoi $derniere"
}

function Photographier([string]$Nom) {
    $ecran = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $image = New-Object System.Drawing.Bitmap $ecran.Width, $ecran.Height
    [System.Drawing.Graphics]::FromImage($image).CopyFromScreen($ecran.Location, [System.Drawing.Point]::Empty, $ecran.Size)
    $image.Save((Join-Path $Captures "$Nom.png"))
}

function Repond([string]$Hote) { (curl.exe -s --max-time 2 "http://${Hote}:8420/sante") -eq 'trombine' }
function Adresse { Invoke-RestMethod 'http://localhost:8420/api/ecran/adresse' }

# Ce que fait le bouton « Par le Wi-Fi ».
function Demander {
    Invoke-RestMethod 'http://localhost:8420/api/ecran/voie' -Method Post -Headers @{ 'X-Trombine' = 'ecran' } `
        -Body (@{ voie = 'commun'; accord = $true } | ConvertTo-Json) | Out-Null
}

function Fenetre {
    $titre = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::NameProperty, 'Trombine')
    $boite = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ClassNameProperty, '#32770')
    [System.Windows.Automation.AutomationElement]::RootElement.FindFirst(
        'Children', (New-Object System.Windows.Automation.AndCondition($titre, $boite)))
}

# Rien ne la couvre : au milieu de la fenêtre, c'est bien elle qu'on touche.
function EstDevant {
    $fenetre = Fenetre
    $place = $fenetre.Current.BoundingRectangle
    $milieu = New-Object System.Windows.Point(($place.X + $place.Width / 2), ($place.Y + $place.Height / 2))
    [System.Windows.Automation.AutomationElement]::FromPoint($milieu).Current.ProcessId -eq $fenetre.Current.ProcessId
}

# OK porte le numéro 1, Annuler le 2, dans toutes les langues de Windows.
function Toucher([string]$Numero) {
    $bouton = New-Object System.Windows.Automation.PropertyCondition(
        [System.Windows.Automation.AutomationElement]::AutomationIdProperty, $Numero)
    (Fenetre).FindFirst('Descendants', $bouton).GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
}

Verifier 'rien n''est autorisé : l''écran le dit' { (Adresse).etat -eq 'interdite' }
Verifier "et personne d'autre que ce PC ne joint le programme ($Ip)" { (Repond 'localhost') -and -not (Repond $Ip) }
Verifier 'aucune règle de pare-feu, même de blocage' {
    -not (Get-NetFirewallApplicationFilter -Program $node -ErrorAction SilentlyContinue)
}

Demander
Verifier 'une petite fenêtre prévient la personne' { Fenetre }
Verifier 'devant le diaporama en plein écran' { EstDevant }
Photographier 'accord'
Demander
Verifier 'demander deux fois n''en ouvre pas deux' {
    @([System.Windows.Automation.AutomationElement]::RootElement.FindAll('Children', [System.Windows.Automation.Condition]::TrueCondition) |
        Where-Object { $_.Current.Name -eq 'Trombine' -and $_.Current.ClassName -eq '#32770' }).Count -eq 1
}
Toucher '2'
Verifier 'elle renonce : l''écran propose de réessayer' { (Adresse).etat -eq 'interdite' -and (Adresse).message }
Verifier 'et rien n''a changé' { -not (Repond $Ip) -and -not (Get-NetFirewallRule -DisplayName 'Trombine' -ErrorAction SilentlyContinue) }

Demander
Verifier 'la fenêtre revient' { Fenetre }
Toucher '1'
Verifier 'elle accepte : la règle est posée, pour le réseau local seulement' {
    $regle = Get-NetFirewallRule -DisplayName 'Trombine'
    $ports = ($regle | Get-NetFirewallPortFilter).LocalPort
    $regle.Enabled -eq 'True' -and $regle.Action -eq 'Allow' -and $regle.Direction -eq 'Inbound' -and
        ($regle | Get-NetFirewallAddressFilter).RemoteAddress -eq 'LocalSubnet' -and
        ($regle | Get-NetFirewallApplicationFilter).Program -eq $node -and $ports -contains '8420' -and $ports -contains '8421'
}
Photographier 'accord-donne'
Verifier "le programme s'ouvre au réseau tout seul, et donne son adresse ($Ip)" { (Adresse).etat -eq 'ouverte' -and (Adresse).url -and (Repond $Ip) }
Start-Sleep -Seconds 4
Photographier 'accord-code'
Verifier 'le journal raconte le pare-feu' {
    $dit = @(Get-Content (Join-Path $env:USERPROFILE 'Trombine\journal.log') -Encoding utf8 | Where-Object { $_ -match 'pare-feu : ' })
    $dit | Select-Object -Last 3 | ForEach-Object { Dire "    $_" }
    "$dit" -match 'peuvent entrer' -and "$dit" -match 'pas d.accord' -and "$dit" -notmatch 'illisible'
}
Dire 'La question se pose bien.' 'Green'
