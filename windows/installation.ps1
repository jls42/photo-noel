# Appelé par INSTALLER.cmd, avec les droits administrateur.
#
# Le programme va dans Program Files : Windows y interdit déjà aux comptes ordinaires
# de remplacer un fichier. Les photos, elles, vont dans le dossier personnel de la
# personne qui lance le diaporama (voir lancer.cmd) : aucun droit à ouvrir ici, les
# autres comptes du PC ne les voient pas, et OneDrive ne copie pas cet endroit.
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'commun.ps1')
$source = Split-Path -Parent $PSScriptRoot
$version = (Get-Content (Join-Path $PSScriptRoot 'version.txt')).Trim()

# Sans /R et /W, un seul fichier bloqué ferait réessayer pendant des jours, sans rien dire.
function Copier {
    robocopy @args /R:5 /W:2 /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "La copie a échoué (robocopy $LASTEXITCODE)." }
}

# Une icône vers l'un de nos fichiers .cmd. Elle remplace celle d'avant.
function Poser($dossier, $nom, $fichier) {
    $lanceur = Join-Path $cible $fichier
    try {
        $raccourci = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $dossier "$nom.lnk"))
        $raccourci.TargetPath = $lanceur
        $raccourci.WorkingDirectory = $cible
        if ($fichier -ne 'DOSSIER.cmd') { $raccourci.IconLocation = (Join-Path $programme 'icone.ico') }
        $raccourci.Save()
    } catch {
        # Windows verrouillé : un petit fichier de lancement remplace le raccourci.
        Set-Content -Path (Join-Path $dossier "$nom.cmd") -Value ('@start "" "{0}"' -f $lanceur) -Encoding ascii
    }
}

# Pour Windows, une application comme une autre : elle s'enlève depuis les Paramètres.
function Declarer {
    $poids = (Get-ChildItem $cible -Recurse -File | Measure-Object Length -Sum).Sum / 1kb
    New-Item -Path $fiche -Force | Out-Null
    $textes = @{
        DisplayName     = 'Trombine'
        DisplayVersion  = $version
        Publisher       = 'jls42'
        DisplayIcon     = Join-Path $programme 'icone.ico'
        InstallLocation = $cible
        UninstallString = 'cmd.exe /c "{0}"' -f (Join-Path $cible 'DESINSTALLER.cmd')
        URLInfoAbout    = 'https://github.com/jls42/trombine'
    }
    foreach ($nom in $textes.Keys) { Set-ItemProperty $fiche $nom $textes[$nom] }
    foreach ($nom in 'NoModify', 'NoRepair') { Set-ItemProperty $fiche $nom 1 -Type DWord }
    Set-ItemProperty $fiche 'EstimatedSize' ([int]$poids) -Type DWord
}

try {
    Dire
    Dire "Installation de Trombine $version" 'Green'

    if ($source.TrimEnd('\') -ne $cible) {
        ArreterLeProgramme
        # Les scripts d'essai, livrés jusqu'à la 0.3.2, faisaient réagir des antivirus. Une vieille copie peut en garder.
        $essais = 'essai.ps1', 'essai-wifi.ps1'
        Copier $PSScriptRoot $programme /MIR /XF arret @essais
        foreach ($nom in $essais) { Remove-Item (Join-Path $programme $nom) -Force -ErrorAction SilentlyContinue }
        # Nos fichiers et rien d'autre : posé à la racine d'une clé USB, le kit a toute la clé autour de lui.
        Copier $source $cible INSTALLER.cmd DEMARRER.cmd DOSSIER.cmd METTRE-A-JOUR.cmd DESINSTALLER.cmd GUIDE.pdf AFFICHETTE.pdf CLAUDE.md
        Remove-Item (Join-Path $cible 'PREPARER.cmd') -ErrorAction SilentlyContinue # son nom avant la 0.3
        Remove-Item $arret -Force -ErrorAction SilentlyContinue
        Get-ChildItem $cible -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
        Etape "programme installé dans $cible"
    }

    # Pare-feu : les deux ports du programme, depuis le réseau local seulement. « Any » parce
    # qu'un partage de connexion est en général rangé dans les réseaux publics.
    Get-NetFirewallRule -DisplayName $regle -ErrorAction SilentlyContinue | Remove-NetFirewallRule
    # Un refus cliqué par erreur crée une règle de blocage, qui l'emporterait sur la nôtre.
    Get-NetFirewallApplicationFilter -Program $node -ErrorAction SilentlyContinue |
        Get-NetFirewallRule | Where-Object { $_.Action -eq 'Block' } | Remove-NetFirewallRule
    New-NetFirewallRule -DisplayName $regle -Direction Inbound -Action Allow -Protocol TCP `
        -LocalPort 8420, 8421 -Program $node -RemoteAddress LocalSubnet -Profile Any | Out-Null
    Etape 'pare-feu : les téléphones de ton réseau peuvent joindre ce programme, et lui seul'
    # Norton, McAfee et d'autres ont leur propre pare-feu, qui ignore la règle de Windows.
    foreach ($autre in Get-CimInstance -Namespace root/SecurityCenter2 -ClassName FirewallProduct -ErrorAction SilentlyContinue) {
        Dire "  ! $($autre.displayName) a son propre pare-feu : autorises-y « Node.js »," 'Yellow'
        Dire "    sinon le téléphone n'ouvrira pas la page." 'Yellow'
    }

    # Le Wi-Fi que ce PC peut créer lui-même, pour une salle sans réseau. Toutes les cartes ne savent pas le faire.
    $borne = Join-Path $programme 'borne'
    powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $borne 'borne.ps1') -Preparer 2>&1 | Out-Null
    $prete = $LASTEXITCODE -eq 0
    $directe = Get-NetAdapter -IncludeHidden -ErrorAction SilentlyContinue |
        Where-Object { $_.InterfaceDescription -like '*Wi-Fi Direct*' }
    if ($directe -and $prete) { Etape 'Wi-Fi de ce PC : possible' }
    else {
        Dire '  ! Ce PC ne pourra sans doute pas créer son propre Wi-Fi.' 'Yellow'
        Dire '    Le partage de connexion du téléphone fera l''affaire.' 'Yellow'
    }
    if ($prete -and -not (Test-Path (Join-Path $borne 'borne.dll'))) {
        Etape 'Windows a pu annoncer un fichier bloqué : sans conséquence, le programme s''en passe'
    }

    Poser $bureau 'Trombine' 'DEMARRER.cmd'
    Poser $bureau 'Photos de Trombine' 'DOSSIER.cmd'
    Etape 'deux icônes posées sur le bureau'
    New-Item -ItemType Directory -Path $menu -Force | Out-Null
    Poser $menu 'Trombine' 'DEMARRER.cmd'
    Poser $menu 'Mettre à jour Trombine' 'METTRE-A-JOUR.cmd'
    Poser $menu 'Désinstaller Trombine' 'DESINSTALLER.cmd'
    Declarer
    Etape 'dans le menu Démarrer : mettre à jour, désinstaller'

    $controle = (Get-MpComputerStatus -ErrorAction SilentlyContinue).SmartAppControlState
    if ($controle) { Etape "Smart App Control : $controle" }

    Dire
    Dire "C'est prêt. Double-clique sur « Trombine », sur le bureau." 'Green'
    Dire 'Pour tout enlever un jour : Paramètres, « Applications installées », « Trombine ».'
} catch {
    Remove-Item $arret -Force -ErrorAction SilentlyContinue
    Dire
    Dire "L'installation a échoué : $($_.Exception.Message)" 'Red'
    Dire $_.ScriptStackTrace
    exit 1
}
