// Lance le programme enfermé, et fait pour lui ce qu'il n'a pas le droit de faire.
//
//   node gardien.mjs      où ranger la soirée, et sur quel port : voir lib/lancement.mjs
//
// serveur.mjs parle aux téléphones, et parfois à Internet. Même trompé, il ne peut donc lire que ses propres
// fichiers, n'écrire que dans le dossier de la soirée, et ne lancer aucun programme. Ouvrir un dossier, un
// Wi-Fi ou un tunnel, c'est le gardien qui s'en charge, sur demande, à partir d'une liste fermée.

import { fork } from 'node:child_process';
import path from 'node:path';

import { droitsDuProgramme } from './lib/gardien/droits.mjs';
import { Services } from './lib/gardien/services.mjs';
import { environnement, lireLancement } from './lib/lancement.mjs';

const ICI = import.meta.dirname;
const { dossier, port } = await lireLancement(ICI);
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
  programme = fork(path.join(ICI, 'serveur.mjs'), {
    execArgv: droitsDuProgramme(ICI, dossier),
    env: environnement({ dossier, port, voie: services.voie }),
  });
  programme.on('error', () => null); // une nouvelle partie à l'instant où il mourait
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
