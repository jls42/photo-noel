// Le lien avec le téléphone : l'adresse à lui donner, s'il est venu, et s'il peut encore nous joindre.

import { nomDemande } from './provenance.mjs';
import { adressesValables, nomPublic, trouverEntrees } from './voies/entrees.mjs';

const DUREE_CONTROLE = 5000;
const AUCUNE_ADRESSE = { url: null, invites: null, carte: null, rang: 0, total: 0 };

export class Liaison {
  #ports;
  #reglages;
  #voies;
  #adresseVue = null; // l'adresse du PC que le téléphone a utilisée en dernier
  #controle = { jusqua: 0, change: false };
  #rang = 0;

  /** Combien de fois le téléphone s'est relié : l'écran sait ainsi que son QR code a servi. */
  visites = 0;

  constructor({ ports, reglages, voies }) {
    this.#ports = ports;
    this.#reglages = reglages;
    this.#voies = voies;
  }

  get telephoneVu() {
    return this.#adresseVue !== null;
  }

  noterVisite(req) {
    // La page était restée ouverte pendant un redémarrage du programme.
    if (!this.telephoneVu) this.visites += 1;
    // Par le tunnel, toutes les demandes viennent de ce PC : seul le nom demandé dit par où elles passent.
    const publique = nomPublic(this.#voies.actuelle);
    const parInternet = publique !== null && nomDemande(req) === publique;
    this.#adresseVue = parInternet ? publique : req.socket.localAddress.replace(/^::ffff:/, '');
    if (this.#controle.change) this.controlerMaintenant();
  }

  oublier() {
    this.#adresseVue = null;
  }

  /** Le téléphone ne trouve pas la page : on propose une autre carte réseau du PC. */
  adresseSuivante() {
    this.#rang += 1;
  }

  async adresse() {
    const entrees = await trouverEntrees(this.#voies.actuelle, this.#ports.http);
    if (entrees.length === 0) return AUCUNE_ADRESSE;
    const choisie = this.#rang % entrees.length;
    const { base, carte } = entrees[choisie];
    const { code, codeInvite } = this.#reglages;
    return {
      url: `${base}/t/${code}/`,
      invites: `${base}/t/${codeInvite}/`,
      carte,
      rang: choisie + 1,
      total: entrees.length,
    };
  }

  /**
   * Vrai si le PC n'a plus l'adresse que le téléphone connaît : le partage de connexion a été
   * coupé puis rallumé. La page du téléphone ne peut pas le deviner, il faut rescanner.
   */
  async reseauChange() {
    if (!this.telephoneVu) return false;
    if (Date.now() > this.#controle.jusqua) {
      const valables = await adressesValables(this.#voies.actuelle);
      const change = valables.some(Boolean) && !valables.includes(this.#adresseVue);
      this.#controle = { jusqua: Date.now() + DUREE_CONTROLE, change };
    }
    return this.#controle.change;
  }

  controlerMaintenant() {
    this.#controle = { jusqua: 0, change: false };
  }
}
