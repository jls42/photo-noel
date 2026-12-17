# Installe Trombine en une ligne, copiee depuis la page du projet :
#
#   irm https://github.com/jls42/trombine/releases/latest/download/installer.ps1 | iex
#
# Le navigateur marque ce qu'il telecharge, et Windows 11 peut alors refuser d'ouvrir INSTALLER.cmd, sans proposer de
# continuer. Par ici, rien a debloquer ni a extraire.
#
# Ce fichier reste en ASCII, sans marque UTF-8 : lu par irm, il perdrait ses accents. Fr les remet dans les messages.
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $source = 'https://github.com/jls42/trombine/releases/latest/download'
    if ($env:TROMBINE_SOURCE) { $source = $env:TROMBINE_SOURCE }
    $la = Join-Path $env:USERPROFILE 'Downloads'
    $zip = Join-Path $env:TEMP 'Trombine.zip'

    function Fr($texte) { [regex]::Unescape($texte) }

    # Une fenetre ouverte, ou un antivirus qui l'examine, peut retenir un dossier. Vide, il ne gene plus.
    function Vider([string]$dossier) {
        foreach ($tentative in 1..15) {
            Remove-Item $dossier -Recurse -Force -ErrorAction SilentlyContinue
            if (-not (Get-ChildItem $dossier -Recurse -File -Force -ErrorAction SilentlyContinue)) { return }
            Start-Sleep -Seconds 1
        }
        throw ((Fr 'ce dossier est encore utilis\u00e9, supprime-le puis recommence : ') + $dossier)
    }

    # Comme dans dire.ps1, qui n'est pas encore sur ce PC.
    function Dire([string]$texte = '', [string]$couleur = '') {
        $message = New-Object Management.Automation.HostInformationMessage
        $message.Message = $texte
        if ($couleur) {
            $message.ForegroundColor = $couleur
            $message.BackgroundColor = try { $Host.UI.RawUI.BackgroundColor } catch { 'Black' }
        }
        Write-Information $message -InformationAction Continue
    }

    try {
        Dire
        Dire (Fr 'Trombine') 'Green'
        Dire (Fr 'Tout ce que fait ce script : https://github.com/jls42/trombine/blob/main/INSTALLATION.md')
        Dire (Fr '1/3  T\u00e9l\u00e9chargement, 155 Mo...')
        # curl.exe est livre avec Windows : il montre ou il en est, et reessaie si le reseau hesite.
        curl.exe --fail --location --retry 3 --progress-bar --output $zip "$source/Trombine.zip"
        if ($LASTEXITCODE -ne 0) { throw (Fr 'le t\u00e9l\u00e9chargement n''a pas abouti. V\u00e9rifie que ce PC a Internet, puis recommence.') }

        Dire (Fr '2/3  Extraction dans T\u00e9l\u00e9chargements...')
        # Une ancienne version, extraite au meme endroit, ne doit pas se melanger a la nouvelle.
        $kit = Join-Path $la 'Trombine'
        if (Test-Path (Join-Path $kit 'programme')) { Vider $kit }
        Expand-Archive $zip $la -Force
        Remove-Item $zip

        Dire (Fr '3/3  Installation dans ton compte, sans droits d''administrateur...')
        powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $kit 'programme\installation.ps1')
    } catch {
        Dire
        Dire ((Fr 'L''installation a \u00e9chou\u00e9 : ') + $_.Exception.Message) 'Red'
    }
}
