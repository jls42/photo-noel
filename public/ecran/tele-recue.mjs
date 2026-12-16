// La page envoyée à une télé, reconnue à son « #tele ». Elle ne décide de rien : elle montre ce que montre le PC, qui garde
// les commandes. Ni barre, ni clavier, ni QR code du téléphone principal.

import { etat } from './etat.mjs';
import { relire } from './liste.mjs';
import { jouer } from './regie.mjs';
import { demanderQR } from './vues.mjs';

export const MARQUE = '#tele';

async function recevoir({ data }) {
  await relire(); // la photo vient peut-être d'arriver
  await jouer(JSON.parse(data));
}

const entendre = (liaison) => liaison.addEventListener('message', recevoir);

async function obeir(receveur) {
  const liste = await receveur.connectionList;
  for (const liaison of liste.connections) entendre(liaison);
  liste.addEventListener('connectionavailable', ({ connection }) => entendre(connection));
}

export function reconnaitreLaTele() {
  if (location.hash !== MARQUE) return;
  etat.tele = true;
  document.documentElement.classList.add('tele');
  demanderQR(false);
  const receveur = navigator.presentation?.receiver;
  if (receveur) void obeir(receveur);
}
