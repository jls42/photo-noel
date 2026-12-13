// « Une photo est en train d'être prise » : c'est noté dans le téléphone, et non dans l'onglet. Quand Android ferme la page
// derrière l'appareil photo, il efface aussi tout ce que l'onglet avait retenu.

import { aboutir, creerRayon } from '../commun/rayon.mjs';

const VALABLE = 600_000; // ms : au-delà, la personne est passée à autre chose
const page = location.pathname;

const rayon = creerRayon({ base: 'trombine-attendue', rayon: 'photos', cle: 'page' });
const essayer = (action) => rayon(action).catch(() => null); // ce n'est qu'une explication en moins

export const attendreLaPhoto = () => essayer((r) => aboutir(r.put({ page, heure: Date.now() })));
export const photoArrivee = () => essayer((r) => aboutir(r.delete(page)));

/** @returns {Promise<boolean>} vrai si la page a été fermée avant de recevoir sa photo */
export async function photoPerdue() {
  const trace = await essayer((r) => aboutir(r.get(page)));
  return Boolean(trace) && Date.now() - trace.heure < VALABLE;
}
