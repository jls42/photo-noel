// La barre de commandes : elle apparaît quand la souris bouge, puis s'efface.

import { $ } from '../commun/dom.mjs';

import { estVerrouille } from './verrou.mjs';

const DUREE = 4000;
let cacher;

export function montrerBarre() {
  if (estVerrouille()) return;
  $('barre').classList.add('visible');
  document.body.classList.remove('sans-souris');
  clearTimeout(cacher);
  cacher = setTimeout(() => {
    $('barre').classList.remove('visible');
    if (!$('scenes').hidden) document.body.classList.add('sans-souris');
  }, DUREE);
}

export function brancherBarre() {
  for (const evenement of ['pointermove', 'pointerdown', 'focusin'])
    addEventListener(evenement, montrerBarre);
}
