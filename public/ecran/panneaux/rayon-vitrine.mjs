// Un rayon de la vitrine : son titre, « tout garder, tout retirer », et une image à toucher par élément.

import { creer } from '../../commun/dom.mjs';

function creerCase({ cle, nom, image, teinte }, changer) {
  const dessin = creer('img', { src: image, alt: '', loading: 'lazy' });
  if (teinte) dessin.style.filter = `hue-rotate(${teinte}deg)`;
  const element = creer('button', { type: 'button', className: 'case' }, dessin, creer('span', {}, nom));
  element.dataset.cle = cle;
  element.addEventListener('click', () => changer([cle], element.getAttribute('aria-pressed') !== 'true'));
  return element;
}

/** @param {(cles: string[], proposees: boolean) => void} changer */
export function creerRayon(nom, titre, elements, changer) {
  const cles = elements.map(({ cle }) => cle);
  const tout = (texte, proposees) => {
    const bouton = creer('button', { type: 'button', textContent: texte });
    bouton.addEventListener('click', () => changer(cles, proposees));
    return bouton;
  };
  const compte = creer('span', { className: 'compte' });
  const tete = creer('h3', {}, titre, ' ', compte);
  const barre = creer(
    'div',
    { className: 'tete' },
    tete,
    tout('Tout garder', true),
    tout('Tout retirer', false),
  );
  const cases = creer('div', { className: 'cases' }, ...elements.map((un) => creerCase(un, changer)));
  return creer('section', { className: `rayon ${nom}` }, barre, cases);
}

/** @param {Set<string>} ecartes */
export function marquer(rayon, ecartes) {
  const cases = [...rayon.querySelectorAll('.case')];
  for (const element of cases)
    element.setAttribute('aria-pressed', String(!ecartes.has(element.dataset.cle)));
  const restent = cases.filter(({ dataset }) => !ecartes.has(dataset.cle)).length;
  rayon.querySelector('.compte').textContent = `${restent} sur ${cases.length}`;
}
