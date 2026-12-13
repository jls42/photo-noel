// Les codes secrets : un téléphone présente celui de son QR code. L'écran, lui, n'est servi qu'à ce PC : voir
// provenance.mjs.

import crypto from 'node:crypto';

// Ni 0/O, ni 1/I/L : le code peut être recopié à la main.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LONGUEUR = 10;

export const nouveauCode = () =>
  Array.from({ length: LONGUEUR }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');

export const codeValable = (code) =>
  typeof code === 'string' && code.length === LONGUEUR && [...code].every((c) => ALPHABET.includes(c));

/** Comparaison à durée constante : le temps de réponse ne renseigne pas sur le code. */
export function memeTexte(a, b) {
  const empreinte = (texte) => crypto.createHash('sha256').update(String(texte)).digest();
  return crypto.timingSafeEqual(empreinte(a), empreinte(b));
}
