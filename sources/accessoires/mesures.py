"""Points d'accroche des accessoires, calculés sur la transparence des WebP finis -> theme.json.

    python3 mesures.py                          toutes les images
    python3 mesures.py lutine bonnet-tresses    celles-là seulement

En pixels, origine en haut à gauche. « gauche » et « droite » s'entendent dans l'image.
Seuls les points sont remplacés : le reste du thème et l'ordre des clés ne bougent pas.
Ne pas relever un point à l'œil sur une image affichée, souvent réduite. Vérifier avec controle.py.
"""
import numpy as np
from PIL import Image
from scipy import ndimage

from commun import declarations, ecrire_theme, lire, lire_options


def point(x, y):
    return [round(float(x)), round(float(y))]


def moities(plein):
    """Moitié gauche et moitié droite, avec le décalage en x de chacune."""
    milieu = plein.shape[1] // 2
    return (('gauche', plein[:, :milieu], 0), ('droite', plein[:, milieu:], milieu))


def bord(plein):
    """Bonnet, chapeau : les deux bouts de la ligne basse, là où elle touche les tempes."""
    hauteur, largeur = plein.shape
    colonnes = np.nonzero(plein.any(0))[0]
    bas = np.full(largeur, -1)
    bas[colonnes] = hauteur - 1 - np.argmax(plein[::-1, colonnes], axis=0)
    ligne = np.median(bas[bas > hauteur * 0.9])  # écarte un grelot ou un pompon, qui finissent plus haut
    longueur = np.nonzero(bas >= ligne - 0.012 * largeur)[0]  # au-delà, l'arrondi de l'angle quitte la ligne
    y = min(bas[longueur[0]], bas[longueur[-1]])
    return {'gauche': point(longueur[0], y), 'droite': point(longueur[-1], y)}


def bord_ouvert(plein):
    """Bonnet à tresses, coiffe à boucles : ce qui pend de chaque côté descend plus bas que le bord."""
    hauteur, largeur = plein.shape
    centre = plein[:, largeur // 3 : 2 * largeur // 3]
    y = np.median(hauteur - 1 - np.argmax(centre[::-1], axis=0))
    longueur = np.nonzero(plein[round(y - 0.04 * hauteur)])[0]  # juste au-dessus, sur toute la largeur du bord
    return {'gauche': point(longueur[0], y), 'droite': point(longueur[-1], y)}


def bouts(plein):
    """Serre-tête : ses deux bouts, au milieu de son épaisseur."""
    points = {}
    for nom, moitie, decalage in moities(plein):
        y = np.nonzero(moitie.any(1))[0][-1]
        x = np.nonzero(moitie[y - 14 : y - 4].any(0))[0]
        points[nom] = point((x[0] + x[-1]) / 2 + decalage, y)
    return points


def cotes(plein):
    """Nœud papillon, chapeau : les extrémités gauche et droite, au milieu de leur hauteur."""
    colonnes = np.nonzero(plein.any(0))[0]
    frange = max(2, len(colonnes) // 60)
    milieu = lambda bande: np.nonzero(plein[:, bande].any(1))[0][[0, -1]].mean()
    return {
        'gauche': point(colonnes[0], milieu(colonnes[:frange])),
        'droite': point(colonnes[-1], milieu(colonnes[-frange:])),
    }


def col(plein):
    """Écharpe dont les pans pendent : les extrémités de sa partie haute, celle qui entoure le cou."""
    return cotes(plein[: round(plein.shape[0] * 0.4)])


def boules(plein):
    """Cache-oreilles : le centre de chaque boule, l'endroit le plus loin de tout bord."""
    points = {}
    for nom, moitie, decalage in moities(plein):
        epaisseur = ndimage.distance_transform_edt(np.pad(moitie, 1))[1:-1, 1:-1]
        y, x = np.unravel_index(epaisseur.argmax(), moitie.shape)
        points[nom] = point(x + decalage, y)
    return points


def trous(plein):
    """Les ouvertures de l'image, numérotées, et la taille de chacune."""
    vides, nombre = ndimage.label(~plein)
    tailles = np.bincount(vides.ravel(), minlength=nombre + 1)
    tailles[np.concatenate([vides[0], vides[-1], vides[:, 0], vides[:, -1]])] = 0  # le dehors
    tailles[0] = 0  # l'objet lui-même
    return vides, tailles


def verres(plein):
    """Lunettes, loup : le centre de chaque verre, là où tombe l'œil. Le bord de la monture ne dit rien des verres."""
    vides, tailles = trous(plein)
    centres = ndimage.center_of_mass(vides > 0, vides, np.argsort(tailles)[-2:])
    (y_gauche, x_gauche), (y_droite, x_droite) = sorted(centres, key=lambda centre: centre[1])
    return {'gauche': point(x_gauche, y_gauche), 'droite': point(x_droite, y_droite)}


def barbe(plein):
    """Le centre de l'ouverture de la bouche, et le haut des favoris."""
    vides, tailles = trous(plein)
    y, x = np.nonzero(vides == tailles.argmax())
    points = {'bouche': point(x.mean(), y.mean())}
    for nom, moitie, decalage in moities(plein):
        y = np.nonzero(moitie.any(1))[0][0]
        points[nom] = point(np.nonzero(moitie[y : y + 3].any(0))[0].mean() + decalage, y + 1)
    return points


def moustache(plein):
    """Le dessous, au milieu, juste au-dessus de la bouche ; et ses deux pointes."""
    largeur = plein.shape[1]
    centre = plein[:, round(largeur * 0.47) : round(largeur * 0.53)]
    return {'bouche': point(largeur / 2, np.nonzero(centre.any(1))[0][-1]), **cotes(plein)}


def oreille(plein):
    """Le milieu du bord gauche, par lequel elle tient à la tête."""
    y = np.nonzero(plein[:, 0])[0]
    return {'attache': point(0, (y[0] + y[-1]) / 2)}


def crochet(plein):
    """Boucle d'oreille : le haut du crochet."""
    haut = np.nonzero(plein.any(1))[0][0]
    return {'attache': point(np.nonzero(plein[haut : haut + 4].any(0))[0].mean(), haut)}


ACCROCHES = {
    'bord': bord,
    'bord-ouvert': bord_ouvert,
    'bouts': bouts,
    'cotes': cotes,
    'verres': verres,
    'col': col,
    'boules': boules,
    'barbe': barbe,
    'moustache': moustache,
    'oreille': oreille,
    'crochet': crochet,
    'aucune': lambda plein: {},
}


def accroches(webp, reglages):
    """Les points calculés, sauf ceux que images.json fixe à la main dans « points »."""
    plein = np.asarray(Image.open(webp).convert('RGBA'))[..., 3] > 127
    return {**ACCROCHES[reglages['accroche']](plein), **reglages.get('points', {})}


def mesurer(nom, reglages, themes):
    for id_theme in reglages['themes']:
        points = accroches(themes / id_theme / f'{nom}.webp', reglages)
        chemin = themes / id_theme / 'theme.json'
        theme = lire(chemin)
        images = declarations(theme, nom)
        for image in images:
            image.update(points)
        ecrire_theme(chemin, theme)
        print(f'{id_theme:20s} {nom:22s} {points if images else "PAS DÉCLARÉE dans theme.json"}')


if __name__ == '__main__':
    choix = lire_options("Points d'accroche des accessoires.")
    for nom, reglages in choix.images.items():
        mesurer(nom, reglages, choix.themes)
