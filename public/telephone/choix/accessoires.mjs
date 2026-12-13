// La rangée des accessoires : toute la garde-robe, celle du thème porté d'abord.

import { morceaux } from '../../moteur/tenues/assortir.mjs';
import { SANS_TENUE } from '../../moteur/tenues/trouver.mjs';

import { etat } from '../etat.mjs';
import { portee } from '../garde-robe.mjs';
import { ajouter, porter, remelanger } from '../habillage.mjs';
import { icone } from './boutons.mjs';

const tenuesDe = (theme) =>
  Object.entries(theme.tenues).map(([nom, tenue]) => ({
    cle: `${theme.id}/${nom}`,
    nom: tenue.nom,
    icones: () => [icone(theme, tenue.icone)],
    action: () => ajouter(`${theme.id}/${nom}`),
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
  const portes = enCours === SANS_TENUE ? [SANS_TENUE] : morceaux(enCours);
  return [...(choisie ? [] : [melanger]), rien, ...ranges.flatMap(tenuesDe)].map((choix) => ({
    ...choix,
    actif: portes.includes(choix.cle) || (choix === melanger && enCours === null),
  }));
}
