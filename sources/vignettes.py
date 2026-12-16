"""Les petites images des rangées de choix : une par accessoire et par personnage, une par fond.

    python3 sources/vignettes.py        refait toutes les vignettes de themes/

Facultatif : sans vignette, le téléphone prend la grande image, plus lente à défiler. Demande Pillow.
"""
import json
from pathlib import Path

from PIL import Image

THEMES = Path(__file__).resolve().parents[1] / 'themes'
COTE = 150  # pixels
FOND = (232, 174)
CIEL, SOL = 0.06, 0.81  # la part du fond qui se voit dans sa vignette


def vignettes_du_theme(dossier):
    theme = json.loads((dossier / 'theme.json').read_text(encoding='utf-8'))
    (dossier / 'petit').mkdir(exist_ok=True)
    for description in theme['images'].values():
        image = Image.open(dossier / description['fichier']).convert('RGBA')
        image.thumbnail((COTE, COTE), Image.LANCZOS)
        image.save(dossier / 'petit' / description['fichier'], quality=78, method=6)


def vignette_du_fond(dossier, identifiant):
    image = Image.open(dossier / f'{identifiant}.webp').convert('RGB')
    hauteur = image.height
    haut, bas = round(hauteur * CIEL), round(hauteur * SOL)
    largeur = min(image.width, round((bas - haut) * FOND[0] / FOND[1]))  # un fond plus large que haut ne s'écrase pas
    gauche = (image.width - largeur) // 2
    partie = image.crop((gauche, haut, gauche + largeur, bas))
    partie.resize(FOND, Image.LANCZOS).save(dossier / f'{identifiant}-petit.webp', quality=72, method=6)


for fichier in sorted(THEMES.glob('*/theme.json')):
    vignettes_du_theme(fichier.parent)
fonds = THEMES / '_fonds'
for fond in json.loads((fonds / 'fonds.json').read_text(encoding='utf-8'))['fonds']:
    vignette_du_fond(fonds, fond['id'])
