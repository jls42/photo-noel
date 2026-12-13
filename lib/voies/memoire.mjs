// Ce qui se garde d'un lancement à l'autre : la voie choisie, et le Wi-Fi que crée ce PC. Avec le même nom et le
// même mot de passe, les téléphones s'y relient tout seuls la fois suivante.

import crypto from 'node:crypto';
import path from 'node:path';

import { Coffre } from '../reglages/coffre.mjs';

const NOM = 'Photos de Noel'; // sans accent : certains téléphones les affichent mal
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'; // ni l, ni 1, ni o, ni 0 : il peut falloir le taper
const LONGUEUR = 10;

/** Passé ce délai, c'est une autre soirée : on ne rouvre pas un accès depuis Internet sans qu'on l'ait redemandé. */
const UNE_SOIREE = 12 * 3600 * 1000;

const nouvelleCle = () =>
  Array.from({ length: LONGUEUR }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');

const cleValable = (cle) =>
  typeof cle === 'string' && cle.length === LONGUEUR && [...cle].every((c) => ALPHABET.includes(c));

export class Memoire {
  #coffre;

  constructor(coffre, lu) {
    this.#coffre = coffre;
    this.voie = typeof lu.voie === 'string' ? lu.voie : 'commun';
    const recente = Date.now() - lu.choisieLe < UNE_SOIREE; // faux aussi quand la date manque
    if (this.voie === 'internet' && !recente) this.voie = 'commun';
    this.wifi = { nom: NOM, cle: cleValable(lu.cle) ? lu.cle : nouvelleCle() };
  }

  static async ouvrir(dossier) {
    const coffre = new Coffre(path.join(dossier, 'voie.json'));
    return new Memoire(coffre, (await coffre.lire()) ?? {});
  }

  async retenir(voie) {
    this.voie = voie;
    await this.#coffre.ecrire({ voie, choisieLe: Date.now(), cle: this.wifi.cle });
  }
}
