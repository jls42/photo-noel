// Les photos d'invités que personne n'a validées. « Garder les photos » ne les garde pas à l'écran, et leur
// dossier est à part : il faut proposer de les effacer.

import { Confirmation } from '../../commun/confirmation.mjs';
import { $ } from '../../commun/dom.mjs';
import { accorder } from '../../commun/texte.mjs';

import { etat } from '../etat.mjs';
import { relire } from '../liste.mjs';
import { agir } from '../pc.mjs';

const confirmation = new Confirmation({ tropTot: 1000, tropTard: Infinity });

export function montrerAttente() {
  confirmation.annuler();
  $('fin-attente').hidden = etat.enAttente === 0;
  $('fin-attente').textContent = `Effacer ${accorder(etat.enAttente, 'photo')} d'invités en attente`;
}

async function effacer() {
  const suite = confirmation.appuyer();
  if (suite === 'demander') $('fin-attente').textContent = 'Appuie encore pour les effacer';
  if (suite !== 'agir') return;
  await agir('effacer-attente').catch(() => null);
  await relire();
  montrerAttente();
}

export const brancherAttente = () => $('fin-attente').addEventListener('click', effacer);
