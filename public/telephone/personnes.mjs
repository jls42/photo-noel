// Les personnes de la photo : en ajouter une que la recherche a oubliée, en enlever une de trop.

import { $ } from '../commun/dom.mjs';
import { poseManuelle } from '../moteur/visages/pose.mjs';

import { AIDE_AJOUT } from './conseils.mjs';
import { changer, etat } from './etat.mjs';
import { rhabiller } from './habillage.mjs';
import { montrerAnneau } from './toile.mjs';
import { partir } from './voyage.mjs';

export function ajouterUnePersonne() {
  if (!etat.source) return; // la photo arrive encore
  const pose = poseManuelle(etat.source);
  etat.poses.push(pose);
  rhabiller();
  changer({ choisie: pose, objetChoisi: null }, 'scene', 'choix');
  montrerAnneau();
  $('aide-retouche').textContent = AIDE_AJOUT;
  void partir(); // personne n'avait été vu : maintenant, si
}

export function enleverLaPersonne() {
  const poses = etat.poses.filter((pose) => pose !== etat.choisie);
  changer({ poses, choisie: null }, 'scene', 'choix');
  void partir(); // un faux visage, sur une affiche, empêchait peut-être de changer de lieu
}
