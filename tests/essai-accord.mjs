// L'accueil d'un PC où rien n'a été autorisé : les voies Wi-Fi demandent un accord, « Par Internet » n'en demande pas.
// Un gardien factice tient lieu de Windows.
//
//   node tests/essai-accord.mjs <dossier de sortie>

import assert from 'node:assert/strict';

import { Parcours } from './parcours.mjs';
import { verifierLaPlace } from './place.mjs';

const NOM_PUBLIC = 'quatre-mots-au-hasard.trycloudflare.com';
const FERME = { ouvert: false, autre: '' };

const demandes = [];
const parcours = await Parcours.ouvrir({
  sortie: process.argv[2],
  gardien: { demander: (demande) => demandes.push(demande) },
  reseau: FERME,
});
const { soiree } = parcours;
const raconter = (nouvelle) => soiree.application.voies.recevoir(nouvelle);
const services = () => demandes.map(({ service }) => service);

async function expliquerAvantDeDemander(page) {
  await page.waitForSelector('#accord:not([hidden])');
  assert.equal(await page.isVisible('#qr'), false, 'aucun code : il ne mènerait nulle part');
  assert.equal(await page.isVisible('#reserve-code'), false);
  assert.ok(!services().includes('autoriser-reseau'), 'rien n’est demandé sans un appui');
  await verifierLaPlace(parcours, page, 'accord');
  console.log('bon : sans accord, l’écran explique au lieu de montrer un code');
}

async function passerParInternet(page) {
  await page.click('[data-voie=internet]');
  await page.waitForSelector('#accord', { state: 'hidden' });
  raconter({ voie: 'internet', etat: 'ouverte', adresse: NOM_PUBLIC });
  await page.waitForSelector('#carte-page:not([hidden])');
  assert.ok(!services().includes('autoriser-reseau'));
  console.log('bon : par Internet, rien à autoriser');
}

async function refuserPuisAccepter(page) {
  await page.click('[data-voie=borne]');
  await page.waitForSelector('#demander-accord');
  await page.click('#demander-accord');
  await page.waitForFunction(() => document.querySelector('#texte-accord').textContent.includes('Réponds'));
  assert.equal(await page.isVisible('#demander-accord'), false, 'la question est déjà posée');
  assert.equal(services().filter((service) => service === 'autoriser-reseau').length, 1);
  await parcours.capturer(page, 'demandee');

  raconter({ etat: 'refus' });
  await page.waitForSelector('#demander-accord', { state: 'visible' });
  assert.match(await page.textContent('#note-voie'), /pas eu ton accord/);
  await parcours.capturer(page, 'refus');

  // D'accord : le gardien relance le programme, cette fois ouvert au réseau. La page, elle, n'a pas bougé.
  await soiree.arreter();
  soiree.reseau = { ouvert: true, autre: 'Pare-feu Exemple' };
  await soiree.demarrer();
  soiree.application.voies.reprendre();
  assert.equal(demandes.at(-1).voie, 'borne', 'la voie demandée s’ouvre toute seule');
  raconter({ voie: 'borne', etat: 'ouverte', adresse: '192.168.137.1' });
  await page.waitForSelector('#carte-wifi:not([hidden])');
  assert.equal(await page.isVisible('#accord'), false);
  assert.match(await page.textContent('#note-voie'), /Pare-feu Exemple/);
  await verifierLaPlace(parcours, page, 'autre-pare-feu');
  console.log('bon : un refus se dit, un accord ouvre la voie demandée, un autre pare-feu se signale');
}

try {
  const page = await parcours.ecran();
  await expliquerAvantDeDemander(page);
  await passerParInternet(page);
  await refuserPuisAccepter(page);
} finally {
  await parcours.finir();
}
