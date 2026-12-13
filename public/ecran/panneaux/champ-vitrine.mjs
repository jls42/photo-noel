// Ce que les téléphones proposent, dans le panneau des réglages : un bouton, qui ouvre la vitrine.

import { $, creer } from '../../commun/dom.mjs';

import { etat } from '../etat.mjs';
import { ouvrirVitrine } from './vitrine.mjs';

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
