"""Retouche des accessoires : image d'origine, déjà transparente -> WebP prêt à poser dans son thème.

    python3 finition.py                           toutes les images
    python3 finition.py lutine mere-noel          celles-là seulement
    python3 finition.py --themes /tmp/essai       dans une copie de themes/, pour comparer

Les réglages de chaque image sont dans images.json. Demande Pillow, numpy et scipy.
Lancer ensuite mesures.py, puis regarder avec controle.py.
"""
import io

import numpy as np
from PIL import Image
from scipy import ndimage

from commun import ICI, lire_options

POIDS_MAX = 250_000  # octets
COTE = 900  # grand côté du WebP, en pixels, sauf réglage « cote »
HUIT = np.ones((3, 3), int)  # voisinage en diagonale compris


def charger(nom):
    """Pixels en flottants, alpha recalé : le voile lointain tombe à 0, l'intérieur (253 au départ) monte à 1."""
    image = Image.open(ICI / f'{nom}.webp')
    if image.mode != 'RGBA':
        raise SystemExit(f'{nom}.webp n’a pas de fond transparent.')
    pixels = np.asarray(image).astype(np.float64)
    pixels[..., 3] = np.clip((pixels[..., 3] - 12) / (245 - 12), 0, 1)
    return pixels


def sans_poussieres(pixels):
    """Retire les îlots détachés : jamais opaques, ou minuscules."""
    alpha = pixels[..., 3]
    ilots, nombre = ndimage.label(alpha > 0, HUIT)
    rangs = np.arange(1, nombre + 1)
    garder = (ndimage.maximum(alpha, ilots, rangs) > 0.6) & (ndimage.sum(alpha > 0.5, ilots, rangs) >= 150)
    pixels[..., 3] = np.where(np.concatenate([[False], garder])[ilots], alpha, 0)
    return pixels


def couleur_des_bords(pixels, seuil):
    """Sous un pixel presque transparent, la couleur n'est que du bruit : on y étend celle du pixel
    opaque le plus proche. Sans cela, un liseré apparaît quand le navigateur change la taille."""
    alpha = pixels[..., 3]
    _, (lignes, colonnes) = ndimage.distance_transform_edt(alpha < 0.92, return_indices=True)
    voisine = pixels[lignes, colonnes, :3]
    part = np.clip((alpha - seuil) / (0.92 - seuil), 0, 1)[..., None]
    pixels = pixels.copy()
    pixels[..., :3] = pixels[..., :3] * part + voisine * (1 - part)
    return pixels


VERS_XYZ = np.array(
    [[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]
)
BLANC = np.array([0.95047, 1.0, 1.08883])


def vers_lab(rvb):
    c = rvb / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    x = c @ VERS_XYZ.T / BLANC
    f = np.where(x > 0.008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def depuis_lab(lab):
    y = (lab[..., 0] + 16) / 116
    f = np.stack([y + lab[..., 1] / 500, y, y - lab[..., 2] / 200], -1)
    x = np.where(f > 0.206893, f**3, (f - 16 / 116) / 7.787) * BLANC
    c = np.clip(x @ np.linalg.inv(VERS_XYZ).T, 0, 1)
    return 255 * np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055)


def corriger_peau(pixels, clarte, rouge, jaune):
    """Réglage « peau » : `clarte` s'ajoute, `rouge` et `jaune` multiplient la couleur."""
    lab = vers_lab(pixels[..., :3])
    lab[..., 0] = np.clip(lab[..., 0] + clarte, 0, 97)
    lab[..., 1] *= rouge
    lab[..., 2] *= jaune
    pixels[..., :3] = depuis_lab(lab)
    return pixels


def recolorer(pixels, de, vers, clarte=1, vif=1):
    """Réglage « recolore » : change une seule teinte, par exemple la laine d'une écharpe mais pas ses
    grelots dorés. Angles de l'espace Lab : rouge 35, or 85, vert 145, bleu 280."""
    lab = vers_lab(pixels[..., :3])
    force = np.hypot(lab[..., 1], lab[..., 2])
    angle = np.degrees(np.arctan2(lab[..., 2], lab[..., 1]))
    ecart = np.abs((angle - de + 180) % 360 - 180)
    part = np.clip((50 - ecart) / 15, 0, 1) * np.clip(force / 12, 0, 1)  # entière à 35 degrés, nulle à 50
    angle = np.radians(angle + (vers - de) * part)
    force = force * (1 + (vif - 1) * part)
    lab[..., 0] *= 1 + (clarte - 1) * part
    lab[..., 1] = force * np.cos(angle)
    lab[..., 2] = force * np.sin(angle)
    pixels[..., :3] = depuis_lab(lab)
    return pixels


def rogner(pixels, coupe):
    """Réglage « coupe » : pixels retirés de l'original à gauche, en haut, à droite et en bas."""
    gauche, haut, droite, bas = coupe
    pixels = pixels[haut : pixels.shape[0] - bas, gauche : pixels.shape[1] - droite]
    lignes, colonnes = np.nonzero(pixels[..., 3] > 0.04)
    return pixels[lignes.min() : lignes.max() + 1, colonnes.min() : colonnes.max() + 1]


def redimensionner(pixels, taille):
    """En alpha prémultiplié : sinon la couleur du vide déteint sur les bords."""
    alpha = pixels[..., 3]
    plans = [pixels[..., i] * alpha for i in range(3)] + [alpha]
    plans = [np.asarray(Image.fromarray(p.astype(np.float32)).resize(taille, Image.LANCZOS)) for p in plans]
    alpha = np.clip(plans[3], 0, 1)
    couleurs = np.stack(plans[:3], -1) / np.maximum(alpha, 1e-3)[..., None]
    return np.dstack([np.clip(couleurs, 0, 255), alpha])


def etirer(pixels, haut, bas, facteur):
    """Réglage « etire » : allonge ou tasse les lignes de `haut` à `bas`, par exemple l'arceau d'un
    cache-oreilles, sans déformer ses boules."""
    bande = redimensionner(pixels[haut:bas], (pixels.shape[1], round((bas - haut) * facteur)))
    return np.concatenate([pixels[:haut], bande, pixels[bas:]])


def estomper(pixels, haut, bas):
    """Réglage « estompe » : l'image s'efface en haut et en bas, sur ces parts de sa hauteur. Le bout d'un serre-tête
    disparaît ainsi dans les cheveux, et l'arrière d'une écharpe derrière le cou."""
    hauteur = pixels.shape[0]
    lignes = np.arange(hauteur) + 0.5
    montee = np.clip(lignes / max(haut * hauteur, 1e-6), 0, 1)
    descente = np.clip((hauteur - lignes) / max(bas * hauteur, 1e-6), 0, 1)
    part = np.minimum(montee, descente)
    pixels[..., 3] *= (part * part * (3 - 2 * part))[:, None]
    return pixels


def reduire(pixels, cote):
    hauteur, largeur = pixels.shape[:2]
    echelle = min(1, cote / max(hauteur, largeur))
    pixels = redimensionner(pixels, (max(1, round(largeur * echelle)), max(1, round(hauteur * echelle))))
    alpha = np.where(pixels[..., 3] < 4.5 / 255, 0, pixels[..., 3])  # rebonds du filtre de réduction
    ilots, nombre = ndimage.label(alpha > 0, HUIT)
    garder = ndimage.maximum(alpha, ilots, np.arange(1, nombre + 1)) > 0.5
    pixels[..., 3] = np.where(np.concatenate([[False], garder])[ilots], alpha, 0)
    return pixels


def compresser(pixels, nom):
    """WebP à la meilleure qualité qui tient dans le poids. exact garde la couleur sous le transparent."""
    octets = np.dstack([np.round(pixels[..., :3]), np.round(pixels[..., 3] * 255)]).astype(np.uint8)
    for qualite in (92, 90, 88, 86, 84, 82, 80, 77, 74, 70, 65, 60):
        tampon = io.BytesIO()
        Image.fromarray(octets, 'RGBA').save(tampon, 'WEBP', quality=qualite, method=6, alpha_quality=100, exact=True)
        if tampon.tell() <= POIDS_MAX:
            return qualite, tampon.getvalue()
    raise SystemExit(f'{nom}.webp dépasse {POIDS_MAX} octets même à la plus basse qualité.')


def finir(nom, reglages, themes):
    pixels = couleur_des_bords(sans_poussieres(charger(reglages.get('original', nom))), 0.35)
    if 'peau' in reglages:
        pixels = corriger_peau(pixels, **reglages['peau'])
    if 'recolore' in reglages:
        pixels = recolorer(pixels, **reglages['recolore'])
    if 'etire' in reglages:
        pixels = etirer(pixels, *reglages['etire'])
    pixels = rogner(pixels, reglages.get('coupe', (0, 0, 0, 0)))
    pixels = estomper(pixels, *reglages.get('estompe', (0, 0)))
    pixels = reduire(pixels, reglages.get('cote', COTE))
    qualite, webp = compresser(couleur_des_bords(pixels, 0.12), nom)
    for theme in reglages['themes']:
        (themes / theme / f'{nom}.webp').write_bytes(webp)
    taille = f'{pixels.shape[1]}x{pixels.shape[0]}'
    print(f'{nom:22s} {taille:9s} qualité {qualite}  {len(webp) / 1000:.0f} Ko  {", ".join(reglages["themes"])}')


if __name__ == '__main__':
    choix = lire_options('Retouche des accessoires.')
    for nom, reglages in choix.images.items():
        finir(nom, reglages, choix.themes)
