// Par où passent les téléphones : un Wi-Fi commun, celui que crée ce PC, ou Internet.
//
// Le programme n'ouvre rien lui-même : il demande au gardien, qui lui raconte la suite. Une seule voie à la fois,
// et le Wi-Fi commun reste toujours possible : c'est là qu'on retombe quand une autre échoue.

import { Refus } from '../http/erreurs.mjs';
import { pourquoi } from './raisons.mjs';

const COMMUN = { voie: 'commun', etat: 'ouverte' };

export class Voies {
  #gardien;
  #memoire;
  #journal;
  #actuelle = COMMUN;

  /**
   * @param {object} options
   * @param {{demander: (demande: object) => void} | null} options.gardien null quand le programme tourne seul
   * @param {import('./memoire.mjs').Memoire} options.memoire
   */
  constructor({ gardien, memoire, journal }) {
    this.#gardien = gardien;
    this.#memoire = memoire;
    this.#journal = journal;
  }

  /** @returns {{voie: string, etat: 'attente' | 'ouverte' | 'coupee', adresse?: string, message?: string}} */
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

  async choisir(voie) {
    if (!this.possibles.includes(voie)) throw new Refus(400, 'Cette façon de se relier n’existe pas.');
    // D'abord changer, ensuite écrire : une nouvelle en retard de l'ancienne voie est alors déjà sans effet.
    this.#passerA(voie);
    await this.#memoire.retenir(voie);
  }

  /** Une nouvelle du gardien. Elle peut arriver en retard, après un changement d'avis. */
  recevoir({ voie, etat, adresse, raison }) {
    if (voie !== this.#actuelle.voie) return;
    this.#journal(`${voie} : ${[etat, adresse, raison].filter(Boolean).join(' ')}`);
    if (etat === 'echec') this.#actuelle = { ...COMMUN, message: pourquoi(voie, raison) };
    else if (raison) this.#actuelle = { voie, etat, message: pourquoi(voie, raison, { encore: true }) };
    else this.#actuelle = { voie, etat, adresse };
  }

  /** Une seule voie à la fois. Même pour le Wi-Fi commun, on le dit au gardien : rien ne reste ouvert en douce. */
  #passerA(voie) {
    const commun = voie === 'commun';
    this.#actuelle = commun ? COMMUN : { voie, etat: 'attente' };
    const acces = voie === 'borne' ? this.#memoire.wifi : {};
    this.#gardien?.demander(commun ? { service: 'fermer-voie' } : { service: 'ouvrir-voie', voie, ...acces });
  }
}
