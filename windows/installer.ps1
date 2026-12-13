# Installe Photos de Noel en une ligne, copiee depuis la page du projet :
#
#   irm https://github.com/jls42/photo-noel/releases/latest/download/installer.ps1 | iex
#
# Le navigateur marque ce qu'il telecharge, et Windows 11 peut alors refuser d'ouvrir INSTALLER.cmd, sans proposer de
# continuer. Par ici, rien a debloquer ni a extraire.
#
# Ce fichier reste en ASCII, sans marque UTF-8 : lu par irm, il perdrait ses accents. Fr les remet dans les messages.
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $source = 'https://github.com/jls42/photo-noel/releases/latest/download'
    if ($env:PHOTONOEL_SOURCE) { $source = $env:PHOTONOEL_SOURCE }
    $la = Join-Path $env:USERPROFILE 'Downloads'
    $zip = Join-Path $env:TEMP 'PhotoNoel.zip'

    function Fr($texte) { [regex]::Unescape($texte) }

    try {
        Write-Host ''
        Write-Host (Fr 'Photos de No\u00ebl') -ForegroundColor Green
        Write-Host (Fr '1/3  T\u00e9l\u00e9chargement, 100 Mo...')
        # curl.exe est livre avec Windows : il montre ou il en est, et reessaie si le reseau hesite.
        curl.exe --fail --location --retry 3 --progress-bar --output $zip "$source/PhotoNoel.zip"
        if ($LASTEXITCODE -ne 0) { throw (Fr 'le t\u00e9l\u00e9chargement n''a pas abouti. V\u00e9rifie que ce PC a Internet, puis recommence.') }

        Write-Host (Fr '2/3  Extraction dans T\u00e9l\u00e9chargements...')
        # Une ancienne version, extraite au meme endroit, ne doit pas se melanger a la nouvelle.
        $kit = Join-Path $la 'PhotoNoel'
        if (Test-Path (Join-Path $kit 'programme\node.exe')) { Remove-Item $kit -Recurse -Force }
        Expand-Archive $zip $la -Force
        Remove-Item $zip

        Write-Host (Fr '3/3  Windows demande une autorisation : r\u00e9ponds \u00ab Oui \u00bb.')
        Start-Process (Join-Path $kit 'INSTALLER.cmd')
        Write-Host ''
        Write-Host (Fr 'Quand l''autre fen\u00eatre dit \u00ab C''est pr\u00eat \u00bb, double-clique sur \u00ab Photos de No\u00ebl \u00bb, sur le bureau.') -ForegroundColor Green
    } catch {
        Write-Host ''
        Write-Host ((Fr 'L''installation a \u00e9chou\u00e9 : ') + $_.Exception.Message) -ForegroundColor Red
    }
}
