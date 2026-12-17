// Où en est une voie : ce que l'écran affiche, et ce qu'une nouvelle du gardien y change.

import { pourquoi, SANS_ACCORD } from './raisons.mjs';

/**
 * @typedef {object} Etat
 * @property {string} voie
 * @property {'attente' | 'ouverte' | 'coupee' | 'interdite' | 'demandee'} etat « interdite » : le pare-feu attend un accord ;
 *   « demandee » : Windows pose la question en ce moment
 * @property {string} [adresse]
 * @property {string} [message]
 */

/** Le Wi-Fi commun, d'où l'on part et où l'on retombe. @returns {Etat} */
export const commun = ({ ouvert }) => ({ voie: 'commun', etat: ouvert ? 'ouverte' : 'interdite' });

const FERMER = { service: 'fermer-voie' };

/**
 * Passer à une voie. Une seule à la fois : même pour le Wi-Fi commun, on le dit au gardien, et rien ne reste ouvert en douce.
 * Les deux voies Wi-Fi font entrer des appareils sur ce PC, et demandent un accord ; par Internet, c'est lui qui sort.
 *
 * @param {string} voie
 * @param {object} options
 * @param {{ouvert: boolean}} options.reseau
 * @param {{nom: string, cle: string}} options.acces le Wi-Fi que crée ce PC
 * @param {boolean} options.accord la personne veut bien que Windows lui pose sa question. D'accord, le gardien relance le
 *   programme, qui reprend cette voie ; sinon, il envoie un « refus »
 * @returns {{etat: Etat, demandes: object[]}} ce qu'il faut demander au gardien, dans l'ordre
 */
export function viser(voie, { reseau, acces, accord }) {
  if (!reseau.ouvert && voie !== 'internet') {
    const etat = { voie, etat: accord ? 'demandee' : 'interdite' };
    return { etat, demandes: accord ? [FERMER, { service: 'autoriser-reseau' }] : [FERMER] };
  }
  if (voie === 'commun') return { etat: commun(reseau), demandes: [FERMER] };
  const ouvrir = { service: 'ouvrir-voie', voie, ...(voie === 'borne' && acces) };
  return { etat: { voie, etat: 'attente' }, demandes: [ouvrir] };
}

/** @returns {Etat} */
export function apresNouvelle({ voie, etat, adresse, raison }, reseau) {
  if (etat === 'echec') return { ...commun(reseau), message: pourquoi(voie, raison) };
  if (raison) return { voie, etat, message: pourquoi(voie, raison, { encore: true }) };
  return { voie, etat, adresse };
}

/** La question posée n'a pas eu de « Oui ». Changée entre-temps, la voie n'est plus concernée. @returns {Etat} */
export const apresRefus = (actuelle) =>
  actuelle.etat === 'demandee' ? { voie: actuelle.voie, etat: 'interdite', message: SANS_ACCORD } : actuelle;
