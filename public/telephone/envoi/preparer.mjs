// Prépare l'image finale et ce que le PC doit savoir d'elle.

import { etat } from '../etat.mjs';
import { exporter } from './exporter.mjs';

const cleAleatoire = () =>
  [...crypto.getRandomValues(new Uint8Array(12))].map((n) => n.toString(16).padStart(2, '0')).join('');

/**
 * Où sont les visages, en parts de l'image : « x,y,rayon ». Le sapin des photos s'en sert pour
 * centrer chaque boule sur les gens.
 */
function cadrage() {
  const { poses, source, marge } = etat;
  if (poses.length === 0) return null;
  const hauteur = source.height + marge;
  const bords = poses.flatMap(({ x, y, taille }) => [
    [x - taille, y + marge - taille * 1.3],
    [x + taille, y + marge + taille],
  ]);
  const [xs, ys] = [0, 1].map((i) => bords.map((bord) => bord.at(i)));
  const milieu = (valeurs) => (Math.min(...valeurs) + Math.max(...valeurs)) / 2;
  const demi = (valeurs) => (Math.max(...valeurs) - Math.min(...valeurs)) / 2;
  const rayon = Math.max(demi(xs), demi(ys)) / Math.min(source.width, hauteur);
  const parts = [milieu(xs) / source.width, milieu(ys) / hauteur, rayon];
  return parts.map((part) => Math.min(1, Math.max(0, part)).toFixed(3)).join();
}

export async function preparerEnvoi() {
  const image = await exporter();
  return {
    cle: cleAleatoire(),
    image,
    adresse: URL.createObjectURL(image),
    cadre: cadrage(),
    heure: new Date(),
    id: null,
  };
}
