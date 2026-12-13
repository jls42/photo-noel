// Le grand écran ne doit pas grossir au fil de la soirée. Les grandes scènes s'enchaînent ici en accéléré : en une minute,
// autant de murs et de sapins qu'en trois quarts d'heure.
//
//   node tests/essai-memoire.mjs <dossier de photos> <dossier de sortie>
//
// Chrome garde pour l'outil qui le pilote une copie des images chargées par des balises « img » : ici, les oublier grossit la
// page sans fin. Sans pilote elle plafonne, mais trois fois plus haut que nécessaire.

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { Parcours } from './parcours.mjs';

const PHOTOS = 45; // de quoi garnir tout le sapin
const ECHAUFFEMENT = 10; // scènes avant la première mesure : les caches se remplissent, c'est normal
const SCENES = 40;
const CROISSANCE_MAX = 45; // Mo

const [source, sortie] = process.argv.slice(2);
const parcours = await Parcours.ouvrir({ sortie });

async function remplir() {
  const fichiers = (await fs.readdir(source)).filter((nom) => nom.endsWith('.jpg'));
  const images = await Promise.all(fichiers.map((nom) => fs.readFile(path.join(source, nom))));
  for (let i = 0; i < PHOTOS; i++) await parcours.soiree.envoyer({ corps: images[i % images.length] });
}

/** Un mur, un sapin, un mur… montrés puis vidés, comme dans « un peu de tout ». */
const enchainer = (page, nombre) =>
  page.evaluate(async (fois) => {
    for (let i = 0; i < fois; i++) {
      const nom = i % 2 ? 'sapin' : 'mur';
      const scene = await import(`/ecran/scenes/${nom}.mjs`);
      await scene.montrer();
      document.querySelector('#scene-mur').classList.toggle('visible', nom === 'mur');
      document.querySelector('#scene-sapin').classList.toggle('visible', nom === 'sapin');
      await new Promise((ok) => setTimeout(ok, 250));
      scene.vider();
    }
  }, nombre);

async function peser(page) {
  const cdp = await page.context().newCDPSession(page);
  for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
  return parcours.memoire(page);
}

try {
  await parcours.soiree.regler('affichage', 'une');
  await remplir();
  const page = await parcours.diaporama({ width: 1920, height: 1080 });
  await enchainer(page, ECHAUFFEMENT);
  const debut = await peser(page);
  await enchainer(page, SCENES);
  const fin = await peser(page);
  console.log(`après ${ECHAUFFEMENT} scènes : ${debut} Mo ; après ${ECHAUFFEMENT + SCENES} : ${fin} Mo`);
  assert.ok(fin - debut < CROISSANCE_MAX, `le grand écran grossit : de ${debut} à ${fin} Mo`);
} finally {
  await parcours.finir();
}
console.log('bon : quarante grandes scènes de plus ne pèsent rien sur la mémoire');
