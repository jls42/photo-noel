// Adapte la page à ce que le PC permet à ce téléphone.

import { $ } from '../commun/dom.mjs';

import { ecouter, etat } from './etat.mjs';

/** @returns {boolean} vrai pour le téléphone de la personne qui anime */
const estPrincipal = () => etat.pc.role === 'principal';

/**
 * Garder une photo dans le téléphone est un réglage de la soirée. Mais si le PC ne répond plus, la
 * personne qui anime peut toujours la mettre à l'abri.
 */
export const peutGarder = ({ sansReponse = false } = {}) =>
  Boolean(etat.pc.souvenir) || (sansReponse && estPrincipal());

function adapter() {
  const { galerie, souvenir } = etat.pc;
  $('choisir').hidden = !galerie;
  document.body.classList.toggle('souvenir-permis', Boolean(souvenir));
}

export const brancherPermissions = () => ecouter('liaison', adapter);
