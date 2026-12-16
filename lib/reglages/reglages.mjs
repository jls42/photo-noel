// Les réglages et les codes secrets, gardés d'un lancement à l'autre. La page du téléphone survit
// ainsi à un redémarrage du programme.

import path from 'node:path';

import { feteDe } from '../../public/commun/fetes.mjs';
import { codeValable, memeTexte, nouveauCode } from '../acces.mjs';
import { Refus } from '../http/erreurs.mjs';
import { Coffre } from './coffre.mjs';
import { completer, valeurPermise } from './schema.mjs';

const garderOuCreer = (code) => (codeValable(code) ? code : nouveauCode());

/** « Joyeux Noël » devient « Bonne année ». Un mot choisi par quelqu'un, lui, reste. */
const souhaitPour = (nouvelle, { fete, message }) =>
  message === feteDe(fete).souhait ? feteDe(nouvelle).souhait : message;

export class Reglages {
  #coffre;
  #codes;

  /** @param {object} lus contenu du fichier, éventuellement vide ou abîmé */
  constructor(coffre, lus) {
    this.#coffre = coffre;
    this.#codes = { principal: garderOuCreer(lus.code), invite: garderOuCreer(lus.codeInvite) };
    this.valeurs = completer(lus.valeurs);
  }

  static async ouvrir(dossier) {
    const coffre = new Coffre(path.join(dossier, 'reglages.json'));
    return new Reglages(coffre, (await coffre.lire()) ?? {});
  }

  get code() {
    return this.#codes.principal;
  }

  get codeInvite() {
    return this.#codes.invite;
  }

  /**
   * « principal », « invite », « exclu » pour un invité quand le réglage est coupé, ou null si ce code ne vaut
   * plus rien.
   */
  role(code) {
    if (memeTexte(code, this.#codes.principal)) return 'principal';
    if (!memeTexte(code, this.#codes.invite)) return null;
    return this.valeurs.invites ? 'invite' : 'exclu';
  }

  async modifier(cle, valeur) {
    if (!valeurPermise(cle, valeur)) throw new Refus(400, 'Réglage inconnu ou valeur refusée.');
    if (cle === 'fete') this.valeurs.message = souhaitPour(valeur, this.valeurs);
    this.valeurs[cle] = valeur;
    await this.garder();
  }

  /** Les anciens liens cessent aussitôt de fonctionner. */
  async changerCodes() {
    this.#codes = { principal: nouveauCode(), invite: nouveauCode() };
    await this.garder();
  }

  /**
   * À faire une première fois quand le port est obtenu, pas avant : icône cliquée deux fois au tout premier lancement, le
   * programme de trop aurait remplacé sur le disque les codes que l'autre affiche déjà.
   */
  garder() {
    const { principal: code, invite: codeInvite } = this.#codes;
    return this.#coffre.ecrire({ code, codeInvite, valeurs: this.valeurs });
  }
}
