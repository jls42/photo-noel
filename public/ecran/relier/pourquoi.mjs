// Pourquoi il n'y a pas encore de code, et quoi faire : les mots.

import { VOIES } from './voies.mjs';

/** Le Wi-Fi attend un accord : où en est-on ? */
export const DEMARCHES = new Map(
  Object.entries({
    depart: { titre: 'Comment relier les téléphones ?', texte: '' },
    interdite: {
      titre: 'Un « Oui » à donner, une seule fois',
      texte: 'Pour le Wi-Fi, ce PC doit laisser entrer les téléphones. Windows va te demander ton accord.',
    },
    demandee: {
      titre: 'Windows te pose la question',
      texte:
        'Réponds « Oui », et le QR code arrive. Rien ne s’affiche ? Appuie sur la touche Windows : la question attend en bas de l’écran.',
    },
  }),
);

/** Rien n'est autorisé, et rien n'est encore choisi. */
export const auDepart = ({ voie, etat }) => voie === 'commun' && etat === 'interdite';

/** Une voie qui tarde dit pourquoi : c'est ici qu'on attend, donc ici qu'on le lit. */
export const tarde = ({ etat, message }) => etat === 'attente' && Boolean(message);

/** @returns {{titre: string, texte: string}} ce qu'on lit à la place du code */
export function textesDe(adresse) {
  const { voie, etat, message } = adresse;
  if (auDepart(adresse)) return DEMARCHES.get('depart');
  if (tarde(adresse)) return { titre: 'Encore un peu de patience…', texte: message };
  const { attente, coupee } = VOIES.get(voie);
  return DEMARCHES.get(etat) ?? (etat === 'coupee' && coupee ? coupee : attente);
}
