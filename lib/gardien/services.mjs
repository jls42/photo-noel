// Ce que le programme enfermé peut demander au gardien. Toute autre demande est ignorée : il choisit dans cette
// liste, il n'envoie jamais ni commande, ni chemin, ni numéro de port.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { recetteDeLaBorne } from './borne.mjs';
import { recetteDuTunnel } from './tunnel.mjs';
import { Voie } from './voie.mjs';

const RECETTES = { borne: recetteDeLaBorne, internet: recetteDuTunnel };

const EXPLORATEURS = { win32: 'explorer.exe', darwin: 'open' };

/** Elle a son adresse, même si tout le monde ne la connaît pas encore. */
const tientBon = ({ etat, raison }) => etat === 'ouverte' || raison === 'Publication';

export class Services {
  #dossier;
  #programme;
  #port;
  #dire;
  #ouverte = null; // le Wi-Fi ou le tunnel en marche : un seul à la fois
  #derniere = null; // la dernière nouvelle de la voie en marche
  #pareFeu;
  #relancer;
  #numero = 0; // change à chaque voie : celle qu'on vient de fermer peut encore parler en s'éteignant

  /**
   * @param {object} options
   * @param {string} options.dossier celui de la soirée
   * @param {string} options.programme celui du programme, avec ses outils
   * @param {number} options.port le seul que le tunnel ait le droit de montrer
   * @param {(nouvelle: object) => void} options.dire prévient le programme
   * @param {import('./pare-feu.mjs').PareFeu} [options.pareFeu]
   * @param {() => void} [options.relancer] le réseau vient de s'ouvrir : le programme doit l'écouter
   */
  constructor({ dossier, programme, port, dire, pareFeu, relancer }) {
    this.#dossier = dossier;
    this.#programme = programme;
    this.#port = port;
    this.#dire = dire;
    this.#pareFeu = pareFeu;
    this.#relancer = relancer;
  }

  traiter(demande) {
    const { service, ...details } = demande ?? {};
    if (service === 'ouvrir-dossier') this.#montrerLesPhotos();
    if (service === 'ouvrir-voie') this.#ouvrir(details);
    if (service === 'fermer-voie') this.fermer();
    if (service === 'autoriser-reseau') void this.#autoriser();
  }

  /** La voie en marche, s'il y en a une : le programme relancé doit la retrouver. */
  get voie() {
    return this.#derniere?.voie ?? null;
  }

  fermer() {
    this.#numero += 1;
    this.#ouverte?.arreter();
    this.#ouverte = null;
    this.#derniere = null;
  }

  async #autoriser() {
    const accord = await this.#pareFeu.autoriser();
    if (accord) this.#relancer();
    else if (accord === false) this.#dire({ etat: 'refus' });
  }

  #montrerLesPhotos() {
    const photos = path.join(this.#dossier, 'photos');
    // Un explorateur lance aussi les fichiers : le programme, qui écrit ici, ne doit pas pouvoir en profiter.
    if (!fs.lstatSync(photos, { throwIfNoEntry: false })?.isDirectory()) return;
    const explorateur = EXPLORATEURS[process.platform] ?? 'xdg-open';
    spawn(explorateur, [photos], { detached: true, stdio: 'ignore' })
      .on('error', () => {}) // sans explorateur, il reste l'icône du bureau
      .unref();
  }

  #ouvrir({ voie, nom, cle }) {
    // Le programme vient de repartir, ou le même bouton a été touché deux fois : rouvrir changerait l'adresse.
    if (this.#derniere?.voie === voie && tientBon(this.#derniere)) return this.#dire(this.#derniere);
    this.fermer();
    const mienne = this.#numero;
    const dire = (nouvelle) => {
      if (mienne !== this.#numero) return;
      const complete = { voie, ...nouvelle };
      this.#derniere = nouvelle.etat === 'echec' ? null : complete; // elle a renoncé : plus rien n'est ouvert
      this.#dire(complete);
    };
    const recette = RECETTES[voie]?.({ outils: this.#programme, port: this.#port, nom, cle });
    const { filtre = (suite) => suite } = recette ?? {};
    if (recette)
      this.#ouverte = new Voie(
        recette,
        filtre(dire, () => mienne === this.#numero),
      );
    else dire({ etat: 'echec', raison: 'Impossible' });
  }
}
