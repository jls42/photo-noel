// Ce qu'il faut faire pour relier le téléphone.

import { $, creer } from '../../commun/dom.mjs';
import { insecable } from '../../commun/texte.mjs';

import { etat } from '../etat.mjs';
import { avertissement } from './choix.mjs';
import { tarde } from './sans-code.mjs';
import { VOIES } from './voies.mjs';

/** Un antivirus a parfois son propre pare-feu, et notre accord ne vaut pas chez lui. Inutile une fois un téléphone venu. */
const autrePareFeu = ({ autrePareFeu: nom, url, voie }) => {
  if (!nom || !url || voie === 'internet' || etat.visites > 0) return undefined;
  const faire = nom === 'ufw' ? 'Ouvre-le : voir INSTALLATION.md' : 'Autorises-y « Node.js »';
  return `La page ne s'ouvre pas ? « ${nom} » protège ce PC. ${faire}.`;
};

export function expliquer(adresse) {
  const { url, voie, carte, total } = adresse;
  const { etapes, note = '' } = VOIES.get(voie);
  const message = tarde(adresse) ? undefined : adresse.message;
  if ($('etapes').dataset.voie !== voie) {
    $('etapes').replaceChildren(...etapes.map((etape) => creer('li', { textContent: insecable(etape) })));
    $('etapes').dataset.voie = voie;
  }
  $('note-voie').textContent = insecable(avertissement() ?? message ?? autrePareFeu(adresse) ?? note);
  $('adresse').textContent = url ? `${url}  (${carte})` : '';
  $('autre-carte').hidden = total < 2;
}
