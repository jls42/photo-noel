// Pendant que l'appareil photo est ouvert, la page dit qu'elle attend la photo.
//
// Android a pu la fermer entre-temps. Chrome en montre alors d'abord une image figée, où aucun bouton ne répond : seuls
// les liens marchent. « Rien ne vient ? » en est donc un, vers cette même page : là-bas, il la recharge ; ici, il n'a
// qu'à s'effacer.

import { $ } from '../commun/dom.mjs';

const RETOUR = 2500; // ms : de retour sur la page, une photo validée arrive bien plus tôt

let delai;

export const patienter = () => {
  $('patience').hidden = false;
};

export const finirDePatienter = () => {
  clearTimeout(delai);
  $('patience').hidden = true;
};

/** @param {() => void} finir ce qu'il faut faire quand la photo a été abandonnée : Android ne le dit pas toujours */
export function brancherPatience(finir) {
  $('rien-ne-vient').addEventListener('click', (evenement) => {
    evenement.preventDefault();
    finir();
  });
  const surveiller = () => {
    clearTimeout(delai); // reparti dans l'appareil photo : on attend de nouveau
    if (!document.hidden && document.hasFocus() && !$('patience').hidden) delai = setTimeout(finir, RETOUR);
  };
  document.addEventListener('visibilitychange', surveiller);
  for (const quoi of ['focus', 'blur']) addEventListener(quoi, surveiller);
  addEventListener('popstate', finir);
}
