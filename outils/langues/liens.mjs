// Une traduction change de dossier et de titres : ses liens et ses boutons doivent suivre.

const TITRE = /^#{1,6} (.+)$/gm;
const BOUTON =
  /!\[([^\]]+)\]\(https:\/\/img\.shields\.io\/badge\/[^)]*?-((?:2_minutes-)?[0-9a-f]{6}\?style=for-the-badge)\)/g;

/** Le texte sans ses blocs de commandes, où un « # » n'est pas un titre. */
export const sansCommandes = (texte) => texte.replace(/^ *```[^]*?^ *```$/gm, '');

export const titres = (texte) => [...sansCommandes(texte).matchAll(TITRE)].map(([ligne]) => ligne);

/** L'adresse que GitHub donne à un titre. */
export const ancre = (titre) =>
  titre
    .replace(/^#+ /, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replaceAll(' ', '-');

/** Depuis docs/langues, tout ce qui est dans le dépôt se trouve deux dossiers plus haut. */
export const remonter = (texte) =>
  texte.replace(/\]\((?![a-z]+:|#|<)/g, '](../../').replace(/(<img src=")(?!https?:)/g, '$1../../');

/** Chaque lien vers un titre français mène au même titre, traduit. */
export function suivreLesTitres(traduit, francais) {
  const avant = titres(francais).map(ancre);
  const apres = titres(traduit).map(ancre);
  return traduit.replace(/\]\(#([^)]+)\)/g, (lien, cible) => {
    const rang = avant.indexOf(decodeURIComponent(cible));
    return rang >= 0 && apres[rang] ? `](#${apres[rang]})` : lien;
  });
}

/** Le site parle français et anglais : les autres langues mènent à sa page anglaise. */
export const menerAuSiteAnglais = (texte) =>
  texte.replaceAll('](https://trombine.jls42.org)', '](https://trombine.jls42.org/en/)');

/** Ces écritures lient leurs lettres : le grand style de bouton, qui les espace, les rendrait illisibles. */
const LIEES = new Set(['ar', 'hi']);

/** Le bouton est une image : son texte se lit dans son adresse. On y met celui de la traduction. */
export const traduireLesBoutons = (texte, langue) =>
  texte.replace(BOUTON, (_, nom, suite) => {
    const gauche = encodeURIComponent(nom.replaceAll('-', '--').replaceAll('_', '__').replaceAll(' ', '_'));
    const droite = suite.replace('2_minutes', '2_min');
    const style = LIEES.has(langue) ? droite.replace('for-the-badge', 'flat-square') : droite;
    return `![${nom}](https://img.shields.io/badge/${gauche}-${style})`;
  });
