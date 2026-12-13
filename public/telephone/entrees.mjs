// Les deux façons d'apporter une photo : l'appareil du téléphone, ou sa galerie.

import { $ } from '../commun/dom.mjs';

import { alleger } from './alleger.mjs';
import { attendreLaPhoto, photoArrivee, photoPerdue } from './attendue.mjs';
import { brancherPatience, finirDePatienter, patienter } from './patience.mjs';
import { signaler } from './pc.mjs';
import { ouvrirPhoto } from './photo.mjs';
import { accueillir, visible } from './vues.mjs';

const PERDUE =
  'Ton téléphone a manqué de mémoire : la photo n’est pas arrivée. Reprends-la. Si ça recommence, ferme les autres applis.';

function ouvrir() {
  patienter();
  void attendreLaPhoto();
  void alleger();
}

/** Prise, choisie ou abandonnée : plus rien à attendre. */
function finir() {
  finirDePatienter();
  void photoArrivee();
}

function recevoir(entree) {
  finir();
  const [fichier] = entree.files;
  if (fichier) void ouvrirPhoto(fichier);
  entree.value = ''; // sinon reprendre la même photo ne déclencherait rien
}

/** Android ferme parfois la page pendant que l'appareil photo est ouvert, faute de mémoire. */
async function expliquerPhotoPerdue() {
  if (!(await photoPerdue())) return;
  signaler('page relancée pendant la prise de photo (mémoire du téléphone ?)');
  if (visible('accueil')) accueillir(PERDUE); // sinon une autre photo est déjà en route
  // Cette page est peut-être cachée par son image figée, et relancée encore : le message tient jusqu'au premier appui.
  addEventListener('pointerdown', photoArrivee, { once: true });
}

export function brancherEntrees() {
  for (const entree of [$('appareil'), $('galerie')]) {
    entree.addEventListener('click', ouvrir);
    entree.addEventListener('cancel', finir);
    entree.addEventListener('change', () => recevoir(entree));
    entree.disabled = false;
  }
  for (const bouton of document.querySelectorAll('[data-ouvre]'))
    bouton.addEventListener('click', () => $(bouton.dataset.ouvre).click());
  brancherPatience(finir);
  void expliquerPhotoPerdue();
}
