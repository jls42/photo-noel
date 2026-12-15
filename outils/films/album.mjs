// Un album déjà bien rempli, pour que le grand écran ait de quoi montrer. Refait seulement s'il manque.

import fs from 'node:fs/promises';
import path from 'node:path';

import { enSuite } from '../../public/commun/suite.mjs';
import { attendreResultat } from '../../tests/parcours.mjs';

const RACINE = path.join(import.meta.dirname, '..', '..');
const DOSSIERS = ['docs/personnes', 'tests/photos'].map((dossier) => path.join(RACINE, dossier));
const TOURS = 3;

/** La photo inventée qui porte ce nom. Les trois premières servent aussi aux essais. */
export const personnes = (nom) => {
  const dossier = ['duo', 'groupe', 'portrait'].includes(nom) ? DOSSIERS[1] : DOSSIERS[0];
  return path.join(dossier, `${nom}.jpg`);
};

async function toutLeMonde() {
  const listes = await Promise.all(
    DOSSIERS.map(async (dossier) => (await fs.readdir(dossier)).map((nom) => path.join(dossier, nom))),
  );
  return listes.flat().filter((fichier) => fichier.endsWith('.jpg'));
}

async function photographierToutLeMonde(parcours) {
  const gens = await toutLeMonde();
  const page = await parcours.telephone();
  const prises = Array.from({ length: gens.length * TOURS }, (_, rang) => rang);
  await enSuite(prises, async (rang) => {
    await parcours.photographier(page, gens[rang % gens.length]);
    await parcours.voyager(page);
    await parcours.porterLeTheme(page, rang + Math.floor(rang / gens.length));
    await page.click('#envoyer');
    await attendreResultat(page);
  });
  await page.context().close();
}

/** Le programme a lu tout le dossier : le grand écran n'annoncera pas chaque photo comme une nouvelle. */
async function toutesConnues({ soiree }, nombre) {
  for (let i = 0; i < 100 && (await soiree.liste()).photos.length < nombre; i++)
    await new Promise((ok) => setTimeout(ok, 200));
}

/** @param {import('../../tests/parcours.mjs').Parcours} parcours @param {string} reserve où garder l'album d'un tournage à l'autre */
export async function remplirLAlbum(parcours, reserve) {
  const photos = path.join(parcours.soiree.dossier, 'photos');
  const garde = await fs.readdir(reserve).catch(() => []);
  if (garde.length > 0) await fs.cp(reserve, photos, { recursive: true, preserveTimestamps: true });
  else {
    await photographierToutLeMonde(parcours);
    await fs.cp(photos, reserve, { recursive: true, preserveTimestamps: true });
  }
  await toutesConnues(parcours, (await fs.readdir(photos)).length);
}
