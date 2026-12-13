// Les onglets de la retouche : un seul choix à la fois, pour laisser la place à la photo.

import { $ } from '../../commun/dom.mjs';
import { prendre } from '../../commun/prendre.mjs';

import { changer, ecouter, etat } from '../etat.mjs';
import { montrerLActif } from './rangees.mjs';

const ONGLETS = {
  fonds: 'Choisis un lieu : les gens s’y retrouvent.',
  accessoires: 'Pour tout le monde. Touche une personne pour ne changer qu’elle.',
  decorations: 'Touche un dessin pour l’ajouter, puis glisse-le où tu veux.',
};
const noms = Object.keys(ONGLETS);

function ouvrir(nom, { parler = true } = {}) {
  for (const autre of noms) {
    const choisi = autre === nom;
    $(`onglet-${autre}`).setAttribute('aria-selected', String(choisi));
    $(`onglet-${autre}`).tabIndex = choisi ? 0 : -1;
    $(`rangee-${autre}`).hidden = !choisi;
  }
  montrerLActif($(`rangee-${nom}`));
  if (parler) $('aide-retouche').textContent = prendre(ONGLETS, nom);
}

/** Au clavier, les flèches passent d'un onglet à l'autre. */
function suivreLesFleches(evenement) {
  const pas = { ArrowRight: 1, ArrowLeft: -1 }[evenement.key];
  if (!pas) return;
  const ici = noms.findIndex((nom) => $(`onglet-${nom}`) === document.activeElement);
  const nom = noms[(ici + pas + noms.length) % noms.length];
  ouvrir(nom);
  $(`onglet-${nom}`).focus();
}

/** Le doigt sur une personne ou une décoration ouvre l'onglet qui la concerne. */
function suivreLeDoigt() {
  const { choisie, objetChoisi } = etat;
  if (choisie) ouvrir('accessoires', { parler: false });
  if (objetChoisi) ouvrir('decorations', { parler: false });
}

export function brancherOnglets() {
  for (const nom of noms) {
    $(`onglet-${nom}`).addEventListener('click', () => {
      if (etat.choisie || etat.objetChoisi) changer({ choisie: null, objetChoisi: null }, 'dessin', 'choix');
      ouvrir(nom);
    });
  }
  $('onglets').addEventListener('keydown', suivreLesFleches);
  ecouter('choix', suivreLeDoigt);
}
