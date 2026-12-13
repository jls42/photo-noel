/** Compte le silence : sans nouvelle passé ce délai, on n'attend plus. @returns une fonction qui arrête de compter */
export function surveiller(patience, renoncer) {
  const minuterie = setTimeout(renoncer, patience);
  return () => clearTimeout(minuterie);
}
