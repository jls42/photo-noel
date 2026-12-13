/** Fait l'un après l'autre, exprès : le suivant n'est commencé qu'une fois le précédent fini. Un échec arrête tout. */
export const enSuite = (liste, action) =>
  Array.from(liste).reduce(
    (avant, element, rang) => avant.then(() => action(element, rang)),
    Promise.resolve(),
  );
