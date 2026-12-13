// Refait les captures du README et du mode d'emploi, avec les personnes inventées de tests/photos.
//
//   node outils/captures.mjs

import fs from 'node:fs/promises';
import path from 'node:path';

import { Parcours, attendreResultat } from '../tests/parcours.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const PHOTOS = path.join(RACINE, 'tests', 'photos');
const QUALITE = 82;

const parcours = await Parcours.ouvrir();
const { soiree } = parcours;

const GUIDE = path.join('public', 'guide', 'images');

const enregistrer = (page, nom, dossier = GUIDE) =>
  page.screenshot({ path: path.join(RACINE, dossier, `${nom}.jpg`), type: 'jpeg', quality: QUALITE });

/** Chaque photo d'essai, habillée par plusieurs thèmes ; la dernière reste en retouche pour la capture. */
async function remplir() {
  await soiree.regler('sansPereNoel', true); // le mode d'emploi s'ouvre parfois devant quelqu'un qui en a peur
  const page = await parcours.telephone();
  const fichiers = (await fs.readdir(PHOTOS)).filter((nom) => nom.endsWith('.jpg')).sort();
  const rangs = soiree.application.catalogue.themes.keys();
  for await (const [rang, fichier] of [...rangs].flatMap((un) => fichiers.map((nom) => [un, nom]))) {
    await parcours.photographier(page, path.join(PHOTOS, fichier));
    await parcours.voyager(page);
    await parcours.porterLeTheme(page, rang);
    await page.click('#envoyer');
    await attendreResultat(page);
  }
  await parcours.photographier(page, path.join(PHOTOS, 'groupe.jpg'));
  await parcours.voyager(page);
  await enregistrer(page, 'telephone', 'docs');
}

async function photographierLEcran() {
  await soiree.regler('affichage', 'une');
  const page = await parcours.ecran({ width: 1280, height: 720 });
  await page.waitForTimeout(1500);
  for await (const [touche, nom] of [
    ['m', 'mur'],
    ['s', 'sapin'],
    ['b', 'boule-a-neige'],
  ]) {
    await page.keyboard.press(touche);
    await page.waitForTimeout(4500);
    await enregistrer(page, nom);
  }
}

try {
  await remplir();
  await photographierLEcran();
} finally {
  await parcours.finir();
}
console.log('téléphone, mur, sapin et boule à neige');
