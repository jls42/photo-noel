; Installer-Trombine.exe : un seul fichier à télécharger et à ouvrir, pour qui n'a jamais vu une ligne de commande.
;
; Il ne sait rien faire lui-même. Il contient le dossier Trombine, le même que dans le ZIP, et lance installation.ps1, comme
; INSTALLER.cmd. Mettre à jour et désinstaller ne changent donc pas, d'où que vienne l'installation.
;
; construire.sh l'assemble avec NSIS : makensis -DVERSION=0.5.0 -DKIT=…/Trombine -DIMAGE=….bmp
; -DSORTIE=…/Installer-Trombine.exe
; Sans fenêtre, pour les essais : Installer-Trombine.exe /S
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
RequestExecutionLevel admin

!include MUI2.nsh
!include x64.nsh
!include WinVer.nsh

Name "Trombine"
OutFile "${SORTIE}"
BrandingText "Trombine ${VERSION}, gratuit et open source"
ShowInstDetails show

!define MUI_ICON "${KIT}/programme/icone.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${IMAGE}"
!define MUI_WELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Bienvenue dans Trombine"
!define MUI_WELCOMEPAGE_TEXT "On prend les gens en photo au téléphone, et les voilà sur le grand écran, dans un décor de fête.$\r$\n$\r$\nL'installation prend une minute. Elle copie le programme, laisse les téléphones de ton réseau joindre ce PC, et pose deux icônes sur le bureau.$\r$\n$\r$\nTu as déjà Trombine ? Tes photos et tes réglages sont gardés."
!define MUI_FINISHPAGE_TITLE "C'est prêt !"
!define MUI_FINISHPAGE_TEXT "Trombine est sur ton bureau.$\r$\n$\r$\nOuvre-le, et scanne le QR code avec le téléphone."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Ouvrir Trombine maintenant"
!define MUI_FINISHPAGE_RUN_FUNCTION Ouvrir

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_LANGUAGE "French"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=${LANG_FRENCH} "ProductName" "Trombine"
VIAddVersionKey /LANG=${LANG_FRENCH} "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=${LANG_FRENCH} "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=${LANG_FRENCH} "FileDescription" "Installation de Trombine"
VIAddVersionKey /LANG=${LANG_FRENCH} "CompanyName" "jls42"
VIAddVersionKey /LANG=${LANG_FRENCH} "LegalCopyright" "jls42, licence AGPL v3"

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "Trombine demande Windows 10 ou 11, en 64 bits." /SD IDOK
    SetErrorLevel 2
    Quit
  ${EndIf}
FunctionEnd

Section
  SetDetailsPrint textonly
  DetailPrint "Préparation des fichiers, une petite minute..."
  SetDetailsPrint none
  InitPluginsDir
  SetOutPath "$PLUGINSDIR\Trombine"
  File /r "${KIT}/*"
  SetDetailsPrint both
  DetailPrint "Installation..."
  ; Cet installeur est un programme 32 bits : « sysnative » lui ouvre le vrai PowerShell, celui de 64 bits.
  nsExec::ExecToLog /OEM '"$WINDIR\sysnative\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "$PLUGINSDIR\Trombine\programme\installation.ps1"'
  Pop $0
  SetOutPath "$TEMP" ; un dossier ouvert ne s'efface pas
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "L'installation a échoué. La raison est écrite dans la fenêtre.$\r$\n$\r$\nBesoin d'aide ? github.com/jls42/trombine" /SD IDOK
    SetErrorLevel 3
    Abort "L'installation a échoué."
  ${EndIf}
SectionEnd

; L'installeur est administrateur, le diaporama ne doit pas l'être : les photos iraient dans le mauvais dossier.
; L'explorateur de Windows, lui, l'ouvre avec les droits de la personne.
Function Ouvrir
  Exec '"$WINDIR\explorer.exe" "$PROGRAMFILES64\Trombine\DEMARRER.cmd"'
FunctionEnd
