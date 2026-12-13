// Garde l'écran du téléphone allumé. Un téléphone posé pour servir de photomaton ne doit pas s'endormir :
// il demanderait le code de son propriétaire.

let demande = null; // promesse du verrou d'écran : jamais deux à la fois
let fin;
let jusqua = 0;

const voulu = () => performance.now() < jusqua;

async function retenir() {
  if (demande || document.hidden || !voulu()) return;
  // N'existe que sur la page sécurisée, comme la caméra en direct.
  demande = Promise.resolve(navigator.wakeLock?.request('screen')).catch(() => null);
  const verrou = await demande;
  if (!verrou) {
    demande = null;
    return;
  }
  // Rendu par nous, ou par Android quand on quitte la page : on le reprend s'il est encore utile.
  verrou.addEventListener('release', () => {
    demande = null;
    void retenir();
  });
  if (!voulu()) void verrou.release();
}

export async function laisserDormir() {
  jusqua = 0;
  clearTimeout(fin);
  const verrou = await demande;
  if (!voulu()) verrou?.release();
}

/** @param {number} duree en millisecondes, à partir de maintenant */
export function resterAllume(duree) {
  jusqua = performance.now() + duree;
  clearTimeout(fin);
  fin = setTimeout(laisserDormir, duree);
  return retenir();
}

export const brancherAllume = () => document.addEventListener('visibilitychange', retenir);
