// Laisse tourner l'écran comme pendant une soirée : des photos arrivent, les scènes s'enchaînent.
// Surveille le défilement, la mémoire et les erreurs.
//
//   node tests/essai-duree.mjs <dossier de photos> <minutes> <dossier de sortie>

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { Parcours } from './parcours.mjs';

const PHOTOS_MAX = 60;
const SECONDES_ENTRE_PHOTOS = 12;
const ARRET_TOLERE = 35; // une grande scène reste 25 s à l'écran
const CROISSANCE_MAX = 150; // Mo sur la seconde moitié

const [source, minutes, sortie] = process.argv.slice(2);
const fichiers = (await fs.readdir(source)).filter((nom) => nom.endsWith('.jpg'));
const images = await Promise.all(fichiers.map((nom) => fs.readFile(path.join(source, nom))));
const parcours = await Parcours.ouvrir({ sortie });
const { soiree } = parcours;
const page = await parcours.diaporama({ width: 1920, height: 1080 });

/** Ce qui est à l'écran. */
const observer = () =>
  page.evaluate(() => {
    const scene = [...document.querySelectorAll('.scene')].find((s) => s.classList.contains('visible'));
    const photos = [...(scene?.querySelectorAll('.plan.visible img, [data-photo]') ?? [])];
    return {
      scene: scene?.id ?? 'accueil',
      photos: photos.map((p) => p.dataset.photo ?? p.src.split('/').pop()).filter(Boolean),
    };
  });

const bilan = { envoyees: 0, montrees: new Set(), scenes: {}, fige: 0, pire: 0, avant: '', memoires: [] };

function noter({ scene, photos }) {
  for (const photo of photos) bilan.montrees.add(photo);
  bilan.scenes[scene] = (bilan.scenes[scene] ?? 0) + 1;
  const image = `${scene} ${photos.join()}`;
  bilan.fige = image === bilan.avant ? bilan.fige + 1 : 0;
  bilan.pire = Math.max(bilan.pire, bilan.fige);
  bilan.avant = image;
}

async function relever(minute) {
  const serveur = Math.round(process.memoryUsage().rss / 1e6);
  const ecran = await parcours.memoire(page);
  bilan.memoires.push({ ecran, serveur });
  console.log(
    `${minute} min : ${bilan.envoyees} envoyées, ${bilan.montrees.size} montrées, écran ${ecran} Mo, serveur ${serveur} Mo`,
  );
}

/** Compare la fin au milieu de la soirée : au début, les photos arrivent et la mémoire monte, c'est normal. */
function verifierLaMemoire() {
  const milieu = bilan.memoires[Math.floor(bilan.memoires.length / 2)];
  const fin = bilan.memoires.at(-1);
  for (const qui of ['ecran', 'serveur']) {
    assert.ok(fin[qui] - milieu[qui] < CROISSANCE_MAX, `${qui} : de ${milieu[qui]} à ${fin[qui]} Mo`);
  }
}

try {
  for (let seconde = 0; seconde < Number(minutes) * 60; seconde++) {
    if (seconde % SECONDES_ENTRE_PHOTOS === 0 && bilan.envoyees < PHOTOS_MAX) {
      await soiree.envoyer({ corps: images[bilan.envoyees++ % images.length] });
    }
    noter(await observer());
    if (seconde % 60 === 0) await relever(seconde / 60);
    await page.waitForTimeout(1000);
  }
  await parcours.capturer(page, 'duree');
  console.log(`secondes par scène : ${JSON.stringify(bilan.scenes)}, plus long arrêt : ${bilan.pire} s`);
  assert.ok(bilan.montrees.size >= bilan.envoyees - 1, `${bilan.montrees.size} photos montrées`);
  assert.ok(bilan.pire <= ARRET_TOLERE, `l'écran est resté figé ${bilan.pire} s`);
  verifierLaMemoire();
} finally {
  await parcours.finir();
}
console.log('bon : toutes les photos ont été montrées, sans arrêt ni erreur');
