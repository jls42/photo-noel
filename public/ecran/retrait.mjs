// Retirer la photo affichée. Deux appuis, sur la même photo : on n'en efface pas une en s'appuyant sur le
// clavier, ni une autre parce que l'écran vient de changer.

import { Confirmation } from '../commun/confirmation.mjs';
import { $ } from '../commun/dom.mjs';

import { annoncer } from './annonce.mjs';
import { montrerBarre } from './barre.mjs';
import { ecouter } from './etat.mjs';
import { relire } from './liste.mjs';
import { agir } from './pc.mjs';
import { regie } from './regie.mjs';

const DELAI = 4000;

const confirmation = new Confirmation({ tropTot: 600, tropTard: DELAI });
let visee = null; // la photo que le premier appui a désignée
let retour;

const ecrire = (texte) => {
  $('b-retirer').firstChild.textContent = texte;
};

function annuler() {
  visee = null;
  regie.figeeJusqua = 0;
  confirmation.annuler();
  clearTimeout(retour);
  ecrire('Retirer la photo ');
  $('b-retirer').classList.remove('danger');
}

function demander(id) {
  visee = id;
  // Même une nouvelle photo attend : celle-ci doit rester à l'écran entre les deux appuis.
  regie.figeeJusqua = performance.now() + DELAI;
  ecrire('Encore une fois pour effacer ');
  $('b-retirer').classList.add('danger');
  retour = setTimeout(annuler, DELAI);
  montrerBarre();
}

export async function retirer() {
  const id = regie.plan?.id;
  if (!id) {
    annoncer('Pour retirer une photo, affiche-la d’abord en grand avec ← ou →.');
    return;
  }
  const suite = confirmation.appuyer();
  if (suite === 'demander') demander(id);
  if (suite !== 'agir') return;
  annuler();
  await agir(`photos/${id}`, { method: 'DELETE' }).catch(() => null);
  await relire();
}

/** La photo visée a quitté l'écran, par une flèche ou parce qu'elle a été retirée ailleurs. */
export const brancherRetrait = () => ecouter('plan', (plan) => plan?.id !== visee && annuler());
