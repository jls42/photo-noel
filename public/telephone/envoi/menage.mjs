// Les photos gardées pour une autre soirée. Le lien principal et celui des invités partagent la réserve du
// téléphone : on n'efface que ce dont le PC a oublié le code.

import { estPerimee } from '../pc.mjs';
import { oublierSoiree, retrouver, soiree } from './reserve.mjs';

export async function faireLeMenage() {
  const traces = (await retrouver({ partout: true })) ?? [];
  const autres = new Set(traces.map((trace) => trace.soiree).filter((adresse) => adresse !== soiree));
  for (const autre of autres) {
    const reponse = await fetch(`/api${autre}etat`, { cache: 'no-store' }).catch(() => null);
    if (await estPerimee(reponse)) await oublierSoiree(autre);
  }
}
