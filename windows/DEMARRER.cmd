@echo off
rem Lance le programme, attend sa reponse, puis ouvre le diaporama. ASCII pur, comme INSTALLER.cmd.
title Diaporama de photos
cd /d "%~dp0"
rem Un chemin relatif : le nom du compte, avec ses accents ou son "&", n'a pas a etre relu par cmd.
start "Diaporama de photos - ne pas fermer" /min cmd /c programme\lancer.cmd

echo Un instant, le diaporama arrive...
for /l %%i in (1,1,30) do (
  curl.exe -s -o nul --max-time 1 http://localhost:8420/sante && goto pret
  timeout /t 1 /nobreak >nul
)
echo.
echo Le programme ne s'ouvre pas. Regarde le fichier %USERPROFILE%\Trombine\journal.log.
pause
exit /b 1

:pret
set "PAGE=http://localhost:8420/ecran"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" goto autre
rem Un profil a part : sinon, si Edge est ouvert ailleurs, le plein ecran est sans effet.
start "" "%EDGE%" --user-data-dir="%LOCALAPPDATA%\Trombine\Edge" --no-first-run --no-default-browser-check --hide-crash-restore-bubble --start-fullscreen --app=%PAGE%
exit /b 0

:autre
start "" "%PAGE%"
exit /b 0
