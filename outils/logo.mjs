// Décline docs/logo.svg : l'image du README et des icônes de bureau, et la petite icône des pages.
//
//   node outils/logo.mjs

import fs from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright-core';

import { enSuite } from '../public/commun/suite.mjs';
import { enWebp } from './en-webp.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const QUALITE = 0.92;

const logo = await fs.readFile(path.join(RACINE, 'docs', 'logo.svg'), 'utf8');
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage();

/** @returns {Promise<Buffer>} le logo en PNG, sur fond transparent */
async function enPng(cote) {
  await page.setViewportSize({ width: cote, height: cote });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${logo}`);
  return page.screenshot({ omitBackground: true });
}

const SORTIES = [
  ['docs/logo.png', 512, (png) => png],
  ['public/images/icone.webp', 192, (png) => enWebp(page, png, QUALITE)],
];
await enSuite(SORTIES, async ([fichier, cote, convertir]) =>
  fs.writeFile(path.join(RACINE, fichier), await convertir(await enPng(cote))),
);
await navigateur.close();
