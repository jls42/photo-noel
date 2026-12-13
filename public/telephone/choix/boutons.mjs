// Un bouton des rangées de choix : un dessin et un nom.

import { creer } from '../../commun/dom.mjs';
import { prendre } from '../../commun/prendre.mjs';

const PETITES = 'petit'; // le dossier des vignettes, dans celui de chaque thème

/** L'image d'un accessoire ou d'un personnage, en petit et dans sa couleur. */
export function icone(theme, image) {
  const { fichier, teinte } = prendre(theme.images, image);
  const dossier = `/themes/${theme.id}`;
  const dessin = creer('img', { alt: '', loading: 'lazy' });
  // Un thème ajouté à la main n'a pas forcément ses vignettes.
  dessin.addEventListener('error', () => (dessin.src = `${dossier}/${fichier}`), { once: true });
  dessin.src = `${dossier}/${PETITES}/${fichier}`;
  if (teinte) dessin.style.filter = `hue-rotate(${teinte}deg)`;
  return dessin;
}

/**
 * @param {object} choix
 * @param {string} choix.cle le même choix garde le même bouton
 * @param {() => (Node | string)[]} choix.icones des images, ou un simple signe
 * @param {string} [choix.genre] « portrait » ne garde que le haut du personnage, « lieu » remplit le bouton
 */
function bouton({ nom, icones, genre = '', hasard = false, action }) {
  const dessin = creer('span', { className: `icones ${genre}`, ariaHidden: 'true' });
  dessin.append(...icones());
  const element = creer(
    'button',
    { type: 'button', className: `choix ${hasard ? 'hasard' : ''}` },
    dessin,
    nom,
  );
  element.addEventListener('click', action);
  return element;
}

/**
 * Remplit une rangée. Tant que sa liste ne change pas, seule la marque du choix en cours se déplace : la rangée ne
 * revient pas au début, et le clavier ne perd pas sa place.
 */
export function remplir(rangee, choix) {
  const liste = choix.map(({ cle }) => cle).join(' ');
  if (rangee.dataset.liste !== liste) {
    rangee.dataset.liste = liste;
    rangee.replaceChildren(...choix.map(bouton));
  }
  const boutons = [...rangee.children];
  for (const [rang, { actif }] of choix.entries()) {
    boutons.at(rang).setAttribute('aria-pressed', String(Boolean(actif)));
  }
}
