// Où en est chaque photo validée : en attente, reçue par le PC, ou à retirer.

import { prevenir } from '../etat.mjs';
import { fusionner } from './fusion.mjs';
import { afficherListes, envois } from './listes.mjs';
import { noterPhoto, noterRetrait, retrouver } from './reserve.mjs';
import { confirmerRetrait } from './retirer.mjs';

const { enAttente, recus, retraits } = envois;

export const afficher = () => afficherListes(retirerPhoto);

/** @returns {Promise<boolean>} faux si la photo a été retirée depuis un autre onglet : elle ne doit plus partir */
export async function mettreEnAttente(envoi) {
  enAttente.set(envoi.cle, envoi);
  afficher();
  const { cle, image, cadre, heure } = envoi;
  const rangee = await noterPhoto(cle, { image, cadre, heure });
  envoi.gardee = Boolean(rangee);
  if (rangee === false) await synchroniser();
  return rangee !== false;
}

/** @param {object | null} reponse ce que dit le PC ; null s'il refuse la photo pour de bon */
export function noterReponse(envoi, reponse) {
  if (!enAttente.delete(envoi.cle)) return; // retirée entre-temps : la demande d'effacement prime
  void noterPhoto(envoi.cle, null);
  if (reponse) {
    recus.set(envoi.cle, Object.assign(envoi, reponse));
    prevenir('arrivee', envoi);
  }
  afficher();
}

/** @returns {Promise<boolean>} faux si l'effacement attend encore la réponse du PC */
export async function retirerPhoto(envoi) {
  const { cle, adresse } = envoi;
  envoi.retiree = true; // un envoi en plein essai s'arrête là
  enAttente.delete(cle);
  recus.delete(cle);
  URL.revokeObjectURL(adresse);
  afficher();
  // D'abord dans le téléphone, où elle remplace l'image : la demande survit à une coupure. On ne l'annonce
  // qu'ensuite.
  await noterRetrait(cle, true);
  retraits.add(cle);
  afficher();
  const fait = await confirmerRetrait(cle);
  if (fait) retraits.delete(cle);
  afficher();
  return fait;
}

/** Reprend ce que la réserve du téléphone sait d'avant un rechargement, ou d'un autre onglet. */
export async function synchroniser() {
  const traces = await retrouver();
  if (!traces) return; // pas de réserve : la mémoire de la page suffit
  fusionner(envois, traces);
  afficher();
}
