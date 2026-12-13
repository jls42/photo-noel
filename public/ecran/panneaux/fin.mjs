// Fin de soirée : garder les photos, ou tout effacer.

import { Confirmation } from '../../commun/confirmation.mjs';
import { $ } from '../../commun/dom.mjs';
import { compter } from '../../commun/texte.mjs';

import { etat } from '../etat.mjs';
import { relire } from '../liste.mjs';
import { agir } from '../pc.mjs';
import { demanderQR } from '../vues.mjs';
import { brancherAttente, montrerAttente } from './non-validees.mjs';
import { quitter } from './quitter.mjs';

const CERTAIN = 'Toutes les photos seront perdues. Appuie encore pour effacer';
const RESTES = 'Tout n’a pas pu être effacé. Réessaie, ou ouvre le dossier pour regarder ce qui reste.';
const MUET = 'Le programme ne répond pas. Réessaie dans un instant.';

// Pas de limite de temps pour se décider, mais un double-clic ne suffit pas.
const confirmation = new Confirmation({ tropTot: 1500, tropTard: Infinity });

function remettre() {
  confirmation.annuler();
  $('fin-effacer').textContent = 'Tout effacer';
}

export function ouvrirFin() {
  $('fin-bilan').textContent = `${compter(etat.photos.size, 'photo')} à l'écran ce soir.`;
  remettre();
  montrerAttente();
  $('fin').showModal();
}

async function garder() {
  if (document.fullscreenElement) await document.exitFullscreen();
  await agir('ouvrir-dossier').catch(() => null);
  $('fin').close();
}

async function effacer() {
  const suite = confirmation.appuyer();
  if (suite === 'demander') $('fin-effacer').textContent = CERTAIN;
  if (suite !== 'agir') return;
  const { ok, restantes } = await agir('tout-effacer').catch(() => ({ ok: false }));
  remettre();
  if (!ok) {
    $('fin-bilan').textContent = restantes > 0 ? RESTES : MUET;
    return;
  }
  $('fin').close();
  await relire();
  demanderQR(true);
}

export function brancherFin() {
  brancherAttente();
  $('fin-annuler').addEventListener('click', () => $('fin').close());
  $('fin-garder').addEventListener('click', garder);
  $('fin-effacer').addEventListener('click', effacer);
  $('fin-quitter').addEventListener('click', quitter);
}
