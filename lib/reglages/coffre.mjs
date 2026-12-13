// Un petit fichier JSON, jamais à moitié écrit : une coupure de courant au mauvais moment changerait les
// codes secrets, et les téléphones croiraient la soirée effacée.

import fs from 'node:fs/promises';

import { enInsistant } from '../photos/disque.mjs';

export class Coffre {
  #fichier;
  #ecriture = Promise.resolve();

  constructor(fichier) {
    this.#fichier = fichier;
  }

  /** @returns {Promise<object>} vide si le fichier manque ou s'il est abîmé */
  lire() {
    return fs
      .readFile(this.#fichier, 'utf8')
      .then(JSON.parse)
      .catch(() => ({}));
  }

  /** Une écriture à la fois : deux changements coup sur coup se gêneraient. */
  ecrire(contenu) {
    const texte = JSON.stringify(contenu, null, 2);
    this.#ecriture = this.#ecriture.catch(() => {}).then(() => this.#remplacer(texte));
    return this.#ecriture;
  }

  async #remplacer(texte) {
    const aCote = `${this.#fichier}.nouveau`;
    await fs.writeFile(aCote, texte);
    await enInsistant(() => fs.rename(aCote, this.#fichier));
  }
}
