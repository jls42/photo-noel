// Décide quoi montrer ensuite. Aucune image ni minuterie ici : seulement l'ordre de passage.

/** Les photos nécessaires pour qu'une scène ait de l'allure. */
const MINIMUM = new Map([
  ['mur', 4],
  ['sapin', 3],
]);
const PHOTOS_ENTRE_SCENES = 6; // dans « un peu de tout »
const SOUS_VERRE = 3; // de ces photos, celle qui passe dans la boule à neige

export class Programme {
  #photos = []; // identifiants, de la plus ancienne à la plus récente
  #connues = null; // null tant que la première liste n'est pas lue
  #nouvelles = [];
  #boucle = null; // dernière photo du défilé normal : les nouvelles ne le décalent pas
  #seules = 0; // photos montrées une par une depuis la dernière grande scène
  #grande = 'sapin';

  actualiser(photos) {
    this.#photos = photos;
    const inconnues = this.#connues ? photos.filter((id) => !this.#connues.has(id)) : [];
    this.#nouvelles = [...this.#nouvelles, ...inconnues].filter((id) => photos.includes(id));
    this.#connues = new Set([...(this.#connues ?? []), ...photos]);
  }

  /** Combien de photos viennent d'arriver et n'ont pas encore été montrées. */
  get nouvelles() {
    return this.#nouvelles.length;
  }

  /** @returns {{scene: 'une' | 'globe' | 'mur' | 'sapin', id?: string, nouvelle?: boolean} | null} */
  suivant(affichage, actuelle = null) {
    if (this.#photos.length === 0) return null;
    if (this.nouvelles > 0) return { scene: 'une', id: this.#nouvelles.shift(), nouvelle: true };
    const grande = this.#grandeScene(affichage);
    if (grande) {
      this.#seules = 0;
      return { scene: grande };
    }
    this.#seules += 1;
    const sousVerre = affichage === 'globe' || (affichage === 'melange' && this.#seules === SOUS_VERRE);
    return { scene: sousVerre ? 'globe' : 'une', id: this.voisine(1, actuelle) };
  }

  /** La photo d'avant ou d'après dans le défilé. */
  voisine(pas, actuelle = null) {
    const n = this.#photos.length;
    if (n === 0) return null;
    const depart = this.#photos.indexOf(this.#boucle);
    let rang = (depart + pas + n) % n;
    // Ne pas remontrer tout de suite la photo qui vient de passer comme nouveauté.
    if (this.#photos.at(rang) === actuelle && n > 1) rang = (rang + pas + n) % n;
    this.#boucle = this.#photos.at(rang);
    return this.#boucle;
  }

  #grandeScene(affichage) {
    const possible = (scene) => this.#photos.length >= MINIMUM.get(scene);
    if (affichage !== 'melange') return MINIMUM.has(affichage) && possible(affichage) ? affichage : null;
    if (this.#seules < PHOTOS_ENTRE_SCENES) return null;
    const prochaine = this.#grande === 'sapin' ? 'mur' : 'sapin';
    if (!possible(prochaine)) return null;
    this.#grande = prochaine;
    return prochaine;
  }
}
