@echo off
rem A lancer une fois par PC, et pour chaque nouvelle version, depuis la copie locale ou USB.
rem Installe le programme et autorise le telephone a joindre ce PC. Pour l'enlever : DESINSTALLER.cmd.
rem Ce fichier reste en ASCII pur : cmd.exe lit mal les accents.

rem fltmc ne marche que pour un administrateur, sans dependre d'un service.
fltmc >nul 2>&1
if not errorlevel 1 goto administrateur
if "%~1"=="eleve" goto refus
echo Windows va demander l'autorisation de continuer : clique sur Oui.
echo Elle sert a copier le programme, a laisser les telephones de ton reseau joindre ce PC, et a poser les icones.
rem Un dossier nomme "Fete de l'asso & co" couperait la demande en deux : le chemin passe par une variable,
rem et cmd recoit deux guillemets de chaque cote, car il en retire un. 34 est le code du guillemet.
set "CE_FICHIER=%~f0"
powershell -NoProfile -Command "$g = [char]34; Start-Process -FilePath $env:ComSpec -ArgumentList ('/c ' + $g + $g + $env:CE_FICHIER + $g + ' eleve' + $g) -Verb RunAs"
if not errorlevel 1 exit /b 0

:refus
echo.
echo Impossible de continuer sans les droits administrateur de ce PC.
pause
exit /b 1

:administrateur
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0programme\installation.ps1"
echo.
pause
