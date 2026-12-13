// Le dossier `photos` fait foi : le diaporama montre ce qu'il contient, que la photo vienne
// du téléphone ou d'une copie à la main par câble USB.

import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

import { Corbeille } from './corbeille.mjs';
import { enInsistant } from './disque.mjs';
import { nouvelleFiche } from './fiche.mjs';
import { Inventaire } from './inventaire.mjs';
import { nouveauNom } from './noms.mjs';

const TEMPORAIRE = '.envoi-';

export class DossierPhotos {
  #corbeille;
  #passage = null;

  constructor(chemin, journal = () => {}) {
    this.chemin = chemin;
    this.inventaire = new Inventaire(chemin, journal);
    this.#corbeille = new Corbeille(chemin, journal);
  }

  static async ouvrir(chemin, journal) {
    await fs.mkdir(chemin, { recursive: true });
    const restes = (await fs.readdir(chemin)).filter((nom) => nom.startsWith(TEMPORAIRE));
    await Promise.all(restes.map((nom) => fs.rm(path.join(chemin, nom), { force: true })));
    const dossier = new DossierPhotos(chemin, journal);
    // Deux passages : le second valide ce qui n'a pas bougé depuis le premier.
    await dossier.lister();
    await dossier.lister();
    return dossier;
  }

  async lister() {
    this.#passage ??= this.inventaire.relire(this.#corbeille).finally(() => {
      this.#passage = null;
    });
    await this.#passage;
    await this.#corbeille.insister();
    return this.inventaire.montrables;
  }

  /**
   * Enregistre une photo du téléphone. Elle n'apparaît que complète : écriture, puis renommage.
   * @param {{cle: string, cadre?: object | null}} envoi sa clé, et où sont les visages
   */
  async ajouter(tampon, { cle, cadre = null }) {
    const nom = nouveauNom(cadre, cle);
    const definitif = path.join(this.chemin, nom);
    const temporaire = path.join(this.chemin, TEMPORAIRE + nom);
    try {
      await fs.writeFile(temporaire, tampon, { flag: 'wx' });
      await enInsistant(() => fs.rename(temporaire, definitif));
    } catch (error) {
      await fs.rm(temporaire, { force: true }).catch(() => {});
      throw error;
    }
    const fiche = nouvelleFiche(nom, await fs.stat(definitif), 'image/jpeg');
    this.inventaire.noter(fiche);
    return fiche.id;
  }

  lire(id) {
    const fiche = this.inventaire.montrables.find((photo) => photo.id === id);
    return fiche && { ...fiche, flux: createReadStream(path.join(this.chemin, fiche.nom)) };
  }

  /** Retire la photo de l'écran tout de suite, puis l'efface vraiment du disque. */
  async retirer(id) {
    const fiche = this.inventaire.trouver(id);
    if (!fiche) return false;
    this.inventaire.rayer(fiche.nom);
    await this.#corbeille.jeter(fiche.nom);
    return true;
  }

  /** Déplace une photo vers un autre dossier, qui la connaît aussitôt : on peut encore la retirer. */
  async confier(id, autre) {
    const fiche = this.inventaire.trouver(id);
    if (!fiche) return false;
    const vers = path.join(autre.chemin, fiche.nom);
    await enInsistant(() => fs.rename(path.join(this.chemin, fiche.nom), vers));
    this.inventaire.rayer(fiche.nom);
    autre.inventaire.noter(fiche);
    return true;
  }

  /**
   * Efface tous les fichiers, même ceux que l'écran ne montre pas : une photo à peine copiée ou d'un
   * format inconnu montre aussi quelqu'un.
   * @returns {Promise<number>} ce qui reste : un fichier tenu par un programme, ou un sous-dossier
   */
  async vider() {
    const entrees = await fs.readdir(this.chemin, { withFileTypes: true });
    const noms = entrees.filter((entree) => entree.isFile()).map(({ name }) => name);
    for (const nom of noms) this.inventaire.rayer(nom);
    await Promise.all(noms.map((nom) => this.#corbeille.jeter(nom)));
    return (await fs.readdir(this.chemin)).length;
  }
}
