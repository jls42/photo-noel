/**
 * Applique une action à toute une liste, quelques éléments à la fois. Décoder cinquante photos en même
 * temps demanderait des centaines de mégaoctets à un vieux portable.
 * @param {(element: any, rang: number) => Promise<any>} action
 */
export async function parPaquets(liste, action, taille = 4) {
  const debuts = Array.from({ length: Math.ceil(liste.length / taille) }, (_, rang) => rang * taille);
  const resultats = [];
  for await (const debut of debuts) {
    const paquet = liste.slice(debut, debut + taille);
    resultats.push(...(await Promise.all(paquet.map((element, i) => action(element, debut + i)))));
  }
  return resultats;
}
