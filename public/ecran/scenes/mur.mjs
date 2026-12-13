// Le mur : les photos les plus récentes, côte à côte, qui remplissent tout l'écran.

import { $, creer } from '../../commun/dom.mjs';
import { parPaquets } from '../../commun/paquets.mjs';

import { etat } from '../etat.mjs';
import { vignette } from '../vignettes.mjs';
import { grille } from './grille.mjs';
import { presentes } from './presentes.mjs';

async function tuile(photo, { largeur, hauteur, rang }) {
  const toile = await vignette(photo, largeur, hauteur).catch(() => null);
  if (!toile) return null;
  const figure = creer('figure', { className: 'tuile' }, toile);
  figure.dataset.photo = photo.id;
  figure.style.animationDelay = `${rang * 70}ms`;
  return figure;
}

export async function montrer() {
  const mur = $('mur');
  const { colonnes, rangees } = grille(etat.photos.size, mur.clientWidth / mur.clientHeight);
  const recentes = [...etat.photos.values()].slice(-colonnes * rangees).reverse();
  const largeur = mur.clientWidth / colonnes;
  const hauteur = mur.clientHeight / rangees;
  const tuiles = await parPaquets(recentes, (photo, rang) => tuile(photo, { largeur, hauteur, rang }));
  mur.style.gridTemplate = `repeat(${rangees}, 1fr) / repeat(${colonnes}, 1fr)`;
  mur.replaceChildren(...presentes(tuiles));
}

export const vider = () => $('mur').replaceChildren();
