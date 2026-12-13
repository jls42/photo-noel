// Petits raccourcis pour la page, sans jamais interpréter de texte comme du HTML.

export const $ = (id) => document.getElementById(id);

/** creer('button', { className: 'petit', textContent: 'Retirer' }, ...enfants) */
export function creer(balise, proprietes = {}, ...enfants) {
  const element = Object.assign(document.createElement(balise), proprietes);
  element.append(...enfants);
  return element;
}

export const creerToile = (largeur, hauteur) =>
  creer('canvas', { width: Math.round(largeur), height: Math.round(hauteur) });

/** Attend que le navigateur ait vraiment affiché ce qui précède, avant un calcul qui le bloque. */
export const imagePeinte = () =>
  new Promise((ok) => {
    requestAnimationFrame(() => requestAnimationFrame(ok));
  });

export const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
