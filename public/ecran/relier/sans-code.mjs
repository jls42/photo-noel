// À la place du code, là où on le cherche : pourquoi il n'est pas encore là, et quoi faire.
//
// Sous Windows, le pare-feu ne laisse pas entrer les téléphones du Wi-Fi tant qu'on ne l'a pas accordé. Plutôt que de réclamer ce
// droit d'entrée de jeu, on demande à la personne ce qu'elle préfère, et on dit ce que chaque choix change pour les photos.

import { $ } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

import { auDepart, DEMARCHES, textesDe } from './pourquoi.mjs';
import { SE_PREPARE } from './voies.mjs';

function ecrire({ titre, texte }, patience) {
  $('patience').hidden = !patience;
  $('titre-sans-code').textContent = insecable(titre);
  $('texte-sans-code').textContent = insecable(texte);
}

export function montrerSansCode(adresse) {
  const { etat, url } = adresse;
  const depart = auDepart(adresse);
  $('sans-code').hidden = Boolean(url);
  $('sans-code').dataset.etat = etat;
  ecrire(textesDe(adresse), etat === 'attente');
  $('depart').hidden = !depart;
  $('demander-accord').hidden = depart || etat !== 'interdite';
  for (const id of ['etapes', 'reserve-code']) $(id).hidden = DEMARCHES.has(etat); // « scanne ce code » : il n'y en a pas
}

/** Le programme se tait : après un « Oui », il se relance pour écouter le réseau, et la question n'est plus posée. */
export function montrerRelance() {
  if ($('sans-code').dataset.etat !== 'demandee') return;
  ecrire({ titre: SE_PREPARE, texte: 'Trombine se relance. Quelques secondes.' }, true);
}

/** @param {(voie: string | null, accord?: boolean) => void} choisir null : la voie déjà choisie */
export function brancherSansCode(choisir) {
  const brancher = (id, ...choix) =>
    $(id).addEventListener('click', () => {
      $(id).blur(); // sinon Espace, la pause, l'actionnerait de nouveau
      choisir(...choix);
    });
  brancher('par-internet', 'internet');
  brancher('par-le-wifi', 'commun', true);
  brancher('demander-accord', null, true);
}
