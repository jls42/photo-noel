// Les comptes d'une soirée : ce que la personne a vu et demandé, donc ce que le PC doit contenir.
//
// Deux choses seulement sont regardées : la photo qu'elle a sous les yeux quand elle appuie, et les photos qui
// sont sur le PC à la fin. Jamais la mécanique entre les deux : l'essai reste juste le jour où elle change.

const LE_TEMPS_DE_VOIR = 500; // ms ; un appui plus rapide visait la photo d'avant

/**
 * À exécuter dans les pages du téléphone, avec `apprendreALire`. Regarde par-dessus l'épaule de la personne :
 * `noterGeste` reçoit le bouton touché, et la photo qu'elle voyait à ce moment-là.
 */
export function temoigner() {
  const vues = new Map(); // adresse d'une image -> ses couleurs, et depuis quand elle est affichée
  const trouver = (selecteur) => document.querySelector(selecteur);
  const lignes = () => document.querySelectorAll('#accueil li').length;
  const dire = (geste, vue) => globalThis.noterGeste({ geste, couleurs: null, ...vue });
  let retrait = null;

  /** Vignette, ligne d'une liste ou photo d'invité : toutes sont des images du téléphone. */
  function retenir({ target: image }) {
    if (!image.src?.startsWith('blob:')) return;
    const couleurs = globalThis.lireCouleurs(image, image.naturalWidth, image.naturalHeight);
    vues.set(image.src, { couleurs, affichee: performance.now() });
  }

  function voirLaToile() {
    const toile = trouver('#toile');
    return globalThis.lireCouleurs(toile, toile.width, toile.height);
  }

  function voirLaPhoto(image) {
    const { couleurs = null, affichee } = vues.get(image.src) ?? {};
    return { couleurs, depuis: performance.now() - affichee };
  }

  function direLEnvoi() {
    const couleurs = voirLaToile();
    if (couleurs) dire('envoyer', { couleurs });
    // Chargée à l'instant, elle se dessine à la prochaine image : on la voit en même temps qu'on appuie.
    else requestAnimationFrame(() => dire('envoyer', { couleurs: voirLaToile() }));
  }

  function regarder({ target }) {
    const bouton = target.closest('button');
    retrait = null;
    if (!bouton) return;
    if (bouton.id === 'envoyer') direLEnvoi();
    if (bouton.matches('#accepter, #refuser')) dire(bouton.id, voirLaPhoto(trouver('#validation-photo')));
    if (bouton.matches('#retirer, #accueil li button')) {
      const image = bouton.closest('li')?.querySelector('img') ?? trouver('#vignette');
      retrait = { bouton, vue: voirLaPhoto(image), lignes: lignes() };
    }
  }

  /** Après coup : cet appui a-t-il vraiment retiré la photo, ou seulement demandé confirmation ? */
  function constaterLeRetrait() {
    if (!retrait) return;
    const agi = retrait.bouton.id === 'retirer' ? retrait.bouton.hidden : lignes() < retrait.lignes;
    if (agi) dire('retirer', retrait.vue);
  }

  document.addEventListener('load', retenir, true);
  document.addEventListener('click', regarder, true); // avant la page
  addEventListener('click', constaterLeRetrait); // après elle
}

const nommer = (numero) => (numero === null ? 'une photo méconnaissable' : `la photo ${numero}`);

const manque = ({ validee, aLEcran, accordExige }) => validee && !aLEcran && !accordExige;
const passeOutre = ({ invitee, accordee, aLEcran, accordExige }) =>
  aLEcran && !accordee && (invitee || accordExige);

export class Comptes {
  #validees = new Set();
  #retirees = new Set();
  #invitees = new Set();
  #accordees = new Set();
  #refusees = new Set();
  #fautes = [];

  get bilan() {
    const [validees, retirees, invitees] = [this.#validees.size, this.#retirees.size, this.#invitees.size];
    return { validees, retirees, invitees, decidees: this.#accordees.union(this.#refusees).size };
  }

  /** @returns {string[]} les comptes faux, dans l'ordre où on les découvre */
  get fautes() {
    return [...this.#fautes];
  }

  signaler(faute) {
    this.#fautes.push(faute);
  }

  /** Un invité a envoyé cette photo. */
  inviter(numero) {
    this.#invitees.add(numero);
  }

  /** @param {number} prise la dernière photo prise sur ce téléphone : c'est elle qu'on croit envoyer */
  envoyer(numero, prise) {
    if (numero !== prise)
      this.signaler(`« Envoyer » montrait ${nommer(numero)}, et non ${nommer(prise)}, à peine prise`);
    if (this.#validees.has(numero)) this.signaler(`photo ${numero} : envoyée deux fois`);
    if (numero !== null) this.#validees.add(numero);
  }

  retirer(numero) {
    this.#retirees.add(numero);
  }

  /** @param {'accepter' | 'refuser'} geste ; @param {number} depuis ms passées devant la photo */
  decider(geste, numero, depuis) {
    const vue = numero !== null && depuis >= LE_TEMPS_DE_VOIR;
    if (!vue)
      this.signaler(`photo ${numero} : « ${geste} » après ${Math.round(depuis)} ms, sans l'avoir vue`);
    if (geste === 'refuser') this.#refusees.add(numero);
    else if (vue) this.#accordees.add(numero);
  }

  /**
   * @param {{numero: number | null, aLEcran: boolean}[]} surLePC les photos de ses deux dossiers
   * @param {{accordExige: boolean}} options vrai si les photos de ce téléphone attendent elles aussi un accord
   */
  verifier(surLePC, { accordExige }) {
    const exemplaires = (numero) => surLePC.filter((photo) => photo.numero === numero).length;
    for (const numero of this.#validees)
      this.#compter(numero, exemplaires(numero), !this.#retirees.has(numero));
    for (const numero of this.#invitees) {
      // Refusée, elle attend peut-être encore : si le Wi-Fi a coupé à ce moment-là, on la proposera de nouveau.
      const attendue = !this.#refusees.has(numero) || exemplaires(numero) > 0;
      this.#compter(numero, exemplaires(numero), attendue);
    }
    for (const { numero, aLEcran } of surLePC) this.#autoriser(numero, { aLEcran, accordExige });
  }

  #compter(numero, exemplaires, attendue) {
    if (exemplaires === Number(attendue)) return;
    const constat = exemplaires === 0 ? 'perdue' : `en ${exemplaires} exemplaires`;
    this.signaler(`photo ${numero} : ${attendue ? constat : 'retirée, mais encore sur le PC'}`);
  }

  #autoriser(numero, { aLEcran, accordExige }) {
    const [invitee, validee] = [this.#invitees.has(numero), this.#validees.has(numero)];
    const photo = { invitee, validee, accordee: this.#accordees.has(numero), aLEcran, accordExige };
    if (!invitee && !validee) this.signaler(`${nommer(numero)} est sur le PC, et personne ne l'a validée`);
    if (manque(photo)) this.signaler(`photo ${numero} : validée, et pas à l'écran`);
    if (passeOutre(photo)) this.signaler(`photo ${numero} : à l'écran sans accord`);
  }
}
