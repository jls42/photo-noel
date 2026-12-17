// Le pare-feu de ce PC laisse-t-il entrer les téléphones du Wi-Fi ? Le lire ne demande aucun droit particulier. L'ouvrir, si :
// sous Windows, la personne donne son accord une fois, quand elle choisit une voie Wi-Fi. « Par Internet » s'en passe.

import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const executer = promisify(execFile);
const UFW = '/etc/ufw/ufw.conf';
const LECTURE = 15_000; // un vieux PC qui vient de s'allumer est lent, et DEMARRER.cmd attend
const REPONSE = 10 * 60_000; // le temps de lire, et de retrouver un mot de passe
const NOM_MAX = 60;
const PANNE_MAX = 300;

const ligneDe = (texte, debut) =>
  texte
    .split(/\r?\n/)
    .find((ligne) => ligne.startsWith(debut))
    ?.slice(debut.length)
    .trim();

/** Ce que dit borne/pare-feu.ps1. Muet, ou absent, il ne prouve rien : on n'ouvre pas. */
export const lirePareFeu = (texte) => ({
  ouvert: ligneDe(texte, 'etat ') === 'ouvert',
  autre: (ligneDe(texte, 'autre ') ?? '').slice(0, NOM_MAX),
});

/** Ce qu'il faut lire dans le journal quand la question ne s'est pas passée comme prévu, sur un PC qu'on ne voit pas. */
function raconter({ ouvert, autre }, { stdout, stderr = '', code }, duree) {
  const etat = ouvert
    ? 'les téléphones du Wi-Fi peuvent entrer'
    : 'pas d’accord pour les téléphones du Wi-Fi';
  const voisin = autre && `, autre pare-feu : ${autre}`;
  const detail = `${voisin} (${(duree / 1000).toFixed(1)} s)`;
  if (ligneDe(stdout, 'etat ')) return `pare-feu : ${etat}${detail}`;
  const panne = stderr.replaceAll(/\s+/g, ' ').slice(0, PANNE_MAX);
  return `pare-feu : illisible${detail}, code ${code}, ${panne}`;
}

/** Sous Linux, rien n'est bloqué d'origine, sauf si on a allumé ufw. Ses règles, elles, ne se lisent pas sans droits. */
async function ufwAllume() {
  const reglages = await fs.readFile(UFW, 'utf8').catch(() => '');
  return /^ENABLED=yes/m.test(reglages);
}

export class PareFeu {
  #script;
  #journal;
  #installe;
  #enCours = false;

  /**
   * @param {object} options
   * @param {string} options.programme son dossier
   * @param {{ouvert: boolean, autre: string}} options.reseau ce qu'on en sait au départ
   * @param {(message: string) => void} options.journal
   * @param {boolean} [options.installe] vrai sous Windows, quand lancer.cmd l'a dit : là, l'accord se demande
   */
  constructor({ programme, reseau, journal, installe = false }) {
    this.#journal = journal;
    this.#installe = installe;
    this.#script = path.join(programme, 'borne', 'pare-feu.ps1');
    this.reseau = reseau;
  }

  async verifier() {
    if (this.#installe) this.reseau = await this.#demander([], LECTURE);
    else if (process.platform === 'linux' && (await ufwAllume())) this.reseau.autre = 'ufw';
  }

  /** @returns {Promise<boolean | null>} l'accord est-il donné ? null : la question est déjà posée */
  async autoriser() {
    if (this.#enCours) return null;
    this.#enCours = true;
    this.reseau = await this.#demander(['-Autoriser'], REPONSE);
    this.#enCours = false;
    return this.reseau.ouvert;
  }

  async #demander(parametres, timeout) {
    const commande = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', this.#script, ...parametres];
    const depart = Date.now();
    const reponse = await executer('powershell.exe', commande, { timeout, windowsHide: true }).catch(
      ({ stdout = '', stderr, code, signal }) => ({ stdout, stderr, code: code ?? signal }),
    );
    const lu = lirePareFeu(reponse.stdout);
    this.#journal(raconter(lu, reponse, Date.now() - depart));
    return lu;
  }
}
