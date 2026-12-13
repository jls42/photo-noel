// « Réduire » et « Agrandir » : la même chose qu'avec deux doigts, pour qui ne connaît pas le geste.

import { $ } from '../commun/dom.mjs';
import { calquesPortes } from '../moteur/tenues/assortir.mjs';
import { PARTIES } from '../moteur/tenues/trouver.mjs';

import { partieDesignee } from './anneau.mjs';
import { changer, etat } from './etat.mjs';
import { redimensionner } from './redimensionner.mjs';
import { montrerAnneau } from './toile.mjs';

const PAS = 1.15; // trois appuis font une fois et demie

/** Le bonnet ou l'écharpe que le doigt a désignés, si la personne en porte encore. Sinon, toute sa tenue. */
function partieVisee(pose) {
  const partie = partieDesignee();
  return calquesPortes(pose.tenue, etat).some(({ calque }) => PARTIES[calque.pose] === partie)
    ? partie
    : null;
}

function changerLaTaille(facteur) {
  const { source, choisie: pose, objetChoisi: objet } = etat;
  const partie = objet ? null : partieVisee(pose);
  redimensionner({ objet, pose, partie }, facteur, Math.max(source.width, source.height));
  changer({}, 'scene');
  montrerAnneau(partie);
}

export function brancherTaille() {
  $('reduire').addEventListener('click', () => changerLaTaille(1 / PAS));
  $('agrandir').addEventListener('click', () => changerLaTaille(PAS));
}
