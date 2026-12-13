// Un champ de saisie par type de réglage.

import { creer } from '../../commun/dom.mjs';

function ouiNon(_, valeur, changer) {
  const champ = creer('input', { type: 'checkbox', checked: valeur, className: 'interrupteur' });
  champ.setAttribute('role', 'switch');
  champ.addEventListener('change', () => changer(champ.checked));
  return champ;
}

function choix({ choix: possibles }, valeur, changer) {
  const options = Object.entries(possibles).map(([value, textContent]) =>
    creer('option', { value, textContent, selected: value === valeur }),
  );
  const champ = creer('select', {}, ...options);
  champ.addEventListener('change', () => changer(champ.value));
  return champ;
}

function texte({ longueur }, valeur, changer) {
  const champ = creer('input', { type: 'text', value: valeur, maxLength: longueur, autocomplete: 'off' });
  champ.spellcheck = false;
  champ.addEventListener('change', () => changer(champ.value.trim()));
  return champ;
}

const CHAMPS = { 'oui-non': ouiNon, choix, texte };

export const creerChamp = (description, valeur, changer) =>
  CHAMPS[description.type](description, valeur, changer);
