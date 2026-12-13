@echo off
rem Fait tourner le programme, et le relance tout seul en cas d'arret. ASCII pur, comme INSTALLER.cmd.
title Diaporama de photos - ne pas fermer cette fenetre
cd /d "%~dp0"
rem Le dossier personnel : invisible pour les autres comptes de ce PC, et hors de OneDrive.
set "DONNEES=%USERPROFILE%\PhotosNoel"
echo Le diaporama tourne. Laisse cette fenetre ouverte, reduite si tu veux.
:boucle
rem Le gardien lance le programme enferme, et ouvre pour lui le Wi-Fi ou le passage par Internet.
"%~dp0node.exe" --disable-sigusr1 "%~dp0gardien.mjs" --dossier "%DONNEES%"
rem 3 : on l'a quitte depuis l'ecran, ou il tourne deja dans une autre fenetre.
if %errorlevel% equ 3 exit /b 0
if exist "%~dp0arret" exit /b 0
echo Le programme repart dans un instant...
timeout /t 2 /nobreak >nul
goto boucle
