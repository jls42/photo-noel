// Le certificat de ce PC, gardé d'un lancement à l'autre : le téléphone n'a l'avertissement à passer
// qu'une fois. Il naît ici et n'en sort pas : deux PC n'ont jamais la même clé.

import { X509Certificate } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

import { fabriquerCertificat } from './fabriquer.mjs';

const MARGE = 30 * 24 * 3600 * 1000;

const encoreBon = ({ certificat }) =>
  Date.parse(new X509Certificate(certificat).validTo) > Date.now() + MARGE;

/** @returns {Promise<{cle: string, certificat: string}>} relu du dossier, ou neuf s'il manque ou se périme */
export async function certificatDuPC(dossier, adresses) {
  const fichier = path.join(dossier, 'certificat.json');
  const garde = await fs
    .readFile(fichier, 'utf8')
    .then(JSON.parse)
    .then((lu) => (encoreBon(lu) ? lu : null))
    .catch(() => null);
  if (garde) return garde;
  const neuf = fabriquerCertificat(adresses);
  await fs.writeFile(fichier, JSON.stringify(neuf, null, 2), { mode: 0o600 });
  return neuf;
}
