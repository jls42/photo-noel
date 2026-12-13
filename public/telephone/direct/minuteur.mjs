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

/** Faux si un autre compte a commencé, ou si celui-ci a été arrêté. */
async function compter([reste, ...suite], mien) {
  if (reste === undefined) return true;
  $('compte').textContent = String(reste);
  $('compte').hidden = false;
  await pause(1000);
  return mien === compte && compter(suite, mien);
}

/** @returns {Promise<boolean>} faux si le compte à rebours a été interrompu */
export async function attendreZero() {
  if (!actif) return true;
  arreterCompte();
  const auBout = await compter(SECONDES, compte);
  if (auBout) arreterCompte();
  return auBout;
}

export function brancherMinuteur() {
  $('minuteur').addEventListener('click', () => {
    actif = !actif;
    $('minuteur').setAttribute('aria-pressed', String(actif));
    arreterCompte();
  });
}
