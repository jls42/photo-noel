// « Sans père Noël », dès l'accueil : on voit où on en est avant que la soirée commence, et un appui suffit.

import { $ } from '../../commun/dom.mjs';

import { ecouter, etat } from '../etat.mjs';
import { regler } from '../regler.mjs';

let enCours = false; // la liste, relue chaque seconde, ne doit pas faire revenir la case en arrière

function montrer() {
  if (!enCours) $('sans-pere-noel').checked = Boolean(etat.reglages.sansPereNoel);
}

async function changer() {
  enCours = true;
  await regler('sansPereNoel', $('sans-pere-noel').checked);
  enCours = false;
  montrer(); // en panne, la case redit ce qui vaut vraiment
}

export function brancherPereNoel() {
  $('sans-pere-noel').addEventListener('change', changer);
  for (const evenement of ['liste', 'reglages']) ecouter(evenement, montrer);
}
