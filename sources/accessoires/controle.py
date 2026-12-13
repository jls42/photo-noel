"""Planche de contrôle : chaque image finie, sur fond sombre et sur fond clair, avec ses points d'accroche.

    python3 controle.py lutine bonnet-tresses --sortie /tmp/planche.png
    python3 controle.py --sortie /tmp/tout.png

À regarder : un liseré ou un reste de fond autour de l'image, un trou, un point qui tombe à côté.
"""
from PIL import Image, ImageDraw

from commun import declarations, lire, lire_options

FONDS = ((18, 22, 34), (250, 249, 245))
HAUTEUR = 520  # de chaque vue, en pixels
MARGE = 24


def accroches(theme, nom):
    """Les points de la première entrée du thème qui utilise l'image."""
    images = declarations(theme, nom)
    return [valeur for valeur in images[0].values() if isinstance(valeur, list) and len(valeur) == 2] if images else []


def marquer(crayon, x, y):
    crayon.line([(x - 12, y), (x + 12, y)], fill='magenta', width=2)
    crayon.line([(x, y - 12), (x, y + 12)], fill='magenta', width=2)


def vue(nom, reglages, themes):
    """Une colonne : l'image sur les deux fonds, l'un sous l'autre."""
    dossier = themes / reglages['themes'][0]
    image = Image.open(dossier / f'{nom}.webp').convert('RGBA')
    echelle = min(HAUTEUR / image.height, 2 * HAUTEUR / image.width)
    reduite = image.resize((round(image.width * echelle), round(image.height * echelle)), Image.LANCZOS)
    colonne = Image.new('RGB', (reduite.width + 2 * MARGE, 2 * (HAUTEUR + 2 * MARGE)))
    crayon = ImageDraw.Draw(colonne)
    for rang, fond in enumerate(FONDS):
        haut = rang * (HAUTEUR + 2 * MARGE)
        crayon.rectangle([0, haut, colonne.width, haut + HAUTEUR + 2 * MARGE], fill=fond)
        colonne.paste(reduite, (MARGE, haut + MARGE), reduite)
        crayon.text((6, haut + 4), nom, fill='gray')
        for x, y in accroches(lire(dossier / 'theme.json'), nom):
            marquer(crayon, x * echelle + MARGE, y * echelle + haut + MARGE)
    return colonne


if __name__ == '__main__':
    choix = lire_options('Planche de contrôle des accessoires.', sortie={'required': True})
    colonnes = [vue(nom, reglages, choix.themes) for nom, reglages in choix.images.items()]
    planche = Image.new('RGB', (sum(colonne.width for colonne in colonnes), colonnes[0].height))
    gauche = 0
    for colonne in colonnes:
        planche.paste(colonne, (gauche, 0))
        gauche += colonne.width
    planche.save(choix.sortie)
