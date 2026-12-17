// Comment les téléphones se relient : lu et choisi depuis l'écran du PC.

import { lireDemande } from '../http/corps.mjs';
import { repondreJSON } from '../http/reponses.mjs';
import { action } from './action.mjs';

/** Tout ce qu'il faut à l'écran pour dessiner les bons codes. */
async function donnerAdresse({ res, liaison, voies }) {
  const { actuelle, possibles, wifi, reseau } = voies;
  const autrePareFeu = reseau.autre;
  repondreJSON(res, 200, { ...(await liaison.adresse()), ...actuelle, possibles, wifi, autrePareFeu });
}

async function donnerAdresseSuivante(demande) {
  demande.liaison.adresseSuivante();
  await donnerAdresse(demande);
}

async function choisirVoie(demande) {
  const { voie, accord } = await lireDemande(demande.req);
  await demande.voies.choisir(voie, accord === true);
  demande.journal(`téléphones reliés par : ${voie}`);
  await donnerAdresse(demande);
}

export const ROUTES_VOIES = [
  ['GET', /^\/api\/ecran\/adresse$/, donnerAdresse],
  ['POST', /^\/api\/ecran\/adresse-suivante$/, action(donnerAdresseSuivante)],
  ['POST', /^\/api\/ecran\/voie$/, action(choisirVoie)],
];
