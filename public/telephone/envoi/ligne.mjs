// Une photo dans une liste de l'accueil : sa vignette, son heure, et ce qu'on peut en faire.

import { creer } from '../../commun/dom.mjs';

const heureCourte = (date) => date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export const ligne = ({ adresse, heure }, ...commandes) =>
  creer(
    'li',
    {},
    creer('img', { src: adresse, alt: '' }),
    creer('time', { textContent: heureCourte(heure) }),
    ...commandes,
  );
