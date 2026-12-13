// Les filtres de la vitrine : comme en vrai, en dessin, père Noël. Décocher retire d'un coup toute une famille.

import { $ } from '../../commun/dom.mjs';

import { etat } from '../etat.mjs';
import { regler } from '../regler.mjs';

const VRAI = 'filtre-vrai';
const DESSIN = 'filtre-dessin';
const PERE_NOEL = 'filtre-pere-noel';

export function montrerFiltres() {
  const { style, sansPereNoel } = etat.reglages;
  $(VRAI).checked = style !== 'dessin';
  $(DESSIN).checked = style !== 'vrai';
  $(PERE_NOEL).checked = !sansPereNoel;
}

/** Il faut bien proposer quelque chose : décocher l'un des deux styles coche l'autre. */
function styleVoulu(touche) {
  if (!$(VRAI).checked && !$(DESSIN).checked) return touche === VRAI ? 'dessin' : 'vrai';
  if ($(VRAI).checked && $(DESSIN).checked) return 'tout';
  return $(VRAI).checked ? 'vrai' : 'dessin';
}

/** @param {(souci: string) => void} suite une fois le PC prévenu */
export function brancherFiltres(suite) {
  $('filtres').addEventListener('change', async ({ target }) => {
    const [cle, valeur] =
      target.id === PERE_NOEL ? ['sansPereNoel', !target.checked] : ['style', styleVoulu(target.id)];
    const souci = await regler(cle, valeur);
    montrerFiltres(); // en panne, les cases redisent ce qui vaut vraiment
    suite(souci);
  });
}
