// Effacer demande deux appuis. Le second ne compte qu'après un court instant : un double-clic ou un
// doigt nerveux n'efface rien.

export class Confirmation {
  #tropTot;
  #tropTard;
  #demandee = -Infinity;

  /** @param {{tropTot?: number, tropTard?: number}} delais en millisecondes après le premier appui */
  constructor({ tropTot = 800, tropTard = 4500 } = {}) {
    this.#tropTot = tropTot;
    this.#tropTard = tropTard;
  }

  /** @returns {'demander' | 'attendre' | 'agir'} ce que cet appui doit provoquer */
  appuyer(maintenant = performance.now()) {
    const ecoule = maintenant - this.#demandee;
    if (ecoule < this.#tropTot) return 'attendre';
    if (ecoule < this.#tropTard) {
      this.annuler();
      return 'agir';
    }
    this.#demandee = maintenant;
    return 'demander';
  }

  /** Vrai entre les deux appuis : c'est le moment d'afficher la question. */
  get enCours() {
    return performance.now() - this.#demandee < this.#tropTard;
  }

  annuler() {
    this.#demandee = -Infinity;
  }
}
