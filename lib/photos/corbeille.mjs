// Les fichiers retirés de l'écran. Sous Windows, un autre programme peut encore les tenir : on réessaie
// à chaque passage, jusqu'à les effacer vraiment.

import fs from 'node:fs/promises';
import path from 'node:path';

import { enInsistant } from './disque.mjs';

export class Corbeille {
  #dossier;
  #journal;
  #noms = new Set();

  constructor(dossier, journal) {
    this.#dossier = dossier;
    this.#journal = journal;
  }

  /** Un fichier jeté ne doit plus être montré, même s'il est encore sur le disque. */
  contient(nom) {
    return this.#noms.has(nom);
  }

  async jeter(nom) {
    this.#noms.add(nom);
    try {
      await enInsistant(() => fs.rm(path.join(this.#dossier, nom), { force: true }));
      this.#noms.delete(nom);
    } catch (error) {
      this.#journal(`effacement remis à plus tard (${error.code}) : ${nom}`);
    }
  }

  async insister() {
    await Promise.all(Array.from(this.#noms, (nom) => this.jeter(nom)));
  }
}
