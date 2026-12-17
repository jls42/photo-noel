# Sécurité

## Signaler une faille

Pas dans un ticket public : utilise le
[signalement privé de GitHub](https://github.com/jls42/trombine/security/advisories/new). Dis comment la reproduire, sans photo ni
donnée d'une vraie personne. Je réponds dès que possible, et je te cite dans la correction si tu le veux.

Seule la [dernière version publiée](https://github.com/jls42/trombine/releases/latest) est corrigée. « Mettre à jour Trombine », dans
le menu des applications, suffit pour l'avoir.

## Ce que le programme protège

- **Le grand écran et les photos ne sont servis qu'au PC lui-même.** Un téléphone présente le code secret de son QR code, et n'envoie
  que des photos : il ne peut pas lire celles des autres, sauf le téléphone qui anime, pour valider celles des invités.
- **La partie qui parle au réseau est enfermée** par Node (`--permission`) : elle ne lit que ses propres fichiers, n'écrit que dans
  le dossier de la soirée, et ne peut lancer aucun programme. Même trompée, elle n'a pas accès au reste du PC.
- **Sous Windows, aucun droit d'administrateur** pour l'installer. Tant que tu n'as pas laissé entrer les téléphones du Wi-Fi, le
  programme n'écoute que ce PC. Ton accord passe par `netsh`, l'outil de Windows : Trombine n'a jamais ces droits.
- **Le pare-feu n'est ouvert qu'au réseau local**, sur deux ports. Sur un Wi-Fi partagé avec des inconnus, ils verraient une page qui
  demande un code.
- **Le tunnel « Par Internet » est coupé au départ**, ne montre que ce programme, et se ferme avec lui. Son adresse change à chaque
  soirée.
- **Les pages ne peuvent rien charger d'ailleurs** : leur politique de sécurité l'interdit.

## Ce qui reste à ta charge

- Le QR code du grand écran fait entrer le téléphone qui anime : scanne-le avant d'allumer le projecteur.
- Sur le même Wi-Fi, les photos circulent sans chiffrement jusqu'au PC. Évite un Wi-Fi public : le partage de connexion de ton
  téléphone, ou « Le Wi-Fi de ce PC », sont protégés par un mot de passe.
