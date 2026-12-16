// Les commandes du PC. Chacune a son bouton dans la barre, et sa touche.

import { $ } from '../commun/dom.mjs';

import { brancherClavier } from './clavier.mjs';
import { aller, mettreSousVerre, montrer } from './defiler.mjs';
import { brancherAide, ouvrirAide } from './panneaux/aide.mjs';
import { ouvrirFin } from './panneaux/fin.mjs';
import { ouvrirReglages } from './panneaux/reglages.mjs';
import { basculerPause, suivrePause } from './pause.mjs';
import { basculerQR } from './relier/relier.mjs';
import { brancherRetrait, retirer } from './retrait.mjs';
import { basculerTele } from './tele.mjs';

function basculerPleinEcran() {
  const plein = document.fullscreenElement;
  const demande = plein ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  demande.catch(() => null);
}

/** Bouton, touche, action. Une commande de plus tient en une ligne. */
const COMMANDES = [
  ['b-qr', 'q', basculerQR],
  ['b-precedente', 'arrowleft', () => aller(-1)],
  ['b-pause', ' ', basculerPause],
  ['b-suivante', 'arrowright', () => aller(1)],
  ['b-mur', 'm', () => montrer('mur')],
  ['b-sapin', 's', () => montrer('sapin')],
  ['b-globe', 'b', mettreSousVerre],
  ['b-retirer', 'delete', retirer],
  ['b-reglages', 'r', ouvrirReglages],
  ['b-plein', 'f', basculerPleinEcran],
  ['b-tele', 't', basculerTele],
  ['b-fin', 'e', ouvrirFin],
  ['b-aide', 'a', ouvrirAide],
];

export function brancherCommandes() {
  for (const [bouton, , action] of COMMANDES) {
    $(bouton).addEventListener('click', ({ detail }) => {
      // Cliqué à la souris, il garderait la main : Espace, la pause, l'actionnerait de nouveau.
      if (detail > 0) $(bouton).blur();
      action();
    });
  }
  brancherClavier(new Map(COMMANDES.map(([, touche, action]) => [touche, action])));
  brancherRetrait();
  brancherAide();
  suivrePause();
}
