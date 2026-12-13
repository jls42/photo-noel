# Photos d'essai

**Ces personnes n'existent pas.** Les trois photos ont été fabriquées par une IA pour les essais automatiques et la documentation : aucune vraie photo ne doit entrer dans ce dépôt.

| Fichier        | Contenu                                                                           |
| -------------- | --------------------------------------------------------------------------------- |
| `groupe.jpg`   | cinq personnes côte à côte, dont une en fauteuil roulant et une avec des lunettes |
| `portrait.jpg` | une personne seule, avec des lunettes                                             |
| `duo.jpg`      | deux amies, l'une de trois quarts, dans une lumière de soirée                     |

Outil : `image_gen` (OpenAI), par le CLI Codex 0.176.0, skill genere-image, option `--moteur codex`, le 12 décembre 2026. Puis réduction à 1600 pixels, JPEG de qualité 85, sans métadonnées.

## Prompts

### groupe.jpg

Photo réaliste d'un groupe de cinq adultes souriants, côte à côte, tous de face, à peu près à la même distance de l'appareil. De gauche à droite : un homme noir d'une trentaine d'années, grand et mince ; une femme d'une soixantaine d'années à la peau claire, aux cheveux gris courts, avec des lunettes ; au centre, au premier plan, une femme d'une quarantaine d'années aux cheveux bruns bouclés, assise dans son fauteuil roulant ; un homme de soixante-dix ans à la peau mate, corpulent, au crâne dégarni ; une femme de vingt-cinq ans aux traits d'Asie du Sud, aux longs cheveux noirs. Vêtements d'hiver ordinaires, unis. Les cinq visages sont nets, bien éclairés, tournés vers l'appareil, bien séparés les uns des autres, et rien ne les cache : ni main, ni mèche, ni objet. Tête nue, sans chapeau, sans bonnet, sans déguisement. Salle associative toute simple : murs clairs, tables pliantes, guirlandes en papier, petit sapin au fond. Cadrage large, en paysage : un bon quart de l'image reste libre au-dessus des têtes.

### portrait.jpg

Photo réaliste, en format debout, d'un homme seul d'une cinquantaine d'années, d'origine maghrébine, aux cheveux courts poivre et sel, rasé de près, avec des lunettes à monture fine. Grand sourire naturel, de face, il regarde l'appareil. Cadré à la taille, avec de l'espace au-dessus de la tête. Pull uni. Tête nue, rien ne cache son visage. Derrière lui, un peu floue, une salle associative toute simple, avec quelques guirlandes en papier.

### duo.jpg

Photo réaliste, en format debout, de deux amies d'une trentaine d'années, côte à côte, cadrées à la taille, qui rient ensemble. Celle de gauche, à la peau noire, aux cheveux très courts, est de face ; celle de droite, rousse, aux cheveux mi-longs attachés, a le visage légèrement de trois quarts, tourné vers son amie. Leurs deux visages sont nets, bien séparés, et rien ne les cache. Tête nue, sans chapeau, sans bonnet. Vêtements de fête simples et unis. Ambiance de soirée un peu sombre : lumière chaude de lampes, arrière-plan dans la pénombre, léger grain d'une photo de téléphone prise le soir. De l'espace au-dessus des têtes.

### À la fin de chaque prompt

STYLE : vraie photo prise au téléphone, naturelle, couleurs fidèles, peau réelle avec ses défauts, petite imperfection de cadrage. Pas d'illustration, pas de rendu 3D, pas de retouche beauté. Personnes entièrement fictives : aucune ressemblance avec une personne connue. Aucun texte, aucune affiche, aucun logo, aucune marque, aucun filigrane.

EXÉCUTION : un seul appel à image_gen, image opaque et pleine, sans fond transparent, aucune retouche, aucune seconde tentative. Ensuite, copie simplement le fichier : ne l'ouvre pas, ne l'analyse pas.
