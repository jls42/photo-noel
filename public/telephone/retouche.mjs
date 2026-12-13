// La photo en cours de retouche : elle arrive, reçoit ses visages, puis laisse la place à la suivante.

import { $ } from '../commun/dom.mjs';
import { nouvelleGraine } from '../commun/hasard.mjs';

import { conseil } from './conseils.mjs';
import { changer, etat } from './etat.mjs';
import { rhabiller } from './habillage.mjs';
import { inviterLaMascotte } from './decorations.mjs';

export function installer(source, poses = [], graine = nouvelleGraine()) {
  changer({
    source,
    poses,
    graine,
    gens: null,
    objets: [],
    choisie: null,
    objetChoisi: null,
    enRetouche: true,
  });
  rhabiller();
  // Une photo couchée laisse de la place dessous : les rangées de choix y prennent deux lignes.
  $('retouche').classList.toggle('couchee', source.width > source.height);
  $('envoyer').disabled = false;
  $('aide-retouche').textContent = '';
  changer({}, 'scene', 'choix');
}

/**
 * Oublie la photo précédente dès que la suivante est prise : sinon, un appui trop rapide sur « Envoyer »
 * renverrait l'ancienne, peut-être retirée entre-temps.
 */
export function oublierPhoto() {
  $('envoyer').disabled = true;
  $('toile').width = 0;
  const rien = { source: null, gens: null, poses: [], objets: [], choisie: null, objetChoisi: null };
  changer({ ...rien, enRetouche: false }, 'choix');
}

/** Les visages arrivent après la photo : ceux ajoutés à la main entre-temps sont gardés. */
export function recevoirVisages({ poses, panne }) {
  const placees = etat.poses.filter(({ manuelle }) => manuelle);
  // En panne, `poses` n'est qu'un visage type à déplacer : inutile si la personne en a déjà placé un.
  etat.poses = panne && placees.length > 0 ? placees : [...poses, ...placees];
  rhabiller();
  $('aide-retouche').textContent = conseil(poses.length, panne);
  inviterLaMascotte(); // une fois les visages connus : elle se met là où elle ne cache personne
  changer({}, 'scene', 'choix');
}
