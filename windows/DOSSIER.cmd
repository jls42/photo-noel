@echo off
rem Ouvre le dossier des photos. Une image copiee ici passe au diaporama.
set "PHOTOS=%USERPROFILE%\PhotosNoel\photos"
if not exist "%PHOTOS%\" mkdir "%PHOTOS%"
start "" explorer.exe "%PHOTOS%"
