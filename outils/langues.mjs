// Traduit le README avec aipmt et Codex, range les traductions dans docs/langues, et vérifie leur charpente.
//
//   node outils/langues.mjs [en es …]    toutes les langues si aucune n'est donnée
//   node outils/langues.mjs --barre      refait seulement la barre des langues, partout

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

import prettier from 'prettier';

import { comparer } from './langues/controle.mjs';
import { remonter, suivreLesTitres, traduireLesBoutons } from './langues/liens.mjs';
import { avecBarre, DOSSIER, fichierDe, LANGUES, sansBarre, sousLeTitre } from './langues/liste.mjs';

const lancer = promisify(execFile);
const RACINE = path.join(import.meta.dirname, '..');
const README = path.join(RACINE, 'README.md');
const EN_FRANCAIS =
  "> Trombine parle français : ses boutons, ses messages et son mode d'emploi ne sont pas encore traduits.";
const ENSEMBLE = 4; // traductions menées de front

const lire = (fichier) => fs.readFile(fichier, 'utf8');
const destination = (langue) => path.join(RACINE, DOSSIER, fichierDe(langue));

async function ecrire(fichier, texte) {
  const reglages = await prettier.resolveConfig(fichier);
  await fs.writeFile(fichier, await prettier.format(texte, { ...reglages, filepath: fichier }));
}

/** Écrits en français par le programme : traduits, on les chercherait en vain. Entre accents graves, ils restent. */
const LIBELLES = [
  "C'est prêt",
  'Photos de Trombine',
  'Mettre à jour Trombine',
  'Désinstaller Trombine',
  'Retirer',
  'Surprise',
  'Par Internet',
  'Le Wi-Fi de ce PC',
];
/** Les deux boutons de l'installeur Windows, en gras dans le texte. */
const BOUTONS = ['Installer', 'Fermer'];
const garderLesLibelles = (texte) => {
  const sansGuillemets = LIBELLES.reduce((reste, nom) => reste.replaceAll(`« ${nom} »`, `\`${nom}\``), texte);
  return BOUTONS.reduce((reste, nom) => reste.replaceAll(`**${nom}**`, `**\`${nom}\`**`), sansGuillemets);
};

/** Ce que reçoit le traducteur : sans la barre, avec des liens qui partent de docs/langues. */
const preparer = (francais) =>
  sousLeTitre(
    garderLesLibelles(remonter(sansBarre(francais))).replace(/\bMo\b/g, 'MB'),
    `${EN_FRANCAIS}\n\n`,
  );

async function demander(source, langue) {
  const atelier = await fs.mkdtemp(path.join(os.tmpdir(), `trombine-${langue}-`));
  const fichier = path.join(atelier, 'README.md');
  await fs.writeFile(fichier, source);
  const sortie = path.join(atelier, 'sortie');
  const langues = ['--source_lang', 'fr', '--target_lang', langue];
  await lancer('aipmt', ['--use_codex', '--file', fichier, '--target_dir', sortie, ...langues]);
  const [traduit] = await fs.readdir(sortie);
  return lire(path.join(sortie, traduit));
}

async function traduire(langue) {
  const source = preparer(await lire(README));
  const brut = await demander(source, langue);
  const texte = traduireLesBoutons(suivreLesTitres(brut, source), langue);
  const defauts = comparer(texte, source);
  await ecrire(destination(langue), avecBarre(texte, langue));
  console.log(langue, ':', defauts.length > 0 ? `À REVOIR (${defauts.join(', ')})` : 'bon');
}

async function refaireLesBarres() {
  await ecrire(README, avecBarre(await lire(README)));
  const presentes = await fs.readdir(path.join(RACINE, DOSSIER));
  for (const langue of Object.keys(LANGUES).filter((une) => presentes.includes(fichierDe(une))))
    await ecrire(destination(langue), avecBarre(await lire(destination(langue)), langue));
}

async function tout(langues) {
  const reste = [...langues];
  const equipe = Array.from({ length: ENSEMBLE }, async () => {
    while (reste.length > 0) {
      const langue = reste.shift();
      await traduire(langue).catch((error) => console.log(`${langue} : RATÉE (${error.message})`));
    }
  });
  await Promise.all(equipe);
}

const demandes = process.argv.slice(2);
await fs.mkdir(path.join(RACINE, DOSSIER), { recursive: true });
if (!demandes.includes('--barre')) await tout(demandes.length > 0 ? demandes : Object.keys(LANGUES));
await refaireLesBarres();
