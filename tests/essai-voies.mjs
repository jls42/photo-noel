// L'accueil du grand écran : choisir comment relier les téléphones, la légende des touches, le mode d'emploi.
// Un gardien factice tient lieu de Wi-Fi et de tunnel : rien ne s'ouvre pour de vrai.
//
//   node tests/essai-voies.mjs <dossier de sortie>

import assert from 'node:assert/strict';

import { JPEG } from './aides.mjs';
import { Parcours } from './parcours.mjs';

const PROJECTEURS = [
  [800, 600],
  [1024, 768],
  [1280, 720],
  [1920, 1080],
];
const NOM_PUBLIC = 'quatre-mots-au-hasard.trycloudflare.com';
const OUVERTES = { borne: '192.168.137.1', internet: NOM_PUBLIC };

const demandes = [];
const parcours = await Parcours.ouvrir({
  sortie: process.argv[2],
  gardien: { demander: (demande) => demandes.push(demande) },
});
const { soiree } = parcours;
const { voies, reglages } = soiree.application;
const raconter = (voie, etat, details) => voies.recevoir({ voie, etat, ...details });

const contenu = (page, code) => page.locator(code).getAttribute('data-texte');

/** Rien ne déborde, rien ne se recouvre, et un téléphone peut lire chaque code depuis la salle. */
async function verifierLaPlace(page, vue) {
  for (const [width, height] of PROJECTEURS) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    const place = await page.evaluate(() => {
      const visibles = (choix) => [...document.querySelectorAll(choix)].filter((e) => e.checkVisibility());
      const bas = Math.max(
        ...visibles('.relier .carte, #fermer-qr').map((e) => e.getBoundingClientRect().bottom),
      );
      return {
        libre: document.querySelector('#legende').getBoundingClientRect().top - bas,
        codes: visibles('.relier canvas').map((e) => e.getBoundingClientRect().width / innerHeight),
        dedans: visibles('.relier *').every((e) => e.getBoundingClientRect().right <= innerWidth),
      };
    });
    const ou = `${vue} en ${width} × ${height} : ${JSON.stringify(place)}`;
    assert.ok(place.libre >= 0 && place.dedans, ou);
    assert.ok(
      place.codes.every((part) => part > 0.25),
      `code trop petit, ${ou}`,
    );
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await parcours.capturer(page, vue);
}

async function choisir(page, voie) {
  await page.click(`[data-voie=${voie}]`);
  await page.waitForSelector('#carte-page', { state: 'hidden' });
  raconter(voie, 'ouverte', { adresse: OUVERTES[voie] });
  await page.waitForSelector('#carte-page:not([hidden])');
}

async function passerParLesTroisVoies(page) {
  await page.waitForSelector('#carte-page:not([hidden])');
  await verifierLaPlace(page, 'commun');

  await choisir(page, 'internet');
  assert.equal(await contenu(page, '#qr'), `https://${NOM_PUBLIC}/t/${reglages.code}/`);
  assert.match(await page.textContent('#note-voie'), /service extérieur/);
  await verifierLaPlace(page, 'internet');

  await choisir(page, 'borne');
  const { nom, cle } = voies.wifi;
  assert.equal(await contenu(page, '#qr-borne'), `WIFI:T:WPA;S:${nom};P:${cle};;`);
  assert.match(await contenu(page, '#qr'), /^http:\/\/192\.168\.137\.1:/);
  await verifierLaPlace(page, 'borne');
  console.log('bon : trois voies, à toutes les tailles');
}

async function echouer(page) {
  raconter('borne', 'echec', { raison: 'RadioNotAvailable' });
  await page.waitForSelector('[data-voie=commun][aria-pressed=true]');
  assert.match(await page.textContent('#note-voie'), /Rallume-le/);
  assert.ok(await page.isVisible('#qr'), 'un code reste à l’écran');
  console.log('bon : une voie en échec ramène au Wi-Fi commun, et dit pourquoi');
}

async function lireLeModeDEmploi(page) {
  // La barre, venue avec la souris, l'a remplacée un moment.
  await page.waitForSelector('#legende', { state: 'visible' });
  await page.keyboard.press('a');
  const titre = page.frameLocator('#livre').locator('h1').first();
  assert.match(await titre.textContent(), /pas à pas/);
  await parcours.capturer(page, 'mode-d-emploi');
  await page.click('#fermer-aide');
  await page.waitForSelector('#aide', { state: 'hidden' });
  console.log('bon : la touche A ouvre le mode d’emploi');
}

/** Chaque réglage à sa place : une ligne mal nommée est déjà partie se coller dans un coin de l'écran. */
async function regarderLesReglages(page) {
  await page.keyboard.press('r');
  await page.waitForSelector('#reglages[open]');
  const dehors = await page.evaluate(() => {
    const panneau = document.querySelector('#liste-reglages').getBoundingClientRect();
    return [...document.querySelectorAll('.reglage')]
      .filter((ligne) => ligne.checkVisibility())
      .filter((ligne) => ligne.getBoundingClientRect().width < panneau.width - 1)
      .map((ligne) => ligne.textContent);
  });
  assert.deepEqual(dehors, []);
  await parcours.capturer(page, 'reglages');
  await page.click('#fermer-reglages');
  console.log('bon : chaque réglage est à sa place');
}

/** Le coin des invités suit la voie : le Wi-Fi de ce PC s'y montre tout seul, et par Internet il n'y en a pas. */
async function accueillirLesInvites(page) {
  await soiree.regler('invites', true);
  await soiree.envoyer({ corps: JPEG });
  await page.waitForSelector('#scenes:not([hidden])');
  assert.equal(await page.isVisible('#legende'), false, 'rien ne gêne les photos');
  for (const [voie, wifi] of [
    ['borne', true],
    ['internet', false],
  ]) {
    await voies.choisir(voie);
    raconter(voie, 'ouverte', { adresse: OUVERTES[voie] });
    await page.waitForFunction((visible) => document.querySelector('#etape-wifi').hidden !== visible, wifi);
  }
  assert.equal(await contenu(page, '#qr-invites'), `https://${NOM_PUBLIC}/t/${reglages.codeInvite}/`);
  raconter('internet', 'coupee', { adresse: NOM_PUBLIC });
  await page.waitForSelector('#qr-invites', { state: 'hidden' });
  assert.equal(await page.textContent('#etape-photo'), 'Un instant…');
  console.log('bon : le coin des invités suit la voie choisie, et ne garde pas un vieux code');
}

/** Des téléphones sont là : un appui malheureux ne doit pas les couper tous. */
async function changerAvecDesTelephones(page) {
  await page.keyboard.press('q');
  await page.waitForSelector('#relier:not([hidden])');
  await page.waitForFunction(() =>
    document.querySelector('#adresse').textContent.includes('Internet est coupé'),
  );
  raconter('internet', 'ouverte', { adresse: NOM_PUBLIC });
  await page.waitForSelector('#carte-page:not([hidden])');
  const avant = demandes.length;
  await page.click('[data-voie=internet]'); // déjà choisie : rien à faire
  await page.click('[data-voie=borne]');
  await page.waitForFunction(() =>
    document.querySelector('#note-voie').textContent.includes('Appuie encore'),
  );
  assert.equal(demandes.length, avant, 'rien n’a changé après un seul appui');
  await page.waitForTimeout(900);
  await page.click('[data-voie=borne]');
  await page.waitForSelector('[data-voie=borne][aria-pressed=true]');
  assert.equal(demandes.at(-1).voie, 'borne');
  console.log('bon : avec des téléphones reliés, changer de voie demande confirmation');
}

try {
  const page = await parcours.ecran();
  await passerParLesTroisVoies(page);
  await echouer(page);
  await lireLeModeDEmploi(page);
  await regarderLesReglages(page);
  await accueillirLesInvites(page);
  await changerAvecDesTelephones(page);
} finally {
  await parcours.finir();
}
