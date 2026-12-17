// Ce qu'il faut faire pour relier le téléphone, et où en est la voie choisie.

import { $, creer } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

import { etat } from '../etat.mjs';
import { avertissement } from './choix.mjs';
import { VOIES } from './voies.mjs';

/** Un antivirus a parfois son propre pare-feu, et notre accord ne vaut pas chez lui. Inutile une fois un téléphone venu. */
const autrePareFeu = ({ autrePareFeu: nom, url, voie }) => {
  if (!nom || !url || voie === 'internet' || etat.visites > 0) return undefined;
  const faire = nom === 'ufw' ? 'Ouvre-le : voir INSTALLATION.md' : 'Autorises-y « Node.js »';
  return `La page ne s'ouvre pas ? « ${nom} » protège ce PC. ${faire}.`;
};

/** Pas de code : pourquoi ? Quand il manque l'accord, c'est dit à la place du code. */
const sansCode = (ouverture, { attente, coupee }) => {
  if (ouverture === 'interdite' || ouverture === 'demandee') return '';
  return ouverture === 'coupee' ? coupee : attente;
};

export function expliquer(adresse) {
  const { url, voie, etat: ouverture, message, carte, total } = adresse;
  const { etapes, note = '', ...textes } = VOIES.get(voie);
  if ($('etapes').dataset.voie !== voie) {
    $('etapes').replaceChildren(...etapes.map((etape) => creer('li', { textContent: insecable(etape) })));
    $('etapes').dataset.voie = voie;
  }
  $('note-voie').textContent = insecable(avertissement() ?? message ?? autrePareFeu(adresse) ?? note);
  $('adresse').textContent = url ? `${url}  (${carte})` : insecable(sansCode(ouverture, textes));
  $('autre-carte').hidden = total < 2;
}
