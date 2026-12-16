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

/** Le bouton est une image : son texte se lit dans son adresse. On y met celui de la traduction. */
export const traduireLesBoutons = (texte) =>
  texte.replace(BOUTON, (_, nom, suite) => {
    const gauche = encodeURIComponent(nom.replaceAll('-', '--').replaceAll('_', '__').replaceAll(' ', '_'));
    return `![${nom}](https://img.shields.io/badge/${gauche}-${suite.replace('2_minutes', '2_min')})`;
  });
