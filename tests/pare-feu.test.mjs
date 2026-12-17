// Le pare-feu : ce qu'en dit Windows, et un programme que seul ce PC peut joindre tant qu'il n'y a pas d'accord.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

import { lirePareFeu } from '../lib/gardien/pare-feu.mjs';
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

/** Le code HTTP, ou null si personne ne répond. */
const joindre = async (hote, port, chemin = '/sante') => {
  const demande = { signal: AbortSignal.timeout(2000), headers: ECRAN };
  return fetch(`http://${hote}:${port}${chemin}`, demande).then(
    ({ status }) => status,
    () => null,
  );
};

test('sans accord, personne d’autre que ce PC ne peut joindre le programme', async () => {
  const port = randomInt(20_000, 40_000);
  const env = environnement({ dossier, port, reseau: { ouvert: false, autre: '' } });
  const gardien = spawn(process.execPath, ['gardien.mjs'], { cwd: RACINE, env, stdio: 'ignore' });
  try {
    for (const fin = Date.now() + 20_000; Date.now() < fin && !(await joindre('localhost', port));)
      await new Promise((ok) => setTimeout(ok, 200));
    assert.equal(await joindre('localhost', port), 200);
    assert.equal(await joindre('127.0.0.1', port), 200, 'par là passe le tunnel');
    for (const { ip } of adressesPossibles()) assert.equal(await joindre(ip, port), null, ip);
  } finally {
    gardien.kill();
    await once(gardien, 'exit');
  }
});
