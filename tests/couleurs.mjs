// Des photos qu'on reconnaît à coup sûr : deux moitiés de couleur unie, qui forment un numéro. Le navigateur les
// fabrique et les relit. Aucune vraie photo, et rien à installer.

const COULEURS = 6 ** 3 - 2; // ni noir ni blanc : une toile vide ou la neige y ressembleraient

/** Telle que le téléphone la prend, ou telle qu'elle arrive au PC, déjà réduite. */
const PRISE = { largeur: 2560, hauteur: 1920 };
export const REDUITE = { largeur: 1600, hauteur: 1200 };

/**
 * À exécuter dans une page : y ajoute `lireCouleurs(image, largeur, hauteur)`, la couleur de chaque moitié, ou
 * null si l'image est vide ou méconnaissable.
 */
export function apprendreALire() {
  // Les seuls endroits que rien ne recouvre : à côté des accessoires, sous le ciel, au-dessus du personnage.
  const ZONES = [0.22, 0.71].map((gauche) => ({ gauche, haut: 0.38, largeur: 0.07, hauteur: 0.12 }));
  const COTE = 24;
  const PAS = 51; // six niveaux par composante : bien plus d'écart que les défauts d'un JPEG

  /** La valeur du milieu, et non la moyenne : quelques flocons de neige n'y changent rien. */
  const mediane = (pixels, canal) =>
    pixels.filter((_, rang) => rang % 4 === canal).sort((a, b) => a - b)[(COTE * COTE) / 2];

  function lireZone(image, zone) {
    const ctx = new OffscreenCanvas(COTE, COTE).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, ...zone, 0, 0, COTE, COTE);
    const pixels = ctx.getImageData(0, 0, COTE, COTE).data;
    const niveaux = [0, 1, 2].map((canal) => mediane(pixels, canal) / PAS);
    const nette = niveaux.every((niveau) => Math.abs(niveau - Math.round(niveau)) < 0.25);
    if (!nette || mediane(pixels, 3) < 255) return null;
    return niveaux.reduce((couleur, niveau) => couleur * 6 + Math.round(niveau), 0);
  }

  globalThis.lireCouleurs = (image, largeur, hauteur) => {
    if (!largeur || !hauteur) return null;
    const couleurs = ZONES.map((zone) =>
      lireZone(image, [
        zone.gauche * largeur,
        zone.haut * hauteur,
        zone.largeur * largeur,
        zone.hauteur * hauteur,
      ]),
    );
    return couleurs.includes(null) ? null : couleurs;
  };
}

/** @returns {number | null} le numéro que forment les deux couleurs lues dans une page */
export const numeroDe = (couleurs) => couleurs && (couleurs[0] - 1) * COULEURS + couleurs[1];

async function peindre({ couleurs, largeur, hauteur }) {
  const toile = new OffscreenCanvas(largeur, hauteur);
  const ctx = toile.getContext('2d');
  for (const [moitie, couleur] of couleurs.entries()) {
    const niveaux = [36, 6, 1].map((rang) => (Math.floor(couleur / rang) % 6) * 51);
    ctx.fillStyle = `rgb(${niveaux.join(' ')})`;
    ctx.fillRect((moitie * largeur) / 2, 0, largeur / 2, hauteur);
  }
  const image = await toile.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
  return new Uint8Array(await image.arrayBuffer()).toBase64();
}

async function relire(base64) {
  const image = await createImageBitmap(new Blob([Uint8Array.fromBase64(base64)]));
  return globalThis.lireCouleurs(image, image.width, image.height);
}

/** Une page à part, qui ne sert qu'à peindre et à relire. */
export class Atelier {
  #page;
  #numero = 0;

  static async ouvrir(navigateur) {
    const atelier = new Atelier();
    atelier.#page = await navigateur.newPage();
    await atelier.#page.evaluate(apprendreALire);
    return atelier;
  }

  /** @returns {Promise<{numero: number, image: Buffer}>} une photo jamais vue */
  async photo(taille = PRISE) {
    const couleurs = [1 + Math.floor(this.#numero / COULEURS), 1 + (this.#numero % COULEURS)];
    this.#numero += 1;
    const base64 = await this.#page.evaluate(peindre, { couleurs, ...taille });
    return { numero: numeroDe(couleurs), image: Buffer.from(base64, 'base64') };
  }

  /** @returns {Promise<number | null>} le numéro d'une photo reçue, sous son décor */
  async reconnaitre(image) {
    return numeroDe(await this.#page.evaluate(relire, image.toString('base64')));
  }
}
