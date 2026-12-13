# Ce que l'installation fait sur ton PC

Coller une ligne dans un Terminal, puis répondre « Oui » à Windows, demande de la confiance. Voici tout ce qui se passe, et
comment le vérifier.

## En bref

- **Trombine pose un dossier, deux icônes, un menu et une règle de pare-feu.** C'est tout.
- **Rien ne démarre avec le PC.** « Quitter le programme » arrête tout.
- **Pas de compte, pas de statistiques.** Les photos restent sur le PC et le téléphone, sauf si tu choisis « Par Internet ».
- **Tout s'enlève** depuis les Paramètres de Windows, comme une autre application.

Ce n'est pas une promesse en l'air. Le 13 décembre 2026, avec la version 0.3.1, une machine Windows neuve de GitHub (Windows
Server 2025, de la même base que Windows 11) a été comparée avant et après l'installation. Ses services, ses tâches planifiées, ce qui
démarre avec elle, ses variables, ses certificats et le réglage de sécurité de PowerShell n'ont pas bougé. Pendant que Trombine
tournait, il n'a ouvert aucune connexion vers l'extérieur.

## La ligne à coller, mot à mot

```powershell
irm https://github.com/jls42/trombine/releases/latest/download/installer.ps1 | iex
```

| Morceau   | Ce qu'il fait                                                      |
| --------- | ------------------------------------------------------------------ |
| `irm`     | télécharge un texte (`Invoke-RestMethod`)                          |
| l'adresse | le script d'installation de la dernière version, publié sur GitHub |
| `\|`      | donne ce texte à la commande suivante                              |
| `iex`     | l'exécute (`Invoke-Expression`), comme si tu l'avais tapé toi-même |

**Pour le lire sans le lancer**, colle la même ligne sans `| iex` : il s'affiche, et rien ne s'exécute. Il est aussi
[dans ce dépôt](windows/installer.ps1) : une soixantaine de lignes.

## Étape par étape, sous Windows

D'abord avec tes droits ordinaires :

1. Il télécharge `Trombine.zip` depuis GitHub, environ 110 Mo.
2. Il l'extrait dans tes Téléchargements, dossier `Trombine`.
3. Il ouvre `INSTALLER`, et Windows te demande l'autorisation de continuer.

Puis, après ton « Oui », [`installation.ps1`](windows/installation.ps1) prend le relais :

4. Il arrête Trombine s'il tourne déjà, et aucun autre programme.
5. Il le copie dans `C:\Program Files\Trombine`. De cette copie seulement, il retire la marque « téléchargé d'Internet », qui
   pourrait la faire bloquer par Windows.
6. Il ajoute une règle au pare-feu, pour que les téléphones puissent joindre ce PC. Si tu avais bloqué Trombine par erreur, il lève
   ce blocage.
7. Il prépare « Le Wi-Fi de ce PC » : l'outil fourni avec Windows transforme [`borne.cs`](borne/borne.cs), que tu peux lire, en un
   petit fichier `borne.dll`.
8. Il pose les icônes du bureau et du menu Démarrer.
9. Il s'inscrit dans « Applications installées », pour que tu puisses l'enlever.

Il regarde aussi si le PC a un autre pare-feu, comme Norton, et la protection « Smart App Control ». C'est seulement pour te le dire
dans la fenêtre.

**Pourquoi ce « Oui » ?** Windows réserve aux administrateurs `C:\Program Files`, le pare-feu et le bureau commun à tous les
comptes. Ensuite, Trombine tourne avec ton compte ordinaire, sans ces droits.

Ces scripts sont lancés avec l'option `-ExecutionPolicy Bypass`. Elle ne vaut que pour ce lancement : le réglage du PC ne change pas.

## Ce qui est posé sur le PC

| Où                                  | Quoi                                                                                            | À la désinstallation                    |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------- |
| `C:\Program Files\Trombine`         | le programme, environ 215 Mo                                                                    | enlevé                                  |
| Pare-feu, règle « Trombine »        | les ports 8420 et 8421, pour ce programme seulement, et depuis le réseau local seulement        | enlevée                                 |
| Bureau                              | « Trombine » et « Photos de Trombine »                                                          | enlevés                                 |
| Menu Démarrer, dossier « Trombine » | lancer, mettre à jour, désinstaller                                                             | enlevé                                  |
| « Applications installées »         | une ligne « Trombine »                                                                          | enlevée                                 |
| Téléchargements, dossier `Trombine` | le dossier d'installation. Copié sur une clé USB, il installe un PC sans Internet               | enlevé                                  |
| Ton dossier personnel, `Trombine`   | au premier lancement : les photos, les réglages et un journal ([le détail](CONFIDENTIALITE.md)) | reste, sauf si tu demandes de l'effacer |
| `AppData\Local\Trombine`            | au premier lancement : un profil d'Edge à part, pour ne pas toucher au tien                     | enlevé                                  |

## Ce qu'il y a dans le programme

| Quoi              | Poids         | D'où ça vient                                                                                                                                                                  |
| ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node.exe`        | 87 Mo         | [Node.js 24.23.0](https://nodejs.org/dist/v24.23.0/), l'original, signé par la fondation OpenJS. Il fait tourner notre code                                                    |
| `cloudflared.exe` | 54 Mo         | [cloudflared 2026.12.0](https://github.com/cloudflare/cloudflared/releases/tag/2026.12.0), l'original, signé par Cloudflare. Il ne sert qu'à « Par Internet »                  |
| `themes`          | 39 Mo         | les images                                                                                                                                                                     |
| `public`          | 33 Mo         | les pages du téléphone et du grand écran, surtout [MediaPipe](https://www.npmjs.com/package/@mediapipe/tasks-vision), de Google : il trouve les visages dans le téléphone même |
| le reste          | moins de 1 Mo | notre code, les scripts d'installation, les licences                                                                                                                           |

## Pendant la fête

- **`node.exe` tourne deux fois.** Le premier surveille et relance le second en cas de panne. Le second parle aux téléphones, et il
  est [enfermé](lib/gardien/droits.mjs) : il ne lit que ses fichiers, n'écrit que dans ton dossier `Trombine`, et ne peut lancer
  aucun programme.
- **Edge** montre le grand écran, dans son profil à part.
- **`cloudflared.exe`** ne tourne que si tu choisis « Par Internet », et **`powershell.exe`** que si tu choisis « Le Wi-Fi de ce PC ».

« Quitter le programme », touche E, arrête tout cela.

**Quand Trombine va-t-il sur Internet ?** À l'installation et à la mise à jour, sur GitHub, quand tu les demandes. Avec « Par
Internet », chez Cloudflare. Sinon, jamais : il ne cherche même pas de mise à jour tout seul. Edge, lui, reste Edge : il peut
parler à Microsoft, comme d'habitude.

## Vérifier par toi-même

- **Le ZIP, si tu l'as téléchargé à la main.** La [page de la version](https://github.com/jls42/trombine/releases/latest) donne l'empreinte SHA-256
  de chaque fichier. Compare-la à celle du tien :

  ```powershell
  Get-FileHash "$env:USERPROFILE\Downloads\Trombine.zip"
  ```

- **Les deux programmes qui ne sont pas de nous.** La réponse doit être `Valid`, avec le nom de l'auteur :

  ```powershell
  Get-AuthenticodeSignature "$env:ProgramFiles\Trombine\programme\node.exe", "$env:ProgramFiles\Trombine\programme\cloudflared.exe" | Format-List Status, SignerCertificate
  ```

- **La règle de pare-feu** :

  ```powershell
  Get-NetFirewallRule -DisplayName Trombine
  ```

- **Le refaire toi-même.** Le ZIP publié est assemblé sur le PC de l'auteur, avec [`construire.sh`](construire.sh). Tu peux lancer le
  même script depuis ce dépôt. Il refuse un Node.js ou un cloudflared dont l'empreinte n'est pas l'officielle.
- **Les essais.** À chaque changement, une machine Windows neuve installe Trombine, le lance, le malmène, le met à jour et le
  désinstalle : [le script](outils/essai-windows.ps1), et [ses passages](https://github.com/jls42/trombine/actions/workflows/ci.yml).

## Si ton antivirus réagit

Trombine n'est pas signé par un éditeur connu, et un antivirus peut se méfier d'un programme nouveau. Jusqu'à la version 0.3.2, le
ZIP contenait aussi nos scripts d'essai, qui coupent, relancent et désinstallent le programme : Bitdefender a pris `essai.ps1` pour
un virus. Il ne servait à rien chez toi, et il n'y est plus depuis la 0.3.3.

Si le tien signale autre chose, n'autorise rien et ne coupe pas ta protection : note le nom du fichier et celui de la menace, et
[dis-le-nous](https://github.com/jls42/trombine/issues).

## Mettre à jour, désinstaller

**Mettre à jour** : menu Démarrer, « Mettre à jour Trombine ». Il compare ton numéro de version à celui publié sur GitHub. S'il est
plus ancien, il refait l'installation ci-dessus. Les photos et les réglages ne bougent pas.

**Désinstaller** : Paramètres, « Applications installées », « Trombine ». Si tu as des photos, il demande quoi en faire, et les garde
si tu ne réponds rien.

## Sous Linux

Rien ne demande de droits d'administrateur : tout va dans ton dossier personnel. Pour lire le script sans le lancer :

```bash
curl -fsSL https://github.com/jls42/trombine/releases/latest/download/installer.sh | less
```

| Où                                  | Quoi                                                   | À la désinstallation                    |
| ----------------------------------- | ------------------------------------------------------ | --------------------------------------- |
| `~/.local/share/trombine`           | le programme, avec les versions Linux des mêmes outils | enlevé                                  |
| `~/.local/share/applications`       | quatre icônes dans le menu                             | enlevées                                |
| `~/.local/share/icons/trombine.png` | leur image                                             | enlevée                                 |
| `~/.local/bin/trombine`             | la commande `trombine`, un simple lien                 | enlevée                                 |
| `~/Trombine`                        | les photos, les réglages et un journal                 | reste, sauf si tu demandes de l'effacer |

Ton pare-feu n'est pas modifié. S'il y en a un, l'installation affiche la commande qui laisse passer les téléphones : à toi de la lancer,
ou non.
