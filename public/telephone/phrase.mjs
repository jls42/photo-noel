// La phrase de l'accueil. Un message la remplace, et se voit de loin : on ne lit pas une ligne grise en pleine fête.

import { $ } from '../commun/dom.mjs';

const element = $('aide-accueil');
const habituelle = element.textContent;

/** @param {string} [message] sans lui, la phrase habituelle revient */
export function dire(message = habituelle) {
  element.textContent = message;
  element.classList.toggle('importante', message !== habituelle);
}
