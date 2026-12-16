// La photo de l'appareil, ramenée à la taille utile.

import { creerToile } from '../commun/dom.mjs';

const COTE_MAX = 1920; // un projecteur affiche 1920 × 1080 : inutile d'envoyer plus

/** L'image, prête à dessiner. Son adresse ne sert plus ensuite : la garder garderait aussi le fichier en mémoire. */
async function lireImage(fichier) {
  const image = new Image();
  image.src = URL.createObjectURL(fichier);
  await image.decode().finally(() => URL.revokeObjectURL(image.src));
  return image;
}

/** Réduit la photo à la taille utile. Le navigateur la redresse au passage. */
export async function reduire(fichier) {
  const image = await lireImage(fichier);
  const { naturalWidth: l, naturalHeight: h } = image;
  const echelle = Math.min(1, COTE_MAX / Math.max(l, h));
  const toile = creerToile(l * echelle, h * echelle);
  const ctx = toile.getContext('2d', { alpha: false });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, toile.width, toile.height);
  return toile;
}
