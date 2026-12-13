// Les photos gardées pour une autre soirée. Le lien principal et celui des invités partagent la réserve du
// téléphone : on n'efface que ce dont le PC a oublié le code.

import { estPerimee } from '../pc.mjs';
import { oublierSoiree, retrouver, soiree } from './reserve.mjs';

async function verifier(autre) {
  const reponse = await fetch(`/api${autre}etat`, { cache: 'no-store' }).catch(() => null);
  return (await estPerimee(reponse)) && oublierSoiree(autre);
}

export async function faireLeMenage() {
  const traces = (await retrouver({ partout: true })) ?? [];
  const autres = new Set(traces.map((trace) => trace.soiree).filter((adresse) => adresse !== soiree));
  await Promise.all([...autres].map(verifier));
}
