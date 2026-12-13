// Le bouton « Voir le filtre en direct ». La caméra n'existe que sur la page sécurisée :
// ailleurs, le bouton y mène.

import { $ } from '../../commun/dom.mjs';

import { ecouter, etat } from '../etat.mjs';
import { accueillir, visible } from '../vues.mjs';
import { brancherAllume } from './allume.mjs';
import { cameraPossible } from './camera.mjs';
import { declencher, demarrerDirect, fermerDirect, resterEveille } from './direct.mjs';
import { brancherMinuteur } from './minuteur.mjs';

function ouvrir() {
  if (cameraPossible()) void demarrerDirect();
  else location.assign(`https://${location.hostname}:${etat.pc.direct}${location.pathname}?direct`);
}

/** « Refaire » rouvre ce qui a servi à prendre la photo. */
function refaire(evenement) {
  if (!etat.priseEnDirect) return;
  evenement.preventDefault();
  void demarrerDirect();
}

export function brancherDirect() {
  $('ouvrir-direct').addEventListener('click', ouvrir);
  $('direct-suivant').addEventListener('click', ouvrir);
  $('refaire').addEventListener('click', refaire);
  $('quitter-direct').addEventListener('click', () => accueillir());
  $('retourner').addEventListener('click', () => demarrerDirect({ retourner: true }));
  $('declencher').addEventListener('click', declencher);
  brancherMinuteur();
  brancherAllume();
  addEventListener('pointerdown', resterEveille);
  document.addEventListener('visibilitychange', () => document.hidden && visible('direct') && accueillir());
  // Quel que soit le chemin, quitter le direct éteint la caméra.
  ecouter('vue', (vue) => vue !== 'direct' && fermerDirect());
  ecouter('liaison', () => {
    $('ouvrir-direct').hidden = !cameraPossible() && !etat.pc.direct;
  });
  if (cameraPossible() && new URLSearchParams(location.search).has('direct')) void demarrerDirect();
}
