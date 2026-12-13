// Avec un fond ou sans : cela se choisit avant la photo comme après, et tient pour les photos suivantes.
//
// Sans fond, la photo reste entière : rien n'est découpé. C'est ce qu'il faut quand la salle est déjà décorée, ou quand une
// personne allongée sortirait mal du découpage.

import { $ } from '../commun/dom.mjs';

import { AIDE_LIEU, AIDE_PERSONNE_VU, AIDE_SALLE, AIDE_SANS_FOND } from './conseils.mjs';
import { changer, ecouter, etat } from './etat.mjs';
import { retenir, retrouver } from './memoire.mjs';
import { piocherUnFond } from './tirage.mjs';
import { changerDeFond } from './voyage.mjs';

let precedent = null; // le lieu d'avant « Sans fond » : il revient avec le fond

/** Dit où en est la photo. Si ses gens n'ont pas pu changer de lieu, elle dit pourquoi. */
function expliquer() {
  const { fond, sansFond, source, gens, poses } = etat;
  if (!source || !$('attente').hidden) return; // la recherche n'est pas finie
  const restee = poses.length > 0 ? AIDE_SALLE : AIDE_PERSONNE_VU;
  const avec = fond && !gens ? restee : AIDE_LIEU;
  $('aide-retouche').textContent = sansFond ? AIDE_SANS_FOND : avec;
}

/** @param {boolean} sansFond vrai : on garde ce qu'il y a vraiment derrière les gens */
export async function reglerLeFond(sansFond) {
  if (sansFond) precedent = etat.fond ?? precedent;
  retenir(sansFond);
  changer({ sansFond }, 'choix');
  // La liste a pu changer sur le PC : un lieu décoché ne revient pas.
  const avant = etat.fonds.find(({ id }) => id === precedent?.id);
  await changerDeFond(avant ?? piocherUnFond());
  expliquer();
}

/** Choisi du doigt, un lieu reste pour les photos suivantes. */
export async function choisirFond(fond) {
  retenir(false);
  changer({ sansFond: false, surprise: false });
  await changerDeFond(fond);
  expliquer();
}

/** Les deux boutons de l'accueil. Sans aucun lieu proposé par le PC, il n'y a rien à choisir. */
export function brancherFond() {
  etat.sansFond = retrouver();
  const boutons = [
    [$('avec-fond'), false],
    [$('sans-fond'), true],
  ];
  const afficher = () => {
    for (const [bouton, sansFond] of boutons)
      bouton.setAttribute('aria-pressed', String(etat.sansFond === sansFond));
    $('choix-du-fond').hidden = etat.themes.length > 0 && etat.fonds.length === 0;
  };
  for (const [bouton, sansFond] of boutons)
    bouton.addEventListener('click', () => etat.sansFond !== sansFond && reglerLeFond(sansFond));
  ecouter('choix', afficher);
  afficher();
}
