# Images d'origine des thèmes

Images à fond transparent, telles que Codex les a rendues en décembre 2026 : définition d'origine, WebP de qualité 97. Leurs prompts sont dans `themes/PROMPTS.txt`. Une fois retouchée, chaque image donne le fichier du même nom dans le dossier de son thème.

`images.json` dit, pour chaque image :

| Clé        | Contenu                                                                            |
| ---------- | ---------------------------------------------------------------------------------- |
| `themes`   | les thèmes qui la reçoivent                                                        |
| `accroche` | ce que `mesures.py` doit chercher dessus (tableau suivant)                         |
| `points`   | un point fixé à la main, en pixels du WebP, quand le calcul ne peut pas le trouver |
| `coupe`    | pixels retirés de l'original à gauche, en haut, à droite et en bas                 |
| `cote`     | grand côté du WebP, si ce n'est pas 900 pixels                                     |
| `peau`     | correction d'une couleur de peau : clarté ajoutée, rouge et jaune multipliés       |
| `estompe`  | l'image s'efface en haut et en bas, sur ces parts de sa hauteur                    |
| `etire`    | lignes allongées ou tassées : de telle ligne, à telle ligne, par tel facteur       |
| `recolore` | une teinte remplacée par une autre, sans toucher au reste (voir `finition.py`)     |
| `original` | l'image d'origine, si elle porte un autre nom : une même image en deux couleurs    |

| `accroche`    | Pour                               | Points trouvés                                             |
| ------------- | ---------------------------------- | ---------------------------------------------------------- |
| `bord`        | bonnet, chapeau, couronne          | les deux bouts de la ligne basse                           |
| `bord-ouvert` | bonnet à tresses, coiffe à boucles | le même bord, quand quelque chose pend de chaque côté      |
| `bouts`       | serre-tête, diadème                | les deux bouts du bandeau                                  |
| `cotes`       | lunettes, masque, nœud             | les extrémités gauche et droite, au milieu de leur hauteur |
| `col`         | écharpe dont les pans pendent      | les extrémités de sa partie haute                          |
| `boules`      | cache-oreilles                     | le centre de chaque boule                                  |
| `barbe`       | barbe avec une bouche percée       | le centre de la bouche, le haut des favoris                |
| `moustache`   | moustache seule                    | le dessous au milieu, les deux pointes                     |
| `oreille`     | oreille dessinée à droite          | le milieu du bord gauche                                   |
| `crochet`     | boucle d'oreille                   | le haut du crochet                                         |
| `aucune`      | personnage, décor                  | aucun                                                      |

## Ajouter ou reprendre une image

Avec Python, Pillow, numpy et scipy, dans ce dossier :

1. Image reçue sur un fond magenta uni, sans transparence : `python3 detourer.py lutine.jpg lutine.webp`, puis passer à l'étape 2.
   Sinon, la convertir sans perdre sa transparence :

       python3 -c "from PIL import Image; Image.open('lutine.png').save('lutine.webp', quality=97, method=6, alpha_quality=100, exact=True)"

2. La décrire dans `images.json` et la déclarer dans le `theme.json` de son thème.
3. Lancer les trois scripts :

       python3 finition.py lutine                          # le WebP : bords nettoyés, rogné, réduit, 250 Ko au plus
       python3 mesures.py lutine                           # ses points d'accroche, dans theme.json
       python3 controle.py lutine --sortie /tmp/vue.png    # à regarder : bords et points

Si `oreille-lutin` change, la couleur `peau` de son thème doit suivre : c'est la couleur moyenne de l'image.

`guirlande-epaisse.webp` n'est pas utilisée : second essai, aux détails trop petits sur la photo.
