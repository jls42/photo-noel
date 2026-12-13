// Le logo de la structure, posé en petit sur les photos. Il reste dans le dossier de la soirée : rien à mettre dans
// le programme, et rien ne sort de ce PC.

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { Refus } from '../http/erreurs.mjs';
import { enInsistant } from '../photos/disque.mjs';

export const LOGO_MAX = 2 * 1024 * 1024;
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

export class Logo {
  #fichier;

  constructor(dossier) {
    this.#fichier = path.join(dossier, 'logo.png');
  }

  /** @returns {Promise<string>} une marque qui change avec l'image : les téléphones savent alors la redemander */
  async remplacer(image) {
    if (!image.subarray(0, PNG.length).equals(PNG)) throw new Refus(400, 'Ce logo n’est pas une image PNG.');
    // À côté, puis renommé : une coupure au mauvais moment ne laisse pas un logo à moitié écrit.
    const aCote = `${this.#fichier}.nouveau`;
    await fs.writeFile(aCote, image);
    await enInsistant(() => fs.rename(aCote, this.#fichier));
    return crypto.createHash('sha256').update(image).digest('hex').slice(0, 12);
  }

  retirer() {
    return fs.rm(this.#fichier, { force: true });
  }

  /** @returns {Promise<Buffer | null>} */
  lire() {
    return fs.readFile(this.#fichier).catch(() => null);
  }
}
