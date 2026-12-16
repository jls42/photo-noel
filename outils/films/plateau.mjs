// Le plateau : remet les films dans leur décor, un téléphone et un grand écran, puis en fait une image animée.

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const lancer = promisify(execFile);

const STYLE = `
  * { box-sizing: border-box; margin: 0 }
  body { width: var(--l); height: var(--h); position: relative; overflow: hidden;
    background: radial-gradient(120% 120% at 30% 10%, #24594a, #10291f 70%) }
  div { position: absolute; overflow: hidden; background: #0b0d0c }
  .tel { border: 7px solid #0b0d0c; border-radius: 30px;
    box-shadow: 0 0 0 1.5px #56635d, 0 16px 36px rgb(0 0 0 / .5) }
  .tel img { border-radius: 23px }
  .ecran { border: 9px solid #f4f1ea; border-radius: 4px; box-shadow: 0 14px 44px rgb(0 0 0 / .55) }
  .petit { border-width: 5px }
  img { position: absolute; left: 0; top: 0; width: 100%; height: 100% }`;

const boite = ({ sorte, x, y, l, h }, i) =>
  `<div class="${sorte}" style="left:${x}px;top:${y}px;width:${l}px;height:${h}px"><img id="v${i}"></div>`;

/** @param {{largeur: number, hauteur: number, vues: {sorte: string, x: number, y: number, l: number, h: number}[]}} plan */
async function dresser(navigateur, { largeur, hauteur, vues }) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur } });
  const page = await contexte.newPage();
  const boites = vues.map((vue, i) => boite(vue, i)).join('');
  await page.setContent(`<style>${STYLE}</style><body style="--l:${largeur}px;--h:${hauteur}px">${boites}`);
  return page;
}

const lire = async (fichier) => `data:image/jpeg;base64,${await fs.readFile(fichier, 'base64')}`;

/** Montre ce que chaque caméra voyait à cette heure, ou seulement le morceau qu'elle vise. */
async function afficher(page, cameras, heure) {
  const images = await Promise.all(
    cameras.map(async (camera) => ({ source: await lire(camera.a(heure)), morceau: camera.morceau })),
  );
  await page.evaluate(async (vues) => {
    const montrer = ({ source, morceau }, i) => {
      const image = document.querySelector(`#v${i}`);
      if (morceau) Object.assign(image.style, morceau);
      image.src = source;
      return image.decode();
    };
    await Promise.all(vues.map((vue, i) => montrer(vue, i)));
  }, images);
}

/** Une image toutes les 1/cadence seconde, prise après prise. @returns le nombre d'images */
async function photographier(page, prises, cadence, dossier) {
  let numero = 0;
  for (const { debut, fin, cameras } of prises) {
    for (let heure = debut; heure < fin; heure += 1 / cadence) {
      await afficher(page, cameras, heure);
      await page.screenshot({ path: path.join(dossier, `${String(numero++).padStart(4, '0')}.png`) });
    }
  }
  return numero;
}

/**
 * @param {{debut: number, fin: number, cameras: object[]}[]} prises heures en secondes, une caméra par vue du plan
 * @returns {Promise<{secondes: number, octets: number}>}
 */
export async function monter(navigateur, plan, prises, sortie) {
  const { cadence = 12, qualite = 72 } = plan;
  const page = await dresser(navigateur, plan);
  const dossier = `${sortie}.images`;
  await fs.rm(dossier, { recursive: true, force: true });
  await fs.mkdir(dossier, { recursive: true });
  const nombre = await photographier(page, prises, cadence, dossier);
  await page.context().close();
  const entree = [
    '-y',
    '-loglevel',
    'error',
    '-framerate',
    String(cadence),
    '-i',
    path.join(dossier, '%04d.png'),
  ];
  const webp = ['-c:v', 'libwebp_anim', '-quality', String(qualite), '-compression_level', '5', '-loop', '0'];
  await lancer('ffmpeg', [...entree, ...webp, `${sortie}.webp`]);
  return { secondes: Math.round(nombre / cadence), octets: (await fs.stat(`${sortie}.webp`)).size };
}
