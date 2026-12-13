// Enchaîne les scènes : quand changer, et quoi montrer.

import { $ } from '../commun/dom.mjs';

import { ecouter, etat, prevenir } from './etat.mjs';
import { Programme } from './programme.mjs';
import { effacerDesScenes, montrerScene } from './scenes/scenes.mjs';

const DUREE_NOUVELLE = 12_000;
const DUREE_GRANDE_SCENE = 25_000;
const DUREE_GLOBE = 12_000; // le temps que la neige retombe
const MINIMUM = 2500; // une nouvelle photo n'en chasse pas une autre plus vite que ça

export const regie = {
  programme: new Programme(),
  plan: null, // ce qui est à l'écran : { scene, id, nouvelle }
  enPause: false,
  depuis: 0,
  echeance: 0,
  figeeJusqua: 0, // rien ne change de soi-même avant ce moment
  occupee: false,
};

function duree({ scene, id, nouvelle }) {
  if (!id) return DUREE_GRANDE_SCENE;
  const minimum = Math.max(nouvelle ? DUREE_NOUVELLE : 0, scene === 'globe' ? DUREE_GLOBE : 0);
  return Math.max(minimum, Number(etat.reglages.duree) * 1000);
}

/** Montre un plan. S'il échoue (photo abîmée, ou retirée entre-temps), le prochain tic passera à la suite. */
export async function jouer(plan) {
  if (!plan || regie.occupee) return;
  regie.occupee = true;
  try {
    await montrerScene(plan);
    const depuis = performance.now();
    Object.assign(regie, { plan, depuis, echeance: depuis + duree(plan) });
    prevenir('plan', plan);
    if (plan.id && !etat.photos.has(plan.id)) retirer(plan.id);
  } catch {
    regie.echeance = 0;
  } finally {
    regie.occupee = false;
  }
}

function tic() {
  if (regie.enPause || regie.occupee || $('scenes').hidden) return;
  const maintenant = performance.now();
  if (maintenant < regie.figeeJusqua) return;
  const presse = regie.programme.nouvelles > 0 && maintenant > regie.depuis + MINIMUM;
  if (presse || maintenant > regie.echeance) {
    void jouer(regie.programme.suivant(etat.reglages.affichage, regie.plan?.id));
  }
}

function retirer(id) {
  const enGrand = regie.plan?.id === id;
  effacerDesScenes(id, enGrand);
  if (!enGrand) return;
  Object.assign(regie, { plan: null, echeance: 0 });
  prevenir('plan', null);
}

export function brancherRegie() {
  ecouter('liste', () => regie.programme.actualiser([...etat.photos.keys()]));
  ecouter('retiree', retirer);
  // Le nouveau choix se voit tout de suite.
  ecouter('reglages', () => Object.assign(regie, { echeance: 0 }));
  setInterval(tic, 250);
}
