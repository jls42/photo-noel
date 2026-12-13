// Remplit « demonstration/ » de photos d'exemple : les personnes inventées de tests/photos, habillées par
// chaque thème. Pour montrer le programme sans photographier personne.
//
//   npm run demo      fait les photos, lance le programme, puis ouvrir http://localhost:8420/ecran

import fs from 'node:fs/promises';
import path from 'node:path';

import { enSuite } from '../public/commun/suite.mjs';
import { Parcours, attendreResultat } from '../tests/parcours.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const DEMONSTRATION = path.join(RACINE, 'demonstration');

const PHOTOS = path.join(RACINE, 'tests', 'photos');

const fichiers = (await fs.readdir(PHOTOS)).filter((nom) => nom.endsWith('.jpg')).sort();
const parcours = await Parcours.ouvrir();

/** Une photo portée par un thème, envoyée comme par le vrai téléphone. */
async function habiller(page, fichier, theme) {
  await parcours.photographier(page, path.join(PHOTOS, fichier));
  await parcours.voyager(page);
  await parcours.porterLeTheme(page, theme);
  await page.click('#envoyer');
  await attendreResultat(page);
}

try {
  const page = await parcours.telephone();
  const { themes } = parcours.soiree.application.catalogue;
  await enSuite(themes, async ({ nom }, rang) => {
    await enSuite(fichiers, (fichier) => habiller(page, fichier, rang));
    console.log(`${nom} (${rang + 1} sur ${themes.length})`);
  });
  await fs.rm(path.join(DEMONSTRATION, 'photos'), { recursive: true, force: true });
  await fs.cp(path.join(parcours.soiree.dossier, 'photos'), path.join(DEMONSTRATION, 'photos'), {
    recursive: true,
  });
} finally {
  await parcours.finir();
}

process.env.TROMBINE_DOSSIER = DEMONSTRATION;
await import('../serveur.mjs');
