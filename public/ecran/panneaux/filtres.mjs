// Les filtres de la vitrine : comme en vrai, en dessin, père Noël, alcool, humains et lutins. Décocher retire d'un coup toute une famille.

import { $ } from '../../commun/dom.mjs';
import { prendre } from '../../commun/prendre.mjs';

import { etat } from '../etat.mjs';
import { regler } from '../regler.mjs';

const VRAI = 'filtre-vrai';
const DESSIN = 'filtre-dessin';
/** La case dit « avec », le réglage dit « sans ». */
const SANS = new Map([
  ['filtre-pere-noel', 'sansPereNoel'],
  ['filtre-alcool', 'sansAlcool'],
  ['filtre-humains', 'sansHumains'],
]);

export function montrerFiltres() {
  const { style } = etat.reglages;
  $(VRAI).checked = style !== 'dessin';
  $(DESSIN).checked = style !== 'vrai';
  for (const [filtre, reglage] of SANS) $(filtre).checked = !prendre(etat.reglages, reglage);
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
    const sans = SANS.get(target.id);
    const souci = await (sans ? regler(sans, !target.checked) : regler('style', styleVoulu(target.id)));
    montrerFiltres(); // en panne, les cases redisent ce qui vaut vraiment
    suite(souci);
  });
}
