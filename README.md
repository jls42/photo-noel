# Trombine

![CI](https://img.shields.io/github/actions/workflow/status/jls42/trombine/ci.yml?branch=main)
![Licence : AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)

[![CodeFactor](https://www.codefactor.io/repository/github/jls42/trombine/badge)](https://www.codefactor.io/repository/github/jls42/trombine)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/91d450c2990f4f2a9bbd2d45dafb5ce4)](https://app.codacy.com/gh/jls42/trombine/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)

[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=sqale_index)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)

[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=bugs)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)
[![Lines of Code](https://sonarcloud.io/api/project_badges/measure?project=jls42_trombine&metric=ncloc)](https://sonarcloud.io/summary/new_code?id=jls42_trombine)

Toutes les trombines sur le grand écran ! On photographie les gens au téléphone. En deux secondes, les voilà au pays de Noël :
dans un village de lutins, sous une aurore boréale ou devant un traîneau, un bonnet sur la tête. La photo passe aussitôt sur un
PC relié à un projecteur. Comme un filtre Snapchat, mais **sur place** : aucune appli à installer, aucun compte, aucune photo
sur Internet.

Noël est la première fête. Pour un mariage, un anniversaire ou Halloween, il suffit d'ajouter des images :
voir [« Créer un thème »](#créer-un-thème-ajouter-un-fond).

<p align="center">
  <img src="docs/telephone.jpg" height="420" alt="Sur le téléphone : cinq personnes dans un décor de Noël, et les onglets Fonds, Accessoires, Décorations" />
</p>

| Le mur                                                   | Le sapin                                                                   | La boule à neige                                                                           |
| -------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![Vingt photos côte à côte](public/guide/images/mur.jpg) | ![Un sapin dont les boules sont les photos](public/guide/images/sapin.jpg) | ![Un groupe dans une boule de verre, sous la neige](public/guide/images/boule-a-neige.jpg) |

Les personnes de ces images n'existent pas : elles ont été inventées par une IA.

- **Téléphone** : une page ouverte en scannant un QR code. Photo simple, ou filtre en direct. Pensé pour
  Android ; sur iPhone, essayé seulement dans le moteur de Safari.
- **PC**, sous Windows ou Linux : un petit programme qui sert la page, reçoit les photos et les montre.
- **Réseau** : le partage de connexion du téléphone suffit. Sinon, le PC crée son propre Wi-Fi, ou passe par Internet :
  on choisit en haut de l'écran.

## Installer sur un PC Windows

Deux minutes, une seule fois par PC. Il faut Internet, et pouvoir répondre « Oui » quand Windows demande une autorisation.

1. Ouvre le menu **Démarrer**, tape `powershell`, puis clique sur **Windows PowerShell**. C'est pareil sur Windows 10 et 11.
2. Copie cette ligne avec le bouton à sa droite, colle-la dans la fenêtre d'un clic droit, puis **Entrée** :

   ```powershell
   irm https://github.com/jls42/trombine/releases/latest/download/installer.ps1 | iex
   ```

   « irm n'est pas reconnu » ? C'est l'autre fenêtre noire, l'invite de commandes : la bonne affiche `PS` au début de la ligne.

3. Windows demande une autorisation : **Oui**.
4. Quand la fenêtre dit « C'est prêt », ouvre l'icône **Trombine**, sur le bureau.

**Pour mettre à jour**, colle la même ligne, ou passe par le menu Démarrer, « Mettre à jour Trombine ». Tes photos et tes
réglages restent.

Tu préfères savoir ce que fait cette ligne avant de la coller ? [Tout est expliqué, mot à mot](INSTALLATION.md).

Le [mode d'emploi](GUIDE.pdf) tient sur une page recto verso. Il
s'ouvre aussi dans le programme, avec la touche A.

### À la main, avec le ZIP

Sans passer par PowerShell. C'est aussi la façon de faire sans Internet, avec une clé USB.

1. Télécharge [`Trombine.zip`](https://github.com/jls42/trombine/releases/latest/download/Trombine.zip), environ 110 Mo.
2. Clic droit sur le ZIP, **Propriétés**, coche **Débloquer** en bas de la fenêtre, puis **OK**. Sans cela, Windows 11 peut
   bloquer la suite : « Contrôle intelligent des applications a bloqué un fichier potentiellement dangereux ».
3. Clic droit encore, puis **Extraire tout**.
4. Ouvre le dossier `Trombine`, puis celui du même nom qu'il contient. Double-clic sur **INSTALLER**, puis **Oui**.
5. Quand la fenêtre dit « C'est prêt », ouvre l'icône **Trombine**, sur le bureau.

Pour un PC sans Internet, copie le dossier où se trouve **INSTALLER** sur une clé USB, et double-clique dessus sur l'autre PC.

### Sous Linux

Une ligne, sans droits particuliers, pour un PC 64 bits. La même ligne met à jour.

```bash
curl -fsSL https://github.com/jls42/trombine/releases/latest/download/installer.sh | bash
```

À la main : télécharge [`Trombine-linux.tar.gz`](https://github.com/jls42/trombine/releases/latest/download/Trombine-linux.tar.gz),
extrais-le, puis lance `bash Trombine/installer.sh`.

« Trombine » est alors dans le menu des applications. Si un pare-feu est actif, l'installation dit quoi lui demander.

### Ce que l'installation fait, et comment revenir en arrière

Sous Windows, elle copie le programme dans `C:\Program Files\Trombine`, autorise les téléphones du réseau local à le joindre
(pare-feu), et pose deux icônes sur le bureau. Sous Linux, tout va dans `~/.local/share/trombine`. Rien ne démarre avec le PC.
Les photos vont dans le dossier personnel, `Trombine` ; « Fin de soirée » ouvre ce dossier.

**Le détail**, avec ce que contient le ZIP et comment tout vérifier : [INSTALLATION.md](INSTALLATION.md).

**Mettre à jour** et **désinstaller** : dans le menu des applications, ou dans les Paramètres de Windows, comme toute
application. Les photos restent, sauf si on demande de les effacer.

## Ce qu'on peut faire

- **Changer de lieu** : atelier des lutins, aurore boréale, mur de cadeaux, traîneau devant la lune… Le téléphone détache les
  gens du mur de la salle, fauteuil compris, et les y emmène. **Ou sans fond** : la photo reste entière, avec ses bonnets, quand la
  salle est déjà décorée. Cela se choisit avant la photo comme après.
- **Porter un bonnet, des bois de renne ou une couronne**, et inviter des lutins, des rennes ou un renard. Tout se déplace au
  doigt, se réduit et s'agrandit. Un accessoire peut aller à tout le monde, ou à une seule personne, et un bonnet se porte avec une écharpe.
- **Deux familles d'images, au choix** : _comme en vrai_, avec 29 lieux, 23 accessoires et 27 personnages qui ressemblent à de vraies
  photos, ou _en dessin_, avec 20 lieux, 49 accessoires et 40 personnages. Ou les deux ensemble.
- **« Surprise »** tire tout au sort, à chaque photo.
- **On choisit sur le PC** ce que les téléphones proposent, case par case. Une seule retire toute trace du père Noël, si quelqu'un
  en a peur ; une autre, les personnages qui ressemblent à de vraies personnes.
- **Un photomaton** : le téléphone sur un support, le filtre en direct et un minuteur de trois secondes.
- **Quatre façons de montrer les photos** : une par une, en mur, en sapin dont les boules sont les photos, ou
  dans une boule à neige. Ou un peu de tout.
- **Les invités** peuvent aussi prendre des photos, avec leur propre téléphone. Elles attendent l'accord du
  téléphone principal avant de s'afficher.
- **Chacun décide** : l'aperçu se montre avant l'envoi, et « Retirer » efface vraiment la photo.

Les invités, la validation, le petit mot et le logo posés sur les photos se règlent sur le PC, touche R. Le mode
d'emploi complet s'ouvre avec la touche A.

## Relier les téléphones, partout

| Voie              | Quand                                             | Ce qu'il faut                             |
| ----------------- | ------------------------------------------------- | ----------------------------------------- |
| Le même Wi-Fi     | une box, un routeur, ou le partage du téléphone   | rien de plus                              |
| Le Wi-Fi de ce PC | une salle sans aucun réseau                       | une carte Wi-Fi récente, Windows ou Linux |
| Par Internet      | un Wi-Fi qui isole les appareils, ou chacun en 4G | Internet sur le PC                        |

La troisième passe par un tunnel [Cloudflare](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/), sans
compte : les photos transitent alors par un tiers, qui pourrait techniquement les voir
([ce qu'en dit Cloudflare](CONFIDENTIALITE.md)). Elle est coupée au départ, et se ferme avec le programme : à garder pour le dépannage.

La première ouverture de la page pèse une trentaine de Mo par téléphone, 45 avec les deux familles d'images, et c'est le PC qui
les envoie : en Wi-Fi, quelques secondes, pendant qu'on cadre la première photo. Par Internet, elle se contente de 25 Mo ; sur une
connexion faible, mieux vaut faire scanner les invités les uns après les autres.

## Vie privée et sécurité

Les photos restent sur le PC et le téléphone, et « Retirer » les efface vraiment. [CONFIDENTIALITE.md](CONFIDENTIALITE.md) dit où va
chaque chose, et ce que doit faire la personne qui organise. Une [affichette à imprimer](AFFICHETTE.pdf) prévient les gens.

- Le grand écran et les photos ne s'ouvrent que sur le PC. Un téléphone entre avec le code secret de son QR code.
- Le programme qui parle au réseau est enfermé par Node : il ne lit que ses propres fichiers, n'écrit que dans le dossier
  de la soirée, et ne peut lancer aucun programme.
- Le tunnel ne montre que ce programme, jamais le reste du PC.

Pour signaler une faille : [SECURITY.md](SECURITY.md).

## Créer un thème, ajouter un fond

Un thème est un dossier : des images et un fichier `theme.json`. Un fond, une image et une ligne. Aucun code à écrire : tout est
expliqué dans [themes/LISEZMOI.md](themes/LISEZMOI.md).

## Développer

Node 24 ou plus, et Chrome pour les essais. `npm install`, `npm start`, puis <http://localhost:8420/ecran>. Les
règles, les commandes et le plan du code sont dans [CLAUDE.md](CLAUDE.md).

## Ce qui vient d'ailleurs

| Élément                                                                                                | Version   | Licence     |
| ------------------------------------------------------------------------------------------------------ | --------- | ----------- |
| [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision), détection des visages | 1.2.3     | Apache 2.0  |
| BlazeFace « full-range », le modèle (Google)                                                           |           | Apache 2.0  |
| « Selfie multiclass », le modèle qui sépare les gens du mur (Google)                                   |           | Apache 2.0  |
| [qrcode-generator](https://www.npmjs.com/package/qrcode-generator)                                     | 2.0.4     | MIT         |
| [Carter One](https://fonts.google.com/specimen/Carter+One), la police des titres                       |           | SIL OFL 1.1 |
| Node.js, ajouté à l'assemblage                                                                         | 24.23.0   | MIT         |
| [cloudflared](https://github.com/cloudflare/cloudflared), pour « Par Internet », ajouté à l'assemblage | 2026.12.0 | Apache 2.0  |

Les textes de ces licences accompagnent les fichiers. Les accessoires, les personnages et les lieux ont été générés par IA ; les prompts sont dans `themes/PROMPTS.txt`.

## Licence

[AGPL-3.0 ou plus récente](LICENSE), images comprises. Chacun peut s'en servir, le modifier et le partager ; une version modifiée
que l'on propose à d'autres reste ouverte de la même façon.
