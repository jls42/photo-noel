// Un demi-million de pixels à la fois : une simple boucle va plusieurs fois plus vite que « Float32Array.from ».

/** @param {(i: number) => number} calcul */
export function remplir(taille, calcul) {
  const valeurs = new Float32Array(taille);
  for (let i = 0; i < taille; i++) valeurs[i] = calcul(i);
  return valeurs;
}
