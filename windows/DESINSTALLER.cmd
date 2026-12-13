@echo off
rem Enleve le programme de ce PC. Les photos restent, sauf si on demande de les effacer.
rem ASCII pur, comme INSTALLER.cmd. Ce fichier s'efface en cours de route : tout tient sur la derniere ligne, et exit sans
rem /b ferme la fenetre sans revenir le lire.
title Desinstaller Photos de Noel
cd /d "%TEMP%"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0programme\desinstallation.ps1" %* & echo. & pause & exit
