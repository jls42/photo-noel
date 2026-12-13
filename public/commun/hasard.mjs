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

/** Un nombre entre 0 et 1, pour ce qui n'a pas à se redessiner pareil. */
export const auHasard = hasard(nouvelleGraine());

/** Mélange équitable, sans toucher à la liste reçue : chacun tire un numéro, et on les range. */
export const melanger = (liste, tirage) =>
  Array.from(liste, (element) => ({ element, numero: tirage() }))
    .sort((a, b) => a.numero - b.numero)
    .map(({ element }) => element);
