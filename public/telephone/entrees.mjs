// Les deux façons d'apporter une photo : l'appareil du téléphone, ou sa galerie.

import { $ } from '../commun/dom.mjs';

import { signaler } from './pc.mjs';
import { ouvrirPhoto } from './photo.mjs';
import { accueillir } from './vues.mjs';

const ATTENDUE = 'photo-attendue';

function recevoir(entree) {
  sessionStorage.removeItem(ATTENDUE);
  const [fichier] = entree.files;
  if (fichier) void ouvrirPhoto(fichier);
  entree.value = ''; // sinon reprendre la même photo ne déclencherait rien
}

/** Une étiquette sert de bouton : elle doit aussi répondre au clavier. */
function activerAuClavier(etiquette) {
  etiquette.addEventListener('keydown', (evenement) => {
    if (evenement.key !== 'Enter' && evenement.key !== ' ') return;
    evenement.preventDefault();
    etiquette.click();
  });
}

/** Android ferme parfois la page pendant que l'appareil photo est ouvert, faute de mémoire. */
function expliquerPhotoPerdue() {
  if (!sessionStorage.getItem(ATTENDUE)) return;
  sessionStorage.removeItem(ATTENDUE);
  accueillir("La photo n'est pas arrivée. Ferme les autres applis, puis reprends-la.");
  signaler('page relancée pendant la prise de photo (mémoire du téléphone ?)');
}

export function brancherEntrees() {
  for (const entree of [$('appareil'), $('galerie')]) {
    entree.addEventListener('click', () => sessionStorage.setItem(ATTENDUE, '1'));
    entree.addEventListener('cancel', () => sessionStorage.removeItem(ATTENDUE));
    entree.addEventListener('change', () => recevoir(entree));
    entree.disabled = false;
  }
  document.querySelectorAll('label[role="button"]').forEach(activerAuClavier);
  expliquerPhotoPerdue();
}
