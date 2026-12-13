// Lance le programme enfermé, et fait pour lui ce qu'il n'a pas le droit de faire.
//
//   node gardien.mjs [--dossier <chemin>] [--port 8420]
//
// serveur.mjs parle aux téléphones, et parfois à Internet. Même trompé, il ne peut donc lire que ses propres
// fichiers, n'écrire que dans le dossier de la soirée, et ne lancer aucun programme. Ouvrir un dossier, un
// Wi-Fi ou un tunnel, c'est le gardien qui s'en charge, sur demande, à partir d'une liste fermée.

import { fork } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { droitsDuProgramme } from './lib/gardien/droits.mjs';
import { Services } from './lib/gardien/services.mjs';
import { PORT, lirePort } from './lib/ports.mjs';

const ICI = import.meta.dirname;

const { values } = parseArgs({
  options: {
    dossier: { type: 'string', default: path.join(ICI, 'donnees') },
    port: { type: 'string', default: String(PORT) },
  },
});
const dossier = path.resolve(values.dossier);
await fs.mkdir(dossier, { recursive: true });

const port = lirePort(values.port);
const FINI = 3; // voir serveur.mjs : on l'a quitté, ou il tourne déjà
const REPOS = 2000; // avant de relancer un programme qui vient de planter
let programme = null;
let relance;
let arret = false;
const services = new Services({
  dossier,
  programme: ICI,
  port,
  dire: (nouvelle) => programme?.connected && programme.send(nouvelle),
});

function partir(code) {
  services.fermer();
  process.exit(code ?? 1);
}

/** Relancé d'ici, et non par lancer.cmd : le tunnel garde son adresse, et les téléphones reviennent tout seuls. */
function lancer() {
  const parametres = ['--dossier', dossier, '--port', String(port)];
  if (services.voie) parametres.push('--voie', services.voie);
  programme = fork(path.join(ICI, 'serveur.mjs'), parametres, { execArgv: droitsDuProgramme(ICI, dossier) });
  programme.on('error', () => {}); // une nouvelle partie à l'instant où il mourait
  programme.on('message', (demande) => !arret && services.traiter(demande));
  programme.on('exit', (code) => {
    if (arret || code === FINI) partir(code);
    else relance = setTimeout(lancer, REPOS);
  });
}
lancer();

// SIGHUP : la fenêtre noire vient d'être fermée. Le tunnel, qui n'y est pas attaché, resterait ouvert.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    arret = true;
    clearTimeout(relance);
    services.fermer();
    const dejaMort = programme.exitCode !== null || programme.signalCode !== null;
    if (dejaMort) partir();
    else programme.kill(); // sa fin nous fait partir aussi
  });
}
