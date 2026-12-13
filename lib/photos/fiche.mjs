// La fiche d'un fichier du dossier : ce qu'on en sait, et si on peut le montrer.

import fs from 'node:fs/promises';

import { verrouille } from './disque.mjs';
import { identifiant } from './empreintes.mjs';
import { OCTETS_UTILES, typeImage } from './format.mjs';
import { lireNom } from './noms.mjs';

const TAILLE_MAX = 40 * 1024 * 1024;

/** Sans `type`, le fichier vient d'une copie à la main : il reste à vérifier. */
export function nouvelleFiche(nom, { size, mtimeMs }, type = null) {
  return {
    id: identifiant(nom),
    nom,
    taille: size,
    date: mtimeMs,
    ...lireNom(nom), // cadre et marque de l'envoi
    type,
    etat: type ? 'valide' : 'a-verifier',
  };
}

export const aChange = (fiche, { size, mtimeMs }) => fiche?.taille !== size || fiche.date !== mtimeMs;

async function premiersOctets(chemin) {
  const fichier = await fs.open(chemin, 'r');
  try {
    const { buffer, bytesRead } = await fichier.read(Buffer.alloc(OCTETS_UTILES), 0, OCTETS_UTILES, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await fichier.close();
  }
}

/** Décide si un fichier est une image montrable. Encore verrouillé : on verra au prochain passage. */
export async function verifier(fiche, chemin, journal) {
  try {
    fiche.type = typeImage(await premiersOctets(chemin));
  } catch (erreur) {
    if (verrouille(erreur)) return;
  }
  fiche.etat = fiche.type && fiche.taille <= TAILLE_MAX ? 'valide' : 'ignoree';
  if (fiche.etat === 'ignoree') journal(`fichier ignoré (image illisible ou trop grosse) : ${fiche.nom}`);
}
