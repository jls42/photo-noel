// Les fonds : les grandes images qui remplacent le mur de la salle. Chacune se charge quand on la demande.

const DOSSIER = '/themes/_fonds';
const chargements = new Map(); // identifiant du fond -> promesse de son image

export const vignetteDuFond = ({ id }) => `${DOSSIER}/${id}-petit.webp`;

async function charger(id) {
  const image = new Image();
  image.src = `${DOSSIER}/${id}.webp`;
  await image.decode();
  return image;
}

/** @returns {Promise<HTMLImageElement>} un échec n'est pas retenu : on pourra réessayer */
export function imageDuFond({ id }) {
  if (!chargements.has(id)) {
    const chargement = charger(id).catch((erreur) => {
      chargements.delete(id);
      throw erreur;
    });
    chargements.set(id, chargement);
  }
  return chargements.get(id);
}
