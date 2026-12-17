@echo off
rem Installe Trombine dans le compte de la personne, ou le met a jour. Aucun droit d'administrateur : surtout ne pas en prendre,
rem il irait dans le compte d'un autre. Pour l'enlever : DESINSTALLER.cmd. ASCII pur : cmd.exe lit mal les accents.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0programme\installation.ps1"
echo.
pause
