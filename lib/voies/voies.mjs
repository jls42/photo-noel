// Par où passent les téléphones : un Wi-Fi commun, celui que crée ce PC, ou Internet.
//
// Le programme n'ouvre rien lui-même : il demande au gardien, qui lui raconte la suite. Une seule voie à la fois,
// et c'est au Wi-Fi commun qu'on retombe quand une autre échoue.
//
// Les deux voies Wi-Fi demandent que le pare-feu laisse entrer les téléphones. Sans cet accord, elles sont « interdites » :
// l'écran propose de le demander, et ne montre pas un code qui ne mènerait nulle part.

import { Refus } from '../http/erreurs.mjs';
import { apresNouvelle, apresRefus, commun, viser } from './etats.mjs';

const OUVERT = { ouvert: true, autre: '' };

export class Voies {
  #gardien;
  #memoire;
  #journal;
  #actuelle;

  /**
   * @param {object} options
   * @param {{demander: (demande: object) => void} | null} options.gardien null quand le programme tourne seul
   * @param {import('./memoire.mjs').Memoire} options.memoire
   * @param {{ouvert: boolean, autre: string}} [options.reseau] ce que le gardien sait du pare-feu
   */
  constructor({ gardien, memoire, journal, reseau = OUVERT }) {
    this.#gardien = gardien;
    this.#memoire = memoire;
    this.#journal = journal;
    this.reseau = reseau;
    this.#actuelle = commun(reseau);
  }

  /** @returns {import('./etats.mjs').Etat} */
  get actuelle() {
    return this.#actuelle;
  }

  get possibles() {
    return this.#gardien ? ['commun', 'borne', 'internet'] : ['commun'];
  }

  /** Le nom et le mot de passe du Wi-Fi que crée ce PC, ou null s'il n'est pas ouvert. */
  get wifi() {
    return this.#actuelle.voie === 'borne' ? this.#memoire.wifi : null;
  }

  /**
   * Au démarrage : la voie de la dernière fois, sans rien redemander.
   * @param {string} [enCours] celle que le gardien tient encore ouverte, après un plantage en pleine soirée
   */
  reprendre(enCours = this.#memoire.voie) {
    this.#passerA(this.possibles.includes(enCours) ? enCours : 'commun');
  }

  /** @param {boolean} [accord] la personne veut bien que Windows lui demande d'ouvrir le pare-feu à cette voie */
  async choisir(voie, accord = false) {
    if (!this.possibles.includes(voie)) throw new Refus(400, 'Cette façon de se relier n’existe pas.');
    // D'abord changer, ensuite écrire : une nouvelle en retard de l'ancienne voie est alors déjà sans effet.
    this.#passerA(voie, accord);
    await this.#memoire.retenir(voie);
  }

  /** Une nouvelle du gardien. Elle peut arriver en retard, après un changement d'avis. */
  recevoir(nouvelle) {
    const { voie, etat, adresse, raison } = nouvelle;
    if (etat !== 'refus' && voie !== this.#actuelle.voie) return;
    this.#journal([voie ?? 'pare-feu', ':', etat, adresse, raison].filter(Boolean).join(' '));
    this.#actuelle = etat === 'refus' ? apresRefus(this.#actuelle) : apresNouvelle(nouvelle, this.reseau);
  }

  #passerA(voie, accord = false) {
    const { etat, demandes } = viser(voie, { reseau: this.reseau, acces: this.#memoire.wifi, accord });
    this.#actuelle = etat;
    for (const demande of demandes) this.#gardien?.demander(demande);
  }
}
