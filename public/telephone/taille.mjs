// « Réduire » et « Agrandir » : la même chose qu'avec deux doigts, pour qui ne connaît pas le geste.

import { $ } from '../commun/dom.mjs';

import { partieDesignee } from './anneau.mjs';
import { changer, etat } from './etat.mjs';
import { redimensionner } from './redimensionner.mjs';
import { montrerAnneau } from './toile.mjs';

const PAS = 1.15; // trois appuis font une fois et demie

function changerLaTaille(facteur) {
  const { source, choisie: pose, objetChoisi: objet } = etat;
  const partie = objet ? null : partieDesignee();
  redimensionner({ objet, pose, partie }, facteur, Math.max(source.width, source.height));
  changer({}, 'scene');
  montrerAnneau(partie);
}

export function brancherTaille() {
  $('reduire').addEventListener('click', () => changerLaTaille(1 / PAS));
  $('agrandir').addEventListener('click', () => changerLaTaille(PAS));
}
