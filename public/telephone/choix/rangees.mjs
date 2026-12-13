// Les rangées de boutons, remplies et tenues à jour.

import { ecouter, etat } from '../etat.mjs';
import { choixDesAccessoires } from './accessoires.mjs';
import { remplir } from './boutons.mjs';
import { choixDesDecorations } from './decorations.mjs';
import { choixDesTenues, choixDesThemes } from './direct.mjs';
import { choixDesFonds } from './fonds.mjs';

const RANGEES = {
  fonds: choixDesFonds,
  accessoires: choixDesAccessoires,
  decorations: choixDesDecorations,
  themes: choixDesThemes,
  tenues: choixDesTenues,
};

/** Fait glisser la rangée jusqu'à son choix en cours : tiré au sort, il peut être hors de vue. */
export function montrerLActif(rangee) {
  const actif = [...rangee.querySelectorAll('.choix:not(.hasard)[aria-pressed="true"]')].pop();
  actif?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

export function brancherRangees() {
  let tirage = ''; // le lieu et le thème du dernier passage
  ecouter('choix', () => {
    if (etat.themes.length === 0) return;
    for (const [nom, choix] of Object.entries(RANGEES))
      remplir(document.getElementById(`rangee-${nom}`), choix());
    const { fond, theme } = etat;
    if (tirage !== `${fond?.id} ${theme.id}`) {
      for (const nom of ['fonds', 'themes']) montrerLActif(document.getElementById(`rangee-${nom}`));
    }
    tirage = `${fond?.id} ${theme.id}`;
  });
}
