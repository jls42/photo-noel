// Le téléphone posé en photomaton pendant des heures : des photos en direct, l'une après l'autre. Surveille
// la mémoire de la page, la caméra et les images par seconde.
//
//   node tests/essai-photomaton.mjs <video.mjpeg> <minutes> <dossier de sortie>

import assert from 'node:assert/strict';
import path from 'node:path';

import {
  allumees,
  cadence,
  enRoute,
  ouvrirPageSecurisee,
  passerAvertissement,
  preparerCamera,
} from './camera.mjs';
import { Parcours, attendreResultat } from './parcours.mjs';

// Mo entre la première série et la dernière. La mémoire monte d'abord de 130 Mo environ, puis plafonne (mesuré
// jusqu'à 360 photos). Une toile oubliée coûterait 8 Mo par photo : elle se verrait.
const CROISSANCE_MAX = 200;
const SERIE = 20; // photos

const [video, minutes, sortie] = process.argv.slice(2);
const parcours = await Parcours.ouvrir({
  sortie,
  args: ['--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.resolve(video)}`],
});
const securise = await ouvrirPageSecurisee(parcours);

/** L'état de la page, pour comprendre un blocage. */
const temoigner = (page) =>
  page.evaluate(() => {
    const video = document.querySelector('#video');
    return {
      vue: document.querySelector('main:not([hidden])')?.id,
      message: document.querySelector('#aide-accueil').textContent,
      liaison: document.querySelector('#liaison').textContent,
      flux: video.srcObject?.getTracks().map(({ readyState, muted }) => `${readyState} ${muted}`),
      image: `${video.videoWidth}×${video.videoHeight}, prêt ${video.readyState}, pause ${video.paused}`,
      cameras: globalThis.cameras.map(({ readyState }) => readyState).slice(-4),
    };
  });

async function unePhoto(page) {
  await page.click('#declencher');
  await page.waitForSelector('#retouche:not([hidden])');
  await page.click('#envoyer');
  await attendreResultat(page);
  assert.equal(await allumees(page), 0, 'la caméra s’éteint entre deux photos');
  await page.click('#direct-suivant');
  await enRoute(page);
}

try {
  const page = await parcours.telephone({ avant: (nouvelle) => preparerCamera(nouvelle, parcours) });
  await passerAvertissement(page);
  const fin = Date.now() + Number(minutes) * 60_000;
  let photos = 0;
  let depart = null;
  let arrivee = null;
  while (Date.now() < fin) {
    await unePhoto(page).catch(async (erreur) => {
      console.log(`bloqué après ${photos} photos :`, await temoigner(page));
      await parcours.capturer(page, 'bloque');
      throw erreur;
    });
    photos += 1;
    if (photos % SERIE !== 0) continue;
    arrivee = await parcours.memoire(page);
    depart ??= arrivee; // la première série constitue les réserves
    console.log(`${photos} photos, ${arrivee} Mo, ${await cadence(page)} images/s`);
  }
  console.log(`${photos} photos en ${minutes} minutes, mémoire de ${depart} à ${arrivee} Mo`);
  assert.ok(arrivee - depart < CROISSANCE_MAX, 'la mémoire ne doit pas grossir sans fin');
  assert.equal((await parcours.soiree.liste()).photos.length, photos);
} finally {
  securise.closeAllConnections();
  securise.close();
  await parcours.finir();
}
console.log('bon : le photomaton tient la durée');
