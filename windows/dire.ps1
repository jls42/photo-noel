# Écrit un message dans la fenêtre, en couleur au besoin. Il ne se mélange pas à ce qu'une fonction rend, et se fait taire
# d'un « 6>&1 | Out-Null ».
function Dire([string]$Texte = '', [string]$Couleur = '') {
    $message = New-Object Management.Automation.HostInformationMessage
    $message.Message = $Texte
    if ($Couleur) {
        $message.ForegroundColor = $Couleur
        # Sans vraie fenêtre, dans l'intégration continue par exemple, il n'y a pas de fond à lire.
        $message.BackgroundColor = try { $Host.UI.RawUI.BackgroundColor } catch { 'Black' }
    }
    Write-Information $message -InformationAction Continue
}
