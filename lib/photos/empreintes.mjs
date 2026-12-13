// Des identifiants qui ne révèlent rien de ce qu'ils désignent.

import crypto from 'node:crypto';

const empreinte = (texte, longueur) =>
  crypto.createHash('sha256').update(texte).digest('hex').slice(0, longueur);

/** Identifiant public d'une photo : il ne révèle pas le nom de son fichier. */
export const identifiant = (nom) => empreinte(nom, 16);

/** Marque d'un envoi, inscrite dans le nom du fichier : elle ne révèle pas la clé du téléphone. */
export const marqueDe = (cle) => empreinte(cle, 12);
