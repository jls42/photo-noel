// Mise en route : ports, page sécurisée facultative, journal, et résistance aux imprévus.

import { appendFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';

import { certificatDuPC } from './certificat/garder.mjs';
import { adressesDEcoute, ecouter } from './ecoute.mjs';
import { portSecurise } from './ports.mjs';
import { adressesTriees } from './reseau.mjs';

/** Par lancement. Les téléphones y écrivent, et le code des invités est au mur : sans fin, il remplirait le disque. */
const JOURNAL_MAX = 20e6;

/**
 * Écrit tout de suite, sans attendre : un échec au démarrage doit laisser sa dernière ligne.
 * Rien dans la fenêtre sous Windows : un simple clic dedans y sélectionne du texte, et bloquerait le
 * programme à la ligne suivante.
 */
export function creerJournal(dossier, { muet = process.platform === 'win32', maximum = JOURNAL_MAX } = {}) {
  const fichier = path.join(dossier, 'journal.log');
  let ecrit = 0;
  return (message) => {
    const ligne = `${new Date().toLocaleString('fr-FR')}  ${message}`;
    if (!muet) console.log(ligne);
    ecrit += ligne.length;
    if (ecrit > maximum) return;
    try {
      appendFileSync(fichier, `${ligne}\n`);
    } catch {
      // Fichier tenu par un autre programme : le diaporama passe avant le journal.
    }
  };
}

/** La page sécurisée, que Chrome exige pour la caméra en direct. Si elle échoue, tout le reste marche. */
async function ouvrirPageSecurisee(application, { dossier, port, hotes }) {
  try {
    const adresses = (await adressesTriees()).map(({ ip }) => ip);
    const { cle, certificat } = await certificatDuPC(dossier, adresses);
    const creer = () => https.createServer({ key: cle, cert: certificat }, application.traiter);
    application.ports.https = await ecouter(creer, port, hotes);
  } catch (error) {
    application.journal(`mode direct indisponible : ${error.message}`);
  }
}

/**
 * @param {object} options
 * @param {string} options.dossier où le certificat de ce PC est gardé
 * @param {number} options.port
 * @param {{ouvert: boolean}} options.reseau fermé, aucun autre appareil ne peut nous joindre
 */
export async function ouvrirPorts(application, { dossier, port, reseau }) {
  const hotes = adressesDEcoute(reseau);
  application.ports.http = await ecouter(() => http.createServer(application.traiter), port, hotes);
  await ouvrirPageSecurisee(application, { dossier, port: portSecurise(port), hotes });
}

/** Une erreur imprévue ne doit pas éteindre le diaporama en pleine soirée. */
export function resister(journal) {
  for (const evenement of ['uncaughtException', 'unhandledRejection']) {
    process.on(evenement, (erreur) => journal(`erreur imprévue : ${erreur?.stack ?? erreur}`));
  }
}
