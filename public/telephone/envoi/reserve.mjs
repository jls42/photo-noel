// Ce que le PC n'a pas encore confirmé, gardé dans le téléphone : les photos à envoyer, et celles à
// retirer. Recharger la page ne perd rien. Tout en sort dès la réponse du PC, ou quand la soirée a été
// effacée ; une photo n'y reste jamais plus d'un jour.
//
// Un retrait demandé l'emporte toujours, même s'il vient d'un autre onglet : seul le PC peut l'effacer d'ici,
// en le confirmant. C'est un filet de sécurité : s'il ne marche pas, on le signale et l'envoi continue.

import { aboutir, creerRayon } from '../../commun/rayon.mjs';

import { signaler } from '../pc.mjs';

const UN_JOUR = 24 * 3600 * 1000;

// L'adresse contient le code secret, qui change à chaque « Tout effacer ».
export const soiree = location.pathname;

const rayon = creerRayon({ base: 'trombine', rayon: 'envois', cle: 'cle' });

const essayer = (action) =>
  rayon(action).catch((error) => signaler(`réserve du téléphone : ${error?.message ?? error}`));

/**
 * Range ou efface la trace d'une photo, sauf si son retrait a été demandé entre-temps.
 * @param {object | null} photo null pour l'effacer
 * @returns {Promise<boolean | undefined>} vrai si c'est fait ; faux si un retrait attend ; rien si la réserve
 *   ne marche pas
 */
export const noterPhoto = (cle, photo) =>
  essayer(async (r) => {
    const trace = await aboutir(r.get(cle));
    if (trace?.aRetirer) return false;
    await aboutir(photo ? r.put({ ...photo, cle, soiree }) : r.delete(cle));
    return true;
  });

/** @param {boolean} attendu faux une fois l'effacement confirmé par le PC */
export const noterRetrait = (cle, attendu) =>
  essayer((r) =>
    aboutir(attendu ? r.put({ cle, aRetirer: true, heure: new Date(), soiree }) : r.delete(cle)),
  );

/** @param {string} adresse celle de la page d'une soirée, /t/CODE/ */
export const oublierSoiree = (adresse) =>
  essayer(async (r) => {
    const traces = await aboutir(r.getAll());
    const siennes = traces.filter((trace) => trace.soiree === adresse);
    await Promise.all(siennes.map(({ cle }) => aboutir(r.delete(cle))));
  });

/** @returns {Promise<object[] | null>} de la plus ancienne à la plus récente ; null si rien ne peut être gardé */
export async function retrouver({ partout = false } = {}) {
  const tout = await essayer((r) => aboutir(r.getAll()));
  if (!tout) return null;
  const vieille = ({ aRetirer, heure }) => !aRetirer && Date.now() - heure > UN_JOUR;
  for (const { cle } of tout.filter(vieille)) void noterPhoto(cle, null);
  return tout
    .filter((trace) => !vieille(trace) && (partout || trace.soiree === soiree))
    .sort((a, b) => a.heure - b.heure);
}
