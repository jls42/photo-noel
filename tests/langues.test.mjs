// Les README traduits : toutes les langues sont là, et aucun lien ne mène dans le vide.

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

import { ancre, titres } from '../outils/langues/liens.mjs';
import { DOSSIER, fichierDe, LANGUES } from '../outils/langues/liste.mjs';

const RACINE = path.join(import.meta.dirname, '..');
const ICI = path.join(RACINE, DOSSIER);
const LIEN = /(?:\]\(|src=")([^)"]+)/g;
const TELECHARGE = /releases\/latest\/download\/([\w.-]+)/g;
const PAGES = new Map([
  ['fr', path.join(RACINE, 'README.md')],
  ...Object.keys(LANGUES).map((langue) => [langue, path.join(ICI, fichierDe(langue))]),
]);

const lire = (fichier) => fs.readFile(fichier, 'utf8');

/** Les fichiers d'une version que cette page fait télécharger, chacun une fois. */
const telecharges = async (page) =>
  new Set([...(await lire(page)).matchAll(TELECHARGE)].map(([, fichier]) => fichier));

const ancres = async (fichier) => new Set(titres(await lire(fichier)).map(ancre));
const existe = (fichier) =>
  fs.access(fichier).then(
    () => true,
    () => false,
  );

/** @returns {Promise<string | null>} ce qui ne va pas avec ce lien */
async function defaut(page, lien) {
  if (/^[a-z]+:/.test(lien)) return null; // une adresse complète : site ou courriel
  const [chemin, titre] = decodeURIComponent(lien).split('#');
  const cible = chemin ? path.resolve(path.dirname(page), chemin) : page;
  if (!(await existe(cible))) return `${lien} : fichier introuvable`;
  if (!titre || (await ancres(cible)).has(titre)) return null;
  return `${lien} : titre introuvable`;
}

for (const [langue, page] of PAGES) {
  test(`README, ${langue} : chaque lien mène quelque part`, async () => {
    const liens = [...(await lire(page)).matchAll(LIEN)].map(([, lien]) => lien);
    assert.ok(liens.length > 40, `${liens.length} liens`);
    const defauts = await Promise.all(liens.map((lien) => defaut(page, lien)));
    assert.deepEqual(defauts.filter(Boolean), []);
  });
}

test('chaque README commence par le logo, puis le titre, puis les langues', async () => {
  for (const [langue, page] of PAGES) {
    const lignes = (await lire(page)).split(/\r?\n/).filter(Boolean); // sous Windows, git change les fins de ligne
    const debuts = lignes.slice(0, 3).map((ligne) => ligne.split(' ')[0]);
    assert.deepEqual(debuts, ['<p', '#', '<!--'], langue);
  }
});

test('chaque README mène à toutes les autres langues', async () => {
  for (const [langue, page] of PAGES) {
    const texte = await lire(page);
    for (const autre of Object.keys(LANGUES).filter((une) => une !== langue))
      assert.ok(texte.includes(`${fichierDe(autre)})`), `${langue} -> ${autre}`);
  }
});

test('chaque README fait télécharger les mêmes fichiers que le français', async () => {
  const attendus = await telecharges(PAGES.get('fr'));
  assert.ok(attendus.has('installer.ps1') && attendus.has('installer.sh'), [...attendus].join(', '));
  for (const [langue, page] of PAGES) assert.deepEqual(await telecharges(page), attendus, langue);
});

test('chaque README mène au site, le français en français, les autres en anglais', async () => {
  for (const [langue, page] of PAGES) {
    const site = langue === 'fr' ? 'https://trombine.jls42.org' : 'https://trombine.jls42.org/en/';
    assert.ok((await lire(page)).includes(`](${site})`), langue);
  }
});

test('chaque README dit que « Par Internet » fait exception, en haut et dans « Vie privée »', async () => {
  for (const [langue, page] of PAGES) {
    const parties = (await lire(page)).split(/^## /m);
    const viePrivee = parties.find((partie) => partie.includes('SECURITY.md)'));
    assert.ok(parties[0].includes('Par Internet'), `${langue}, en haut`);
    assert.ok(viePrivee?.includes('Par Internet'), `${langue}, « Vie privée »`);
  }
});
