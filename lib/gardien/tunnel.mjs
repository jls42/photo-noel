// Le tunnel : une adresse publique, sans compte, qui mène à ce programme et à rien d'autre sur le PC.
//
// C'est « cloudflared », l'outil de Cloudflare, qui le tient. Les photos passent alors par leurs machines : il ne s'ouvre
// qu'à la demande, et se ferme avec le programme.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { attendreLaPublication } from './publication.mjs';

const SETPRIV = '/usr/bin/setpriv';
const NOM = process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared';

/** Cloudflare refuse parfois, ou Internet tarde à revenir. */
const PAUSES = [3, 8, 20, 40, 60].map((secondes) => secondes * 1000);
/** cloudflared essaie plusieurs chemins avant de renoncer : un réseau qui les bloque tous le laisse sans voix. */
const PATIENCE = 75_000;

/** « api. » est l'adresse à laquelle il demande la sienne : elle apparaît dans ses messages d'erreur. */
const ADRESSE = /https:\/\/((?!api\.)[a-z0-9-]+\.trycloudflare\.com)/;
const RELIE = /Registered tunnel connection/;
const COUPE = /Lost connection|Unregistered tunnel connection|Serve tunnel error/;

/** Pourquoi il renonce, d'après ce qu'il vient d'écrire. */
const RAISONS = [
  [/429|error code: 1015/, 'Limite'], // trop d'ouvertures en peu de temps : il faut laisser passer un moment
  [/no such host|dial tcp|i\/o timeout|unreachable|connection refused/, 'SansInternet'],
];

/** Fourni à côté du programme dans la version Windows ; ailleurs, celui qui est installé sur le PC. */
function outilDuTunnel(outils) {
  const fourni = path.join(outils, NOM);
  return fs.existsSync(fourni) ? fourni : NOM;
}

/**
 * Le gardien tué brutalement, son tunnel doit mourir avec lui. Windows s'en charge : Node y attache ses enfants. Linux le
 * fait aussi, si on le lui demande.
 */
function lancement(outil, parametres) {
  if (process.platform !== 'linux' || !fs.existsSync(SETPRIV)) return { programme: outil, parametres };
  return { programme: SETPRIV, parametres: ['--pdeathsig', 'TERM', '--', outil, ...parametres] };
}

/** @param {{outils: string, port: number}} options dossier du programme, et le seul port que le tunnel montre */
export const recetteDuTunnel = ({ outils, port }) => ({
  ...lancement(outilDuTunnel(outils), [
    'tunnel',
    // Un fichier vide : les réglages d'un autre tunnel, s'il y en a un sur ce PC, empêcheraient celui-ci de s'ouvrir.
    '--config',
    os.devNull,
    '--no-autoupdate',
    // Un réseau qui bloque l'UDP : passer au TCP après deux essais. D'origine, il en fait neuf, et PATIENCE l'arrête avant.
    '--max-edge-addr-retries',
    '1',
    '--url',
    `http://localhost:${port}`,
  ]),
  lecteur: lecteurDeTunnel,
  pauses: PAUSES,
  patience: PATIENCE,
  raison: 'SansInternet',
  filtre: attendreLaPublication,
  insistante: true,
});

/** Tant qu'il n'a pas d'adresse, il ne raconte que ses ennuis. */
function ennuiDe(ligne) {
  const connu = RAISONS.find(([indice]) => indice.test(ligne));
  return connu ? { raison: connu[1] } : null;
}

/** Traduit ce qu'il raconte. @returns {(ligne: string) => object | null} la nouvelle, s'il y en a une */
export function lecteurDeTunnel() {
  let adresse;
  let dejaRelie = false; // avant, une erreur n'est pas une coupure : il cherche encore par où passer
  return (ligne) => {
    adresse ??= ADRESSE.exec(ligne)?.[1];
    if (!adresse) return ennuiDe(ligne);
    const relie = RELIE.test(ligne);
    dejaRelie ||= relie;
    if (relie) return { etat: 'ouverte', adresse };
    return dejaRelie && COUPE.test(ligne) ? { etat: 'coupee', adresse } : null;
  };
}
