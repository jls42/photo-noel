// Ce que les téléphones proposent : les fonds, ce que le PC écarte, et le père Noël que l'on peut couper.

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

import { THEMES } from '../lib/application.mjs';
import { lireFonds } from '../lib/themes/fonds.mjs';
import { Soiree } from './aides.mjs';
import { personnagesDe, tousLesPersonnages } from '../public/telephone/personnages.mjs';

const POIDS_MAX = 420 * 1024;
let soiree;
beforeEach(async () => {
  soiree = new Soiree();
  await soiree.demarrer();
});
afterEach(() => soiree.finir());

const telephone = async (suite) =>
  (await soiree.ailleurs(`/api/t/${soiree.application.reglages.code}${suite}`)).json();
const vitrine = async () => (await soiree.pc('/api/ecran/vitrine')).json();

test('chaque fond est complet, assez léger pour le Wi-Fi, et chaque thème connaît les siens', async () => {
  const messages = [];
  const fonds = await lireFonds(THEMES, (message) => messages.push(message));
  assert.deepEqual(messages, []);
  assert.ok(fonds.length >= 20);
  for (const { id, decor } of fonds) {
    const { size } = await fs.stat(path.join(THEMES, '_fonds', `${id}.webp`));
    assert.ok(size <= POIDS_MAX, `${id} : ${Math.round(size / 1024)} Ko`);
    assert.ok(decor.devant.length > 0);
  }
  const connus = new Set(fonds.map(({ id }) => id));
  for (const theme of soiree.application.catalogue.themes) {
    assert.ok(theme.fonds.length > 0, `${theme.id} n'a pas de fond`);
    for (const id of theme.fonds) assert.ok(connus.has(id), `${theme.id} : fond « ${id} » inconnu`);
  }
});

test('un fond abîmé est écarté et signalé, et sans liste la soirée se fait quand même', async () => {
  const racine = await fs.mkdtemp(path.join(os.tmpdir(), 'fonds-'));
  const messages = [];
  const lire = () => lireFonds(racine, (message) => messages.push(message));
  assert.deepEqual(await lire(), []);
  await fs.mkdir(path.join(racine, '_fonds'));
  for (const nom of ['bon.webp', 'bon-petit.webp', 'seul.webp'])
    await fs.writeFile(path.join(racine, '_fonds', nom), '');
  const fonds = [
    { id: 'bon', nom: 'Bon', decor: 'neige' },
    { id: 'seul', nom: 'Sans vignette', decor: 'neige' },
    { id: 'bon', nom: 'Décor inconnu', decor: 'volcan' },
    { id: '../evasion', nom: 'Dehors', decor: 'neige' },
    { id: 'bon', decor: 'neige' },
  ];
  const contenu = JSON.stringify({ decors: { neige: { devant: [] } }, fonds });
  await fs.writeFile(path.join(racine, '_fonds', 'fonds.json'), contenu);
  assert.deepEqual(await lire(), [{ id: 'bon', nom: 'Bon', decor: { devant: [] } }]);
  assert.equal(messages.length, 5);
  await fs.rm(racine, { recursive: true });
});

test('« Sans père Noël » : il n’en reste aucune trace, ni sur les téléphones ni dans le panneau du PC', async () => {
  const PERE_NOEL = /p[eè]re[- ]no[eë]l|m[eè]re[- ]no[eë]l/i;
  await soiree.regler('style', 'tout');
  const avant = await telephone('/themes');
  assert.match(JSON.stringify(avant), PERE_NOEL, 'montré par défaut');
  const { offre } = await telephone('/etat');
  const caches = new Set(avant.themes.filter(({ pereNoel }) => pereNoel).map(({ id }) => id));
  const siens = avant.themes
    .filter(({ id }) => caches.has(id))
    .flatMap(({ images }) => Object.values(images).map(({ fichier }) => fichier))
    .filter((fichier) => PERE_NOEL.test(fichier));
  assert.ok(siens.length >= 4);

  await soiree.regler('sansPereNoel', true);
  assert.notEqual((await telephone('/etat')).offre, offre, 'les téléphones déjà reliés le savent');
  const apres = await telephone('/themes');
  assert.doesNotMatch(JSON.stringify(apres), PERE_NOEL);
  assert.equal(apres.themes.length, avant.themes.length - caches.size);
  assert.equal(apres.fonds.length, avant.fonds.filter(({ pereNoel }) => !pereNoel).length);
  for (const { images } of apres.themes)
    for (const { fichier } of Object.values(images)) assert.ok(!siens.includes(fichier), fichier);
  assert.doesNotMatch(JSON.stringify(await vitrine()), PERE_NOEL);
});

test('« Sans humains ni lutins », en vrai ou en dessin : les animaux, les bonshommes et les poupées restent', async () => {
  await soiree.regler('sansPereNoel', false);
  await soiree.regler('style', 'tout');
  const noms = ({ themes }) => themes.flatMap(personnagesDe).map(({ cle }) => cle);
  const icones = ({ themes }) => themes.map(({ icone }) => icone);
  const avant = await telephone('/themes');
  const { offre } = await telephone('/etat');
  const humains = avant.themes
    .flatMap(({ images }) => Object.entries(images))
    .flatMap(([cle, { humain }]) => (humain ? [cle] : []));
  assert.ok(humains.includes('reine') && humains.includes('reine-neiges'), 'en dessin et en vrai');
  await soiree.regler('sansHumains', true);
  assert.notEqual((await telephone('/etat')).offre, offre, 'les téléphones déjà reliés le savent');
  const apres = await telephone('/themes');
  for (const cle of humains) {
    assert.ok(noms(avant).includes(cle) && !noms(apres).includes(cle), cle);
    assert.ok(!icones(apres).includes(cle), `${cle} reste sur le bouton de son thème`);
  }
  for (const cle of [
    'farceur-vert',
    'renne-vrai',
    'ours-vrai',
    'pingouin',
    'chat',
    'couple',
    'pain-epices-vrai',
  ])
    assert.ok(noms(apres).includes(cle), cle);
  assert.equal(apres.themes.length, avant.themes.length, 'les bonnets restent');
  const retires = avant.fonds.filter(({ id }) => !apres.fonds.some((fond) => fond.id === id));
  assert.deepEqual(
    retires.map(({ id }) => id),
    ['pere-noel-en-route', 'chez-le-pere-noel'],
    'les lieux où l’on voit un visage partent aussi',
  );
  // Un nouveau personnage sans son étiquette se trahit par son nom. Les farceurs sont des poupées.
  const restes = (await vitrine()).decorations.filter(({ cle }) => !/farceu/.test(cle));
  const gens = /lutin|fée|reine|marchand|soldat|[mp]ère/i;
  assert.deepEqual(
    restes.map(({ nom }) => nom).filter((nom) => gens.test(nom)),
    [],
  );
  await soiree.regler('sansHumains', false);
  await soiree.regler('style', 'vrai');
});

test('les lutins farceurs, des poupées, sont là en vrai comme en dessin, avec ou sans humains', async () => {
  const farceurs = ['farceur-vert', 'farceuse-rouge', 'farceur-suspendu', 'farceuse-cadeau', 'deux-farceurs'];
  for (const style of ['dessin', 'tout', 'vrai'])
    for (const sansHumains of [true, false]) {
      await soiree.regler('style', style);
      await soiree.regler('sansHumains', sansHumains);
      const { themes } = await telephone('/themes');
      const cles = tousLesPersonnages(themes).map(({ cle }) => cle);
      assert.deepEqual(
        cles.filter((cle) => farceurs.includes(cle)),
        farceurs,
        `${style}, sans humains : ${sansHumains}`,
      );
      if (sansHumains) assert.deepEqual(cles.slice(0, 5), farceurs, 'les premiers de la rangée');
    }
});

test('« Comme en vrai » et « En dessin » ne se mélangent que si on le demande', async () => {
  const styles = ({ themes, fonds }) => new Set([...themes, ...fonds].map(({ style }) => style));
  const compte = ({ themes, fonds }) => themes.length + fonds.length;
  const vrai = await telephone('/themes');
  const { offre } = await telephone('/etat');
  assert.deepEqual(styles(vrai), new Set(['vrai']), 'comme en vrai, au départ');
  await soiree.regler('style', 'dessin');
  assert.notEqual((await telephone('/etat')).offre, offre, 'les téléphones déjà reliés le savent');
  const dessin = await telephone('/themes');
  assert.deepEqual(styles(dessin), new Set(['dessin']));
  await soiree.regler('style', 'tout');
  const tout = await telephone('/themes');
  assert.deepEqual(styles(tout), new Set(['vrai', 'dessin']));
  assert.equal(compte(tout), compte(vrai) + compte(dessin));
  assert.equal((await soiree.regler('style', 'peinture')).status, 400);
});

test('chaque thème a un fond de son style : « Surprise » les accorde toujours', async () => {
  const { themes, fonds } = soiree.application.catalogue;
  for (const theme of themes) {
    const siens = fonds.filter(({ id, style }) => theme.fonds.includes(id) && style === theme.style);
    assert.ok(siens.length > 0, `${theme.id} n'a aucun fond « ${theme.style} »`);
  }
});

test('sur les téléphones, deux choix différents n’ont jamais le même nom', async () => {
  await soiree.regler('style', 'tout');
  for (const elements of Object.values(await vitrine())) {
    const noms = elements.map(({ nom }) => nom);
    assert.deepEqual(
      noms.filter((nom, rang) => noms.indexOf(nom) !== rang),
      [],
    );
  }
});

test('un fond, un accessoire et un personnage écartés ne partent plus vers les téléphones', async () => {
  const { fonds, accessoires, decorations } = await vitrine();
  const ecartes = [fonds[0].cle, accessoires[0].cle, decorations[0].cle];
  assert.equal((await soiree.regler('ecartes', ecartes)).status, 200);
  const offre = await telephone('/themes');
  assert.ok(!offre.fonds.some(({ id }) => `fond/${id}` === ecartes[0]));
  const [, id, tenue] = ecartes[1].split('/');
  assert.ok(!Object.hasOwn(offre.themes.find((theme) => theme.id === id).tenues, tenue));
  const personnages = offre.themes.flatMap(({ decor, images }) =>
    decor.devant.flatMap((element) => (element.images ?? []).map((cle) => images[cle].fichier)),
  );
  assert.ok(!personnages.includes(`${ecartes[2].split('/')[1]}.webp`));
  assert.equal((await vitrine()).fonds.length, fonds.length, 'le panneau, lui, les montre encore');
});

test('tout écarter est permis : les thèmes restent, vides, et la photo part sans rien', async () => {
  const offre = await vitrine();
  const toutes = Object.values(offre).flatMap((elements) => elements.map(({ cle }) => cle));
  assert.equal((await soiree.regler('ecartes', toutes)).status, 200);
  const { themes, fonds } = await telephone('/themes');
  assert.deepEqual(fonds, []);
  assert.ok(themes.length > 0);
  assert.ok(themes.every(({ tenues }) => Object.keys(tenues).length === 0));
});

test('une liste mal faite est refusée, et l’ancienne reste', async () => {
  await soiree.regler('ecartes', ['fond/pole-nord']);
  for (const mauvaise of ['fond/pole-nord', [1], ['../../etc'], ['Fond'], Array(501).fill('fond/a'), null])
    assert.equal((await soiree.regler('ecartes', mauvaise)).status, 400);
  assert.deepEqual(soiree.application.reglages.valeurs.ecartes, ['fond/pole-nord']);
});
