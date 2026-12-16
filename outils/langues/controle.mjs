// Une traduction garde la charpente du français : mêmes titres, mêmes commandes, mêmes liens, mêmes tableaux.

import { sansCommandes, titres } from './liens.mjs';

const tous = (texte, motif) => [...texte.matchAll(motif)].map(([trouve]) => trouve);
const niveaux = (texte) => titres(texte).map((titre) => titre.indexOf(' '));
const commandes = (texte) => tous(texte, /^ *```[^]*?^ *```$/gm).map((bloc) => bloc.replace(/^ +/gm, ''));
const adresses = (texte) =>
  [...sansCommandes(texte).matchAll(/(?:\]\(|src=")([^)"#]+)/g)]
    .map(([, adresse]) => adresse)
    .filter((adresse) => !adresse.includes('img.shields.io'))
    .sort((a, b) => a.localeCompare(b));
const lignes = (texte) => tous(texte, /^\|.*\|$/gm).map((ligne) => ligne.split(/(?<!\\)\|/).length);

const MESURES = { titres: niveaux, commandes, adresses, tableaux: lignes };

/** @returns {string[]} ce qui diffère ; vide si tout y est */
export function comparer(traduit, francais) {
  const differe = (mesure) => JSON.stringify(mesure(traduit)) !== JSON.stringify(mesure(francais));
  const defauts = Object.entries(MESURES).flatMap(([nom, mesure]) => (differe(mesure) ? [nom] : []));
  const ancres = titres(traduit).length;
  return ancres === 0 ? [...defauts, 'aucun titre'] : defauts;
}
