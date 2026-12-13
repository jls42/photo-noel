// Essaie le mode direct avec une fausse caméra, en passant l'avertissement du certificat comme en vrai.
//
//   node tests/essai-direct.mjs <video.mjpeg> <dossier de sortie>

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import {
  OUVERTURE,
  allumees,
  cadence,
  enMiroir,
  enRoute,
  ouvrirPageSecurisee,
  passerAvertissement,
  preparerCamera,
} from './camera.mjs';
import { Parcours, attendreResultat } from './parcours.mjs';

const [video, sortie] = process.argv.slice(2);
const parcours = await Parcours.ouvrir({
  sortie,
  args: ['--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${path.resolve(video)}`],
});
const { soiree } = parcours;

const securise = await ouvrirPageSecurisee(parcours);

async function photographier(page) {
  await page.dblclick('#declencher'); // un doigt nerveux : la photo ne doit pas partir toute seule
  await page.waitForSelector('#retouche:not([hidden])');
  await page.waitForTimeout(1500);
  assert.equal(await page.isVisible('#retouche'), true);
  assert.equal((await soiree.liste()).photos.length, 0, 'rien n’est envoyé sans l’accord de la personne');
  assert.equal(await allumees(page), 0, 'la caméra s’éteint après la photo');
  const image = await page.evaluate(() => document.querySelector('#toile').toDataURL('image/jpeg', 0.9));
  await fs.writeFile(path.join(sortie, 'direct-photo.jpg'), Buffer.from(image.split(',')[1], 'base64'));
  console.log('photo :', await page.textContent('#aide-retouche'));
}

/** Le minuteur compte trois secondes, et « Fermer » l'interrompt. */
async function compterJusquATrois(page) {
  await page.click('#refaire');
  await enRoute(page);
  assert.equal(await page.evaluate(() => globalThis.allume), 1, 'l’écran reste allumé pendant le direct');
  await page.click('#minuteur');
  await page.click('#declencher');
  await page.waitForSelector('#compte:not([hidden])');
  assert.equal(await page.textContent('#compte'), '3');
  assert.equal(await page.isVisible('#direct'), true, 'la photo attend la fin du compte');
  await parcours.capturer(page, 'direct-minuteur');
  await page.waitForSelector('#retouche:not([hidden])');
  assert.equal(await page.evaluate(() => globalThis.allume), 1, 'et entre deux photos du photomaton');
  await page.click('#refaire');
  await enRoute(page);
  await page.click('#declencher');
  await page.click('#quitter-direct');
  await page.waitForTimeout(3500);
  assert.equal(await page.isVisible('#accueil'), true, 'compte interrompu : pas de photo');
  await page.click('#reprendre');
}

async function prendreUnSelfie(page) {
  await page.click('#refaire');
  await enRoute(page);
  await page.click('#retourner');
  await enRoute(page);
  assert.equal(await enMiroir(page, '#toile-direct'), true, 'on se voit comme dans un miroir');
  await page.click('#declencher');
  await page.waitForSelector('#retouche:not([hidden])');
  await page.waitForTimeout(600);
  assert.equal(await enMiroir(page, '#toile'), false, 'mais la photo est à l’endroit');
  assert.match(await page.textContent('#aide-retouche'), /visages? trouvés?/);
  await parcours.capturer(page, 'direct-selfie');
  await page.click('#refaire');
  await enRoute(page);
  await page.click('#retourner');
  await enRoute(page);
  assert.equal(await enMiroir(page, '#toile-direct'), false, 'caméra arrière : pas de miroir');
  await page.click('#declencher');
  await page.waitForSelector('#retouche:not([hidden])');
}

async function bousculerLaCamera(page) {
  await page.click('#refaire');
  await page.waitForSelector('#direct:not([hidden])');
  await enRoute(page);
  await page.click('#retourner');
  await page.locator('#retourner').dispatchEvent('click'); // sans effet pendant l'ouverture
  await page.click('#quitter-direct');
  await page.waitForTimeout(OUVERTURE * 3);
  assert.equal(await allumees(page), 0, 'fermée pendant l’ouverture, la caméra ne reste pas allumée');
  await page.click('#ouvrir-direct');
  await page.waitForFunction(() => document.querySelector('#video').srcObject !== null);
  await page.goBack();
  await page.waitForSelector('#accueil:not([hidden])');
  assert.equal(await allumees(page), 0, '« Retour » éteint la caméra');
  await page.waitForTimeout(300);
  const allume = await page.evaluate(() => globalThis.allume);
  assert.equal(allume, 1, 'photomaton en service : un seul verrou d’écran, encore actif');
}

try {
  const page = await parcours.telephone({ avant: (nouvelle) => preparerCamera(nouvelle, parcours) });
  await passerAvertissement(page);
  await page.waitForTimeout(5000);
  await parcours.capturer(page, 'direct');
  console.log('images par seconde :', await cadence(page));
  await photographier(page);
  await prendreUnSelfie(page);
  await compterJusquATrois(page);
  await bousculerLaCamera(page);
  await page.click('#reprendre');
  await page.click('#envoyer');
  await attendreResultat(page);
  assert.equal((await soiree.liste()).photos.length, 1);
} finally {
  securise.closeAllConnections();
  securise.close();
  await parcours.finir();
}
console.log(
  'bon : double appui, selfie, minuteur, retournement, fermeture, « Retour » et reprise de la photo',
);
