// Suit les visages d'une image à l'autre : chacun garde sa tenue, et les bonnets ne tremblent pas.

import { prendre } from '../../commun/prendre.mjs';

import { chercher, memeVisage, transposer } from '../../moteur/visages/candidats.mjs';
import { confirmer, poseDe } from '../../moteur/visages/confirmer.mjs';

const OUBLI = 350; // ms pendant lesquelles on garde un visage que le modèle vient de perdre
const REFUS = 700; // ms avant de relire un endroit où il n'y avait pas de visage

const melanger = (a, b, part) => a + (b - a) * part;

/** Grand mouvement : on suit tout de suite. Petit tremblement : on lisse. */
function lisser(avant, pose, maintenant) {
  const part = Math.min(1, 0.35 + (Math.hypot(avant.x - pose.x, avant.y - pose.y) / pose.taille) * 3);
  const virage = Math.atan2(Math.sin(pose.angle - avant.angle), Math.cos(pose.angle - avant.angle));
  const points = Object.entries(pose.points).map(([nom, point]) => [
    nom,
    point.map((valeur, i) => melanger(prendre(avant.points, nom).at(i), valeur, part)),
  ]);
  return {
    ...avant,
    x: melanger(avant.x, pose.x, part),
    y: melanger(avant.y, pose.y, part),
    taille: melanger(avant.taille, pose.taille, part),
    angle: avant.angle + virage * part,
    points: Object.fromEntries(points),
    // La teinte suit lentement : sinon elle clignoterait avec la lumière.
    peau: avant.peau && pose.peau ? avant.peau.map((v, i) => melanger(v, pose.peau.at(i), 0.08)) : pose.peau,
    vu: maintenant,
  };
}

export class Suivi {
  #detecteur;
  #suivis = [];
  #refuses = [];
  #prochaineCle = 0;

  constructor(detecteur) {
    this.#detecteur = detecteur;
  }

  /** @returns les visages de gauche à droite. `petite` est une copie réduite de `toile`. */
  actualiser(toile, petite, maintenant) {
    this.#refuses = this.#refuses.filter(({ jusqua }) => jusqua > maintenant);
    const restants = [...this.#suivis];
    const trouves = [];
    for (const brut of chercher(this.#detecteur, petite)) {
      const candidat = transposer(brut, toile.width / petite.width);
      const rang = restants.findIndex((suivi) => memeVisage(suivi, candidat));
      if (rang >= 0) {
        const [avant] = restants.splice(rang, 1);
        trouves.push(lisser(avant, poseDe(candidat, toile), maintenant));
      } else {
        this.#accueillir(candidat, trouves, { toile, maintenant });
      }
    }
    const perdus = restants.filter(({ vu }) => maintenant - vu < OUBLI);
    this.#suivis = [...trouves, ...perdus].sort((a, b) => a.x - b.x);
    return this.#suivis;
  }

  /** Seuls les nouveaux venus sont relus en gros plan : un visage suivi n'a plus rien à prouver. */
  #accueillir(candidat, trouves, { toile, maintenant }) {
    if (this.#refuses.some((endroit) => memeVisage(endroit, candidat))) return;
    const pose = confirmer(this.#detecteur, toile, candidat);
    if (!pose) {
      const { x, y, taille } = candidat;
      this.#refuses.push({ x, y, taille, jusqua: maintenant + REFUS });
    } else if (!trouves.some((autre) => memeVisage(autre, pose))) {
      trouves.push({ ...pose, cle: this.#prochaineCle++, vu: maintenant });
    }
  }
}
