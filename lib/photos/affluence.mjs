// Le code des invités est affiché au mur : n'importe qui peut s'en servir, et pas toujours gentiment. Ces limites
// laissent le PC debout. Elles répondent « plus tard », jamais « non » : le téléphone garde la photo et la renvoie.

import { Refus } from '../http/erreurs.mjs';

/** Envois en même temps. Le téléphone principal a ses places à lui : les invités ne peuvent pas les occuper. */
const PLACES = { principal: 8, invite: 16 };
const ATTENTE_MAX = 200; // photos d'invités à valider
const ALBUM_MAX = { principal: 3000, invite: 2000 };

const plusTard = (message) => new Refus(503, message);

export class Affluence {
  #enRoute = { principal: 0, invite: 0 };

  /** Réserve une place le temps d'un envoi. */
  async pendant(role, envoyer) {
    if (this.#enRoute[role] >= PLACES[role]) {
      throw plusTard('Beaucoup de photos arrivent en même temps. La tienne partira dans un instant.');
    }
    this.#enRoute[role] += 1;
    try {
      return await envoyer();
    } finally {
      this.#enRoute[role] -= 1;
    }
  }

  /** @param {{photos: number, attente: number}} presentes combien sont déjà là */
  static verifierLaPlace(role, { photos, attente }) {
    if (photos >= ALBUM_MAX[role]) throw plusTard('L’album de la soirée est plein.');
    if (attente >= ATTENTE_MAX)
      throw plusTard('Trop de photos attendent déjà d’être validées. Réessaie plus tard.');
  }
}
