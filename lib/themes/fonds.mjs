// Les fonds : les lieux où les gens peuvent se retrouver. Une image dans `themes/_fonds/`, une ligne dans `fonds.json`,
// et c'est tout. Le décor posé devant les gens, neige ou paillettes, se choisit par son nom.

import fs from 'node:fs/promises';
import path from 'node:path';

const DOSSIER = '_fonds';
const IDENTIFIANT = /^[a-z0-9-]{1,60}$/;

function defautDuFond({ id, nom, decor }, decors, fichiers) {
  if (!IDENTIFIANT.test(id ?? '')) return 'identifiant refusé';
  if (typeof nom !== 'string' || nom.trim() === '') return '« nom » manque';
  if (!Object.hasOwn(decors, decor)) return `décor « ${decor} » inconnu`;
  const manquant = [`${id}.webp`, `${id}-petit.webp`].find((fichier) => !fichiers.has(fichier));
  return manquant ? `${manquant} introuvable` : null;
}

async function lireLaListe(dossier) {
  const { decors, fonds } = JSON.parse(await fs.readFile(path.join(dossier, 'fonds.json'), 'utf8'));
  return { decors, fonds, fichiers: new Set(await fs.readdir(dossier)) };
}

/** Les fonds utilisables, dans l'ordre du fichier. Un fond abîmé est écarté et signalé, les autres restent. */
export async function lireFonds(racine, journal) {
  const { decors, fonds, fichiers } = await lireLaListe(path.join(racine, DOSSIER)).catch((erreur) => {
    journal(`fonds illisibles : ${erreur.message}`); // la soirée se fait sans eux
    return { fonds: [] };
  });
  return fonds.flatMap((fond) => {
    const defaut = defautDuFond(fond, decors, fichiers);
    if (defaut) journal(`fond « ${fond.id} » écarté : ${defaut}`);
    return defaut ? [] : [{ ...fond, decor: decors[fond.decor] }];
  });
}
