# Essai sous Windows de « Trombine »

Tu es sur un PC Windows, pour essayer ce programme avec la personne présente. Le PC sert une page au téléphone, reçoit les
photos et les montre en diaporama dans Edge. Ports 8420 (http) et 8421 (https).

**Ici, il n'y a que le programme assemblé.** Pour le corriger, il faut le dépôt : `git clone
https://github.com/jls42/trombine`. Son `CLAUDE.md` dit comment il est fait et comment l'essayer.

## Dans cet ordre

1. **`INSTALLER.cmd`** : Windows ne doit demander aucune autorisation. Noter tout message jaune ou rouge. Seule exception :
   remplacer une version 0.5.0 ou plus ancienne, installée pour tout le PC.
2. **L'essai automatique**, dans un PowerShell administrateur, depuis le dépôt (il n'est pas dans ce dossier : un
   antivirus peut le prendre pour un virus) :
   `powershell -ExecutionPolicy Bypass -File outils\essai-windows.ps1 -Kit <ce dossier>`
   Il installe, contrôle le pare-feu, lance, coupe brutalement, ouvre un tunnel et un Wi-Fi, met à jour, puis désinstalle. Les
   photos déjà présentes ne sont pas touchées. Il est déjà passé sur une machine Windows de GitHub : ce qui échoue ici
   vient donc de ce PC, et c'est ce qui nous intéresse.
3. **Le Wi-Fi créé par ce PC**, deux minutes, un téléphone à la main, Trombine installé, depuis le dépôt aussi :
   `powershell -ExecutionPolicy Bypass -File outils\essai-wifi.ps1`
   Compte rendu dans `%USERPROFILE%\Trombine\essai-wifi.txt`.
4. **L'icône « Trombine »** : Edge doit s'ouvrir en plein écran, et proposer « Par Internet » ou « Par le Wi-Fi ». Pour le Wi-Fi, une
   petite fenêtre prévient, puis Windows pose sa question : **les deux doivent passer devant le plein écran**. Essayer « Non », puis « Oui ».
   L'intégration continue ne peut pas voir la question de Windows : c'est ici que ça se vérifie.
5. Les trois façons de relier le téléphone, en haut de l'écran. Pour chacune : scanner, prendre, envoyer, retirer, couper et
   rallumer le réseau. Un antivirus qui a son propre pare-feu est signalé sur l'écran : y autoriser « Node.js ».
6. « Voir le filtre en direct », en passant l'avertissement du certificat (inutile par Internet).
7. Redémarrer le PC, relancer l'icône : la voie choisie et les photos reviennent.

## À savoir

- Ne touche qu'à ce programme : pas d'autre règle de pare-feu, pas d'autre processus.
- **Les photos sont privées.** N'en ouvre pas, n'en copie pas, n'en envoie pas. Les compter suffit.
- Commandes utiles : `Get-Content ~\Trombine\journal.log -Tail 40 -Encoding utf8`,
  `Get-NetFirewallRule -DisplayName 'Trombine'`, `Get-NetConnectionProfile`, `netsh wlan show drivers`,
  `Get-NetTCPConnection -LocalPort 8420`.
- Après chaque étape, un rapport court : ce qui s'est passé, et le message exact s'il y en a un.
