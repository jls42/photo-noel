// La vitrine : tout ce que les téléphones peuvent proposer. On touche une image pour la retirer, ou la remettre.

import { $ } from '../../commun/dom.mjs';

import { etat, prevenir } from '../etat.mjs';
import { agir, lire } from '../pc.mjs';
import { MUET } from '../regler.mjs';
import { brancherFiltres, montrerFiltres } from './filtres.mjs';
import { creerRayon, marquer } from './rayon-vitrine.mjs';

const RAYONS = new Map([
  ['fonds', 'Les fonds'],
  ['accessoires', 'Les accessoires'],
  ['decorations', 'Les décorations'],
]);

let envoi = Promise.resolve(); // l'un après l'autre : le dernier choix est toujours celui qui reste

function garder(ecartes) {
  etat.reglages.ecartes = ecartes;
  envoi = envoi
    .then(() => agir('reglages', { corps: { cle: 'ecartes', valeur: ecartes } }))
    .then(
      ({ erreur = '' }) => ($('souci-vitrine').textContent = erreur),
      () => ($('souci-vitrine').textContent = MUET),
    );
  for (const rayon of $('rayons').children) marquer(rayon, new Set(ecartes));
  prevenir('reglages');
}

/** @param {string[]} cles @param {boolean} proposees */
function changer(cles, proposees) {
  const ecartes = new Set(etat.reglages.ecartes);
  for (const cle of cles) {
    if (proposees) ecartes.delete(cle);
    else ecartes.add(cle);
  }
  garder([...ecartes]);
}

async function remplir(souci = '') {
  const offre = await lire('vitrine').catch(() => null);
  $('souci-vitrine').textContent = offre ? souci : MUET;
  if (!offre) return;
  const rayons = Object.entries(offre).map(([nom, un]) => creerRayon(nom, RAYONS.get(nom), un, changer));
  $('rayons').replaceChildren(...rayons);
  for (const rayon of rayons) marquer(rayon, new Set(etat.reglages.ecartes));
  $('rayons').scrollTop = 0;
}

export async function ouvrirVitrine() {
  montrerFiltres();
  await remplir();
  $('vitrine').showModal();
}

export function brancherVitrine() {
  $('fermer-vitrine').addEventListener('click', () => $('vitrine').close());
  brancherFiltres(remplir);
}
