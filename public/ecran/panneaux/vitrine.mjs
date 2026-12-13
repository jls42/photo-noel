// La vitrine : tout ce que les téléphones peuvent proposer. On touche une image pour la retirer, ou la remettre.

import { $, creer } from '/commun/dom.mjs';

import { etat, prevenir } from '../etat.mjs';
import { agir, lire } from '../pc.mjs';
import { creerRayon, marquer } from './rayon-vitrine.mjs';

const RAYONS = { fonds: 'Les fonds', accessoires: 'Les accessoires', decorations: 'Les décorations' };
const MUET = 'Le programme ne répond pas. Réessaie dans un instant.';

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

export async function ouvrirVitrine() {
  const offre = await lire('vitrine').catch(() => null);
  if (!offre) return;
  const rayons = Object.entries(RAYONS).map(([nom, titre]) => creerRayon(nom, titre, offre[nom], changer));
  $('rayons').replaceChildren(...rayons);
  for (const rayon of rayons) marquer(rayon, new Set(etat.reglages.ecartes));
  $('vitrine').showModal();
  $('rayons').scrollTop = 0;
}

/** Le bouton du panneau des réglages, et ce qu'il dit du choix en cours. */
export function champVitrine() {
  const bouton = creer('button', { type: 'button' });
  const dire = () => {
    const nombre = etat.reglages.ecartes.length;
    bouton.textContent = nombre === 0 ? 'Tout est proposé : choisir' : `${nombre} retirés : choisir`;
  };
  bouton.addEventListener('click', ouvrirVitrine);
  $('vitrine').addEventListener('close', dire);
  dire();
  return bouton;
}
