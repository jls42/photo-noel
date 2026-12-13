// Un programme extérieur dont on lit les lignes, et qui ne doit jamais nous survivre.

import { spawn } from 'node:child_process';
import readline from 'node:readline';

export class Commande {
  #enfant;

  /**
   * @param {string} programme
   * @param {string[]} parametres
   * @param {object} suites
   * @param {(ligne: string) => void} suites.surLigne chaque ligne de ses deux sorties
   * @param {(raison: string) => void} suites.surFin il s'est arrêté, ou n'a pas pu démarrer
   * @param {object} [suites.env] variables d'environnement en plus : un mot de passe n'a rien à faire dans
   *   la ligne de commande, que tout le PC peut lire
   */
  constructor(programme, parametres, { surLigne, surFin, env }) {
    this.#enfant = spawn(programme, parametres, {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
      env: { ...process.env, ...env },
    });
    this.#enfant.stdin.on('error', () => {}); // il est peut-être déjà parti
    for (const sortie of [this.#enfant.stdout, this.#enfant.stderr]) {
      readline.createInterface({ input: sortie }).on('line', surLigne);
    }
    // Un programme introuvable se signale deux fois : on ne raconte sa fin qu'une.
    let finie = false;
    const finir = (raison) => {
      if (!finie) surFin(raison);
      finie = true;
    };
    this.#enfant.on('error', (erreur) => finir(erreur.code ?? erreur.message));
    // « close », et non « exit » : ses dernières lignes, souvent la raison de l'arrêt, sont alors lues.
    this.#enfant.on('close', (code) => finir(`code ${code}`));
  }

  arreter() {
    this.#enfant.stdin.end();
    this.#enfant.kill();
  }
}
