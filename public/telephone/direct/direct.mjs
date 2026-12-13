// Le mode direct : la caméra et les tenues en même temps, comme un filtre Snapchat.

import { $ } from '../../commun/dom.mjs';
import { nouvelleGraine } from '../../commun/hasard.mjs';

import { conseil } from '../conseils.mjs';
import { changer, etat } from '../etat.mjs';
import { installer } from '../retouche.mjs';
import { signaler } from '../pc.mjs';
import { surprendre } from '../surprise.mjs';
import { partir } from '../voyage.mjs';
import { accueillir, montrer } from '../vues.mjs';
import { laisserDormir, resterAllume } from './allume.mjs';
import { Boucle } from './boucle.mjs';
import { expliquerRefus, ouvrirCamera } from './camera.mjs';
import { arreterCompte, attendreZero, minuteurActif } from './minuteur.mjs';
import { prendrePhoto } from './prise.mjs';

const VEILLE = 120_000; // la caméra vide la batterie : elle se coupe si personne ne touche l'écran
const VEILLE_PHOTOMATON = 900_000; // avec le minuteur, le téléphone attend ses visiteurs
const ENDORMIE = "La caméra s'est mise en veille pour économiser la batterie.";

let arriere = true;
let seance = null; // { camera, boucle, arriere, veille }
let ouverture = 0; // change à chaque ouverture et fermeture : une caméra en retard n'est plus voulue

export function fermerDirect() {
  ouverture += 1;
  arreterCompte();
  seance?.boucle.arreter();
  seance?.camera.fermer();
  clearTimeout(seance?.veille);
  seance = null;
  if (!minuteurActif()) void laisserDormir();
}

/** Repousse la mise en veille à chaque geste : celle de l'écran, et celle de la caméra. */
export function resterEveille() {
  const delai = minuteurActif() ? VEILLE_PHOTOMATON : VEILLE;
  if (seance || minuteurActif()) void resterAllume(delai);
  if (!seance) return;
  clearTimeout(seance.veille);
  seance.veille = setTimeout(() => accueillir(ENDORMIE), delai);
}

export async function demarrerDirect({ retourner = false } = {}) {
  fermerDirect();
  const mienne = ouverture;
  const voulue = () => mienne === ouverture;
  if (retourner) arriere = !arriere;
  changer({ graine: nouvelleGraine() });
  montrer('direct');
  if (!retourner) void surprendre();
  $('retourner').disabled = true;
  try {
    const camera = await ouvrirCamera(arriere, voulue);
    if (!camera) return;
    seance = { camera, boucle: new Boucle(camera.video, arriere), arriere, veille: null };
    $('retourner').disabled = false;
    resterEveille();
  } catch (error) {
    signaler(`caméra refusée : ${error.name} ${error.message}`);
    if (voulue()) accueillir(expliquerRefus(error));
  }
}

export async function declencher() {
  if (!seance?.boucle.largeur) return;
  const mienne = seance;
  if (!(await attendreZero()) || seance !== mienne) return;
  const { photo, poses } = prendrePhoto(mienne);
  fermerDirect();
  // Nouveau numéro : une recherche de visages encore en route ne doit plus rien changer.
  changer({ numero: etat.numero + 1, priseEnDirect: true });
  installer(photo, poses, etat.graine); // même décor qu'à l'écran
  $('attente').hidden = true;
  $('aide-retouche').textContent = conseil(poses.length);
  montrer('retouche');
  void partir();
}
