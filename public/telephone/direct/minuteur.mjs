// « 3, 2, 1 » avant la photo : le téléphone posé sur un support devient un photomaton.

import { $, pause } from '../../commun/dom.mjs';

const SECONDES = [3, 2, 1];

let actif = false;
let compte = 0; // change à chaque départ et à chaque abandon

export const minuteurActif = () => actif;

export function arreterCompte() {
  compte += 1;
  $('compte').hidden = true;
}

/** @returns {Promise<boolean>} faux si le compte à rebours a été interrompu */
export async function attendreZero() {
  if (!actif) return true;
  arreterCompte();
  const mien = compte;
  for await (const reste of SECONDES) {
    $('compte').textContent = String(reste);
    $('compte').hidden = false;
    await pause(1000);
    if (mien !== compte) return false;
  }
  arreterCompte();
  return true;
}

export function brancherMinuteur() {
  $('minuteur').addEventListener('click', () => {
    actif = !actif;
    $('minuteur').setAttribute('aria-pressed', String(actif));
    arreterCompte();
  });
}
