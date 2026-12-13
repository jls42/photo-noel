// Une soirée où tout va de travers : ce que la personne fait de son téléphone, d'un doigt nerveux, et ce qui lui
// arrive pendant ce temps. Tout est tiré au sort.

import assert from 'node:assert/strict';
import { setTimeout as pause } from 'node:timers/promises';

import { temoigner } from './comptes.mjs';
import { REDUITE, apprendreALire, numeroDe } from './couleurs.mjs';

const PATIENCE = 2000; // ms ; au-delà, la personne essaie autre chose
const DEPART = 15_000; // ms ; une photo validée doit être partie bien avant
const UN_PASSAGE = 10_000; // ms ; le téléphone interroge le PC toutes les huit secondes
const RETABLISSEMENT = 40_000; // ms ; le temps laissé au téléphone pour tout régler

/** Ce que devient chaque demande du téléphone. `rang` : combien l'ont précédée. */
const WIFI = {
  bon: (demande) => demande.continue(),
  coupé: (demande) => demande.abort(),
  // Assez inégal pour qu'une demande en double une autre : un retrait arrive parfois avant la photo qu'il efface.
  lent: (demande, rang) => pause([2500, 100, 1200][rang % 3]).then(() => demande.continue()),
  // Le pire : le PC a tout reçu, et le téléphone ne le sait pas.
  'à sens unique': (demande) => demande.fetch().then(() => demande.abort()),
};

/**
 * À exécuter dans la page. Un téléphone met près d'une seconde à lire la photo qu'il vient de prendre, ce PC
 * quelques centièmes : or c'est pendant ce temps qu'on appuie trop tôt.
 */
function lireCommeUnTelephone() {
  const { decode } = HTMLImageElement.prototype;
  HTMLImageElement.prototype.decode = async function attendre() {
    await decode.call(this);
    if (this.naturalWidth > 2000) await new Promise((ok) => setTimeout(ok, 900));
  };
}

const cleEnvoyee = (requete) =>
  requete.method() === 'POST' && requete.url().endsWith('/photos') && requete.headers()['x-envoi'];

/** Rechargée pendant que l'accès est fermé, la page n'est plus qu'un message du PC. */
const refusee = async (page) => (await page.locator('#accueil').count()) === 0;

/** Un doigt nerveux touche souvent deux fois au même endroit : le second appui ne doit rien décider. */
async function toucher(soir, page, cible) {
  const boutons = page.locator(cible);
  const bouton = boutons.nth(Math.floor(soir.tirage() * (await boutons.count())));
  await bouton.scrollIntoViewIfNeeded({ timeout: PATIENCE });
  const { x, y, width, height } = await bouton.boundingBox();
  await bouton.click({ timeout: PATIENCE });
  if (soir.tirage() < 0.5) return;
  await pause(80 + soir.tirage() * 400);
  await page.touchscreen.tap(x + width / 2, y + height / 2);
}

/** D'une à trois photos. Leurs téléphones à eux marchent bien : ce n'est pas eux qu'on essaie. */
async function recevoirDesInvites({ soiree, atelier, comptes, tirage }) {
  const nombre = 1 + Math.floor(tirage() * 3);
  for (let i = 0; i < nombre; i++) {
    const { numero, image } = await atelier.photo(REDUITE);
    const { status } = await soiree.envoyer({ corps: image, code: soiree.application.reglages.codeInvite });
    if (status === 201) comptes.inviter(numero);
    else comptes.signaler(`photo ${numero} d'un invité refusée : ${status}`);
  }
}

/** Ce que la personne fait. `cible` : ce qu'elle doit voir pour y penser. `chances` : par rapport au reste. */
const GESTES = {
  photographier: {
    chances: 20,
    cible: '[data-ouvre="appareil"]',
    async agir(soir, page, cible) {
      const { numero, image } = await soir.atelier.photo();
      const [appareil] = await Promise.all([
        page.waitForEvent('filechooser', { timeout: PATIENCE }),
        page.locator(cible).click({ timeout: PATIENCE }),
      ]);
      soir.noter(`    prend la photo ${numero}`);
      soir.prises.set(page, numero);
      await appareil.setFiles({ name: `${numero}.jpg`, mimeType: 'image/jpeg', buffer: image });
    },
  },
  envoyer: {
    chances: 60,
    cible: '#envoyer',
    async agir(soir, page, cible) {
      const connues = new Set(soir.parties);
      const nouvelle = (requete) => cleEnvoyee(requete) && !connues.has(cleEnvoyee(requete));
      const depart = page.waitForRequest(nouvelle, { timeout: DEPART }).catch(() => null);
      await toucher(soir, page, cible);
      // On attend son départ : la page l'a alors rangée dans le téléphone, et peut être rechargée sans la perdre.
      if (!(await depart))
        soir.comptes.signaler(`« Envoyer » touché, et rien n'est parti en ${DEPART / 1000} s`);
    },
  },
  retirer: {
    chances: 20,
    cible: ':is(#retirer, #accueil li button)',
    async agir(soir, page, cible) {
      const boutons = page.locator(cible);
      const bouton = boutons.nth(Math.floor(soir.tirage() * (await boutons.count())));
      await bouton.click({ timeout: PATIENCE });
      await pause(soir.tirage() < 0.3 ? 200 : 900); // trop rapprochés, deux appuis ne retirent rien
      await bouton.click({ timeout: PATIENCE });
      await pause(200); // le temps que le téléphone note la demande : rien ne peut la garder avant
    },
  },
  décider: {
    chances: 60,
    cible: '#accepter',
    agir: (soir, page) => toucher(soir, page, soir.tirage() < 0.6 ? '#accepter' : '#refuser'),
  },
  'ouvrir la validation': { chances: 60, cible: '.valider', agir: toucher },
  'toucher autre chose': {
    chances: 8,
    cible: ':is(main button:not(#envoyer, #retirer, #accepter, #refuser, .valider, li button), a[download])',
    agir: toucher,
  },
  'revenir en arrière': {
    chances: 5,
    cible: 'main:not(#accueil)',
    agir: (_, page) => page.evaluate(() => history.state?.etape && history.back()),
  },
};

/** Ce qui lui arrive, quoi qu'elle fasse. `pour` : le téléphone concerné, si ce n'est pas tous. */
const INCIDENTS = {
  'le Wi-Fi change': {
    chances: 8,
    async agir(soir) {
      soir.wifi = soir.auHasard(Object.keys(WIFI));
      soir.noter(`    il est ${soir.wifi}`);
    },
  },
  'la page est rechargée': { chances: 2, agir: (_, page) => page.reload() },
  'un onglet s’ouvre, ou se ferme': {
    chances: 2,
    async agir(soir, page) {
      if (soir.onglets.length === 1) return soir.dedoubler(page);
      soir.onglets = soir.onglets.filter((onglet) => onglet !== page);
      return page.close();
    },
  },
  'le PC redémarre': {
    chances: 2,
    async agir({ soiree, tirage }) {
      await soiree.arreter();
      await pause(300 + tirage() * 1200);
      await soiree.demarrer();
    },
  },
  'l’accès des invités se ferme, ou se rouvre': {
    chances: 3,
    pour: 'invite',
    agir: ({ soiree }) => soiree.regler('invites', !soiree.application.reglages.valeurs.invites),
  },
  'des invités envoient des photos': { chances: 4, pour: 'principal', agir: recevoirDesInvites },
};

/** Le téléphone d'une personne, pendant une soirée où tout lui arrive. */
export class SoireeAgitee {
  wifi = 'bon';
  onglets = [];
  trace = [];
  prises = new WeakMap(); // page -> la dernière photo qu'on y a prise
  parties = new Set(); // clés des photos dont l'envoi a commencé
  #adresse;

  /** @param {{parcours, atelier, comptes, tirage: () => number, role: 'principal' | 'invite'}} soir */
  constructor(soir) {
    Object.assign(this, soir, { soiree: soir.parcours.soiree });
  }

  noter(texte) {
    this.trace.push(`${(performance.now() / 1000).toFixed(1)} s  ${texte}`);
  }

  auHasard(liste) {
    return liste[Math.floor(this.tirage() * liste.length)];
  }

  async ouvrir() {
    if (this.role === 'principal') await recevoirDesInvites(this); // déjà de quoi valider
    const avant = (page) => this.#equiper(page);
    const page = await this.parcours.telephone({ invite: this.role === 'invite', avant });
    // Un bouton renommé rendrait l'essai aveugle, sans le faire échouer.
    for (const { cible } of Object.values(GESTES)) assert.ok((await page.locator(cible).count()) > 0, cible);
    this.#adresse = page.url();
    this.onglets.push(page);
  }

  /** La même page dans un second onglet : les deux partagent la réserve du téléphone. */
  async dedoubler(page) {
    const second = await page.context().newPage();
    second.on('pageerror', (erreur) => this.parcours.erreurs.push(`second onglet : ${erreur.message}`));
    await second.goto(this.#adresse);
    this.onglets.push(second);
  }

  /** Un geste, ou un incident, parmi ceux qui sont possibles à cet instant. */
  async avancer() {
    const page = this.auHasard(this.onglets);
    await page.bringToFront(); // on ne touche pas un onglet caché, et Chrome le ralentit
    if (await refusee(page)) return this.#rescanner(page);
    const billets = (await this.#possibles(page)).flatMap((un) => Array(un[1].chances).fill(un));
    const [nom, { agir, cible }] = this.auHasard(billets);
    this.noter(nom);
    const renoncer = ({ message }) => this.noter(`    sans effet : ${message.split('\n')[0]}`);
    await Promise.resolve(agir(this, page, cible)).catch(renoncer);
    return pause(this.tirage() * 250);
  }

  /** Les gestes dont la cible est à l'écran, et les incidents propres à ce téléphone. */
  async #possibles(page) {
    const gestes = Object.entries(GESTES).map(([nom, geste]) => [
      nom,
      { ...geste, cible: `${geste.cible}:visible` },
    ]);
    const vues = await Promise.all(gestes.map(([, { cible }]) => page.locator(cible).count()));
    const incidents = Object.entries(INCIDENTS).filter(([, { pour = this.role }]) => pour === this.role);
    return [...gestes.filter((_, rang) => vues[rang] > 0), ...incidents];
  }

  /** Le Wi-Fi revient, et plus personne ne touche à rien : ce qui attendait doit se régler tout seul. */
  async calmer() {
    this.noter('tout revient à la normale');
    this.wifi = 'bon';
    while (this.onglets.length > 1) await this.onglets.pop().close();
    const [page] = this.onglets;
    await page.bringToFront();
    if (await refusee(page)) await this.#rescanner(page);
    await this.#attendreLaFin(page, 'retraits');
    // Dans cet ordre : un retrait doit se faire même si l'accès des invités est resté fermé.
    await this.soiree.regler('invites', true);
    await this.#attendreLaFin(page, 'en-attente');
    await pause(UN_PASSAGE); // une photo retirée qui reviendrait le ferait au prochain passage
  }

  #attendreLaFin(page, liste) {
    const vide = (id) => document.getElementById(id).hidden;
    const faute = `${RETABLISSEMENT / 1000} s après le retour du Wi-Fi, « ${liste} » n'est pas vide`;
    return page
      .waitForFunction(vide, liste, { timeout: RETABLISSEMENT })
      .catch(() => this.comptes.signaler(faute));
  }

  async #rescanner(page) {
    this.noter('l’accès est rouvert, la personne scanne de nouveau le code');
    await this.soiree.regler('invites', true);
    await page.goto(this.#adresse);
  }

  /** Avant d'ouvrir la page : le témoin, la lenteur d'un téléphone, et un Wi-Fi capricieux. */
  async #equiper(page) {
    const contexte = page.context();
    await contexte.exposeBinding('noterGeste', ({ page: onglet }, geste) => this.#constater(onglet, geste));
    for (const apport of [apprendreALire, temoigner, lireCommeUnTelephone])
      await contexte.addInitScript(apport);
    contexte.on('request', (requete) => cleEnvoyee(requete) && this.parties.add(cleEnvoyee(requete)));
    let rang = 0;
    const tenter = (demande) => WIFI[this.wifi](demande, rang++).catch(() => demande.abort());
    await contexte.route('**/api/t/**', (demande) => tenter(demande).catch(() => {})); // page fermée entre-temps
  }

  #constater(page, { geste, couleurs, depuis }) {
    const numero = numeroDe(couleurs);
    this.noter(`    « ${geste} » devant la photo ${numero}`);
    if (geste === 'envoyer') this.comptes.envoyer(numero, this.prises.get(page));
    else if (geste === 'retirer') this.comptes.retirer(numero);
    else this.comptes.decider(geste, numero, depuis);
  }
}
