@echo off
rem Installe la derniere version publiee par-dessus celle de ce PC. Les photos et les reglages restent.
rem ASCII pur, comme INSTALLER.cmd. Ce fichier est remplace en cours de route : tout tient sur la derniere ligne.
title Mettre a jour Photos de Noel
cd /d "%TEMP%"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0programme\mise-a-jour.ps1" & echo. & pause & exit
