// Dès que le PC répond de nouveau : efface ce qui doit l'être, puis envoie les photos en attente.

import { $ } from '../../commun/dom.mjs';
import { enSuite } from '../../commun/suite.mjs';

import { ecouter } from '../etat.mjs';
import { envois } from './listes.mjs';
import { faireLeMenage } from './menage.mjs';
import { oublierSoiree, soiree } from './reserve.mjs';
import { Refus, poster } from './poster.mjs';
import { confirmerRetrait } from './retirer.mjs';
import { afficher, noterReponse, synchroniser } from './suivi.mjs';

const ABANDON = 'Les photos d’avant « Tout effacer » n’ont pas été envoyées.';

let enCours = false;

async function refaireRetraits() {
  await synchroniser(); // un retrait a pu être demandé dans un autre onglet
  await enSuite(envois.retraits, async (cle) => (await confirmerRetrait(cle)) && envois.retraits.delete(cle));
  afficher();
}

/** Refusée pour de bon, une photo quitte la file, et on dit pourquoi. Sans réponse, elle y reste. */
async function renvoyer(envoi) {
  if (envoi.enRoute) return; // la vue d'envoi s'en occupe déjà : sur un Wi-Fi lent, deux envois se gênent
  const reponse = await poster(envoi, [0]).catch((error) => {
    if (!(error instanceof Refus)) throw error;
    if (!envoi.retiree) $('aide-accueil').textContent = error.message;
    return null;
  });
  noterReponse(envoi, reponse);
}

async function rattraper() {
  if (enCours) return;
  enCours = true;
  try {
    // D'abord les retraits : une photo retirée dans un autre onglet ne doit pas repartir de celui-ci.
    await refaireRetraits();
    await enSuite(envois.enAttente.values(), renvoyer);
  } catch {
    // Encore coupé : on attend le prochain signe du PC.
  } finally {
    enCours = false;
  }
}

/** « Tout effacer » vaut aussi pour les photos restées dans le téléphone. */
function finirLaSoiree() {
  if (envois.enAttente.size > 0) $('aide-accueil').textContent = ABANDON;
  for (const liste of Object.values(envois)) liste.clear();
  void oublierSoiree(soiree);
  afficher();
}

export function brancherRattrapage() {
  ecouter('pc-revenu', rattraper);
  ecouter('acces-ferme', refaireRetraits);
  ecouter('lien-perime', finirLaSoiree);
  void faireLeMenage();
  return synchroniser();
}
