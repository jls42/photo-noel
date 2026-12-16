import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { THEMES } from '../lib/application.mjs';
import { EXIGENCES } from '../lib/themes/accroches.mjs';
import { ELEMENTS_CONNUS } from '../lib/themes/decor.mjs';
import { examinerThemes, lireCatalogue } from '../lib/themes/catalogue.mjs';

const POIDS_MAX = 260 * 1024;
const POIDS_MAX_PETITE = 16 * 1024; // sinon lancer sources/vignettes.py

// Les listes viennent du moteur lui-même : un nom mal écrit dans un thème ne peut pas passer.
import { POSES } from '../public/moteur/tenues/habiller.mjs';
import { ELEMENTS } from '../public/moteur/decors/decor.mjs';
const examines = await examinerThemes(THEMES);

test('le contrôle des thèmes connaît tout ce que le moteur sait dessiner', () => {
  assert.deepEqual(Object.keys(EXIGENCES).sort(), Object.keys(POSES).sort());
  assert.deepEqual(Object.keys(ELEMENTS_CONNUS).sort(), Object.keys(ELEMENTS).sort());
});

test('il y a des thèmes, avec des noms et un ordre différents', () => {
  assert.ok(examines.length >= 3);
  for (const cle of ['nom', 'ordre']) {
    const valeurs = examines.map(({ theme }) => theme[cle]);
    assert.equal(new Set(valeurs).size, valeurs.length, `« ${cle} » en double`);
  }
});

for (const { id, theme, defauts } of examines) {
  test(`thème « ${id} » : complet et utilisable`, async () => {
    assert.deepEqual(defauts, []);
    for (const { nom, icone, calques } of Object.values(theme.tenues))
      assert.ok(nom && icone && calques.length);
    const elements = [...(theme.decor.derriere ?? []), ...(theme.decor.devant ?? [])];
    for (const { element } of elements)
      assert.ok(Object.hasOwn(ELEMENTS, element), `décor inconnu : ${element}`);
    const personnages = elements.flatMap(({ element, images }) => (element === 'personnage' ? images : []));
    for (const cle of personnages) assert.ok(theme.images[cle].nom, `${cle} n'a pas de nom`);
  });

  test(`thème « ${id} » : assez léger pour le Wi-Fi`, async () => {
    const pese = async (fichier, maximum) => {
      const { size } = await fs.stat(path.join(THEMES, id, fichier));
      assert.ok(size <= maximum, `${fichier} : ${Math.round(size / 1024)} Ko, trop lourd pour le Wi-Fi`);
    };
    for (const { fichier } of Object.values(theme.images)) {
      await pese(fichier, POIDS_MAX);
      await pese(path.join('petit', fichier), POIDS_MAX_PETITE);
    }
  });
}

// Les yeux sont à 0,2 largeur de visage du milieu : des lunettes s'accrochent par le centre de leurs verres.
test('toutes les lunettes tombent sur les yeux', () => {
  const calques = examines.flatMap(({ theme }) =>
    Object.values(theme.tenues).flatMap((tenue) => tenue.calques),
  );
  const lunettes = calques.filter(({ pose }) => pose === 'yeux');
  assert.ok(lunettes.length > 0);
  for (const { image, largeur, y = 0 } of lunettes)
    assert.ok(largeur > 0.38 && largeur < 0.48 && Math.abs(y) < 0.03, `${image} : à côté des yeux`);
});

test('un thème mal rempli est écarté et signalé, les autres restent', async () => {
  const racine = await fs.mkdtemp(path.join(os.tmpdir(), 'themes-'));
  const bon = { nom: 'Bon', images: {}, tenues: { a: { nom: 'A', calques: [] } }, decor: {} };
  const cas = {
    bon: JSON.stringify(bon),
    illisible: '{ pas du json',
    'sans-tenue': JSON.stringify({ ...bon, tenues: {} }),
    'image-absente': JSON.stringify({ ...bon, images: { x: { fichier: 'absente.webp' } } }),
    'sans-accroche': JSON.stringify({
      ...bon,
      images: { x: { fichier: 'x.webp', gauche: [1, 2] } },
      tenues: { a: { nom: 'A', calques: [{ pose: 'tete', image: 'x', largeur: 1 }] } },
    }),
    'pose-inconnue': JSON.stringify({ ...bon, tenues: { a: { nom: 'A', calques: [{ pose: 'genou' }] } } }),
    'personnage-sans-image': JSON.stringify({ ...bon, decor: { devant: [{ element: 'personnage' }] } }),
    'decor-inconnu': JSON.stringify({ ...bon, decor: { derriere: [{ element: 'volcan' }] } }),
    evasion: JSON.stringify({ ...bon, images: { x: { fichier: '../../secret.webp' } } }),
  };
  for (const [id, contenu] of Object.entries(cas)) {
    await fs.mkdir(path.join(racine, id));
    await fs.writeFile(path.join(racine, id, 'theme.json'), contenu);
    await fs.writeFile(path.join(racine, id, 'x.webp'), '');
  }
  const messages = [];
  const catalogue = await lireCatalogue(racine, (message) => messages.push(message));
  assert.deepEqual(
    catalogue.map(({ id }) => id),
    ['bon'],
  );
  assert.equal(messages.length, 8);
  assert.match(messages.join('\n'), /décor « personnage » : « images » manque/);
  assert.match(messages.join('\n'), /« droite » manquant pour « tete »/);
  assert.match(messages.join('\n'), /pose « genou » inconnue/);
  await fs.rm(racine, { recursive: true });
});
