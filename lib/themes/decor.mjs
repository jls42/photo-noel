// Ce que chaque élément de décor réclame.

const estTexte = (valeur) => typeof valeur === 'string' && valeur.trim() !== '';
const estListe = (valeur) => Array.isArray(valeur) && valeur.length > 0 && valeur.every(estTexte);

/** élément -> champ obligatoire et son contrôle */
export const ELEMENTS_CONNUS = {
  ampoules: {},
  aurore: {},
  etoiles: {},
  flocons: {},
  givre: {},
  glacons: {},
  guirlande: { image: estTexte },
  message: { texte: estTexte },
  'neige-au-sol': {},
  personnage: { images: estListe },
  rideau: {},
  'sucre-d-orge': {},
};

/** @returns {string[]} ce qui manque à un élément de décor */
export function defautsDeLElement(description) {
  const { element } = description;
  if (!Object.hasOwn(ELEMENTS_CONNUS, element)) return [`décor « ${element} » inconnu`];
  return Object.entries(ELEMENTS_CONNUS[element])
    .filter(([champ, bon]) => !bon(description[champ]))
    .map(([champ]) => `décor « ${element} » : « ${champ} » manque`);
}
