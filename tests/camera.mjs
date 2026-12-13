// Une fausse caméra pour les essais du mode direct, et de quoi l'observer.

import https from 'node:https';

import { fabriquerCertificat } from '../lib/certificat/fabriquer.mjs';

export const OUVERTURE = 700; // ms : un vrai téléphone met du temps à ouvrir sa caméra

/** La page sécurisée du PC, avec un certificat fait maison comme en vrai. */
export async function ouvrirPageSecurisee({ soiree }) {
  const { cle, certificat } = fabriquerCertificat();
  const serveur = https.createServer({ key: cle, cert: certificat }, soiree.application.traiter);
  await new Promise((ok) => serveur.listen(0, ok));
  soiree.application.ports.https = serveur.address().port;
  return serveur;
}

/** Autorise la caméra, retient celles qui s'ouvrent, et ralentit leur ouverture comme sur un téléphone. */
export async function preparerCamera(page, { soiree }) {
  const { url } = await soiree.application.liaison.adresse();
  const origin = `https://${new URL(url).hostname}:${soiree.application.ports.https}`;
  await page.context().grantPermissions(['camera'], { origin });
  await page.addInitScript((delai) => {
    globalThis.cameras = [];
    globalThis.allume = 0; // combien de demandes de garder l'écran allumé sont en cours
    const veille = navigator.wakeLock;
    if (veille) {
      veille.request = async () => {
        globalThis.allume += 1;
        const verrou = new EventTarget();
        verrou.release = () => {
          if (verrou.rendu) return; // comme le vrai : rendre deux fois ne fait rien de plus
          verrou.rendu = true;
          globalThis.allume -= 1;
          verrou.dispatchEvent(new Event('release'));
        };
        return verrou;
      };
    }
    const ouvrir = navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices);
    if (!ouvrir) return;
    navigator.mediaDevices.getUserMedia = async (demande) => {
      await new Promise((ok) => setTimeout(ok, delai));
      const flux = await ouvrir(demande);
      globalThis.cameras.push(...flux.getTracks());
      return flux;
    };
  }, OUVERTURE);
}

export const allumees = (page) =>
  page.evaluate(() => globalThis.cameras.filter(({ readyState }) => readyState === 'live').length);
/** La caméra est ouverte, et la première image dessinée. */
export async function enRoute(page) {
  await page.waitForFunction(() => document.querySelector('#video').videoWidth > 0);
  await page.waitForFunction(() => document.querySelector('#toile-direct').width > 400);
  await page.waitForTimeout(400);
}

/** L'avertissement de Chrome sur le certificat, passé comme la personne le passera. */
export async function passerAvertissement(page) {
  await page.click('#ouvrir-direct:not([hidden])');
  await page.click('#details-button');
  await page.click('#proceed-link');
  await page.waitForSelector('#direct:not([hidden])');
  await enRoute(page);
}

/** Images par seconde, sur trois secondes. */
export const cadence = (page) =>
  page.evaluate(async () => {
    let images = 0;
    const fin = performance.now() + 3000;
    while (performance.now() < fin) {
      await new Promise(requestAnimationFrame);
      images += 1;
    }
    return Math.round(images / 3);
  });

/** L'image d'une toile est-elle dans le même sens que la caméra, ou en miroir ? */
export const enMiroir = (page, toile) =>
  page.evaluate((id) => {
    const [L, H] = [24, 18];
    const reduire = (image, sens) => {
      const petite = new OffscreenCanvas(L, H);
      const ctx = petite.getContext('2d');
      if (sens < 0) ctx.setTransform(-1, 0, 0, 1, L, 0);
      ctx.drawImage(image, 0, 0, L, H);
      return ctx.getImageData(0, 0, L, H).data;
    };
    const vue = reduire(document.querySelector(id), 1);
    const ecart = (autre) => autre.reduce((total, valeur, k) => total + Math.abs(valeur - vue[k]), 0);
    // La caméra est éteinte après la photo : on garde sa dernière image.
    const video = document.querySelector('#video');
    if (video.videoWidth > 0) globalThis.vueCamera = [reduire(video, 1), reduire(video, -1)];
    const [droite, retournee] = globalThis.vueCamera.map(ecart);
    return retournee < droite;
  }, toile);
