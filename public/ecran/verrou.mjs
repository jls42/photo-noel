// Bloque les commandes du PC quand il reste à portée de tout le monde. Ce n'est pas une serrure :
// juste de quoi éviter qu'un coude sur le clavier n'efface une photo.

import { $ } from '../commun/dom.mjs';

import { annoncer } from './annonce.mjs';

const TOUCHE = 'v';
const APPUI = 2500;
const BLOQUEES = 'Commandes bloquées. Maintiens la touche V pour les rendre.';

let verrouille = false;
let appui = null;

export const estVerrouille = () => verrouille;

function basculer() {
  verrouille = !verrouille;
  appui = null;
  $('barre').classList.remove('visible');
  annoncer(verrouille ? BLOQUEES : 'Commandes rendues.');
}

function auClavier({ key, repeat }) {
  if (repeat) return;
  if (key.toLowerCase() === TOUCHE) appui ??= setTimeout(basculer, APPUI);
  else expliquer();
}

/** Un clic ou une touche sans effet, ce serait une panne pour qui n'a pas posé le verrou. */
function expliquer() {
  if (verrouille) annoncer(BLOQUEES);
}

export function brancherVerrou() {
  addEventListener('keydown', auClavier);
  addEventListener('pointerdown', expliquer);
  addEventListener('keyup', ({ key }) => {
    if (key.toLowerCase() !== TOUCHE) return;
    clearTimeout(appui);
    appui = null;
  });
}
