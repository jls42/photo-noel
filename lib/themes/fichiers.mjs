// Les fichiers d'un thème : un nom sans surprise, et bien présent dans son dossier.

const NOM_IMAGE = /^[a-z0-9-]+\.webp$/;

export function defautDuFichier([cle, image], fichiers) {
  const fichier = image?.fichier ?? '';
  if (!NOM_IMAGE.test(fichier)) return `image « ${cle} » : nom de fichier refusé`;
  return fichiers.has(fichier) ? null : `image « ${cle} » : ${fichier} introuvable`;
}
