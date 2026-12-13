// Relit chaque seconde ce que le PC a reçu.

import { $ } from '../commun/dom.mjs';

import { etat, prevenir } from './etat.mjs';
import { lire } from './pc.mjs';

const INTERVALLE = 1000;
const PANNES_TOLEREES = 10; // un redémarrage du programme prend quelques secondes

let pannes = 0;
let dejaLue = false;
let suivi;

function noter({ photos, reglages, enAttente, visites, reseauChange }) {
  const avant = etat.photos;
  const nouvelle = photos.some(({ id }) => !avant.has(id));
  // À l'ouverture, le QR code reste : on vient de lancer le programme, et on cherche justement à relier un téléphone.
  const signeDeVie = dejaLue && (nouvelle || visites > etat.visites);
  dejaLue = true;
  etat.photos = new Map(photos.map((photo) => [photo.id, photo]));
  Object.assign(etat, { reglages, enAttente });
  if (signeDeVie) prevenir('signe-de-vie');
  etat.visites = visites;
  $('reseau').hidden = !reseauChange || etat.qrDemande;
  for (const id of avant.keys()) if (!etat.photos.has(id)) prevenir('retiree', id);
  prevenir('liste');
}

export async function relire() {
  const liste = await lire('liste').catch(() => null);
  pannes = liste ? 0 : pannes + 1;
  $('panne').hidden = pannes < PANNES_TOLEREES;
  if (!liste) return;
  noter(liste);
}

export async function suivreLaListe() {
  await relire();
  suivi = setInterval(relire, INTERVALLE);
}

export const arreterLeSuivi = () => clearInterval(suivi);
