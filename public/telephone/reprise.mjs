// Quitter la retouche par « Retour » ne perd pas la photo : l'accueil propose de la reprendre.

import { $ } from '../commun/dom.mjs';

import { changer, ecouter, etat } from './etat.mjs';
import { montrer } from './vues.mjs';

function reprendre() {
  montrer('retouche');
  changer({}, 'scene', 'choix');
}

export function brancherReprise() {
  const proposer = () => {
    $('reprendre').hidden = !etat.enRetouche;
  };
  ecouter('vue', proposer);
  ecouter('choix', proposer); // la photo a pu finir de s'ouvrir après « Retour »
  $('reprendre').addEventListener('click', reprendre);
}
