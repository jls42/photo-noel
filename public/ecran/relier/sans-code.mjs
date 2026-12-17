// À la place du code, là où on le cherche : pourquoi il n'est pas encore là, et quoi faire.
//
// Au premier lancement sous Windows, le pare-feu ne laisse pas entrer les téléphones du Wi-Fi. Plutôt que de réclamer un droit
// d'entrée de jeu, on demande à la personne ce qu'elle préfère, et ce que chaque choix change pour les photos.

import { $ } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

import { VOIES } from './voies.mjs';

const DEMARCHES = {
  depart: { titre: 'Comment relier les téléphones ?', texte: '' },
  interdite: {
    titre: 'Un « Oui » à donner, une seule fois',
    texte: 'Pour le Wi-Fi, ce PC doit laisser entrer les téléphones. Windows va te demander ton accord.',
  },
  demandee: {
    titre: 'Windows te pose la question',
    texte:
      'Réponds « Oui ». Rien ne s’affiche ? Appuie sur la touche Windows : la question attend en bas de l’écran.',
  },
};

/** Rien n'est autorisé, et rien n'est encore choisi. */
export const auDepart = ({ voie, etat }) => voie === 'commun' && etat === 'interdite';

/** Une voie qui tarde dit pourquoi : c'est ici qu'on attend, donc ici qu'on le lit. */
export const tarde = ({ etat, message }) => etat === 'attente' && Boolean(message);

function textesDe(adresse) {
  const { voie, etat, message } = adresse;
  if (tarde(adresse)) return { titre: 'Encore un peu de patience…', texte: message };
  const { attente, coupee } = VOIES.get(voie);
  return DEMARCHES[etat] ?? (etat === 'coupee' ? coupee : attente);
}

export function montrerSansCode(adresse) {
  const { etat, url } = adresse;
  const depart = auDepart(adresse);
  const { titre, texte } = depart ? DEMARCHES.depart : textesDe(adresse);
  $('sans-code').hidden = Boolean(url);
  $('patience').hidden = etat !== 'attente';
  $('titre-sans-code').textContent = insecable(titre);
  $('texte-sans-code').textContent = insecable(texte);
  $('depart').hidden = !depart;
  $('demander-accord').hidden = depart || etat !== 'interdite';
  for (const id of ['etapes', 'reserve-code']) $(id).hidden = etat in DEMARCHES; // « scanne ce code » : il n'y en a pas
}

/** @param {(voie: string | null, accord?: boolean) => void} choisir null : la voie déjà choisie */
export function brancherSansCode(choisir) {
  const brancher = (id, ...choix) =>
    $(id).addEventListener('click', () => {
      $(id).blur(); // sinon Espace, la pause, l'actionnerait de nouveau
      choisir(...choix);
    });
  brancher('par-internet', 'internet');
  brancher('par-le-wifi', 'commun', true);
  brancher('demander-accord', null, true);
}
