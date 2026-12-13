// Ce qu'il faut faire pour relier le téléphone, et où en est la voie choisie.

import { $, creer } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

import { avertissement } from './choix.mjs';
import { VOIES } from './voies.mjs';

export function expliquer({ url, voie, etat: ouverture, message, carte, total }) {
  const { etapes, attente, coupee, note = '' } = VOIES.get(voie);
  if ($('etapes').dataset.voie !== voie) {
    $('etapes').replaceChildren(...etapes.map((etape) => creer('li', { textContent: insecable(etape) })));
    $('etapes').dataset.voie = voie;
  }
  $('note-voie').textContent = insecable(avertissement() ?? message ?? note);
  const sansCode = ouverture === 'coupee' ? coupee : attente;
  $('adresse').textContent = url ? `${url}  (${carte})` : insecable(sansCode);
  $('autre-carte').hidden = total < 2;
}
