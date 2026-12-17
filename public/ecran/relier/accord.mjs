// À la place du code, quand le pare-feu de ce PC n'a pas encore d'accord pour les téléphones du Wi-Fi. Rien n'a été demandé à
// l'installation : on le demande ici, à la personne qui en a besoin, et elle sait pourquoi.

import { $ } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

const TEXTES = new Map([
  [
    'interdite',
    {
      titre: 'Un « Oui » à donner, une seule fois',
      texte: 'Pour le Wi-Fi, ce PC doit laisser entrer les téléphones. Windows va te demander ton accord.',
    },
  ],
  [
    'demandee',
    {
      titre: 'Windows te pose la question',
      texte:
        'Réponds « Oui ». Rien ne s’affiche ? Appuie sur la touche Windows : la question attend en bas de l’écran.',
    },
  ],
]);

export function montrerAccord({ etat }) {
  const textes = TEXTES.get(etat);
  $('accord').hidden = !textes;
  for (const id of ['etapes', 'reserve-code']) $(id).hidden = Boolean(textes); // « scanne ce code » : il n'y en a pas
  if (!textes) return;
  $('titre-accord').textContent = insecable(textes.titre);
  $('texte-accord').textContent = insecable(textes.texte);
  $('demander-accord').hidden = etat === 'demandee';
}

/** @param {() => void} demander */
export function brancherAccord(demander) {
  const bouton = $('demander-accord');
  bouton.addEventListener('click', () => {
    bouton.blur(); // sinon Espace, la pause, l'actionnerait de nouveau
    demander();
  });
}
