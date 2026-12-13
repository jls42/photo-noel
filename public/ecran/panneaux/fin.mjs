// Fin de soirée : ouvrir le dossier des photos, quitter. Rien ici ne les efface, un clic de trop perdrait toute la soirée :
// qui veut les supprimer le fait dans leur dossier.

import { $ } from '../../commun/dom.mjs';
import { compter } from '../../commun/texte.mjs';

import { etat } from '../etat.mjs';
import { agir } from '../pc.mjs';
import { brancherAttente, montrerAttente } from './non-validees.mjs';
import { quitter } from './quitter.mjs';

export function ouvrirFin() {
  $('fin-bilan').textContent = `${compter(etat.photos.size, 'photo')} à l'écran ce soir.`;
  montrerAttente();
  $('fin').showModal();
}

async function garder() {
  if (document.fullscreenElement) await document.exitFullscreen();
  await agir('ouvrir-dossier').catch(() => null);
  $('fin').close();
}

export function brancherFin() {
  brancherAttente();
  $('fin-annuler').addEventListener('click', () => $('fin').close());
  $('fin-garder').addEventListener('click', garder);
  $('fin-quitter').addEventListener('click', quitter);
}
