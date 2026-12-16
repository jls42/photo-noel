// Compose la corde à linge où pendent les accessoires : l'accueil du téléphone, l'attente du grand écran, le guide.
// Jamais rien du père Noël, qui peut faire peur : on la voit même quand il est coupé (voir lib/themes/permis.mjs).
//
//   node outils/corde.mjs

import fs from 'node:fs/promises';
import path from 'node:path';

import { chromium } from 'playwright-core';

import { enSuite } from '../public/commun/suite.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const QUALITE = 0.82;

/**
 * Accessoire, largeur, inclinaison, part de l'image qui dépasse au-dessus de la corde, et place des pinces, en part de
 * la largeur : une barbe ou une écharpe tient par ses deux pointes.
 */
const POINTES = [-0.4, 0.4];
const COURTE = [
  ['atelier-des-lutins/bonnet-tresses', 168, -5],
  ['sapin-de-fete/lunettes-fete', 190, 4, 0.3],
  ['coin-du-feu/echarpe-jacquard', 176, 1, 0.07, POINTES],
  ['foret-des-rennes/bois-lumineux', 196, 3, 0.5],
  ['montagne-de-cadeaux/noeud-geant', 186, -4, 0.34],
  ['banquise/bonnet-pompon', 166, 5],
];
const LONGUE = [
  ['marche-de-noel/couronne-houx', 186, 5, 0.12],
  ['nuit-etoilee/lunettes-etoiles', 196, -4, 0.2],
  ...COURTE.slice(0, 4),
  ['casse-noisette/moustache-ciree', 190, -5, 0.25],
  ['lutins-farceurs/bonnet-raye', 190, 4],
  ['pain-d-epices/serre-tete-sucres', 196, -3, 0.42],
  ['montagne-de-cadeaux/noeud-geant', 190, 4, 0.34],
  ['banquise/bonnet-pompon', 172, -4],
];

const NOUVEL_AN = [
  ['reveillon-dore/serre-tete-etoiles', 190, -3, 0.5],
  ['minuit-en-fete/loup-dore', 186, 4, 0.2],
  ['reveillon-dore/echarpe-paillettes', 160, 2, 0.05, [-0.3, 0.3]],
  ['tour-du-monde/serre-tete-plumes', 186, 3, 0.4],
  ['reveillon-dore/noeud-dore', 170, -5, 0.3],
  ['minuit-en-fete/couronne-ballons', 180, 4, 0.3],
];

const DESSINS = [
  { nom: 'corde', largeur: 1180, hauteur: 372, creux: 64, pose: COURTE },
  { nom: 'corde-large', largeur: 2360, hauteur: 420, creux: 92, pose: LONGUE },
  { nom: 'corde-jour-de-l-an', largeur: 1180, hauteur: 372, creux: 64, pose: NOUVEL_AN },
  {
    nom: 'corde-large-jour-de-l-an',
    largeur: 2360,
    hauteur: 420,
    creux: 92,
    pose: [...NOUVEL_AN, ...NOUVEL_AN],
  },
];

const PINCE = `<path d="M-7 -23h14l-2 49h-10z" fill="#d7a567"/><path d="M0 -23h7l-2 49h-5z" fill="#b67c40"/>
  <path d="M-8 -2h16" stroke="#7d8489" stroke-width="4"/>`;

async function adresse(nom) {
  const image = await fs.readFile(path.join(RACINE, 'themes', `${nom}.webp`));
  return `data:image/webp;base64,${image.toString('base64')}`;
}

/** La hauteur de la corde à cet endroit : un arc, plus bas au milieu. */
const corde = (part, creux) => 74 + creux * 4 * part * (1 - part);

async function dessiner({ largeur, hauteur, creux, pose }) {
  const pas = largeur / pose.length;
  const objets = await Promise.all(
    pose.map(async ([nom, taille, angle, haut = 0, pinces = [0]], i) => {
      const x = pas * (i + 0.5);
      const y = corde(x / largeur, creux);
      const attaches = pinces.map((part) => `<g transform="translate(${part * taille})">${PINCE}</g>`);
      return `<g transform="translate(${x} ${y}) rotate(${angle})">
        <foreignObject x="${-taille / 2}" y="-200" width="${taille}" height="700">
          <img src="${await adresse(nom)}" style="display:block;width:100%;position:absolute;top:200px;translate:0 ${-100 * haut}%">
        </foreignObject>${attaches.join('')}</g>`;
    }),
  );
  const bout = corde(0, creux);
  const fil = `M-10 ${bout}Q${largeur / 2} ${bout + creux * 2} ${largeur + 10} ${bout}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}">
    <path d="${fil}" fill="none" stroke="#b99a66" stroke-width="5"/>
    <path d="${fil}" fill="none" stroke="#ecd9ae" stroke-width="3" stroke-dasharray="7 5"/>${objets.join('')}</svg>`;
}

const navigateur = await chromium.launch({ channel: 'chrome' });
const page = await navigateur.newPage();
await enSuite(DESSINS, async (dessin) => {
  await page.setViewportSize({ width: dessin.largeur, height: dessin.hauteur });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${await dessiner(dessin)}`);
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  const png = (await page.screenshot({ omitBackground: true })).toString('base64');
  const webp = await page.evaluate(
    async ([image, qualite]) => {
      const source = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const toile = Object.assign(document.createElement('canvas'), {
        width: source.width,
        height: source.height,
      });
      toile.getContext('2d').drawImage(source, 0, 0);
      return toile.toDataURL('image/webp', qualite).split(',')[1];
    },
    [png, QUALITE],
  );
  await fs.writeFile(
    path.join(RACINE, 'public', 'images', `${dessin.nom}.webp`),
    Buffer.from(webp, 'base64'),
  );
});
await navigateur.close();
