// « Sans père Noël », dès l'accueil : on voit où on en est avant que la soirée commence, et un appui suffit.

import { $ } from '/commun/dom.mjs';

import { ecouter, etat, prevenir } from '../etat.mjs';
import { agir } from '../pc.mjs';

let enCours = false; // la liste, relue chaque seconde, ne doit pas faire revenir la case en arrière

function montrer() {
  if (!enCours) $('sans-pere-noel').checked = Boolean(etat.reglages.sansPereNoel);
}

async function changer() {
  enCours = true;
  const corps = { cle: 'sansPereNoel', valeur: $('sans-pere-noel').checked };
  const valeurs = await agir('reglages', { corps }).catch(() => ({ erreur: true }));
  enCours = false;
  if (!valeurs.erreur) {
    etat.reglages = valeurs;
    prevenir('reglages');
  }
  montrer(); // en panne, la case redit ce qui vaut vraiment
}

export function brancherPereNoel() {
  $('sans-pere-noel').addEventListener('change', changer);
  for (const evenement of ['liste', 'reglages']) ecouter(evenement, montrer);
}
