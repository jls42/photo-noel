// Relie les touches du clavier aux commandes.

import { estVerrouille } from './verrou.mjs';

const panneauOuvert = () => document.querySelector('dialog[open]') !== null;
const avecModificateur = ({ ctrlKey, altKey, metaKey }) => ctrlKey || altKey || metaKey;

/** Espace sur un bouton déjà choisi, ou les flèches dans une liste : c'est lui, ou elle, qui répond. */
const SES_TOUCHES = new Map([
  [' ', 'button, select'],
  ['ArrowLeft', 'select'],
  ['ArrowRight', 'select'],
]);
const pourUnChamp = ({ key, target }) =>
  SES_TOUCHES.has(key) && Boolean(target.closest?.(SES_TOUCHES.get(key)));

const aIgnorer = (evenement) =>
  evenement.repeat ||
  avecModificateur(evenement) ||
  pourUnChamp(evenement) ||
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
