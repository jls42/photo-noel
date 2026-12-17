// Les trois façons de relier les téléphones, avec un gardien factice qui note ce qu'on lui demande.

import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

import { ECRAN, JPEG, Soiree, nouvelleCle } from './aides.mjs';

const PUBLIC = 'quatre-mots-au-hasard.trycloudflare.com';
let soiree;
let demandes;

beforeEach(async () => {
  demandes = [];
  soiree = new Soiree();
  soiree.gardien = { demander: (demande) => demandes.push(demande) };
  await soiree.demarrer();
});
afterEach(() => soiree.finir());

const choisir = (voie) =>
  soiree.pc('/api/ecran/voie', { method: 'POST', headers: ECRAN, body: JSON.stringify({ voie }) });
const adresse = async () => (await soiree.pc('/api/ecran/adresse')).json();
const raconter = (nouvelle) => soiree.application.voies.recevoir(nouvelle);

/**
 * Une demande arrivée par le tunnel : elle vient de ce PC, mais demande le nom public. « fetch » ne laisse pas
 * choisir ce nom : on passe par une requête plus simple.
 */
async function parLeTunnel(chemin, { nom = PUBLIC, method = 'GET', headers = {}, body } = {}) {
  const entetes = { host: nom, 'cf-connecting-ip': '203.0.113.7', ...headers };
  const demande = http.request({ port: soiree.port, path: chemin, method, headers: entetes });
  demande.end(body);
  const [reponse] = await once(demande, 'response');
  reponse.resume();
  return { status: reponse.statusCode };
}

test('au départ, un Wi-Fi commun, et les deux autres voies possibles', async () => {
  const { voie, etat, url, possibles, wifi } = await adresse();
  assert.deepEqual([voie, etat, wifi], ['commun', 'ouverte', null]);
  assert.deepEqual(possibles, ['commun', 'borne', 'internet']);
  assert.match(url, /^http:\/\/[\d.]+:\d+\/t\/[A-Z0-9]{10}\/$/);
});

test('par Internet : pas de code tant que le passage s’ouvre, puis une adresse sécurisée', async () => {
  await choisir('internet');
  assert.deepEqual(demandes, [{ service: 'ouvrir-voie', voie: 'internet' }]);
  assert.equal((await adresse()).url, null);
  raconter({ voie: 'internet', etat: 'ouverte', adresse: PUBLIC });
  const { url, invites } = await adresse();
  assert.equal(url, `https://${PUBLIC}/t/${soiree.application.reglages.code}/`);
  assert.equal(invites, `https://${PUBLIC}/t/${soiree.application.reglages.codeInvite}/`);
});

test('le Wi-Fi de ce PC : le même nom et le même mot de passe d’un lancement à l’autre', async () => {
  await choisir('borne');
  const [{ nom, cle }] = demandes;
  assert.match(cle, /^[a-z2-9]{10}$/);
  raconter({ voie: 'borne', etat: 'ouverte', adresse: '192.168.137.1' });
  const ouverte = await adresse();
  assert.deepEqual(ouverte.wifi, { nom, cle });
  assert.match(ouverte.url, /^http:\/\/192\.168\.137\.1:/);

  await soiree.arreter();
  await soiree.demarrer();
  soiree.application.voies.reprendre();
  assert.deepEqual(demandes.at(-1), { service: 'ouvrir-voie', voie: 'borne', nom, cle });
});

test('l’accès par Internet se rouvre après un plantage, pas à la soirée suivante', async () => {
  await choisir('internet');
  const fichier = path.join(soiree.dossier, 'voie.json');
  const relancer = async () => {
    await soiree.arreter();
    demandes.length = 0;
    await soiree.demarrer();
    soiree.application.voies.reprendre();
  };
  await relancer();
  assert.deepEqual(demandes, [{ service: 'ouvrir-voie', voie: 'internet' }]);

  const garde = JSON.parse(await fs.readFile(fichier, 'utf8'));
  for (const choisieLe of [Date.now() - 13 * 3600 * 1000, undefined]) {
    await fs.writeFile(fichier, JSON.stringify({ ...garde, choisieLe }));
    await relancer();
    assert.deepEqual(demandes, [{ service: 'fermer-voie' }]);
    assert.equal((await adresse()).voie, 'commun');
  }
});

test('une voie qui échoue ramène au Wi-Fi commun, avec la raison', async () => {
  await choisir('borne');
  raconter({ voie: 'borne', etat: 'echec', raison: 'RadioNotAvailable' });
  const { voie, message, url } = await adresse();
  assert.equal(voie, 'commun');
  assert.match(message, /Rallume-le/);
  assert.ok(url);
});

test('une nouvelle en retard ne change rien', async () => {
  await choisir('internet');
  await choisir('commun');
  assert.deepEqual(demandes.at(-1), { service: 'fermer-voie' });
  raconter({ voie: 'internet', etat: 'ouverte', adresse: PUBLIC });
  assert.equal((await adresse()).voie, 'commun');
});

test('une voie inconnue, ou demandée sans gardien, est refusée', async () => {
  assert.equal((await choisir('pigeon')).status, 400);
  await soiree.arreter();
  soiree.gardien = null;
  await soiree.demarrer();
  assert.equal((await choisir('internet')).status, 400);
  assert.deepEqual((await adresse()).possibles, ['commun']);
});

test('par le tunnel, un téléphone entre avec son code, jamais le grand écran', async () => {
  await choisir('internet');
  raconter({ voie: 'internet', etat: 'ouverte', adresse: PUBLIC });
  const { code } = soiree.application.reglages;
  assert.equal((await parLeTunnel(`/api/t/${code}/etat`)).status, 200);
  for (const chemin of [
    '/ecran',
    '/',
    '/api/ecran/liste',
    '/api/ecran/adresse',
    '/photos/0123456789abcdef',
  ]) {
    assert.equal((await parLeTunnel(chemin)).status, 403, chemin);
    // Même en demandant « localhost » : le relais ajoute toujours d'où vient la demande.
    assert.equal((await parLeTunnel(chemin, { nom: `localhost:${soiree.port}` })).status, 403, chemin);
  }
  assert.equal(
    (await parLeTunnel('/api/ecran/tout-effacer', { method: 'POST', headers: ECRAN })).status,
    403,
  );
});

test('un téléphone venu par le tunnel n’est pas pris pour un réseau qui a changé', async () => {
  await choisir('internet');
  raconter({ voie: 'internet', etat: 'ouverte', adresse: PUBLIC });
  const { code } = soiree.application.reglages;
  const headers = { 'content-type': 'image/jpeg', 'x-envoi': nouvelleCle() };
  const envoi = await parLeTunnel(`/api/t/${code}/photos`, { method: 'POST', body: JPEG, headers });
  assert.equal(envoi.status, 201);
  assert.equal((await soiree.liste()).reseauChange, false);
  // Le tunnel est reparti sous un autre nom : là, il faut rescanner.
  raconter({ voie: 'internet', etat: 'ouverte', adresse: 'un-autre-nom.trycloudflare.com' });
  soiree.application.liaison.controlerMaintenant();
  assert.equal((await soiree.liste()).reseauChange, true);
});

test('sans l’accord du pare-feu, les voies Wi-Fi attendent ; par Internet, rien à demander', async () => {
  await soiree.arreter();
  soiree.reseau = { ouvert: false, autre: '' };
  await soiree.demarrer();
  const etat = async () => (({ voie, etat: ou, url }) => [voie, ou, url])(await adresse());
  assert.deepEqual(await etat(), ['commun', 'interdite', null]);

  await choisir('internet');
  assert.deepEqual(demandes.splice(0), [{ service: 'ouvrir-voie', voie: 'internet' }]);
  // Elle échoue : on retombe sur une voie qui attend toujours son accord, et non sur un code qui ne mène nulle part.
  raconter({ voie: 'internet', etat: 'echec', raison: 'SansInternet' });
  assert.deepEqual(await etat(), ['commun', 'interdite', null]);

  await choisir('borne');
  assert.deepEqual(demandes.splice(0), [{ service: 'fermer-voie' }], 'choisir ne demande encore rien');
  const avecAccord = {
    method: 'POST',
    headers: ECRAN,
    body: JSON.stringify({ voie: 'borne', accord: true }),
  };
  await soiree.pc('/api/ecran/voie', avecAccord);
  assert.deepEqual(demandes.splice(0), [{ service: 'fermer-voie' }, { service: 'autoriser-reseau' }]);
  assert.deepEqual(await etat(), ['borne', 'demandee', null]);
  raconter({ etat: 'refus' });
  assert.deepEqual(await etat(), ['borne', 'interdite', null]);
  assert.match((await adresse()).message, /Réessaie/);
});

test('un refus qui arrive après un changement de voie ne la dérange pas', async () => {
  await choisir('internet');
  raconter({ voie: 'internet', etat: 'ouverte', adresse: PUBLIC });
  raconter({ etat: 'refus' });
  assert.equal((await adresse()).etat, 'ouverte');
});
