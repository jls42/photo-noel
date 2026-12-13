// Relie les touches du clavier aux commandes.

import { estVerrouille } from './verrou.mjs';

const panneauOuvert = () => document.querySelector('dialog[open]') !== null;
const avecModificateur = ({ ctrlKey, altKey, metaKey }) => ctrlKey || altKey || metaKey;

/** Espace sur un bouton déjà choisi : c'est le bouton qui répond. */
const pourUnBouton = ({ key, target }) => key === ' ' && Boolean(target.closest?.('button'));

const aIgnorer = (evenement) =>
  evenement.repeat ||
  avecModificateur(evenement) ||
  pourUnBouton(evenement) ||
  estVerrouille() ||
  panneauOuvert();

/** @param {Map<string, () => void>} actions touche, en minuscules -> action */
export function brancherClavier(actions) {
  addEventListener('keydown', (evenement) => {
    const action = actions.get(evenement.key.toLowerCase());
    if (!action || aIgnorer(evenement)) return;
    evenement.preventDefault();
    action();
  });
}
