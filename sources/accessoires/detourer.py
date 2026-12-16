"""Retire un fond magenta uni : image reçue sans transparence -> WebP d'origine, prêt pour finition.py.

    python3 detourer.py reçues/serre-tete.jpg serre-tete.webp

Certains générateurs ne savent pas rendre la transparence. On leur demande alors un fond #FF00FF, et un objet sans rose ni
violet. Demande Pillow, numpy et scipy.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

COIN = 20  # pixels : le fond se lit dans les coins du haut
POUSSIERE = 60  # pixels : plus petit, ce n'est pas l'objet


def couleur_du_fond(rvb):
    coins = [rvb[:COIN, :COIN], rvb[:COIN, -COIN:]]
    return np.median(np.concatenate([coin.reshape(-1, 3) for coin in coins]), axis=0)


def magenta(rvb):
    """Ce qu'un pixel a de magenta : le rouge et le bleu qui dépassent du vert."""
    return np.clip(np.minimum(rvb[..., 0], rvb[..., 2]) - rvb[..., 1], 0, None)


def sans_fond(rvb):
    """La part de magenta d'un pixel dit sa transparence. Sa vraie couleur se retrouve en retirant cette part."""
    fond = couleur_du_fond(rvb)
    alpha = 1 - np.clip(magenta(rvb) / magenta(fond[None])[0], 0, 1)
    alpha = np.clip((alpha - 0.08) / 0.84, 0, 1)
    part = np.clip(alpha, 0.05, 1)[..., None]
    couleurs = np.clip((rvb - (1 - part) * fond) / part, 0, 255)
    couleurs[..., [0, 2]] -= magenta(couleurs)[..., None]  # les reflets du fond sur l'or et l'argent
    return couleurs, alpha


def sans_poussieres(alpha):
    zones, nombre = ndimage.label(alpha > 0.1)
    tailles = ndimage.sum(alpha > 0.1, zones, range(1, nombre + 1))
    return np.where(np.isin(zones, 1 + np.flatnonzero(tailles > POUSSIERE)), alpha, 0)


if __name__ == '__main__':
    recue, rendue = sys.argv[1:3]
    couleurs, alpha = sans_fond(np.asarray(Image.open(recue).convert('RGB')).astype(np.float32))
    pixels = np.dstack([couleurs, sans_poussieres(alpha) * 255]).round().astype(np.uint8)
    Image.fromarray(pixels, 'RGBA').save(rendue, quality=97, method=6, alpha_quality=100, exact=True)
