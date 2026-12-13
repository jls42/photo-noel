// Lecture d'un envoi, sans jamais garder en mémoire plus que le maximum annoncé.

import { Refus } from './erreurs.mjs';

const DEMANDE_MAX = 16 * 1024;

const tropGros = () => new Refus(413, 'Fichier trop gros.');

export async function lireCorps(req, maximum) {
  if (Number(req.headers['content-length'] ?? 0) > maximum) throw tropGros();
  const morceaux = [];
  let taille = 0;
  for await (const morceau of req) {
    taille += morceau.length;
    if (taille > maximum) throw tropGros();
    morceaux.push(morceau);
  }
  return Buffer.concat(morceaux);
}

/** Une petite demande de l'écran, en JSON. */
export async function lireDemande(req) {
  const texte = (await lireCorps(req, DEMANDE_MAX)).toString('utf8');
  try {
    return { ...JSON.parse(texte) };
  } catch {
    throw new Refus(400, 'Demande illisible.');
  }
}
