// Qui pose, et dans quelle tenue : les accessoires qui épousent le mieux la tête, les lieux les plus féeriques.

import path from 'node:path';

const RACINE = path.join(import.meta.dirname, '..', '..');
const ESSAIS = new Set(['duo', 'groupe', 'portrait']); // elles servent aussi aux essais

export const GENS = [
  'equipe',
  'amoureux',
  'groupe',
  'voisines',
  'portrait',
  'trois-amis',
  'couple',
  'duo',
  'grands-parents',
  'copains',
  'rieuse',
  'collegues',
  'barbu',
];
export const LIEUX = [
  'Aurore boréale',
  'Pain d',
  'Traîneau devant la lune',
  'Reine des neiges',
  'Forêt aux lanternes',
  'Carrousel',
  'Clairière des rennes',
  'Marché de Noël',
  'Village des lutins',
  'Train des cadeaux',
  'Allée de lumières',
];
export const TENUES = [
  ['Serre-tête de houx', 'Écharpe écossaise'],
  ['Renne en écharpe'],
  ['Couronne de lumière'],
  ['Bois de renne'],
  ['Serre-tête de houx'],
  ['Serre-tête de houx', 'Grosse écharpe rouge'],
  ['Couronne de lumière', 'Nœud de velours'],
];
export const COMPAGNONS = [
  'Bonhomme au chapeau noir',
  'Lutin à la lanterne',
  "Bonhomme de pain d'épices",
  "Renne à l'écharpe",
  'Chouette blanche',
  'Lutine et son cadeau',
  'Renard roux',
  'Lutin farceur',
  'Chien des neiges',
  'Ours en peluche',
];

/** Ce que « Surprise » ne tire pas au sort devant la caméra : un bonnet cache les cheveux, et se marie moins bien. */
export const ECARTES = [
  'vrais-lutins/lutin',
  'vrais-lutins/raye',
  'vrai-bonhomme/haut-de-forme',
  'vrai-bonhomme/jacquard',
  'vrais-animaux/ours',
  'vrais-animaux/chapka',
  'vrais-animaux/pompon',
  'vraie-fete/etoiles',
  'vraie-fete/fete',
].map((tenue) => `tenue/${tenue}`);

/** La photo inventée qui porte ce nom. */
export const personnes = (nom) =>
  path.join(RACINE, ESSAIS.has(nom) ? 'tests/photos' : 'docs/personnes', `${nom}.jpg`);
