// Le titre et les couleurs de la page suivent la fête choisie sur le PC.

import { $ } from '../commun/dom.mjs';
import { habiller } from '../commun/fetes.mjs';

import { ecouter, etat } from './etat.mjs';

export const brancherFete = () =>
  ecouter('liaison', () => {
    $('titre-accueil').textContent = habiller(etat.pc.fete).une;
  });
