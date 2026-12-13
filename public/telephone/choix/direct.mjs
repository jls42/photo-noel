// Les deux rangées du direct : les thèmes, et les tenues du thème porté.

import { SANS_TENUE } from '../../moteur/tenues/habiller.mjs';

import { etat } from '../etat.mjs';
import { porter } from '../habillage.mjs';
import { choisirTheme, demanderSurprise } from '../surprise.mjs';
import { icone } from './boutons.mjs';

export function choixDesThemes() {
  const surprise = { cle: 'surprise', nom: 'Surprise', hasard: true, icones: () => ['?'] };
  const themes = etat.themes
    .filter(({ tenues }) => Object.keys(tenues).length > 0)
    .map((theme) => ({
      cle: theme.id,
      nom: theme.nom,
      actif: theme === etat.theme,
      // Le visage du personnage, s'il y en a un : la rangée des tenues montre, elle, des accessoires.
      icones: () => [icone(theme, theme.icone ?? Object.values(theme.tenues)[0].icone)],
      genre: theme.icone ? 'portrait' : '',
      action: () => choisirTheme(theme),
    }));
  return [{ ...surprise, actif: !etat.themeChoisi, action: demanderSurprise }, ...themes];
}

export function choixDesTenues() {
  const { theme, tenueCommune } = etat;
  const tenues = Object.entries(theme.tenues);
  const melanger = {
    cle: `${theme.id}/toutes`,
    nom: 'Chacun la sienne',
    hasard: true,
    actif: tenueCommune === null,
    icones: () => tenues.slice(0, 3).map(([, tenue]) => icone(theme, tenue.icone)),
    action: () => porter(null),
  };
  const choix = tenues.map(([nom, tenue]) => ({
    cle: `${theme.id}/${nom}`,
    nom: tenue.nom,
    actif: tenueCommune === `${theme.id}/${nom}`,
    icones: () => [icone(theme, tenue.icone)],
    action: () => porter(`${theme.id}/${nom}`),
  }));
  const rien = { cle: SANS_TENUE, nom: 'Rien', icones: () => ['–'], action: () => porter(SANS_TENUE) };
  return [melanger, ...choix, { ...rien, actif: tenueCommune === SANS_TENUE }];
}
