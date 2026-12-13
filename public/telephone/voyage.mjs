// Le voyage : derrière les gens, le mur de la salle laisse la place au lieu choisi.
//
// La photo d'abord, le lieu ensuite. Rien ne l'attend, et si le modèle ne se charge pas, elle reste telle quelle.

import { $, imagePeinte, pause } from '../commun/dom.mjs';
import { decouper } from '../moteur/fond/decouper.mjs';
import { imageDuFond } from '../moteur/fond/lieux.mjs';

import { changer, etat } from './etat.mjs';
import { signaler } from './pc.mjs';

const PATIENCE = 6000; // ms : au-delà, la photo part sans son lieu
const RATE =
  'Je n’ai pas pu détacher tout le monde du mur : la photo garde sa salle. Reprends-la d’un peu plus près ?';

let enRoute = Promise.resolve();
let essai = {}; // la photo déjà découpée, et le nombre de visages d'alors

/** Une seule fois par photo, sauf si un visage s'ajoute. Sans visage, il n'y a personne à emmener. */
function aDecouper({ source, poses, gens }) {
  const deja = essai.source === source && essai.nombre === poses.length;
  return Boolean(source) && !gens && poses.length > 0 && !deja;
}

/** Découpe les gens de la photo en cours. */
async function decoller() {
  const { source, poses } = etat;
  if (!aDecouper(etat)) return;
  essai = { source, nombre: poses.length };
  $('attente').textContent = 'La magie arrive…';
  $('attente').hidden = false;
  await imagePeinte();
  const debut = performance.now();
  const silhouettes = await decouper(source, poses);
  if (source !== etat.source) return; // une autre photo a pris sa place
  signaler(`lieu ${silhouettes ? 'posé' : 'refusé'} en ${Math.round(performance.now() - debut)} ms`);
  $('attente').hidden = true;
  if (silhouettes) changer({ gens: silhouettes }, 'depart');
  else $('aide-retouche').textContent = RATE;
}

/** Une fois les visages connus. @returns {Promise<void>} toujours tenue, même sans lieu */
export function partir() {
  if (etat.fond) {
    enRoute = enRoute.then(decoller).catch((error) => {
      essai = {}; // un fichier perdu en route : on pourra réessayer
      $('attente').hidden = true;
      signaler(`lieu impossible : ${error?.message ?? error}`);
    });
  }
  return enRoute;
}

/** Avant d'envoyer : le lieu est là, ou on a assez attendu. */
export const arriver = () => Promise.race([enRoute, pause(PATIENCE)]);

/** @param {object | null} fond null : on reste dans la salle. L'ancien lieu reste affiché tant que l'autre n'est pas là */
export async function changerDeFond(fond) {
  changer({ fond }, 'choix');
  const lieu = fond && (await imageDuFond(fond).catch((error) => signaler(`fond non chargé : ${error}`)));
  if (etat.fond !== fond || (fond && !lieu)) return;
  changer({ lieu }, 'scene');
  await partir();
}
