// La rangée des décorations : chaque appui en pose une de plus sur la photo.

import { prendre } from '../../commun/prendre.mjs';

import { ajouterAuHasard, ajouterDecoration, garderDecorations } from '../decorations.mjs';
import { etat } from '../etat.mjs';
import { tousLesPersonnages } from '../personnages.mjs';
import { icone } from './boutons.mjs';

const nomDe = ({ cle, theme }) => prendre(theme.images, cle).nom ?? cle.replaceAll('-', ' ');

export function choixDesDecorations() {
  const posees = new Set(etat.objets.map(({ fichier }) => fichier));
  const personnages = tousLesPersonnages(etat.themes);
  const hasard = {
    cle: 'hasard',
    nom: 'Au hasard',
    hasard: true,
    icones: () => personnages.slice(0, 3).map(({ theme, cle }) => icone(theme, cle)),
    action: ajouterAuHasard,
  };
  const aucune = { cle: 'aucune', nom: 'Aucune', icones: () => ['–'], actif: posees.size === 0 };
  const choix = personnages.map((personnage) => ({
    cle: personnage.fichier,
    nom: nomDe(personnage),
    genre: 'entier',
    actif: posees.has(personnage.fichier),
    icones: () => [icone(personnage.theme, personnage.cle)],
    action: () => ajouterDecoration(personnage),
  }));
  return [hasard, { ...aucune, action: () => garderDecorations(() => false) }, ...choix];
}
