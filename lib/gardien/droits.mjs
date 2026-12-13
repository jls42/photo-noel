// Ce que le programme a le droit de faire. Node refuse tout le reste.

import path from 'node:path';

/** Sans la barre finale, Node n'ouvrirait que le dossier lui-même, pas ce qu'il contient. */
const contenu = (dossier) => path.join(dossier, path.sep);

/**
 * Lire son propre dossier et celui de la soirée, n'écrire que dans ce dernier, ne lancer aucun programme.
 * C'est une ceinture de plus, pas un coffre-fort : le premier verrou reste le code secret des téléphones.
 */
export const droitsDuProgramme = (programme, dossier) => [
  '--permission',
  '--no-experimental-sqlite', // ce module ouvre des fichiers n'importe où, sans tenir compte des droits
  `--allow-fs-read=${contenu(programme)}`,
  `--allow-fs-read=${contenu(dossier)}`,
  `--allow-fs-write=${contenu(dossier)}`,
];
