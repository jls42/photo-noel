// Le logo de la soirée, en haut de l'écran tant qu'aucune photo n'est montrée. Ensuite, il est sur les photos.

import { $ } from '../commun/dom.mjs';

import { ecouter, etat } from './etat.mjs';

function actualiser() {
  const { logo } = etat.reglages;
  $('logo').hidden = !logo || !$('scenes').hidden;
  if (logo && $('logo').dataset.marque !== logo) {
    $('logo').dataset.marque = logo;
    $('logo').src = `/api/ecran/logo?v=${logo}`;
  }
}

export function brancherLogo() {
  for (const evenement of ['liste', 'vue', 'reglages']) ecouter(evenement, actualiser);
}
