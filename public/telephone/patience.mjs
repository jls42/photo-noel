// Pendant que l'appareil photo est ouvert, la page dit qu'elle attend la photo.
//
// Android a pu la fermer entre-temps. Chrome en montre alors d'abord une image figée, où aucun bouton ne répond : seuls
// les liens marchent. « Rien ne vient ? » en est donc un, vers cette même page : là-bas, il la recharge ; ici, il n'a
// qu'à s'effacer.

import { $ } from '../commun/dom.mjs';

export const patienter = () => {
  $('patience').hidden = false;
};

export const finirDePatienter = () => {
  $('patience').hidden = true;
};

export function brancherPatience() {
  $('rien-ne-vient').addEventListener('click', (evenement) => {
    evenement.preventDefault();
    finirDePatienter();
  });
  addEventListener('popstate', finirDePatienter);
}
