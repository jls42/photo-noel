// Pose un logo sur un petit cartouche, pour qu'il reste lisible partout : sur une photo claire ou sombre, et à l'écran.
// L'image redessinée remplace celle d'origine : un fichier de 20 Mo ou un SVG devient un simple petit PNG.

import { creerToile } from '../../commun/dom.mjs';

const COTE_MAX = 700;
const BORD = 0.13; // en part du plus petit côté du logo
const BLANC = '#fff';
const SOMBRE = '#0e2a23';

const pinceau = (toile) => toile.getContext('2d', { willReadFrequently: true });

/** Un logo blanc sur fond transparent : sur du blanc, on ne verrait plus rien. */
function estClair(toile) {
  const { data } = pinceau(toile).getImageData(0, 0, toile.width, toile.height);
  let [opaque, lumiere] = [0, 0];
  for (let i = 0; i < data.length; i += 4) {
    const [rouge, vert, bleu, alpha] = data.subarray(i, i + 4);
    opaque += alpha;
    lumiere += alpha * (0.2126 * rouge + 0.7152 * vert + 0.0722 * bleu);
  }
  const couverture = opaque / (data.length / 4) / 255;
  return couverture < 0.9 && lumiere / Math.max(1, opaque) > 200;
}

async function redessiner(fichier) {
  const image = new Image();
  image.src = URL.createObjectURL(fichier);
  await image.decode();
  // Un SVG sans dimensions n'annonce pas de taille.
  const [largeur, hauteur] = [image.naturalWidth || COTE_MAX, image.naturalHeight || COTE_MAX];
  const ideale = COTE_MAX / Math.max(largeur, hauteur);
  // Un SVG qui annonce 24 pixels reste net en grand ; une photo agrandie, non.
  const echelle = fichier.type === 'image/svg+xml' ? ideale : Math.min(1, ideale);
  const toile = creerToile(Math.max(1, largeur * echelle), Math.max(1, hauteur * echelle));
  pinceau(toile).drawImage(image, 0, 0, toile.width, toile.height);
  URL.revokeObjectURL(image.src);
  return toile;
}

/** @returns {Promise<Blob>} le logo et son cartouche, en PNG */
export async function mettreEnCartouche(fichier) {
  const logo = await redessiner(fichier);
  const bord = Math.round(Math.min(logo.width, logo.height) * BORD);
  const toile = creerToile(logo.width + 2 * bord, logo.height + 2 * bord);
  const ctx = pinceau(toile);
  ctx.fillStyle = estClair(logo) ? SOMBRE : BLANC;
  ctx.beginPath();
  ctx.roundRect(0, 0, toile.width, toile.height, bord * 1.2);
  ctx.fill();
  ctx.drawImage(logo, bord, bord);
  return new Promise((ok) => toile.toBlob(ok, 'image/png'));
}
