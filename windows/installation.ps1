# Appelé par INSTALLER.cmd et par installer.ps1. Tout va dans le compte de la personne, comme Visual Studio Code et bien d'autres :
# Windows n'a aucune autorisation à demander.
#
# Le pare-feu, lui, en demande une. On ne le règle pas ici, mais quand quelqu'un choisit de relier les téléphones par le Wi-Fi :
# voir borne\pare-feu.ps1. Les photos vont dans le dossier personnel (voir lancer.cmd), que OneDrive ne copie pas.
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
        # Deux guillemets : cmd en retire un, et sans l'autre, un compte « Anne & Luc » couperait le chemin en deux.
        UninstallString = 'cmd.exe /c ""{0}""' -f (Join-Path $cible 'DESINSTALLER.cmd')
        URLInfoAbout    = 'https://github.com/jls42/trombine'
    }
    foreach ($nom in $textes.Keys) { Set-ItemProperty $fiche $nom $textes[$nom] }
    foreach ($nom in 'NoModify', 'NoRepair') { Set-ItemProperty $fiche $nom 1 -Type DWord }
    Set-ItemProperty $fiche 'EstimatedSize' ([int]$poids) -Type DWord
}

# L'ancienne version est installée pour tout le PC, et elle seule sait s'enlever proprement. Elle laissait entrer les téléphones du
# Wi-Fi : la nouvelle garde ce droit. Un seul « Oui » pour les deux.
function RemplacerLAncienne {
    Dire '  Ton ancienne version est installée pour tout le PC. La nouvelle va dans ton compte, et ne demandera plus rien.'
    Dire '  Windows demande une dernière autorisation, pour enlever l''ancienne : réponds « Oui ».' 'Yellow'
    $enlever = "& '{0}' -PartieDuPC" -f (Join-Path $ancienne 'programme\desinstallation.ps1')
    $laisserEntrer = 'New-NetFirewallRule -DisplayName Trombine -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8420, 8421 ' +
        "-Program '{0}' -RemoteAddress LocalSubnet -Profile Any" -f $node.Replace("'", "''")
    try { Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -Command `"$enlever; $laisserEntrer`"" -Verb RunAs -Wait }
    catch { $null = $_ } # un « Non » : elle est donc toujours là
    if (Test-Path (Join-Path $ancienne 'programme\node.exe')) {
        throw 'l''ancienne version est toujours là, et rien n''a changé. Recommence, et réponds « Oui » à Windows.'
    }
    Etape 'ancienne version enlevée, photos et réglages gardés'
}

try {
    Dire
    Dire "Installation de Trombine $version" 'Green'

    if (Test-Path (Join-Path $ancienne 'programme\node.exe')) { RemplacerLAncienne }
    if ($source.TrimEnd('\') -ne $cible) {
        ArreterLeProgramme
        Copier $PSScriptRoot $programme /MIR /XF arret
        # Nos fichiers et rien d'autre : posé à la racine d'une clé USB, le kit a toute la clé autour de lui.
        Copier $source $cible INSTALLER.cmd DEMARRER.cmd DOSSIER.cmd METTRE-A-JOUR.cmd DESINSTALLER.cmd GUIDE.pdf AFFICHETTE.pdf CLAUDE.md
        Remove-Item $arret -Force -ErrorAction SilentlyContinue
        Get-ChildItem $cible -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
        Etape "programme installé dans $cible"
    }

    # Le Wi-Fi que ce PC peut créer lui-même, pour une salle sans réseau. Toutes les cartes ne savent pas le faire.
    $borne = Join-Path $programme 'borne'
    powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $borne 'borne.ps1') -Preparer 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0 -and -not (Test-Path (Join-Path $borne 'borne.dll'))) {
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
