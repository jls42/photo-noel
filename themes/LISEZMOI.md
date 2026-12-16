# Créer un thème, ajouter un fond

Un dossier ici = un thème dans l'application : des accessoires à porter, et des personnages pour décorer la photo. Aucune
ligne de code à écrire : un fichier `theme.json` et des images. Le plus simple est de copier un thème existant, puis de
changer ce qu'il faut.

```
themes/
  mon-theme/          minuscules, chiffres et tirets
    theme.json
    bonnet.webp       fond transparent, 260 Ko au plus, 900 px de côté environ
    personnage.webp
    petit/            facultatif : les mêmes en petit, faites par sources/vignettes.py
  _fonds/             les lieux où l'on emmène les gens, communs à tous les thèmes
    fonds.json
    pole-nord.webp    carré de préférence, 1500 px, 420 Ko au plus
    pole-nord-petit.webp
```

Sur le téléphone, la personne choisit séparément le fond, les accessoires et les décorations, quel que soit leur thème.
« Surprise » les accorde : elle prend un thème, puis l'un de ses fonds.

`npm test` contrôle tous les thèmes. Un thème mal rempli est écarté au démarrage et signalé dans le journal,
sans gêner les autres.

## theme.json

| Rubrique   | Contenu                                                                                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nom`      | le nom affiché sur le téléphone                                                                                                                                                           |
| `ordre`    | sa place dans la liste, un nombre différent pour chaque thème                                                                                                                             |
| `style`    | `vrai` ou `dessin` : on choisit sur le PC ce que les téléphones proposent. Absent : toujours proposé                                                                                      |
| `icone`    | facultatif : l'image du personnage qui représente le thème dans la liste                                                                                                                  |
| `fonds`    | les fonds qui lui vont, par leur identifiant : « Surprise » y puise                                                                                                                       |
| `fetes`    | les fêtes où on le propose, par leur identifiant dans `public/commun/fetes.mjs` ; absent : Noël seulement                                                                                 |
| `pereNoel` | `true` si le père Noël y apparaît, même par son bonnet : « Sans père Noël » retire alors ce thème                                                                                         |
| `images`   | chaque image, avec ses **points d'accroche** en pixels ; un personnage a aussi un `nom`, `humain` s'il ressemble à une vraie personne, et `alcool` si on y voit un verre ou une bouteille |
| `tenues`   | ce qu'une personne peut porter : un nom, une `icone`, et des `calques` du fond vers l'avant                                                                                               |
| `decor`    | les éléments `derriere` et `devant` les personnes                                                                                                                                         |

## Les fonds

Une image dans `_fonds/`, et une ligne dans `fonds.json` :

```json
{ "id": "pole-nord", "nom": "Pôle Nord", "style": "vrai", "decor": "neige" }
```

`decor` nomme ce qui se pose devant les gens (neige au sol, petit mot, flocons), décrit en haut du même fichier. `pereNoel` et
`style` ont le même sens que pour un thème. Chaque thème a au moins un fond de son style.

Un bon fond ressemble à une vraie photo, prise à hauteur des yeux, avec un sol simple et dégagé dans le tiers du bas : les
gens y sont posés debout ou assis. L'essentiel est en haut et sur les côtés, car ils cachent le milieu.

Sur une photo en portrait, seul le milieu d'un fond plus large que haut se voit : ce qui compte doit tenir dans sa moitié centrale.

## Porter un accessoire

Les mesures sont en **largeurs de visage**. `x` va vers la droite, `y` vers le bas, zéro est entre les yeux.

| `pose`      | Pour                                  | Points d'accroche de l'image                      | Réglages                             |
| ----------- | ------------------------------------- | ------------------------------------------------- | ------------------------------------ |
| `tete`      | bonnet, serre-tête, couronne          | `gauche`, `droite` : les deux bouts du bord       | `largeur`, `y` (négatif = plus haut) |
| `yeux`      | lunettes                              | `gauche`, `droite` : les charnières               | `largeur`, `y`                       |
| `nez`       | carotte                               | `attache` : là où elle touche le visage           | `largeur`                            |
| `bouche`    | barbe, moustache                      | `bouche`, `gauche`, `droite`                      | `largeur`, `y`                       |
| `oreilles`  | oreilles pointues, dessinées à droite | `attache` : le milieu du bord qui tient à la tête | `hauteur`                            |
| `pendants`  | boucles d'oreilles                    | `attache` : le crochet, en haut                   | `hauteur`, `y`                       |
| `cou`       | écharpe, nœud papillon                | `gauche`, `droite`                                | `largeur`, `y`                       |
| `joues`     | joues roses, ou une petite image      | aucun                                             | `couleur`, `largeur`, `image`        |
| `nez-rouge` | le nez du renne, dessiné              | aucun                                             | `rayon`                              |

Une image couleur peau peut indiquer sa couleur moyenne dans `peau` : elle prendra la teinte de la personne.

La même image peut servir en plusieurs couleurs : la déclarer deux fois, avec `"teinte": 120` (en degrés, sur
la roue des couleurs) pour la seconde.

## Décor

| `element`      | Effet                                                                   | Réglages                         |
| -------------- | ----------------------------------------------------------------------- | -------------------------------- |
| `guirlande`    | une image répétée en haut de la photo                                   | `image`                          |
| `aurore`       | une aurore boréale                                                      | `couleurs`                       |
| `ampoules`     | une guirlande électrique en arceaux                                     | `couleurs`, `arceaux`            |
| `etoiles`      | des étoiles dorées                                                      | `nombre`, `couleur`              |
| `givre`        | du givre sur les bords                                                  | `couleur`                        |
| `glacons`      | des glaçons en haut                                                     | `couleur`                        |
| `rideau`       | deux pans de rideau de théâtre                                          | `couleur` (teinte et saturation) |
| `sucre-d-orge` | un cadre rayé                                                           | `couleurs`                       |
| `neige-au-sol` | une congère en bas                                                      | `couleurs`                       |
| `personnage`   | un personnage du thème, différent d'une photo à l'autre ; il se déplace | `images`                         |
| `message`      | un petit mot en bas, à l'opposé du personnage                           | `texte`, `couleur`               |
| `flocons`      | flocons, paillettes, étincelles                                         | `nombre`, `couleur`              |

Un personnage indique de quel côté il regarde (`"regard": "gauche"`), pour toujours se tourner vers les gens. Avec
`"grandeur": 1.5`, il arrive plus grand : une reine n'a pas la taille d'un lutin.

Une pancarte, ou toute image où l'on lit quelque chose, est vue de face : `"regard": "face"`, pour ne jamais s'afficher à l'envers. Si
elle porte une année, `"annee": 2027` la retire dès qu'on en fête une autre.

## Ajouter une fête

1. Une entrée dans `public/commun/fetes.mjs` : son nom, son souhait, et les titres des pages.
2. Des thèmes et des fonds avec `"fetes": ["mon-carnaval"]`. Un fond peut servir à plusieurs fêtes : `["noel", "jour-de-l-an"]`.
3. Sa corde à linge, dans `outils/corde.mjs`, et sa couleur dans `vues.css` (téléphone) et `accueil.css` (grand écran).

La personne qui anime choisit la fête sur le PC, dans les réglages. `npm test` vérifie qu'elle a de quoi faire une photo.

## Quelques principes

- Chaleureux, joyeux et drôle ; jamais froid, jamais inquiétant.
- Aucune trace du père Noël hors des thèmes et des fonds marqués `pereNoel`.
- Des personnages variés : femmes et hommes, âges, couleurs de peau et silhouettes.
- Rien qui clignote ni qui éblouisse.
- Les prompts des images générées vont dans `PROMPTS.txt`, pour pouvoir les refaire.
- Les images d'origine sont dans `sources/accessoires/`, avec les scripts qui les retouchent et calculent leurs
  points d'accroche : inutile de les mesurer à la main.
