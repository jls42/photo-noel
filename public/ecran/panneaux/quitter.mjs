// Arrête le programme du PC, puis ferme la fenêtre.

import { $ } from '../../commun/dom.mjs';

import { arreterLeSuivi } from '../liste.mjs';
import { agir } from '../pc.mjs';
import { direAdieu } from '../vues.mjs';

export async function quitter() {
  arreterLeSuivi();
  await agir('quitter').catch(() => null);
  $('fin').close();
  direAdieu();
  // Accepté dans la fenêtre qu'ouvre l'icône du bureau. Dans un onglet ordinaire, l'adieu reste affiché.
  window.close();
}
