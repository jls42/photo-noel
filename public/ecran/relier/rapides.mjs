// Ce qui se choisit à chaque fête, dès l'accueil : on voit où on en est avant de commencer, et un appui suffit. Les mêmes
// réglages restent dans le panneau, pour en changer pendant la soirée.

import { $, creer } from '../../commun/dom.mjs';
import { FETES, feteDe } from '../../commun/fetes.mjs';
import { prendre } from '../../commun/prendre.mjs';

import { ecouter, etat } from '../etat.mjs';
import { regler } from '../regler.mjs';

const CASES = new Map([
  ['sans-pere-noel', 'sansPereNoel'],
  ['sans-alcool', 'sansAlcool'],
  ['photos-des-invites', 'invites'],
]);

let enCours = false; // la liste, relue chaque seconde, ne doit pas faire revenir une case en arrière

function montrer() {
  if (enCours) return;
  const choisie = feteDe(etat.reglages.fete);
  for (const bouton of $('fetes').children)
    bouton.setAttribute('aria-pressed', String(feteDe(bouton.dataset.choix) === choisie));
  for (const [id, cle] of CASES) $(id).checked = Boolean(prendre(etat.reglages, cle));
}

async function changer(cle, valeur) {
  enCours = true;
  await regler(cle, valeur);
  enCours = false;
  montrer(); // en panne, tout redit ce qui vaut vraiment
}

function boutonDe([id, { nom }]) {
  const bouton = creer('button', { type: 'button', textContent: nom });
  bouton.dataset.choix = id;
  bouton.addEventListener('click', () => changer('fete', id));
  return bouton;
}

export function brancherRapides() {
  $('fetes').replaceChildren(...Object.entries(FETES).map(boutonDe));
  for (const [id, cle] of CASES) $(id).addEventListener('change', () => changer(cle, $(id).checked));
  for (const evenement of ['liste', 'reglages']) ecouter(evenement, montrer);
  montrer();
}
