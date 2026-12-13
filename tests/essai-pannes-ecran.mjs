// Les maladresses et les pannes d'une soirée, côté grand écran : programme qui redémarre, double-clic, photo
// qui arrive au mauvais moment… Aucune ne doit effacer ou montrer une photo par erreur.
//
//   node tests/essai-pannes-ecran.mjs <photo.jpg> <dossier de sortie> [mot du titre]

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

import { Parcours, jouer } from './parcours.mjs';

const [photo, sortie, mot] = process.argv.slice(2);
const image = await fs.readFile(photo);
let parcours;
let soiree;

const nombre = async () => (await soiree.liste()).photos.length;

const ESSAIS = {
  'le diaporama reprend après une panne du programme': async () => {
    for (let i = 0; i < 4; i++) await soiree.envoyer({ corps: image });
    await soiree.regler('affichage', 'une');
    await soiree.regler('duree', '5');
    const page = await parcours.diaporama();
    await page.waitForSelector('.plan.visible img');
    await soiree.arreter();
    await page.waitForTimeout(12_000);
    await soiree.demarrer();
    const vues = new Set();
    for (let i = 0; i < 26; i++) {
      await page.waitForTimeout(1000);
      vues.add(await page.getAttribute('.plan.visible img', 'src').catch(() => null));
    }
    vues.delete(null);
    assert.equal(vues.size, 4, 'les quatre photos défilent de nouveau');
  },

  'la fin de soirée ne propose pas d’effacer les photos': async () => {
    await soiree.envoyer({ corps: image });
    const page = await parcours.ecran();
    await page.keyboard.press('e');
    const boutons = await page.locator('#fin button:visible').allInnerTexts();
    assert.deepEqual(boutons, [
      'Ouvrir le dossier des photos',
      'Quitter, en gardant les photos',
      'Revenir aux photos',
    ]);
    await page.click('#fin-garder');
    await page.waitForSelector('#fin:not([open])', { state: 'hidden' });
    assert.equal(await nombre(), 1);
  },

  '« Retirer » n’efface que la photo visée, même si une autre arrive': async () => {
    const envoyer = async () => (await (await soiree.envoyer({ corps: image })).json()).id;
    const presentes = async () => (await soiree.liste()).photos.map(({ id }) => id);
    const aLEcran = (page) => page.getAttribute('.plan.visible img', 'src');
    const visee = await envoyer();
    const page = await parcours.diaporama();
    await page.waitForSelector(`.plan.visible img[src$="${visee}"]`);
    await page.waitForTimeout(3000);
    await page.keyboard.press('Delete');
    const arrivee = await envoyer(); // elle attend que la question soit tranchée
    await page.waitForTimeout(2200);
    assert.ok((await aLEcran(page)).endsWith(visee));
    await page.keyboard.press('Delete');
    await page.waitForTimeout(800);
    assert.deepEqual(await presentes(), [arrivee]);

    await envoyer();
    await page.waitForTimeout(4000);
    await page.keyboard.press('Delete');
    await page.waitForTimeout(900);
    await page.keyboard.press('ArrowRight'); // une autre photo : la demande ne vaut plus
    await page.waitForTimeout(900);
    await page.keyboard.press('Delete');
    await page.waitForTimeout(600);
    assert.equal((await presentes()).length, 2, 'rien n’est effacé');
  },

  'une photo retirée pendant que le mur se prépare n’y entre pas': async () => {
    const ids = [];
    for (let i = 0; i < 12; i++) ids.push((await (await soiree.envoyer({ corps: image })).json()).id);
    const page = await parcours.diaporama();
    await page.waitForSelector('.plan.visible');
    await page.route('**/photos/*', async (route) => {
      await new Promise((ok) => setTimeout(ok, 250));
      await route.continue();
    });
    await page.keyboard.press('m');
    await page.waitForTimeout(150);
    for (const id of ids.slice(-3)) await soiree.application.album.retirer(id);
    await page.waitForSelector('#scene-mur.visible');
    await page.waitForTimeout(1500);
    for (const id of ids.slice(-3)) assert.equal(await page.locator(`[data-photo="${id}"]`).count(), 0);
  },

  'Espace reste la pause après un clic sur « Retirer »': async () => {
    for (let i = 0; i < 2; i++) await soiree.envoyer({ corps: image });
    const page = await parcours.diaporama();
    await page.waitForSelector('.plan.visible');
    await page.waitForTimeout(1500);
    await page.mouse.move(300, 300);
    await page.click('#b-retirer');
    await page.waitForTimeout(900);
    await page.click('#b-retirer');
    await page.waitForTimeout(900);
    assert.equal(await nombre(), 1);
    await page.keyboard.press(' ');
    assert.equal(await page.isVisible('#pause'), true);
    await page.waitForTimeout(900);
    await page.keyboard.press(' ');
    await page.waitForTimeout(500);
    assert.equal(await nombre(), 1, 'Espace n’a rien effacé');
  },

  'sur le mur, « Retirer » explique quoi faire ; verrouillé, un clic aussi': async () => {
    for (let i = 0; i < 5; i++) await soiree.envoyer({ corps: image });
    const page = await parcours.diaporama();
    await page.waitForSelector('.plan.visible');
    await page.keyboard.press('m');
    await page.waitForSelector('#scene-mur.visible');
    await page.keyboard.press('Delete');
    assert.match(await page.textContent('#annonce'), /en grand/);
    await page.keyboard.down('v');
    await page.waitForTimeout(2800);
    await page.keyboard.up('v');
    await page.waitForTimeout(3800);
    assert.equal(await page.isHidden('#annonce'), true);
    await page.mouse.click(400, 300);
    assert.match(await page.textContent('#annonce'), /bloquées/);
  },

  '« Quitter » arrête le programme et dit au revoir': async () => {
    const page = await parcours.ecran();
    await page.keyboard.press('e');
    await page.click('#fin-quitter');
    await page.waitForSelector('#adieu:not([hidden])');
    await page.waitForTimeout(1500);
    assert.equal(await page.isVisible('#relier'), false);
  },

  'à l’ouverture, le QR code reste, même si un téléphone est déjà passé': async () => {
    await soiree.envoyer({ corps: image });
    const page = await parcours.ecran();
    await page.waitForSelector('#carte-page:not([hidden])');
    await page.waitForTimeout(3000);
    assert.equal(await page.isVisible('#qr'), true);
    await soiree.envoyer({ corps: image });
    await page.waitForSelector('#relier', { state: 'hidden' });
  },

  'la pause se voit, et une photo qui arrive chasse le QR code': async () => {
    await soiree.envoyer({ corps: image });
    const page = await parcours.diaporama();
    await page.waitForSelector('#scenes:not([hidden])');
    await page.keyboard.press(' ');
    assert.equal(await page.isVisible('#pause'), true);
    await soiree.envoyer({ corps: image });
    await page.waitForFunction(() => document.querySelector('#pause').textContent.includes('1 nouvelle'));
    await page.keyboard.press(' ');
    assert.equal(await page.isVisible('#pause'), false);
    await page.keyboard.press('q');
    await page.waitForSelector('#relier:not([hidden])');
    await soiree.envoyer({ corps: image });
    await page.waitForSelector('#relier', { state: 'hidden' });
  },
};

await jouer(ESSAIS, mot, async (essai) => {
  parcours = await Parcours.ouvrir({ sortie });
  soiree = parcours.soiree;
  try {
    await essai();
  } finally {
    await parcours.finir();
  }
});
