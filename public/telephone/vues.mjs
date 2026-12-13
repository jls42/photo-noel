// Une seule vue à l'écran à la fois. « Retour » ramène à l'accueil, sans quitter la page.

import { $ } from '../commun/dom.mjs';

import { prevenir } from './etat.mjs';
import { dire } from './phrase.mjs';

const VUES = ['accueil', 'direct', 'retouche', 'envoi', 'validation'];
const SOURDE = 500; // ms

let entendre;

export const visible = (vue) => !$(vue).hidden;

/** Un appui destiné à la vue précédente ne doit rien déclencher dans celle-ci. */
function ignorerLesAppuis() {
  document.body.classList.add('sourde');
  clearTimeout(entendre);
  entendre = setTimeout(() => document.body.classList.remove('sourde'), SOURDE);
}

export function montrer(vue) {
  if (visible(vue)) return;
  if (visible('accueil')) dire(); // lu : un message ne reste pas toute la soirée
  for (const nom of VUES) $(nom).hidden = nom !== vue;
  scrollTo(0, 0);
  ignorerLesAppuis();
  // Hors de l'accueil, une étape de plus dans l'historique : c'est elle que « Retour » consommera.
  if (vue !== 'accueil' && !history.state?.etape) history.pushState({ etape: true }, '');
  prevenir('vue', vue);
}

export function accueillir(message) {
  montrer('accueil');
  if (message) dire(message);
}

export const brancherRetour = () => addEventListener('popstate', () => accueillir());
