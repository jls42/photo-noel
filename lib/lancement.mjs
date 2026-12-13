// Comment le programme est lancé : où ranger la soirée, et sur quel port. Tout passe par l'environnement :
//
//   TROMBINE_DOSSIER   photos, réglages et journal ; « donnees », à côté du programme, si rien n'est dit
//   TROMBINE_PORT      8420 si rien n'est dit ; le suivant sert la page sécurisée
//   TROMBINE_VOIE      donnée par le gardien quand il relance le programme : la voie qui est encore ouverte

import fs from 'node:fs/promises';
import path from 'node:path';

import { PORT, lirePort } from './ports.mjs';

/** @param {string} programme son dossier. Celui de la soirée est créé s'il manque */
export async function lireLancement(programme, env = process.env) {
  const dossier = path.resolve(env.TROMBINE_DOSSIER || path.join(programme, 'donnees'));
  await fs.mkdir(dossier, { recursive: true });
  return { dossier, port: lirePort(env.TROMBINE_PORT || PORT), voie: env.TROMBINE_VOIE || undefined };
}

/**
 * L'environnement de ce programme, plus ce que `lireLancement` relira dans celui qu'il lance.
 * @param {{dossier: string, port: number, voie?: string | null}} lancement sans voie ouverte, il reprend la dernière choisie
 */
export const environnement = ({ dossier, port, voie }) => ({
  ...process.env,
  TROMBINE_DOSSIER: dossier,
  TROMBINE_PORT: String(port),
  TROMBINE_VOIE: voie ?? '', // un `null` y deviendrait le mot « null »
});
