// Un bouton qui efface une photo en deux appuis.

import { Confirmation } from '../../commun/confirmation.mjs';
import { creer } from '../../commun/dom.mjs';

const REPENTIR = 4500; // ms, puis le bouton reprend son texte

/**
 * @param {HTMLButtonElement} bouton
 * @param {() => void} agir appelé au second appui
 * @returns {() => void} de quoi revenir au départ, si le bouton sert à une autre photo
 */
export function demanderDeuxFois(bouton, agir) {
  const texte = bouton.textContent;
  const confirmation = new Confirmation({ tropTard: REPENTIR });
  let retour;
  const remettre = () => {
    confirmation.annuler();
    bouton.textContent = texte;
  };
  bouton.addEventListener('click', () => {
    const suite = confirmation.appuyer();
    if (suite === 'attendre') return;
    clearTimeout(retour);
    if (suite === 'agir') {
      remettre();
      agir();
      return;
    }
    bouton.textContent = 'Toucher encore pour effacer';
    retour = setTimeout(remettre, REPENTIR);
  });
  return remettre;
}

/** Le petit bouton des listes de l'accueil. */
export function boutonRetirer(agir) {
  const bouton = creer('button', { type: 'button', className: 'petit', textContent: 'Retirer' });
  demanderDeuxFois(bouton, agir);
  return bouton;
}
