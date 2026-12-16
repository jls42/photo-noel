# Les personnes des films

**Ces personnes n'existent pas.** Ces photos ont été fabriquées par une IA pour les films du README : aucune vraie photo ne doit entrer
dans ce dépôt. Elles s'ajoutent à celles de [`tests/photos`](../../tests/photos/LISEZMOI.md), qui servent aussi aux essais.

| Fichier              | Contenu                                                       |
| -------------------- | ------------------------------------------------------------- |
| `amoureux.jpg`       | un couple de jeunes gens, en format debout                    |
| `barbu.jpg`          | un homme seul, barbu, en format debout                        |
| `collegues.jpg`      | quatre collègues côte à côte                                  |
| `copains.jpg`        | quatre amis qui rient                                         |
| `couple.jpg`         | un couple tempe contre tempe, en format debout                |
| `equipe.jpg`         | cinq adultes côte à côte                                      |
| `grande-tablee.jpg`  | six adultes debout, de vingt à soixante-dix ans               |
| `grands-parents.jpg` | un couple âgé, elle avec des lunettes, lui avec une moustache |
| `rieuse.jpg`         | une femme seule qui rit, en format debout                     |
| `trois-amis.jpg`     | trois amis qui rient                                          |
| `voisines.jpg`       | deux amies hilares, en format debout                          |

Outil : `image_gen` (OpenAI), par le CLI Codex, skill genere-image, option `--moteur codex`, le 16 décembre 2026. Puis réduction à 1600 pixels,
JPEG de qualité 85, sans métadonnées.

## Style demandé

STYLE : vraie photo prise au téléphone, naturelle, couleurs fidèles, peau réelle avec ses défauts, petite imperfection de cadrage. Pas d'illustration, pas de rendu 3D, pas de retouche beauté. Personnes entièrement fictives : aucune ressemblance avec une personne connue. Aucun texte, aucune affiche, aucun logo, aucune marque, aucun filigrane.

EXÉCUTION : un seul appel à image_gen, image opaque et pleine, sans fond transparent, aucune retouche, aucune seconde tentative. Ensuite, copie simplement le fichier : ne l'ouvre pas, ne l'analyse pas.
