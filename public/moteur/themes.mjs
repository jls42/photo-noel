// Charge les images d'un thème à la demande : dix thèmes d'un coup satureraient un petit téléphone.

import { recolorer } from './teinte.mjs';

const chargements = new Map(); // identifiant de thème -> promesse de ses images
const complets = new Set(); // identifiants des thèmes dont toutes les images sont là

/** @returns l'image prête à dessiner, avec sa taille en `width` et `height`, et ses points d'accroche */
async function chargerImage(id, [cle, description]) {
  const image = new Image();
  image.src = `/themes/${id}/${description.fichier}`;
  await image.decode();
  const { teinte } = description;
  return [cle, { ...description, image: teinte ? recolorer(image, teinte) : image }];
}

async function charger({ id, images }, signaler) {
  const resultats = await Promise.allSettled(Object.entries(images).map((image) => chargerImage(id, image)));
  const manquantes = resultats.filter(({ status }) => status === 'rejected').length;
  if (manquantes === 0) complets.add(id);
  else {
    // Elle ne prive pas des autres, et on réessaiera la prochaine fois que ce thème sera demandé.
    signaler(`thème « ${id} » : ${manquantes} image(s) non chargée(s)`);
    chargements.delete(id);
  }
  return new Map(resultats.filter(({ value }) => value).map(({ value }) => value));
}

/** @returns {Promise<Map<string, object>>} chaque image du thème, par son nom */
export function imagesDuTheme(theme, signaler) {
  if (!chargements.has(theme.id)) chargements.set(theme.id, charger(theme, signaler));
  return chargements.get(theme.id);
}

/** Vrai si le thème peut s'afficher tout de suite, même si le Wi-Fi vient de couper. */
export const themePret = ({ id }) => complets.has(id);
