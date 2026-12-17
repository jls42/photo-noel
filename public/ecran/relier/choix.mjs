// Les boutons qui choisissent la voie. Sans gardien, il n'y en a qu'une : rien à choisir.

import { Confirmation } from '../../commun/confirmation.mjs';
import { $, creer } from '../../commun/dom.mjs';

import { etat } from '../etat.mjs';
import { auDepart } from './sans-code.mjs';
import { VOIES } from './voies.mjs';

const RESCANNER = 'Les téléphones déjà reliés devront scanner un nouveau code. Appuie encore pour changer.';
const confirmation = new Confirmation();
let actuelle = 'commun';

export const voieChoisie = () => actuelle;

/** Ce qu'il faut afficher entre les deux appuis, ou undefined. */
export const avertissement = () => (confirmation.enCours ? RESCANNER : undefined);

/** Quitter le Wi-Fi ou le tunnel de ce PC coupe les téléphones qui y sont : un appui malheureux ne suffit pas. */
function accorde(voie) {
  if (voie === actuelle) return false;
  if (actuelle === 'commun' || etat.visites === 0) return true;
  return confirmation.appuyer() === 'agir';
}

function bouton(voie, choisir) {
  const element = creer('button', { type: 'button', textContent: VOIES.get(voie).bouton });
  element.dataset.voie = voie;
  element.addEventListener('click', () => choisir(accorde(voie) ? voie : null));
  return element;
}

/**
 * Rien n'est encore choisi ? Deux gros boutons le demandent déjà, à la place du code.
 *
 * @param {{possibles: string[], voie: string, etat: string}} adresse ce que dit le PC
 * @param {(voie: string | null) => void} choisir reçoit la voie voulue, ou null s'il faut seulement réafficher
 */
export function montrerChoix(adresse, choisir) {
  const { possibles, voie } = adresse;
  actuelle = voie;
  const choix = $('voies');
  choix.hidden = possibles.length < 2 || auDepart(adresse);
  if (choix.childElementCount !== possibles.length) {
    choix.replaceChildren(...possibles.map((nom) => bouton(nom, choisir)));
  }
  for (const element of choix.children) {
    element.setAttribute('aria-pressed', String(element.dataset.voie === voie));
  }
}
