// Un album déjà bien rempli, pour que le grand écran ait de quoi montrer. Refait seulement s'il manque.

import fs from 'node:fs/promises';
import path from 'node:path';

import { enSuite } from '../../public/commun/suite.mjs';
import { attendreResultat } from '../../tests/parcours.mjs';

import { COMPAGNONS, GENS, LIEUX, TENUES } from './album-photos.mjs';
import { preparer } from './mains.mjs';

const NOMBRE = 36; // de quoi garnir tout le sapin
const tour = (liste, rang) => liste[rang % liste.length];

async function photographierToutLeMonde(parcours) {
  const page = await parcours.telephone();
  await enSuite(
    Array.from({ length: NOMBRE }, (_, rang) => rang),
    async (rang) => {
      const tenue = {
        fond: tour(LIEUX, rang),
        accessoires: tour(TENUES, rang),
        decorations: [tour(COMPAGNONS, rang)],
      };
      await preparer({ parcours, page }, tour(GENS, rang), tenue);
      await page.click('#envoyer');
      await attendreResultat(page);
    },
  );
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
