// Dessine les pancartes à poser sur les photos : le texte est toujours juste, et l'on en change sans générateur d'images.
//
//   node outils/pancartes.mjs, puis sources/accessoires/finition.py et sources/vignettes.py

import fs from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright-core';

import { enSuite } from '../public/commun/suite.mjs';
import { enWebp } from './en-webp.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const SORTIE = path.join(RACINE, 'sources', 'accessoires');
const POLICE = path.join(RACINE, 'public', 'vendor', 'polices', 'carter-one-latin.woff2');

const NUIT = { fond: ['#1d2f5c', '#0f1b3a'], bord: ['#ffe9a8', '#c8912b'], encre: '#ffdf8a' };
const OR = { fond: ['#ffe08a', '#e0a52f'], bord: ['#14213d', '#14213d'], encre: '#14213d' };
const CREME = { fond: ['#fffaf0', '#f3e4c4'], bord: ['#e3b04b', '#b67c1e'], encre: '#8a2432' };
const LAGON = { fond: ['#1fa7a0', '#0d6f73'], bord: ['#fff3cf', '#e9c46a'], encre: '#fff6dc' };

/** Une ou deux lignes, et les couleurs. Les noms des fichiers sont ceux de sources/accessoires/images.json. */
const PANCARTES = {
  'pancarte-bonne-annee': { lignes: ['Bonne', 'année !'], couleurs: NUIT },
  'pancarte-bonne-sante': { lignes: ['Et surtout,', 'la santé !'], couleurs: CREME },
  'pancarte-bisous': { lignes: ['Bisous !'], couleurs: OR },
  'pancarte-chenille': { lignes: ['En avant', 'la chenille !'], couleurs: LAGON },
  'pancarte-minuit': { lignes: ['Minuit,', 'déjà ?'], couleurs: OR },
  'pancarte-coupe': { lignes: ['Encore', 'une coupe !'], couleurs: NUIT },
};

const LARGEUR = 1000;
const LIGNE = 190; // hauteur d'une ligne
const ETOILE = 'M0-30 8-9 30-8 13 6 19 28 0 15-19 28-13 6-30-8-8-9z';

const degrade = (nom, [haut, bas]) =>
  `<linearGradient id="${nom}" x2="0" y2="1"><stop stop-color="${haut}"/><stop offset="1" stop-color="${bas}"/></linearGradient>`;

function dessin({ lignes, couleurs: { fond, bord, encre } }) {
  const planche = lignes.length * LIGNE + 150;
  const hauteur = planche + 260;
  const milieu = LARGEUR / 2;
  const textes = lignes.map(
    (ligne, i) => `<text x="${milieu}" y="${215 + i * LIGNE}" textLength="${Math.min(700, ligne.length * 82)}"
      lengthAdjust="spacingAndGlyphs" text-anchor="middle" font-size="168">${ligne}</text>`,
  );
  const etoiles = [
    [96, 92],
    [LARGEUR - 96, 92],
    [96, planche - 72],
    [LARGEUR - 96, planche - 72],
  ].map(([x, y]) => `<path d="${ETOILE}" transform="translate(${x} ${y})"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGEUR}" height="${hauteur}">
    <defs>${degrade('fond', fond)}${degrade('bord', bord)}${degrade('bois', ['#b98146', '#8a5a2b'])}</defs>
    <rect x="${milieu - 26}" y="${planche - 40}" width="52" height="290" rx="22" fill="url(#bois)"/>
    <rect x="18" y="18" width="${LARGEUR - 36}" height="${planche - 18}" rx="64" fill="url(#fond)" stroke="url(#bord)" stroke-width="24"/>
    <g fill="${encre}" font-family="Carter">${textes.join('')}${etoiles.join('')}</g></svg>`;
}

const police = await fs.readFile(POLICE, 'base64');
const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage({ viewport: { width: LARGEUR, height: 1000 } });
await enSuite(Object.entries(PANCARTES), async ([nom, pancarte]) => {
  await page.setContent(`<style>@font-face{font-family:Carter;src:url(data:font/woff2;base64,${police})}
    body{margin:0}svg{display:block}</style>${dessin(pancarte)}`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.locator('svg').screenshot({ omitBackground: true });
  await fs.writeFile(path.join(SORTIE, `${nom}.webp`), await enWebp(page, png, 0.95));
});
await navigateur.close();
