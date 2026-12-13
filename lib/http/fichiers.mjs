// Les fichiers des pages et des thèmes, avec cache et compression des plus gros.

import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';

import { ENTETES_COMMUNS, TYPES } from './entetes.mjs';
import { introuvable } from './erreurs.mjs';
import { repondreFlux } from './reponses.mjs';

const gzip = promisify(zlib.gzip);
const accepteGzip = (req) => /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');

export class Fichiers {
  #racine;
  #figes;
  #compresses = new Map(); // chemin complet -> contenu compressé

  /** @param {string} racine dossier dont rien ne doit sortir ; `figes` dit ce qui ne change jamais. */
  constructor(racine, figes = () => false) {
    this.#racine = racine;
    this.#figes = figes;
  }

  /** Garde une version compressée en mémoire : sur un partage de connexion, la page s'ouvre plus vite. */
  async comprimer(relatifs) {
    const chemins = relatifs.map((relatif) => path.join(this.#racine, relatif));
    const compresser = async (chemin) =>
      this.#compresses.set(chemin, await gzip(await fs.readFile(chemin), { level: 6 }));
    await Promise.all(chemins.map(compresser));
  }

  async servir(req, res, relatif) {
    const { chemin, type, etat } = await this.#trouver(relatif);
    const entetes = this.#entetes(relatif, type, etat);
    const compresse = accepteGzip(req) ? this.#compresses.get(chemin) : null;
    if (req.headers['if-none-match'] === entetes.ETag) {
      res.writeHead(304, { ...ENTETES_COMMUNS, ...entetes });
      res.end();
    } else if (compresse) {
      const codage = { 'Content-Encoding': 'gzip', 'Content-Length': compresse.length };
      res.writeHead(200, { ...ENTETES_COMMUNS, ...entetes, ...codage });
      res.end(compresse);
    } else {
      repondreFlux(res, createReadStream(chemin), { ...entetes, 'Content-Length': etat.size });
    }
  }

  async #trouver(relatif) {
    const chemin = path.join(this.#racine, relatif);
    const type = TYPES[path.extname(chemin)];
    const dedans = chemin.startsWith(this.#racine + path.sep);
    const etat = dedans && type ? await fs.stat(chemin).catch(() => null) : null;
    if (!etat?.isFile()) throw introuvable();
    return { chemin, type, etat };
  }

  #entetes(relatif, type, { size, mtimeMs }) {
    return {
      'Content-Type': type,
      // Les bibliothèques sont figées ; le reste peut changer entre deux essais.
      'Cache-Control': this.#figes(relatif) ? 'public, max-age=604800' : 'no-cache',
      ETag: `"${size.toString(36)}-${Math.trunc(mtimeMs).toString(36)}"`,
      Vary: 'Accept-Encoding',
    };
  }
}
