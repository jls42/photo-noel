// Le catalogue : un dossier de `themes/` = un thème. En ajouter un ne demande pas de toucher au code.

import fs from 'node:fs/promises';
import path from 'node:path';

import { lireFonds } from './fonds.mjs';
import { defautsDuTheme } from './verifier.mjs';

const IDENTIFIANT = /^[a-z0-9-]{1,60}$/;

async function lireTheme(racine, id) {
  const dossier = path.join(racine, id);
  const fichiers = new Set(await fs.readdir(dossier));
  const theme = await fs
    .readFile(path.join(dossier, 'theme.json'), 'utf8')
    .then(JSON.parse)
    .catch(() => null);
  return { id, theme, defauts: defautsDuTheme(theme, fichiers) };
}

/** Tous les thèmes, bons ou non, avec leurs défauts. */
export async function examinerThemes(racine) {
  const entrees = await fs.readdir(racine, { withFileTypes: true });
  const dossiers = entrees.filter((entree) => entree.isDirectory() && IDENTIFIANT.test(entree.name));
  return Promise.all(dossiers.map(({ name }) => lireTheme(racine, name)));
}

/** Les thèmes utilisables, dans l'ordre d'affichage. Un thème défectueux est écarté et signalé. */
export async function lireCatalogue(racine, journal) {
  const examines = await examinerThemes(racine);
  for (const { id, defauts } of examines.filter((examen) => examen.defauts.length > 0)) {
    journal(`thème « ${id} » écarté : ${defauts.join(' ; ')}`);
  }
  return examines
    .filter(({ defauts }) => defauts.length === 0)
    .map(({ id, theme }) => ({ id, ...theme }))
    .sort((a, b) => (a.ordre ?? 99) - (b.ordre ?? 99) || a.nom.localeCompare(b.nom, 'fr'));
}

export const ouvrirCatalogue = async (racine, journal) => ({
  themes: await lireCatalogue(racine, journal),
  fonds: await lireFonds(racine, journal),
});
