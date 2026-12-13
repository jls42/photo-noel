// Le panneau des réglages. Il se construit tout seul à partir de la description donnée par le PC.

import { $, creer } from '/commun/dom.mjs';

import { etat, prevenir } from '../etat.mjs';
import { agir, lire } from '../pc.mjs';
import { champLogo } from './champ-logo.mjs';
import { creerChamp } from './champs.mjs';
import { champVitrine } from './vitrine.mjs';

const MUET = 'Le programme ne répond pas. Réessaie dans un instant.';

/** Ceux qui s'enregistrent eux-mêmes. */
const A_PART = { logo: champLogo, ecartes: champVitrine };

function appliquer(valeurs) {
  $('souci-reglages').textContent = valeurs.erreur ?? '';
  if (valeurs.erreur) return;
  etat.reglages = valeurs;
  actualiserDependances();
  prevenir('reglages');
}

/** Un réglage qui dépend d'un autre ne s'affiche que si celui-ci est actif. */
function actualiserDependances() {
  for (const ligne of document.querySelectorAll('[data-si]')) {
    ligne.hidden = !etat.reglages[ligne.dataset.si];
  }
}

function ligne([cle, description], valeurs) {
  const modifier = async (valeur) => {
    const reponse = await agir('reglages', { corps: { cle, valeur } }).catch(() => ({ erreur: MUET }));
    appliquer(reponse);
    if (reponse.erreur && 'value' in champ) champ.value = etat.reglages[cle]; // ce qui vaut vraiment
  };
  const champ =
    A_PART[description.type]?.(valeurs[cle], appliquer) ?? creerChamp(description, valeurs[cle], modifier);
  champ.id = `reglage-${cle}`;
  const titre = creer('label', { htmlFor: champ.id, textContent: description.titre });
  const texte = creer('div', {}, titre);
  if (description.aide) texte.append(creer('p', { textContent: description.aide }));
  const rangee = creer('div', { className: 'reglage' }, texte, champ);
  if (description.si) rangee.dataset.si = description.si;
  return rangee;
}

export async function ouvrirReglages() {
  const reponse = await lire('reglages').catch(() => null);
  if (!reponse) return;
  const { schema, valeurs } = reponse;
  etat.reglages = valeurs;
  $('liste-reglages').replaceChildren(...Object.entries(schema).map((reglage) => ligne(reglage, valeurs)));
  actualiserDependances();
  $('reglages').showModal();
}

export function brancherReglages() {
  $('fermer-reglages').addEventListener('click', () => $('reglages').close());
  $('fermer-vitrine').addEventListener('click', () => $('vitrine').close());
}
