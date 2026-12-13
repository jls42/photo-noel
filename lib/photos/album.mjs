// Les photos de la soirée : celles de l'écran, et celles des invités qui attendent un accord.
//
// Ce qui touche aux deux dossiers passe ici, une opération à la fois. Sans cela, une photo retirée
// pendant qu'on l'accepte ne serait trouvée dans aucun des deux, puis s'afficherait quand même.

export class Album {
  #precedente = Promise.resolve();

  /** @param {{ecran: DossierPhotos, attente: DossierPhotos}} dossiers */
  constructor({ ecran, attente }) {
    this.ecran = ecran;
    this.attente = attente;
  }

  /** La photo d'un invité passe à l'écran. */
  accepter(id) {
    return this.#aSonTour(() => this.attente.confier(id, this.ecran));
  }

  /** @returns {Promise<boolean>} faux si la photo n'est dans aucun dossier : elle n'existe plus */
  retirer(id) {
    return this.#aSonTour(async () => (await this.ecran.retirer(id)) || this.attente.retirer(id));
  }

  /** @returns {string | null} la photo reçue pour cette clé d'envoi, où qu'elle soit */
  trouverEnvoi(cle) {
    const { ecran, attente } = this;
    return (ecran.inventaire.trouverEnvoi(cle) ?? attente.inventaire.trouverEnvoi(cle))?.id ?? null;
  }

  /** @returns {Promise<boolean>} faux si aucune photo n'est arrivée avec cette clé */
  retirerEnvoi(cle) {
    return this.#aSonTour(async () => {
      const id = this.trouverEnvoi(cle);
      return id !== null && ((await this.ecran.retirer(id)) || this.attente.retirer(id));
    });
  }

  /** Personne n'a validé ces photos d'invités : elles n'ont pas à rester. @returns {Promise<number>} ce qui reste */
  effacerAttente() {
    return this.#aSonTour(() => this.attente.vider());
  }

  /** @returns {Promise<number>} ce qui reste encore dans les deux dossiers */
  toutEffacer() {
    return this.#aSonTour(async () => (await this.attente.vider()) + (await this.ecran.vider()));
  }

  #aSonTour(operation) {
    const tour = this.#precedente.then(operation);
    this.#precedente = tour.catch(() => {});
    return tour;
  }
}
