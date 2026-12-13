// Réglage au doigt : un doigt désigne une décoration, une personne, son bonnet ou son écharpe, et le déplace. Deux
// doigts l'agrandissent et le tournent.

import { $ } from '../commun/dom.mjs';

import { agrandir, deplacer, viser } from './cible.mjs';
import { changer, etat, prevenir } from './etat.mjs';
import { montrerAnneau } from './toile.mjs';

const toile = $('toile');
const doigts = new Map(); // identifiant du doigt -> position dans la photo
let cible = null; // ce que le premier doigt a attrapé

function enPixels({ clientX, clientY }) {
  const { left, top, width, height } = toile.getBoundingClientRect();
  const x = ((clientX - left) * toile.width) / width;
  const y = ((clientY - top) * toile.height) / height;
  return [x, y - etat.marge];
}

function poser(evenement) {
  if (doigts.size >= 2) return;
  toile.setPointerCapture(evenement.pointerId);
  doigts.set(evenement.pointerId, enPixels(evenement));
  if (doigts.size > 1) return;
  cible = viser(etat, enPixels(evenement));
  changer({ choisie: cible?.pose ?? null, objetChoisi: cible?.objet ?? null }, 'choix');
  montrerAnneau(cible?.partie);
}

function bouger(evenement) {
  const avant = doigts.get(evenement.pointerId);
  if (!avant || !cible) return;
  const apres = enPixels(evenement);
  const autre = [...doigts].find(([id]) => id !== evenement.pointerId)?.[1];
  if (autre) agrandir(cible, autre, [avant, apres], Math.max(toile.width, toile.height));
  else deplacer(cible, avant, apres);
  doigts.set(evenement.pointerId, apres);
  montrerAnneau(cible.partie);
}

function lever({ pointerId }) {
  // La place nécessaire au-dessus de la photo a pu changer : on recadre une fois le geste fini.
  if (doigts.delete(pointerId) && doigts.size === 0) prevenir('scene');
}

export function brancherGestes() {
  toile.addEventListener('pointerdown', poser);
  toile.addEventListener('pointermove', bouger);
  toile.addEventListener('pointerup', lever);
  toile.addEventListener('pointercancel', lever);
}
