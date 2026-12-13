// Les trois onglets de la retouche : un lieu, des accessoires, des décorations, et « Surprise » qui tire tout au sort.
//
//   node tests/essai-choix.mjs <photo.jpg> <dossier de sortie>

import assert from 'node:assert/strict';

import { bouger, suite } from './doigt.mjs';
import { Parcours } from './parcours.mjs';

const [photo, sortie] = process.argv.slice(2);
const parcours = await Parcours.ouvrir({ sortie });

/** Ce que la page sait de la photo en cours. */
const photoEnCours = (page) =>
  page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const objets = etat.objets.map(({ fichier, x, y, derriere }) => ({ fichier, x, y, derriere }));
    const tenues = etat.poses.map(({ tenue, parties }) => ({ tenue, parties }));
    return { theme: etat.theme.id, fond: etat.fond?.id ?? null, objets, tenues, lieu: Boolean(etat.lieu) };
  });

const choix = (page, rangee, nom) => page.locator(`#rangee-${rangee} .choix`, { hasText: nom });

/** « Surprise » change de thème et de lieu à chaque photo, jusqu'à ce qu'on choisisse un lieu. */
async function essayerLaSurprise() {
  const page = await parcours.telephone();
  await page.waitForTimeout(1500); // le temps que les thèmes se chargent
  const vus = [];
  for (let i = 0; i < 3; i++) {
    await parcours.photographier(page, photo);
    vus.push(await photoEnCours(page));
  }
  for (const quoi of ['theme', 'fond'])
    assert.ok(vus[0][quoi] !== vus[1][quoi] && vus[1][quoi] !== vus[2][quoi], `${quoi} : toujours le même`);
  await parcours.voyager(page);
  await choix(page, 'fonds', 'Pôle Nord').click();
  await page.waitForTimeout(600);
  await parcours.capturer(page, '1-lieu-choisi');
  await parcours.photographier(page, photo);
  assert.equal(
    (await photoEnCours(page)).fond,
    'pole-nord',
    'un lieu choisi reste pour les photos suivantes',
  );
  await choix(page, 'fonds', 'Surprise').click();
  await page.waitForTimeout(600);
  assert.notEqual((await photoEnCours(page)).fond, 'pole-nord');
  await parcours.capturer(page, '2-surprise');
  await choix(page, 'fonds', 'Ma salle').click();
  await page.waitForTimeout(300);
  assert.deepEqual([(await photoEnCours(page)).fond, (await photoEnCours(page)).lieu], [null, false]);
  return page;
}

/** Une tenue pour tous, une autre pour une seule personne, puis le mélange. */
async function essayerLesAccessoires(page) {
  await page.click('#onglet-accessoires');
  await choix(page, 'accessoires', 'Haut-de-forme').click();
  await page.waitForTimeout(400);
  let { tenues } = await photoEnCours(page);
  assert.ok(tenues.every(({ tenue }) => tenue === 'bonhomme-de-neige/haut-de-forme'));
  const cadre = await page.locator('#toile').boundingBox();
  const { x, y } = await page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const [pose] = etat.poses;
    return { x: pose.x / etat.source.width, y: (pose.y + etat.marge) / (etat.source.height + etat.marge) };
  });
  const visage = [cadre.x + x * cadre.width, cadre.y + y * cadre.height];
  await bouger(page, [[visage]]);
  assert.equal(await page.isHidden('#rangee-accessoires'), false);
  await choix(page, 'accessoires', 'Toque')
    .or(choix(page, 'accessoires', 'Chef pâtissier'))
    .first()
    .click();
  await page.waitForTimeout(400);
  ({ tenues } = await photoEnCours(page));
  assert.equal(
    tenues.filter(({ tenue }) => tenue === 'pain-d-epices/patissier').length,
    1,
    'une seule personne',
  );
  await page.click('#tous');
  await choix(page, 'accessoires', 'Mélanger').click();
  await page.waitForTimeout(400);
  ({ tenues } = await photoEnCours(page));
  assert.equal(new Set(tenues.map(({ tenue }) => tenue)).size, tenues.length, 'chacun la sienne');
  await parcours.capturer(page, '3-melange');
}

/** Ajouter, déplacer, retourner, passer derrière, enlever. */
async function essayerLesDecorations(page) {
  await page.click('#onglet-decorations');
  await choix(page, 'decorations', 'Aucune').click();
  assert.deepEqual((await photoEnCours(page)).objets, []);
  await choix(page, 'decorations', /^Petit renne$/).click();
  await page.waitForTimeout(300);
  const [pose] = (await photoEnCours(page)).objets;
  const { x, y } = await page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const [objet] = etat.objets;
    const { left, top, width } = document.querySelector('#toile').getBoundingClientRect();
    const echelle = width / etat.source.width;
    return { x: left + objet.x * echelle, y: top + (objet.y + etat.marge) * echelle };
  });
  await bouger(
    page,
    suite(6, (i) => [[x - i * 6, y - i * 4]]),
  );
  const [deplacee] = (await photoEnCours(page)).objets;
  assert.ok(deplacee.x < pose.x && deplacee.y < pose.y, 'elle suit le doigt');
  await parcours.capturer(page, '4-decoration');
  assert.equal(
    await page.isHidden('#derriere'),
    true,
    'dans sa propre salle, rien ne passe derrière les gens',
  );
  await page.click('#miroir');
  await page.click('#enlever');
  assert.deepEqual((await photoEnCours(page)).objets, []);
  await page.click('#onglet-fonds');
  await choix(page, 'fonds', 'Grand sapin').click();
  await parcours.voyager(page);
  await page.click('#onglet-decorations');
  await choix(page, 'decorations', 'Grand renne').click();
  await page.waitForTimeout(300);
  await page.click('#derriere');
  await page.waitForTimeout(300);
  assert.equal((await photoEnCours(page)).objets[0].derriere, true);
  await parcours.capturer(page, '5-derriere');
}

try {
  const page = await essayerLaSurprise();
  await essayerLesAccessoires(page);
  await essayerLesDecorations(page);
} finally {
  await parcours.finir();
}
console.log('bon : surprise, lieux, accessoires et décorations');
