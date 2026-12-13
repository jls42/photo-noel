// Noms des fichiers. Deux informations y sont inscrites : elles survivent à un redémarrage sans fichier
// annexe, et disparaissent avec la photo.
//
//   photo_2026-12-14_20-31-07_3f9a1c22b07e_c48-39-31.jpg
//                             |            où sont les visages, en pour cent de l'image
//                             marque de l'envoi : retrouve la photo à partir de la clé du téléphone

import { marqueDe } from './empreintes.mjs';

const CADRE = /_c(\d{1,3})-(\d{1,3})-(\d{1,3})\.jpg$/;
const MARQUE = /^photo_[\d-]{10}_[\d-]{8}_([0-9a-f]{12})(?=[_.])/;
const PAR_DEFAUT = { x: 0.5, y: 0.4, rayon: 0.35 };

const deuxChiffres = (n) => String(n).padStart(2, '0');
const pourcent = (part) => Math.round(Math.min(1, Math.max(0, part)) * 100);

/**
 * @param {{x: number, y: number, rayon: number} | null} cadre où sont les visages, en parts de l'image
 * @param {string} cle clé de l'envoi, choisie par le téléphone
 */
export function nouveauNom(cadre, cle, date = new Date()) {
  const jour = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(deuxChiffres).join('-');
  const heure = [date.getHours(), date.getMinutes(), date.getSeconds()].map(deuxChiffres).join('-');
  const suffixe = cadre ? `_c${pourcent(cadre.x)}-${pourcent(cadre.y)}-${pourcent(cadre.rayon)}` : '';
  return `photo_${jour}_${heure}_${marqueDe(cle)}${suffixe}.jpg`;
}

/** Ce que dit le nom d'un fichier, quel qu'il soit. */
export function lireNom(nom) {
  const cadre = CADRE.exec(nom);
  const [x, y, rayon] = (cadre?.slice(1) ?? []).map((n) => Math.min(100, Number(n)) / 100);
  return { cadre: cadre ? { x, y, rayon } : PAR_DEFAUT, marque: MARQUE.exec(nom)?.[1] ?? null };
}
