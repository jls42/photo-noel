// Fabrique les deux feuilles à imprimer, à partir des pages de public/guide/ : le mode d'emploi, que montre aussi la touche A
// du grand écran, et l'affichette qui prévient les gens. Refuse une page qui déborde.
//
//   node guide/fabriquer.mjs

import path from 'node:path';

import { chromium } from 'playwright-core';

import { enSuite } from '../public/commun/suite.mjs';
import { Soiree } from '../tests/aides.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const FEUILLES = { 'index.html': 'GUIDE.pdf', 'affichette.html': 'AFFICHETTE.pdf' };

const soiree = new Soiree();
await soiree.demarrer();
const navigateur = await chromium.launch({ channel: 'chrome', headless: true });

async function imprimer([adresse, pdf]) {
  const page = await navigateur.newPage();
  await page.goto(`http://localhost:${soiree.port}/guide/${adresse}`);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  const debords = await page.evaluate(() =>
    [...document.querySelectorAll('.page')].map((feuille) => feuille.scrollHeight - feuille.clientHeight),
  );
  if (debords.some((debord) => debord > 1)) throw new Error(`${pdf} déborde : ${debords.join(', ')} px.`);
  await page.pdf({ path: path.join(RACINE, pdf), preferCSSPageSize: true, printBackground: true });
  console.log(`${pdf}, ${debords.length} page(s)`);
}

try {
  await enSuite(Object.entries(FEUILLES), imprimer);
} finally {
  await navigateur.close();
  await soiree.finir();
}
