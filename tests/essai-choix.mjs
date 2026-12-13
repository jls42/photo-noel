// Les trois onglets de la retouche : un lieu, des accessoires, des décorations, et « Surprise » qui tire tout au sort.
//
//   node tests/essai-choix.mjs <photo.jpg> <dossier de sortie>

import assert from 'node:assert/strict';
import path from 'node:path';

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
  await choix(page, 'fonds', 'Sans fond').click();
  await page.waitForTimeout(300);
  assert.deepEqual([(await photoEnCours(page)).fond, (await photoEnCours(page)).lieu], [null, false]);
  return page;
}

/** Une tenue pour tous, une autre pour une seule personne, puis le mélange. */
async function essayerLesAccessoires(page) {
  await page.click('#onglet-accessoires');
  await choix(page, 'accessoires', 'Chapeau de fête').click();
  await page.waitForTimeout(400);
  let { tenues } = await photoEnCours(page);
  assert.ok(tenues.every(({ tenue }) => tenue === 'vrai-bonhomme/haut-de-forme'));
  const cadre = await page.locator('#toile').boundingBox();
  const { x, y } = await page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const [pose] = etat.poses;
    return { x: pose.x / etat.source.width, y: (pose.y + etat.marge) / (etat.source.height + etat.marge) };
  });
  const visage = [cadre.x + x * cadre.width, cadre.y + y * cadre.height];
  await bouger(page, [[visage]]);
  assert.equal(await page.isHidden('#rangee-accessoires'), false);
  await choix(page, 'accessoires', 'Chapka').click();
  await page.waitForTimeout(400);
  ({ tenues } = await photoEnCours(page));
  assert.equal(
    tenues.filter(({ tenue }) => tenue === 'vrais-animaux/chapka').length,
    1,
    'une seule personne',
  );
  await choix(page, 'accessoires', 'Grosse écharpe rouge').click();
  await page.waitForTimeout(400);
  ({ tenues } = await photoEnCours(page));
  const ensemble = 'vrais-animaux/chapka+vrais-rennes/echarpe';
  assert.equal(
    tenues.filter(({ tenue }) => tenue === ensemble).length,
    1,
    'un bonnet et une écharpe ensemble',
  );
  assert.equal(await page.locator('#rangee-accessoires .choix[aria-pressed="true"]').count(), 2);
  await parcours.capturer(page, '2-bonnet-et-echarpe');
  await page.click('#tous');
  await choix(page, 'accessoires', 'Mélanger').click();
  await page.waitForTimeout(400);
  ({ tenues } = await photoEnCours(page));
  assert.equal(new Set(tenues.map(({ tenue }) => tenue)).size, tenues.length, 'chacun la sienne');
  await parcours.capturer(page, '3-melange');
}

/** Seule sur la photo, une personne n'a pas besoin d'être désignée pour garder son bonnet avec l'écharpe. */
async function essayerSeule() {
  const page = await parcours.telephone();
  await parcours.photographier(page, path.join(path.dirname(photo), 'portrait.jpg'));
  await page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const { porter } = await import('/telephone/habillage.mjs');
    etat.choisie = etat.poses[0]; // comme le hasard : pour elle, pas pour tous
    await porter('vrais-animaux/pompon');
    etat.choisie = null;
  });
  await page.click('#onglet-accessoires');
  await choix(page, 'accessoires', 'Grosse écharpe rouge').click();
  await page.waitForTimeout(400);
  const [{ tenue }] = (await photoEnCours(page)).tenues;
  assert.equal(tenue, 'vrais-animaux/pompon+vrais-rennes/echarpe');
  await parcours.capturer(page, '3-seule');
}

/** Ajouter, déplacer, retourner, passer derrière, enlever. */
async function essayerLesDecorations(page) {
  await page.click('#onglet-decorations');
  await choix(page, 'decorations', 'Aucune').click();
  assert.deepEqual((await photoEnCours(page)).objets, []);
  await choix(page, 'decorations', 'Renard roux').click();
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
  await choix(page, 'decorations', 'Renne au harnais').click();
  await page.waitForTimeout(300);
  await page.click('#derriere');
  await page.waitForTimeout(300);
  assert.equal((await photoEnCours(page)).objets[0].derriere, true);
  await parcours.capturer(page, '5-derriere');
}

/** « En dessin », coché sur le PC en pleine photo : les rangées changent de famille, et rien d'avant ne reste. */
async function changerDeFamille(page) {
  await page.route('**/themes', (route) => route.abort(), { times: 1 }); // perdue en route, la liste est redemandée
  await parcours.soiree.regler('style', 'dessin');
  await choix(page, 'decorations', 'Pain d’épices')
    .or(choix(page, 'decorations', /^Petit renne$/))
    .first()
    .waitFor({ timeout: 30_000 });
  assert.equal(await choix(page, 'decorations', 'Renne au harnais').count(), 0);
  // Le lieu et le renne d'avant s'en vont, dès que le premier thème de la nouvelle famille est chargé.
  await parcours.attendre(page, async () => {
    const { etat } = await import('/telephone/etat.mjs');
    return etat.theme.style === 'dessin' && !etat.fond && etat.objets.length === 0;
  });
  await page.click('#onglet-fonds');
  await choix(page, 'fonds', 'Sapin magique').click();
  await parcours.voyager(page);
  await parcours.capturer(page, '6-en-dessin');
}

try {
  const page = await essayerLaSurprise();
  await essayerLesAccessoires(page);
  await essayerSeule();
  await essayerLesDecorations(page);
  await changerDeFamille(page);
} finally {
  await parcours.finir();
}
console.log('bon : surprise, lieux, accessoires, décorations, et d’une famille d’images à l’autre');
