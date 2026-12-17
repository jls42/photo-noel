// Lance le programme enfermé, et fait pour lui ce qu'il n'a pas le droit de faire.
//
//   node gardien.mjs      où ranger la soirée, et sur quel port : voir lib/lancement.mjs
//
// serveur.mjs parle aux téléphones, et parfois à Internet. Même trompé, il ne peut donc lire que ses propres
// fichiers, n'écrire que dans le dossier de la soirée, et ne lancer aucun programme. Ouvrir un dossier, un
// Wi-Fi ou un tunnel, c'est le gardien qui s'en charge, sur demande, à partir d'une liste fermée.

import { fork } from 'node:child_process';
import path from 'node:path';

import { creerJournal } from './lib/demarrage.mjs';
import { droitsDuProgramme } from './lib/gardien/droits.mjs';
import { PareFeu } from './lib/gardien/pare-feu.mjs';
import { Services } from './lib/gardien/services.mjs';
import { environnement, lireLancement } from './lib/lancement.mjs';

const ICI = import.meta.dirname;
const { dossier, port, reseau } = await lireLancement(ICI);
const FINI = 3; // voir serveur.mjs : on l'a quitté. Dit aussi aux lanceurs de ne pas nous relancer
const PRIS = 4; // voir serveur.mjs : son port est pris
const REPOS = 2000; // avant de relancer un programme qui vient de planter
const PATIENCE = [400, 400, 800]; // entre deux demandes du port
let refus = 0;
let programme = null;
let relance;
let arret = false;
const installe = process.env.TROMBINE_INSTALLE === 'windows'; // voir windows/lancer.cmd
const pareFeu = new PareFeu({ programme: ICI, reseau, installe, journal: creerJournal(dossier) });
const services = new Services({
  dossier,
  programme: ICI,
  port,
  pareFeu,
  relancer: () => programme.kill(), // sa fin le fait repartir
  dire: (nouvelle) => programme?.connected && programme.send(nouvelle),
});

function partir(code) {
  services.fermer();
  process.exit(code ?? 1);
}

/**
 * Dans combien de temps relancer le programme qui vient de s'arrêter ? undefined : jamais.
 *
 * Un port pris ne veut pas toujours dire qu'il tourne déjà. Quitté à l'instant, il le rend un peu tard ; et quand deux
 * lancements le demandent à la même microseconde, Linux le refuse parfois aux deux.
 */
function repos(code) {
  if (arret || code === FINI) return undefined;
  refus = code === PRIS ? refus + 1 : 0;
  return refus > 0 ? PATIENCE.at(refus - 1) : REPOS;
}

/** Relancé d'ici, et non par lancer.cmd : le tunnel garde son adresse, et les téléphones reviennent tout seuls. */
function lancer() {
  programme = fork(path.join(ICI, 'serveur.mjs'), {
    execArgv: droitsDuProgramme(ICI, dossier),
    env: environnement({ dossier, port, voie: services.voie, reseau: pareFeu.reseau }),
  });
  programme.on('error', () => null); // une nouvelle partie à l'instant où il mourait
  programme.on('message', (demande) => !arret && services.traiter(demande));
  programme.on('exit', (code) => {
    const delai = repos(code);
    if (delai === undefined) partir(code === PRIS ? FINI : code);
    else relance = setTimeout(lancer, delai);
  });
}
await pareFeu.verifier();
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
