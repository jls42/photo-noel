# Les personnes des films

**Ces personnes n'existent pas.** Ces photos ont été fabriquées par une IA pour les films du README : aucune vraie photo ne doit entrer
dans ce dépôt. Elles s'ajoutent à celles de [`tests/photos`](../../tests/photos/LISEZMOI.md), qui servent aussi aux essais.

| Fichier              | Contenu                                                       |
| -------------------- | ------------------------------------------------------------- |
| `amoureux.jpg`       | un couple de jeunes gens, en format debout                    |
| `barbu.jpg`          | un homme seul, barbu, en format debout                        |
| `collegues.jpg`      | quatre collègues côte à côte                                  |
| `grande-tablee.jpg`  | six adultes debout, de vingt à soixante-dix ans               |
| `grands-parents.jpg` | un couple âgé, elle avec des lunettes, lui avec une moustache |
| `rieuse.jpg`         | une femme seule qui rit, en format debout                     |
| `trois-amis.jpg`     | trois amis qui rient                                          |

Outil : `image_gen` (OpenAI), par le CLI Codex, skill genere-image, option `--moteur codex`, le 16 décembre 2026. Puis réduction à 1600 pixels,
JPEG de qualité 85, sans métadonnées.

## Prompts

### amoureux.jpg

Photo réaliste, en format debout, d'un couple de vingt-cinq ans, à la peau blanche, joue presque contre joue mais visages bien séparés, cadré à la poitrine : elle, longs cheveux bruns lisses, pull crème ; lui, cheveux noirs bouclés, pull bordeaux. Ils éclatent de rire en regardant l'appareil. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Mur clair tout simple derrière eux. De l'espace au-dessus des têtes.

### barbu.jpg

Photo réaliste, en format debout, d'un homme seul d'environ quarante ans, à la peau blanche, cheveux bruns courts, grande barbe brune, cadré à la taille, grand sourire franc, de face. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Chemise à carreaux verts. Cuisine de salle des fêtes un peu floue derrière lui. De l'espace au-dessus de la tête.

### collegues.jpg

Photo réaliste, en paysage, de quatre collègues côte à côte, cadrés aux cuisses, souriants, à la même distance de l'appareil : une femme blanche d'une cinquantaine d'années, cheveux châtains courts ; un homme blanc de trente-cinq ans, blond, rasé de près ; une femme d'origine d'Asie de l'Est de trente ans, cheveux noirs au carré ; un homme blanc de soixante ans, cheveux gris, lunettes. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Vêtements de tous les jours, unis. Salle de réunion claire et vide derrière eux. Un bon quart de l'image reste libre au-dessus des têtes.

### grande-tablee.jpg

Photo réaliste, en paysage, de six adultes de vingt à soixante-dix ans, debout sur une seule rangée, cadrés aux genoux, tous souriants et de face, à la même distance de l'appareil. De gauche à droite : une femme blanche de soixante-cinq ans aux cheveux blancs courts ; un homme blanc de trente ans, brun, barbe de trois jours ; une femme blanche de quarante ans aux cheveux roux attachés ; un homme noir de quarante-cinq ans au crâne rasé ; une femme blanche de vingt-cinq ans, blonde, queue de cheval ; un homme blanc de cinquante-cinq ans, cheveux gris, corpulent. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Vêtements d'hiver unis, de couleurs variées. Salle des fêtes aux murs clairs. Cadrage large : un bon quart de l'image reste libre au-dessus des têtes.

### grands-parents.jpg

Photo réaliste, en format debout, d'un couple d'environ soixante-dix ans, à la peau blanche, épaule contre épaule, cadré à la taille, très complice : elle, cheveux blancs au carré, lunettes rondes, gilet rouge uni ; lui, cheveux gris clairsemés, moustache blanche, chemise bleue unie. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Salon simple derrière eux, un peu flou, lumière douce de fin d'après-midi. De l'espace au-dessus des têtes.

### rieuse.jpg

Photo réaliste, en format debout, d'une femme seule d'environ cinquante ans, à la peau blanche, cheveux châtain clair ondulés aux épaules, quelques rides de rire, cadrée à la taille, hilare, de face. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Pull bleu canard uni. Salle des fêtes un peu floue derrière elle, quelques lumières chaudes. De l'espace au-dessus de la tête.

### trois-amis.jpg

Photo réaliste, en paysage, de trois amis d'une trentaine d'années, à la peau blanche, côte à côte, cadrés à la taille, qui rient : un homme châtain à la barbe courte, une femme blonde aux cheveux mi-longs, un homme roux aux cheveux courts et aux taches de rousseur. Visages nets, bien éclairés, tournés vers l'appareil, bien séparés, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Tous adultes. Pulls d'hiver unis, de couleurs différentes. Salle des fêtes toute simple derrière eux, un peu floue, avec une guirlande lumineuse. Un bon quart de l'image reste libre au-dessus des têtes.

### À la fin de chaque prompt

STYLE : vraie photo prise au téléphone, naturelle, couleurs fidèles, peau réelle avec ses défauts, petite imperfection de cadrage. Pas d'illustration, pas de rendu 3D, pas de retouche beauté. Personnes entièrement fictives : aucune ressemblance avec une personne connue. Aucun texte, aucune affiche, aucun logo, aucune marque, aucun filigrane.

EXÉCUTION : un seul appel à image_gen, image opaque et pleine, sans fond transparent, aucune retouche, aucune seconde tentative. Ensuite, copie simplement le fichier : ne l'ouvre pas, ne l'analyse pas.
