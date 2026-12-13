import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';

import { ECRAN, JPEG, Soiree } from './aides.mjs';

let soiree;
before(async () => {
  soiree = new Soiree();
  await soiree.demarrer();
});
after(() => soiree.finir());

/** Une demande dont on choisit tous les en-têtes, `Host` compris : fetch ne le permet pas. */
const demandeBrute = (options) =>
  new Promise((ok, ko) => {
    const recu = (reponse) => {
      reponse.resume();
      ok(reponse.statusCode);
    };
    http
      .request({ host: '127.0.0.1', port: soiree.port, ...options }, recu)
      .on('error', ko)
      .end();
  });

test('un mauvais code est refusé, partout', async () => {
  for (const [method, chemin, body] of [
    ['GET', '/t/MAUVAISCOD/'],
    ['GET', '/api/t/MAUVAISCOD/etat'],
    ['POST', '/api/t/MAUVAISCOD/photos', JPEG],
  ]) {
    assert.equal((await soiree.ailleurs(chemin, { method, body })).status, 403, `${method} ${chemin}`);
  }
  assert.equal((await soiree.liste()).photos.length, 0);
});

test('l’écran, la liste et les photos sont refusés à un autre appareil', async () => {
  const { id } = await (await soiree.envoyer()).json();
  for (const chemin of ['/', '/ecran', '/api/ecran/liste', '/api/ecran/adresse', `/photos/${id}`]) {
    assert.equal((await soiree.ailleurs(chemin)).status, 403, chemin);
  }
  const effacer = { method: 'POST', headers: ECRAN };
  assert.equal((await soiree.ailleurs('/api/ecran/tout-effacer', effacer)).status, 403);
  assert.equal((await soiree.liste()).photos.length, 1);
});

test('un site web piégé ouvert sur le PC ne lit rien et n’efface rien', async () => {
  const lire = { path: '/api/ecran/liste' };
  const effacer = { path: '/api/ecran/tout-effacer', method: 'POST' };
  const local = { host: `localhost:${soiree.port}` };
  assert.equal(await demandeBrute({ ...lire, headers: { host: `site-piege.example:${soiree.port}` } }), 403);
  assert.equal(await demandeBrute({ ...lire, headers: local }), 200);
  assert.equal(await demandeBrute({ ...effacer, headers: local }), 403);
});

test('on ne sort pas des dossiers publics', async () => {
  const chemins = ['/..%2Fserveur.mjs', '/..%2f..%2f..%2fetc%2fpasswd', '/%2e%2e/reglages.json'];
  const autres = ['/vendor/..%5c..%5cserveur.mjs', '/themes/..%2fserveur.mjs', '/%E0%A4%A'];
  for (const chemin of [...chemins, ...autres]) {
    const { status } = await soiree.ailleurs(chemin);
    assert.ok([400, 404].includes(status), `${chemin} -> ${status}`);
  }
});

test('les pages interdisent au navigateur de contacter Internet', async () => {
  const regles = (await soiree.pc('/sante')).headers.get('content-security-policy');
  assert.match(regles, /connect-src 'self'/);
  assert.match(regles, /default-src 'self'/);
});

test('le QR code mène à une adresse du réseau, jamais à localhost', async () => {
  const { url } = await (await soiree.pc('/api/ecran/adresse')).json();
  const { hostname, port, pathname } = new URL(url);
  assert.match(hostname, /^\d+\.\d+\.\d+\.\d+$/);
  assert.notEqual(hostname, '127.0.0.1');
  assert.equal(Number(port), soiree.port);
  assert.equal(pathname, `/t/${soiree.application.reglages.code}/`);
});

test('si le PC change d’adresse, l’écran demande de rescanner ; sinon il se tait', async () => {
  const { reglages, liaison } = soiree.application;
  const etat = `/api/t/${reglages.code}/etat`;
  const change = async () => (await soiree.liste()).reseauChange;
  await soiree.ailleurs(etat);
  assert.equal(await change(), false, 'le téléphone vient de passer par une adresse toujours valable');
  // Le téléphone a connu le PC sous une adresse que celui-ci n'a plus : ici, celle de bouclage.
  await soiree.pc(etat);
  liaison.controlerMaintenant();
  assert.equal(await change(), true);
  await soiree.ailleurs(etat);
  assert.equal(await change(), false, 'le téléphone est revenu');
});
