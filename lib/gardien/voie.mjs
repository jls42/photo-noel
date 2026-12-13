// Une voie ouverte par un programme extérieur, Wi-Fi ou tunnel : on suit ce qu'il raconte, et on le relance quand il
// renonce, de moins en moins souvent.

import { Commande } from './commande.mjs';
import { surveiller } from './patience.mjs';

/** L'outil n'est pas sur ce PC. Le second vient de setpriv, quand c'est lui qui devait le lancer. */
const INTROUVABLE = new Set(['ENOENT', 'code 127']);
/** Restée ouverte ce temps-là, elle a de nouveau droit à tous ses essais. Retombée aussitôt, non : on tournerait en rond. */
const STABLE = 60_000;

export class Voie {
  #recette;
  #dire;
  #lancer;
  #commande = null;
  #prochain;
  #cesser = () => {}; // arrête de compter son silence
  #essais = 0;
  #depuis = Infinity; // l'heure de son ouverture
  #raison;
  #insistante;
  #fermee = false;

  /**
   * @param {object} recette
   * @param {string} recette.programme
   * @param {string[]} recette.parametres
   * @param {object} [recette.env]
   * @param {() => (ligne: string) => object | null} recette.lecteur en donne un neuf à chaque lancement. Il rend une
   *   nouvelle `{ etat, adresse }`, la `{ raison }` d'un échec à venir, ou `{ raison, finie: true }` pour l'arrêter
   * @param {number[]} recette.pauses entre deux essais, en millisecondes
   * @param {number} recette.patience sans nouvelle passé ce délai, l'essai est perdu
   * @param {string} recette.raison celle d'un échec qui n'en dit pas plus
   * @param {boolean} [recette.insistante] réessaie même quand elle ne s'est encore jamais ouverte
   * @param {(nouvelle: object) => void} dire
   * @param {(...details: any[]) => {arreter: () => void}} [lancer]
   */
  constructor(recette, dire, lancer = (...details) => new Commande(...details)) {
    this.#recette = recette;
    this.#insistante = Boolean(recette.insistante);
    this.#dire = dire;
    this.#lancer = lancer;
    this.#ouvrir();
  }

  arreter() {
    this.#fermee = true;
    clearTimeout(this.#prochain);
    this.#cesser();
    this.#commande.arreter();
  }

  #ouvrir() {
    const { programme, parametres, env, lecteur, patience, raison } = this.#recette;
    const lire = lecteur();
    this.#raison = raison;
    this.#commande = this.#lancer(programme, parametres, {
      env,
      surLigne: (ligne) => this.#noter(lire(ligne)),
      surFin: (fin) => this.#poursuivre(fin),
    });
    // Muette, on l'arrête : c'est sa fin qui déclenche la suite.
    this.#cesser = surveiller(patience, () => this.#commande.arreter());
  }

  #noter(nouvelle) {
    if (!nouvelle || this.#fermee) return;
    this.#raison = nouvelle.raison ?? this.#raison;
    if (nouvelle.finie) this.#commande.arreter();
    if (!nouvelle.etat) return;
    if (nouvelle.etat === 'ouverte') {
      this.#cesser();
      this.#depuis = Date.now();
      this.#insistante = true; // elle a marché : si elle se coupe, elle peut remarcher
    }
    this.#dire(nouvelle);
  }

  #poursuivre(fin) {
    this.#cesser();
    if (this.#fermee) return;
    if (Date.now() - this.#depuis > STABLE) this.#essais = 0;
    this.#depuis = Infinity;
    const { pauses } = this.#recette;
    const introuvable = INTROUVABLE.has(fin);
    if (introuvable || !this.#insistante || this.#essais >= pauses.length) {
      this.#dire({ etat: 'echec', raison: introuvable ? 'ENOENT' : this.#raison });
      return;
    }
    this.#dire({ etat: 'attente', raison: this.#raison });
    this.#prochain = setTimeout(() => this.#ouvrir(), pauses[this.#essais]);
    this.#essais += 1;
  }
}
