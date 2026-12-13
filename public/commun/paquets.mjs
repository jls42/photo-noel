/**
 * Applique une action à toute une liste, quelques éléments à la fois. Décoder cinquante photos en même
 * temps demanderait des centaines de mégaoctets à un vieux portable.
 * @param {(element: any, rang: number) => Promise<any>} action
 */
export async function parPaquets(liste, action, taille = 4) {
  const resultats = [];
  for (let debut = 0; debut < liste.length; debut += taille) {
    const paquet = liste.slice(debut, debut + taille);
    resultats.push(...(await Promise.all(paquet.map((element, i) => action(element, debut + i)))));
  }
  return resultats;
}
