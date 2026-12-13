// Hasard reproductible : avec la même graine, le décor ne bouge pas d'un dessin à l'autre.

const PLAGE = 2 ** 32;

export function hasard(graine) {
  let etat = graine >>> 0 || 1;
  return () => {
    etat = (etat * 1664525 + 1013904223) % PLAGE;
    return etat / PLAGE;
  };
}

export const nouvelleGraine = () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % (PLAGE - 2));

/** Mélange équitable (Fisher-Yates), sans toucher à la liste reçue. */
export function melanger(liste, tirage) {
  const melangee = [...liste];
  for (let i = melangee.length - 1; i > 0; i--) {
    const j = Math.floor(tirage() * (i + 1));
    [melangee[i], melangee[j]] = [melangee[j], melangee[i]];
  }
  return melangee;
}
