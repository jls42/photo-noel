// Fabrique GUIDE.pdf à partir de public/guide/, la page que montre aussi la touche A du grand écran.
// Refuse un guide dont une page déborde.

import path from 'node:path';

import { chromium } from 'playwright-core';

import { Soiree } from '../tests/aides.mjs';

const PDF = path.join(import.meta.dirname, '..', 'GUIDE.pdf');

const soiree = new Soiree();
await soiree.demarrer();
const navigateur = await chromium.launch({ channel: 'chrome', headless: true });
const page = await navigateur.newPage();
await page.goto(`http://localhost:${soiree.port}/guide/index.html`);
await page.emulateMedia({ media: 'print' });
await page.evaluate(() => document.fonts.ready);
const debords = await page.evaluate(() =>
  [...document.querySelectorAll('.page')].map((feuille) => feuille.scrollHeight - feuille.clientHeight),
);
await page.pdf({ path: PDF, preferCSSPageSize: true, printBackground: true });
await navigateur.close();
await soiree.finir();
if (debords.some((debord) => debord > 1)) throw new Error(`Le guide déborde : ${debords.join(', ')} px.`);
console.log(`GUIDE.pdf, ${debords.length} pages`);
