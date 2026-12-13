// Le grand écran plein de photos : chaque scène, le coin des invités, les panneaux, le retrait, le verrou.
//
//   node tests/essai-ecran.mjs <dossier de photos> <dossier de sortie> [nombre de photos]

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { Parcours, attendreResultat } from './parcours.mjs';

const [source, sortie, nombre = '24'] = process.argv.slice(2);
const parcours = await Parcours.ouvrir({ sortie });
const { soiree } = parcours;

const combien = async () => (await soiree.liste()).photos.length;

/** Fait passer chaque photo par la vraie page du téléphone : elle y prend son décor et son cadrage. */
async function envoyerParLeTelephone() {
  const page = await parcours.telephone();
  const fichiers = (await fs.readdir(source)).filter((nom) => /\.jpe?g$/i.test(nom)).sort();
  for (const [rang, fichier] of fichiers.entries()) {
    await parcours.photographier(page, path.join(source, fichier));
    await parcours.voyager(page);
    await parcours.porterLeTheme(page, rang);
    await page.click('#envoyer');
    await attendreResultat(page);
  }
  await page.context().close();
}

/** Recopie les photos reçues jusqu'au nombre voulu : le dossier fait foi, le cadrage est dans le nom. */
async function completer() {
  const photos = path.join(soiree.dossier, 'photos');
  const recues = await fs.readdir(photos);
  for (let i = recues.length; i < Number(nombre); i++) {
    const modele = recues[i % recues.length];
    await fs.copyFile(path.join(photos, modele), path.join(photos, `copie${i}_${modele}`));
  }
  // Deux lectures : les copies sont connues avant l'ouverture de l'écran, donc pas « nouvelles ».
  await soiree.liste();
  await soiree.liste();
}

async function montrerLesScenes(page) {
  await page.waitForSelector('#scene-une.visible .plan.visible');
  await page.waitForTimeout(1800);
  await parcours.capturer(page, '1-une');
  for (const [touche, scene] of [
    ['m', 'mur'],
    ['s', 'sapin'],
    ['b', 'globe'],
  ]) {
    await page.keyboard.press(touche);
    await page.waitForSelector(`#scene-${scene}.visible`);
    await page.waitForTimeout(4500);
    await parcours.capturer(page, `2-${scene}`);
  }
}

async function accueillirLesInvites(page) {
  await soiree.regler('invites', true);
  await soiree.regler('wifiNom', 'Noel des amis');
  await soiree.regler('wifiCle', 'sapin;2026');
  await page.waitForSelector('#invites:not([hidden])');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(2500);
  await parcours.capturer(page, '3-invites');
  await page.keyboard.press('r');
  await page.waitForSelector('#reglages[open]');
  await page.waitForTimeout(300);
  await parcours.capturer(page, '4-reglages');
  await page.click('#fermer-reglages');
}

/** Deux appuis, assez espacés : trop rapprochés, ils ne comptent que pour un. */
async function retirerAuClavier(page) {
  await page.keyboard.press('Delete');
  await page.waitForTimeout(800);
  await page.keyboard.press('Delete');
  await page.waitForTimeout(800);
}

async function retirerEtVerrouiller(page) {
  const avant = await combien();
  await page.keyboard.press('Delete');
  await page.keyboard.press('Delete');
  await page.waitForTimeout(500);
  assert.equal(await combien(), avant, 'un double appui ne retire rien');
  await page.waitForTimeout(5000);
  await retirerAuClavier(page);
  assert.equal(await combien(), avant - 1, 'deux appuis retirent la photo');

  await page.keyboard.down('v');
  await page.waitForTimeout(2800);
  await page.keyboard.up('v');
  await retirerAuClavier(page);
  await parcours.capturer(page, '5-verrou');
  assert.equal(await combien(), avant - 1, 'verrouillé : rien ne part');
}

try {
  await envoyerParLeTelephone();
  await completer();
  await soiree.regler('affichage', 'une');
  const page = await parcours.diaporama({ width: 1920, height: 1080 });
  await montrerLesScenes(page);
  await accueillirLesInvites(page);
  await retirerEtVerrouiller(page);
} finally {
  await parcours.finir();
}
console.log(`bon : scènes, invités, réglages, retrait et verrou, avec ${nombre} photos`);
