// Tourne les films du README : la vraie appli, dans un vrai Chrome, avec des personnes inventées.
//
//   node outils/films.mjs [magie nouvelAn fete decor accessoires bonhomme paysage ecran]

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { devices } from 'playwright-core';

import { enSuite } from '../public/commun/suite.mjs';
import { Parcours } from '../tests/parcours.mjs';

import { ECARTES } from './films/album-photos.mjs';
import { remplirLAlbum } from './films/album.mjs';
import { Camera } from './films/camera.mjs';
import { montrerLesDoigts } from './films/doigt.mjs';
import { monter } from './films/plateau.mjs';
import * as scenes from './films/scenes.mjs';

const ATELIER = path.join(os.tmpdir(), 'trombine-films');
const FILMS = path.join(import.meta.dirname, '..', 'docs', 'films');

/** Le téléphone, et au-dessus le grand écran : on voit arriver ce qu'on envoie. */
const DEBOUT = {
  largeur: 340,
  hauteur: 868,
  affichage: 'mur',
  vues: [
    { qui: 'ecran', sorte: 'ecran petit', x: 12, y: 10, l: 316, h: 182 },
    { qui: 'page', sorte: 'tel', x: 8, y: 202, l: 324, h: 658 },
  ],
};
const COUCHE = devices['Pixel 7 landscape'];
/** Un téléphone géant, pour que la photo seule remplisse l'image sans flou. */
const GEANT = { ...devices['Pixel 7'], viewport: { width: 1000, height: 1500 }, deviceScaleFactor: 1 };

/** La photo seule, en grand, sans les boutons. */
const AVANT_APRES = {
  largeur: 900,
  hauteur: 600,
  qualite: 74,
  appareil: GEANT,
  vues: [{ qui: 'page', sorte: 'plein', cible: '#toile', x: 0, y: 0, l: 900, h: 600 }],
};

/** Chaque film : sa taille, ce qu'on y voit, et l'appareil s'il n'est pas tenu debout. */
const PLANS = {
  magie: AVANT_APRES,
  nouvelAn: { ...AVANT_APRES, fete: 'jour-de-l-an', fichier: 'nouvel-an' },
  fete: {
    largeur: 1000,
    hauteur: 612,
    qualite: 58,
    affichage: 'mur',
    vues: [
      { qui: 'ecran', sorte: 'ecran', x: 270, y: 96, l: 718, h: 412 },
      { qui: 'page', sorte: 'tel', x: 14, y: 12, l: 289, h: 588 },
    ],
  },
  decor: DEBOUT,
  accessoires: DEBOUT,
  bonhomme: DEBOUT,
  paysage: {
    largeur: 800,
    hauteur: 800,
    qualite: 62,
    affichage: 'mur',
    appareil: COUCHE,
    vues: [
      { qui: 'ecran', sorte: 'ecran', x: 50, y: 14, l: 700, h: 402 },
      { qui: 'page', sorte: 'tel', x: 30, y: 430, l: 740, h: 360 },
    ],
  },
  ecran: {
    largeur: 800,
    hauteur: 450,
    qualite: 55,
    vues: [{ qui: 'ecran', sorte: 'plein', x: 0, y: 0, l: 800, h: 450 }],
  },
};

const maintenant = () => Date.now() / 1000;

async function ouvrirLesPages(parcours, appareil) {
  const ecran = await parcours.ecran();
  await ecran.waitForTimeout(6000); // l'album se charge, et la barre de boutons s'efface
  const page = await parcours.telephone({ appareil });
  await montrerLesDoigts(page);
  return { parcours, ecran, page };
}

/** Joue une prise sous l'œil d'une caméra par vue. */
async function tourner(tournage, { avant, jouer }, vues, atelier) {
  await avant(tournage);
  const braquer = async ({ qui, cible }) => {
    const camera = await Camera.braquer(tournage[qui], `${atelier}-${qui}`);
    if (cible) await camera.viser(tournage[qui], cible);
    return camera;
  };
  const cameras = await Promise.all(vues.map(braquer));
  await Promise.all(cameras.map((camera) => camera.tourner()));
  await tournage.page.waitForTimeout(500);
  const debut = maintenant();
  await jouer(tournage);
  const fin = maintenant();
  await Promise.all(cameras.map((camera) => camera.couper()));
  return { debut, fin, cameras };
}

async function filmer(nom) {
  const plan = PLANS[nom];
  const atelier = path.join(ATELIER, nom);
  const parcours = await Parcours.ouvrir();
  try {
    await parcours.soiree.regler('sansPereNoel', true); // quelqu'un peut en avoir très peur
    await parcours.soiree.regler('affichage', plan.affichage ?? 'une');
    await parcours.soiree.regler('ecartes', ECARTES);
    await remplirLAlbum(parcours, path.join(ATELIER, 'album'));
    await parcours.soiree.regler('fete', plan.fete ?? 'noel');
    const tournage = await ouvrirLesPages(parcours, plan.appareil);
    const prises = [];
    await enSuite([...scenes[nom].entries()], async ([rang, scene]) => {
      prises.push(await tourner(tournage, scene, plan.vues, `${atelier}-${rang}`));
    });
    const { secondes, octets } = await monter(parcours.navigateur, plan, prises, atelier);
    await fs.copyFile(`${atelier}.webp`, path.join(FILMS, `${plan.fichier ?? nom}.webp`));
    console.log(`${nom} : ${secondes} s, ${Math.round(octets / 1000)} Ko`);
  } finally {
    await parcours.finir();
  }
}

const demandes = process.argv.slice(2);
await fs.mkdir(FILMS, { recursive: true });
await fs.mkdir(ATELIER, { recursive: true });
await enSuite(demandes.length > 0 ? demandes : Object.keys(PLANS), filmer);
