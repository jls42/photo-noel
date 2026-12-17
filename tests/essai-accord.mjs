// L'accueil d'un PC où rien n'a été autorisé : deux gros boutons à la place du code. Les voies Wi-Fi demandent un accord,
// « Par Internet » n'en demande pas.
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

async function choisirAvantDeDemander(page) {
  await page.waitForSelector('#depart:not([hidden])');
  assert.equal(await page.isVisible('#qr'), false, 'aucun code : il ne mènerait nulle part');
  for (const inutile of ['#reserve-code', '#voies', '#demander-accord', '#patience'])
    assert.equal(await page.isVisible(inutile), false, inutile);
  assert.ok(!services().includes('autoriser-reseau'), 'rien n’est demandé sans un appui');
  await verifierLaPlace(parcours, page, 'depart');
  console.log('bon : au départ, deux boutons et ce qu’ils changent, au lieu d’un code');
}

async function passerParInternet(page) {
  await page.click('#par-internet');
  await page.waitForSelector('#patience', { state: 'visible' });
  assert.ok(await page.isVisible('#voies'), 'le choix reste possible, en haut');
  raconter({ voie: 'internet', etat: 'echec', raison: 'SansInternet' });
  await page.waitForSelector('#depart', { state: 'visible' });
  assert.match(await page.textContent('#note-voie'), /n’a pas Internet/);
  await verifierLaPlace(parcours, page, 'depart-sans-internet');
  await page.click('#par-internet');
  raconter({ voie: 'internet', etat: 'ouverte', adresse: NOM_PUBLIC });
  await page.waitForSelector('#carte-page:not([hidden])');
  assert.ok(!services().includes('autoriser-reseau'));
  console.log(
    'bon : par Internet, rien à autoriser ; sans Internet, les deux boutons reviennent et le disent',
  );
}

/** « Par le Wi-Fi » pose la question aussitôt : un deuxième bouton à trouver serait de trop. */
async function refuserAuDepart(page) {
  await page.click('[data-voie=commun]');
  await page.waitForSelector('#depart', { state: 'visible' });
  await page.click('#par-le-wifi');
  await page.waitForFunction(() =>
    document.querySelector('#texte-sans-code').textContent.includes('Réponds'),
  );
  assert.equal(demandes.filter(({ service }) => service === 'autoriser-reseau').length, 1);
  raconter({ etat: 'refus' });
  await page.waitForSelector('#depart', { state: 'visible' });
  assert.match(await page.textContent('#note-voie'), /pas eu ton accord/);
  await verifierLaPlace(parcours, page, 'depart-apres-un-refus');
  demandes.length = 0;
  console.log('bon : par le Wi-Fi, la question vient tout de suite, et un refus laisse le choix');
}

async function refuserPuisAccepter(page) {
  await page.click('#par-internet');
  await page.click('[data-voie=borne]');
  await page.waitForSelector('#demander-accord', { state: 'visible' });
  assert.equal(await page.isVisible('#depart'), false);
  await verifierLaPlace(parcours, page, 'accord');
  await page.click('#demander-accord');
  await page.waitForFunction(() =>
    document.querySelector('#texte-sans-code').textContent.includes('Réponds'),
  );
  assert.equal(await page.isVisible('#demander-accord'), false, 'la question est déjà posée');
  assert.equal(services().filter((service) => service === 'autoriser-reseau').length, 1);
  await parcours.capturer(page, 'demandee');

  raconter({ etat: 'refus' });
  await page.waitForSelector('#demander-accord', { state: 'visible' });
  assert.match(await page.textContent('#note-voie'), /pas eu ton accord/);
  await parcours.capturer(page, 'refus');

  // D'accord : le gardien relance le programme, cette fois ouvert au réseau. La page, elle, n'a pas bougé.
  // Pendant ce temps, elle ne dit plus de répondre à une question qui n'est plus posée.
  await page.click('#demander-accord');
  await page.waitForFunction(() => document.querySelector('#sans-code').dataset.etat === 'demandee');
  await soiree.arreter();
  await page.waitForSelector('#patience', { state: 'visible' });
  assert.match(await page.textContent('#sans-code'), /se prépare.*se relance/s);
  await parcours.capturer(page, 'relance');
  soiree.reseau = { ouvert: true, autre: 'Pare-feu Exemple' };
  await soiree.demarrer();
  soiree.application.voies.reprendre();
  assert.equal(demandes.at(-1).voie, 'borne', 'la voie demandée s’ouvre toute seule');
  raconter({ voie: 'borne', etat: 'ouverte', adresse: '192.168.137.1' });
  await page.waitForSelector('#carte-wifi:not([hidden])');
  assert.equal(await page.isVisible('#sans-code'), false);
  assert.match(await page.textContent('#note-voie'), /Pare-feu Exemple/);
  await verifierLaPlace(parcours, page, 'autre-pare-feu');
  console.log('bon : un refus se dit, un accord ouvre la voie demandée, un autre pare-feu se signale');
}

try {
  const page = await parcours.ecran();
  await choisirAvantDeDemander(page);
  await passerParInternet(page);
  await refuserAuDepart(page);
  await refuserPuisAccepter(page);
} finally {
  await parcours.finir();
}
