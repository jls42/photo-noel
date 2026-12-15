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
  .tel, .ecran { position: absolute; overflow: hidden }
  .tel { border: 7px solid #0b0d0c; border-radius: 30px; background: #0b0d0c;
    box-shadow: 0 0 0 1.5px #56635d, 0 16px 36px rgb(0 0 0 / .5) }
  .tel img { display: block; width: 100%; height: 100%; border-radius: 23px }
  .ecran { border: 9px solid #f4f1ea; border-radius: 4px; background: #000; box-shadow: 0 14px 44px rgb(0 0 0 / .55) }
  .plein { position: absolute; overflow: hidden; background: #000 }
  .ecran img, .plein img { display: block; width: 100%; height: 100% }`;

const boite = ({ sorte, x, y, l, h }, i) =>
  `<div class="${sorte}" style="left:${x}px;top:${y}px;width:${l}px;height:${h}px"><img id="v${i}"></div>`;

/**
 * @param {import('playwright-core').Browser} navigateur
 * @param {{largeur: number, hauteur: number, vues: {sorte: string, x: number, y: number, l: number, h: number,
 *   camera: object}[]}} plan
 */
export async function dresser(navigateur, { largeur, hauteur, vues }) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur } });
  const page = await contexte.newPage();
  await page.setContent(
    `<style>${STYLE}</style><body style="--l:${largeur}px;--h:${hauteur}px">${vues.map((vue, i) => boite(vue, i)).join('')}`,
  );
  return page;
}

const lire = async (fichier) => `data:image/jpeg;base64,${await fs.readFile(fichier, 'base64')}`;

async function afficher(page, vues, heure) {
  const sources = await Promise.all(vues.map(({ camera }) => lire(camera.a(heure))));
  await page.evaluate(async (images) => {
    await Promise.all(
      images.map((source, i) => {
        const image = document.querySelector(`#v${i}`);
        image.src = source;
        return image.decode();
      }),
    );
  }, sources);
}

/** @param {{debut: number, fin: number, cadence?: number, qualite?: number}} reglages heures en secondes */
export async function monter(navigateur, plan, sortie, { debut, fin, cadence = 12, qualite = 72 }) {
  const page = await dresser(navigateur, plan);
  const dossier = `${sortie}.images`;
  await fs.rm(dossier, { recursive: true, force: true });
  await fs.mkdir(dossier, { recursive: true });
  const nombre = Math.round((fin - debut) * cadence);
  for (let i = 0; i < nombre; i++) {
    await afficher(page, plan.vues, debut + i / cadence);
    await page.screenshot({ path: path.join(dossier, `${String(i).padStart(4, '0')}.png`) });
  }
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
  return (await fs.stat(`${sortie}.webp`)).size;
}
