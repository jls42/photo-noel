// La photo en cours de retouche, telle qu'on la voit sur le téléphone.

import { $, creerToile } from '../commun/dom.mjs';
import { composer } from '../moteur/composer.mjs';
import { margeUtile } from '../moteur/marge.mjs';

import { DUREE, eclairer, entourer } from './anneau.mjs';
import { ecouter, etat } from './etat.mjs';
import { reveler } from './revelation.mjs';

const toile = $('toile');
let dessinPrevu = false;
let revelation = null; // { coupee } : la toile est occupée, on redessinera à la fin

/** Au plus un dessin par image affichée, même si le doigt bouge plus vite. */
function dessiner() {
  if (revelation) revelation.coupee = true; // un geste ou un autre choix n'attend pas la fin des étincelles
  if (dessinPrevu || revelation || !etat.source) return;
  dessinPrevu = true;
  requestAnimationFrame(() => {
    dessinPrevu = false;
    if (!etat.source) return; // la photo est partie entre-temps
    const ctx = toile.getContext('2d');
    composer(ctx, etat.source, etat);
    entourer(ctx, etat);
  });
}

/** @param {'haut' | 'bas' | null} [partie] le bonnet ou l'écharpe seuls */
export function montrerAnneau(partie = null) {
  eclairer(partie);
  setTimeout(dessiner, DUREE + 50);
  dessiner();
}

/** Adapte la toile à la place que demandent les accessoires. */
function ajuster() {
  etat.marge = margeUtile(etat.source, etat);
  const { width } = etat.source;
  const height = etat.source.height + etat.marge;
  if (toile.width !== width || toile.height !== height) Object.assign(toile, { width, height });
}

function recadrer() {
  if (!etat.source) return;
  ajuster();
  dessiner();
}

/** Les gens sont découpés : on garde l'image d'avant, on prépare celle d'après, et l'une révèle l'autre. */
async function basculer() {
  const avant = creerToile(toile.width, toile.height);
  avant.getContext('2d').drawImage(toile, 0, 0);
  revelation = { coupee: false };
  try {
    ajuster();
    const apres = creerToile(toile.width, toile.height);
    composer(apres.getContext('2d'), etat.source, etat);
    const milieu = etat.poses.reduce((somme, { x }) => somme + x / etat.poses.length, 0);
    const centre = { x: milieu || toile.width / 2, y: toile.height / 2 };
    await reveler(toile, { avant, apres, centre }, revelation);
  } finally {
    revelation = null;
    dessiner();
  }
}

ecouter('scene', recadrer);
ecouter('depart', basculer);
ecouter('dessin', dessiner);
