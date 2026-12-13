// Tout ce qui peut se proposer, pour le panneau du PC où l'on coche et décoche.

import { cleDeLaTenue, cleDuFond, cleDuPersonnage } from './cles.mjs';
import { proposer } from './offre.mjs';

const vignette = ({ id }, { fichier, teinte }) => ({ image: `/themes/${id}/petit/${fichier}`, teinte });

const lieux = (fonds) =>
  fonds.map((fond) => ({
    cle: cleDuFond(fond),
    nom: fond.nom,
    image: `/themes/_fonds/${fond.id}-petit.webp`,
  }));

const accessoires = (theme) =>
  Object.entries(theme.tenues).map(([nom, tenue]) => ({
    cle: cleDeLaTenue(theme, nom),
    nom: tenue.nom,
    ...vignette(theme, theme.images[tenue.icone]),
  }));

const personnages = (theme) =>
  (theme.decor.devant ?? [])
    .flatMap(({ element, images }) => (element === 'personnage' ? images : []))
    .map((cle) => theme.images[cle])
    .map((image) => ({ cle: cleDuPersonnage(image), nom: image.nom, ...vignette(theme, image) }));

/** Coupé, le père Noël n'y est pas non plus : ce panneau s'ouvre parfois devant tout le monde. */
export function vitrine(catalogue, { sansPereNoel, style }) {
  const { themes, fonds } = proposer(catalogue, { sansPereNoel, style, ecartes: [] });
  const uniques = new Map(themes.flatMap(personnages).map((personnage) => [personnage.cle, personnage]));
  return {
    fonds: lieux(fonds),
    accessoires: themes.flatMap(accessoires),
    decorations: [...uniques.values()],
  };
}
