// Le sapin des photos : chaque boule est une photo de la soirée. Il se remplit au fil des heures.

import { $, creer } from '../../commun/dom.mjs';
import { parPaquets } from '../../commun/paquets.mjs';

import { etat } from '../etat.mjs';
import { medaillon } from '../medaillon.mjs';
import { dessinerSapin } from './arbre.mjs';
import { placer } from './boules.mjs';
import { presentes } from './presentes.mjs';

const BOULES_MAX = 45;

async function boule(photo, { x, y, rayon }, { rang, hauteur }) {
  const cote = Math.round(rayon * 2 * hauteur);
  const toile = await medaillon(photo, cote).catch(() => null);
  if (!toile) return null;
  const element = creer('div', { className: 'boule' }, toile);
  element.dataset.photo = photo.id;
  element.style.cssText = `left: calc(50% + ${x * 100}cqh); top: ${y * 100}%; width: ${cote}px;`;
  element.style.setProperty('--retard', `${rang * 45}ms`);
  element.style.setProperty('--phase', `${-(rang % 7)}s`);
  return element;
}

/** Le sapin ne change pas : on ne le redessine que si l'écran change de taille. */
function arbre({ clientWidth, clientHeight }) {
  const toile = $('arbre');
  if (toile.width === clientWidth && toile.height === clientHeight) return;
  Object.assign(toile, { width: clientWidth, height: clientHeight });
  dessinerSapin(toile);
}

export async function montrer() {
  const sapin = $('sapin');
  arbre(sapin);
  const recentes = [...etat.photos.values()].slice(-BOULES_MAX);
  const places = placer(recentes.length);
  const hauteur = sapin.clientHeight;
  const boules = await parPaquets(recentes, (photo, rang) =>
    boule(photo, places.at(rang), { rang, hauteur }),
  );
  $('boules').replaceChildren(...presentes(boules));
}

export const vider = () => $('boules').replaceChildren();
