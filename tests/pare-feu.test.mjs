// Le pare-feu : ce qu'en dit Windows, et un programme que seul ce PC peut joindre tant qu'il n'y a pas d'accord.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { lirePareFeu, PareFeu } from '../lib/gardien/pare-feu.mjs';
import { Services } from '../lib/gardien/services.mjs';
import { environnement, lireLancement } from '../lib/lancement.mjs';
import { adressesPossibles } from '../lib/reseau.mjs';
import { ECRAN } from './aides.mjs';

const RACINE = path.join(import.meta.dirname, '..');
let dossier;
before(async () => {
  dossier = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'trombine-')));
});
after(() => fs.rm(dossier, { recursive: true, force: true, maxRetries: 5 }));

test('seule une réponse claire ouvre le réseau', () => {
  assert.deepEqual(lirePareFeu('etat ouvert\r\n'), { ouvert: true, autre: '' });
  assert.deepEqual(lirePareFeu('etat ferme\nautre Pare-feu été\n'), { ouvert: false, autre: 'Pare-feu été' });
  for (const rien of ['', 'ouvert', 'Exception : etat ouvert'])
    assert.equal(lirePareFeu(rien).ouvert, false, rien);
});

test('ce que le gardien sait du pare-feu passe au programme qu’il lance', async () => {
  const relu = (reseau) => lireLancement(RACINE, environnement({ dossier, port: 8420, reseau }));
  const ferme = { ouvert: false, autre: 'Un autre' };
  assert.deepEqual((await relu(ferme)).reseau, ferme);
  assert.deepEqual((await relu(undefined)).reseau, { ouvert: true, autre: '' });
});

test('un accord relance le programme, un refus se raconte, une question déjà posée ne se repose pas', async () => {
  const suites = [];
  const reponses = [true, false, null];
  const pareFeu = { autoriser: async () => reponses.shift() };
  const services = new Services({
    dossier,
    programme: RACINE,
    port: 1,
    pareFeu,
    dire: ({ etat }) => suites.push(etat),
    relancer: () => suites.push('relancé'),
  });
  for (let i = 0; i < 3; i += 1) services.traiter({ service: 'autoriser-reseau' });
  await new Promise((ok) => setImmediate(ok));
  assert.deepEqual(suites, ['relancé', 'refus']);
});

/** Quelqu'un répond-il à cette adresse ? */
async function joindre(hote, port) {
  const liaison = net.connect({ host: hote, port, timeout: 2000 });
  const reponse = await Promise.race(
    ['connect', 'error', 'timeout'].map((nom) => once(liaison, nom).then(() => nom)),
  ).catch(() => 'error');
  liaison.destroy();
  return reponse === 'connect';
}

test('sans accord, personne d’autre que ce PC ne peut joindre le programme', async () => {
  const port = randomInt(20_000, 40_000);
  const env = environnement({ dossier, port, reseau: { ouvert: false, autre: '' } });
  const gardien = spawn(process.execPath, ['gardien.mjs'], { cwd: RACINE, env, stdio: 'ignore' });
  try {
    for (const fin = Date.now() + 20_000; Date.now() < fin && !(await joindre('127.0.0.1', port));)
      await new Promise((ok) => setTimeout(ok, 200));
    assert.ok(await joindre('127.0.0.1', port), 'par là passe le tunnel');
    for (const { ip } of adressesPossibles()) assert.equal(await joindre(ip, port), false, ip);
  } finally {
    gardien.kill();
    await once(gardien, 'exit');
  }
});

const SANS_WINDOWS =
  process.platform === 'win32' && 'là, le vrai pare-feu répond : voir outils/essai-accord.ps1';

test('l’accord donné, le programme se relance et s’ouvre au réseau', { skip: SANS_WINDOWS }, async () => {
  // Un faux « powershell.exe », qui dit toujours oui.
  const outils = path.join(dossier, 'outils');
  await fs.mkdir(outils);
  await fs.writeFile(
    path.join(outils, 'powershell.exe'),
    '#!/bin/sh\necho "etat ouvert"; echo "autre Un antivirus"\n',
    { mode: 0o755 },
  );
  const port = randomInt(20_000, 40_000);
  const env = {
    ...environnement({ dossier, port, reseau: { ouvert: false, autre: '' } }),
    PATH: `${outils}:${process.env.PATH}`,
  };
  const gardien = spawn(process.execPath, ['gardien.mjs'], { cwd: RACINE, env, stdio: 'ignore' });
  const attendre = async (hote) => {
    for (const fin = Date.now() + 20_000; Date.now() < fin; await new Promise((ok) => setTimeout(ok, 200)))
      if (await joindre(hote, port)) return true;
    return false;
  };
  try {
    assert.ok(await attendre('127.0.0.1'));
    const [{ ip }] = adressesPossibles();
    assert.equal(await joindre(ip, port), false);
    const corps = JSON.stringify({ voie: 'commun', accord: true });
    await fetch(`http://localhost:${port}/api/ecran/voie`, { method: 'POST', headers: ECRAN, body: corps });
    assert.ok(await attendre(ip), 'un téléphone peut entrer');
    const journal = await fs.readFile(path.join(dossier, 'journal.log'), 'utf8');
    assert.match(
      journal,
      /pare-feu : les téléphones du Wi-Fi peuvent entrer, autre pare-feu : Un antivirus \(\d/,
    );
  } finally {
    gardien.kill();
    await once(gardien, 'exit');
  }
});

test('un pare-feu illisible ne s’ouvre pas, et le journal dit pourquoi', { skip: SANS_WINDOWS }, async () => {
  const outils = path.join(dossier, 'en-panne');
  await fs.mkdir(outils);
  const panne = '#!/bin/sh\necho "Accès refusé\npar l’entreprise" >&2\nexit 7\n';
  await fs.writeFile(path.join(outils, 'powershell.exe'), panne, { mode: 0o755 });
  const avant = process.env.PATH;
  process.env.PATH = `${outils}:${avant}`;
  const dit = [];
  const reseau = { ouvert: true, autre: '' };
  const pareFeu = new PareFeu({ programme: RACINE, reseau, installe: true, journal: (m) => dit.push(m) });
  try {
    await pareFeu.verifier();
  } finally {
    process.env.PATH = avant;
  }
  assert.equal(pareFeu.reseau.ouvert, false);
  assert.match(dit.join('\n'), /^pare-feu : illisible \(\d.*\), code 7, Accès refusé par l’entreprise/);
});
