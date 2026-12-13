// Ce que le PC propose peut changer en pleine soirée : le père Noël coupé, un lieu ou un lutin décoché.

import { SANS_TENUE } from '../moteur/tenues/habiller.mjs';

import { changer, etat } from './etat.mjs';
import { rhabiller } from './habillage.mjs';
import { personnagesDe } from './personnages.mjs';

/** « theme/tenue », ou son simple nom dans le thème porté. */
function tenueProposee(cle) {
  if (!cle || cle === SANS_TENUE) return true;
  const [nom, id] = cle.split('/').toReversed();
  const theme = id ? etat.themes.find((autre) => autre.id === id) : etat.theme;
  return Boolean(theme && Object.hasOwn(theme.tenues, nom));
}

/** Ce qui n'est plus proposé disparaît aussitôt de la photo en cours. */
export function retirerLeReste() {
  const permis = new Set(etat.themes.flatMap((theme) => personnagesDe(theme).map(({ fichier }) => fichier)));
  const fond = etat.fonds.find(({ id }) => id === etat.fond?.id) ?? null;
  const objets = etat.objets.filter(({ fichier }) => permis.has(fichier));
  for (const pose of etat.poses) pose.choisie &&= tenueProposee(pose.tenue);
  const tenueCommune = tenueProposee(etat.tenueCommune) ? etat.tenueCommune : null;
  changer({ fond, lieu: fond && etat.lieu, objets, objetChoisi: null, tenueCommune });
  rhabiller();
  changer({}, 'scene', 'choix');
}
