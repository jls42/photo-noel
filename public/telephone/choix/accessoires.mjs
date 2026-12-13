// La rangée des accessoires : toute la garde-robe, celle du thème porté d'abord.

import { SANS_TENUE } from '../../moteur/tenues/habiller.mjs';

import { etat } from '../etat.mjs';
import { porter, remelanger } from '../habillage.mjs';
import { icone } from './boutons.mjs';

/** Ce que porte la personne désignée, ou tout le monde ; null si chacun a la sienne. */
function portee() {
  const cle = etat.choisie ? etat.choisie.tenue : etat.tenueCommune;
  // Distribuée au hasard, une tenue du thème porté n'a que son nom.
  return !cle || cle === SANS_TENUE || cle.includes('/') ? (cle ?? null) : `${etat.theme.id}/${cle}`;
}

const tenuesDe = (theme) =>
  Object.entries(theme.tenues).map(([nom, tenue]) => ({
    cle: `${theme.id}/${nom}`,
    nom: tenue.nom,
    icones: () => [icone(theme, tenue.icone)],
    action: () => porter(`${theme.id}/${nom}`),
  }));

export function choixDesAccessoires() {
  const { themes, theme, choisie } = etat;
  const ranges = [theme, ...themes.filter((autre) => autre !== theme)];
  const melanger = {
    cle: 'melanger',
    nom: 'Mélanger',
    hasard: true,
    icones: () => ranges.slice(0, 3).map((un) => icone(un, Object.values(un.tenues)[0]?.icone ?? un.icone)),
    action: remelanger,
  };
  const rien = { cle: SANS_TENUE, nom: 'Rien', icones: () => ['–'], action: () => porter(SANS_TENUE) };
  const enCours = portee();
  return [...(choisie ? [] : [melanger]), rien, ...ranges.flatMap(tenuesDe)].map((choix) => ({
    ...choix,
    actif: choix.cle === enCours || (choix === melanger && enCours === null),
  }));
}
