// Remplit « demonstration/ » de photos d'exemple : les personnes inventées de tests/photos, habillées par
// chaque thème. Pour montrer le programme sans photographier personne.
//
//   npm run demo      puis ouvrir http://localhost:8420/ecran

import fs from 'node:fs/promises';
import path from 'node:path';

import { Parcours, attendreResultat } from '../tests/parcours.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const DEMONSTRATION = path.join(RACINE, 'demonstration');

const source = process.argv[2] ?? path.join(RACINE, 'tests', 'photos');
const fichiers = (await fs.readdir(source)).filter((nom) => nom.endsWith('.jpg')).sort();
const parcours = await Parcours.ouvrir();

/** Une photo portée par un thème, envoyée comme par le vrai téléphone. */
async function habiller(page, fichier, theme) {
  await parcours.photographier(page, path.join(source, fichier));
  await parcours.voyager(page);
  await parcours.porterLeTheme(page, theme);
  await page.click('#envoyer');
  await attendreResultat(page);
}

try {
  const page = await parcours.telephone();
  const themes = parcours.soiree.application.catalogue.themes.length;
  for (let theme = 0; theme < themes; theme++) {
    for (const fichier of fichiers) await habiller(page, fichier, theme);
    console.log(`thème ${theme + 1} sur ${themes}`);
  }
  await fs.rm(path.join(DEMONSTRATION, 'photos'), { recursive: true, force: true });
  await fs.cp(path.join(parcours.soiree.dossier, 'photos'), path.join(DEMONSTRATION, 'photos'), {
    recursive: true,
  });
} finally {
  await parcours.finir();
}
