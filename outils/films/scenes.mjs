// Ce que l'on joue devant la caméra. Chaque scène touche la vraie page, comme une vraie main ; `avant` se joue sans filmer.

import { attendreResultat } from '../../tests/parcours.mjs';

import { personnes } from './album.mjs';
import { glisser, toucher } from './doigt.mjs';

const choix = (page, rangee, nom) => page.locator(`#rangee-${rangee} .choix`, { hasText: nom }).first();
const onglet = (page, nom) => toucher(page, `#onglet-${nom}`, 450);

/** @param {string} rangee @param {string[]} noms les boutons à toucher, l'un après l'autre */
async function essayer(page, rangee, noms, attente) {
  for (const nom of noms) await toucher(page, choix(page, rangee, nom), attente);
}

/** Touche « Prendre la photo » : l'appareil du téléphone rend aussitôt la photo inventée. */
async function prendre({ parcours, page }, nom) {
  const [appareil] = await Promise.all([
    page.waitForEvent('filechooser'),
    toucher(page, '#accueil [data-ouvre="appareil"]', 0),
  ]);
  await appareil.setFiles(personnes(nom));
  await parcours.voyager(page);
}

/** La photo est déjà prise, dans ce lieu, sans rien d'autre dessus. */
const dejaPrise = (nom, lieu) => async (tournage) => {
  const { page } = tournage;
  await prendre(tournage, nom);
  await essayer(page, 'fonds', [lieu], 1500);
  await onglet(page, 'accessoires');
  await essayer(page, 'accessoires', ['Rien'], 100);
  await onglet(page, 'decorations');
  await essayer(page, 'decorations', ['Aucune'], 100);
  await onglet(page, 'fonds');
};

/** Où se trouve la dernière décoration posée, en pixels de la page. */
const derniereDecoration = (page) =>
  page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const { x, y } = etat.objets.at(-1);
    const { left, top, width } = document.querySelector('#toile').getBoundingClientRect();
    const echelle = width / etat.source.width;
    return [left + x * echelle, top + (y + etat.marge) * echelle];
  });

export const fete = {
  avant: ({ page }) => page.waitForTimeout(4000), // la première photo est à l’écran
  async jouer(tournage) {
    const { page } = tournage;
    await prendre(tournage, 'trois-amis');
    await essayer(page, 'fonds', ['Village des lutins'], 1800);
    await onglet(page, 'accessoires');
    await essayer(page, 'accessoires', ['Bonnet rayé'], 1200);
    await onglet(page, 'decorations');
    await essayer(page, 'decorations', ['Bonhomme au chapeau noir'], 1300);
    await toucher(page, '#envoyer', 0);
    await attendreResultat(page);
    await page.waitForTimeout(6000);
  },
};

export const decor = {
  avant: dejaPrise('amoureux', 'Cuisine des lutins'),
  async jouer({ page }) {
    await page.waitForTimeout(500);
    await essayer(page, 'fonds', ['Aurore boréale', 'Pain d', 'Carrousel', 'Traîneau devant la lune'], 1700);
  },
};

export const chapeaux = {
  avant: dejaPrise('duo', 'Allée de lumières'),
  async jouer({ page }) {
    await onglet(page, 'accessoires');
    await essayer(page, 'accessoires', ['Bonnet de montagne', 'Lutin de velours', 'Chapeau de fête'], 1200);
    // Toucher quelqu'un : le choix suivant ne vaut que pour cette personne.
    const { x, y, width, height } = await page.locator('#toile').boundingBox();
    await page.touchscreen.tap(x + width * 0.29, y + height * 0.5);
    await page.waitForTimeout(700);
    await essayer(page, 'accessoires', ['Bonnet ours', 'Bois de renne'], 1300);
  },
};

/** Emmène la dernière décoration de l'autre côté des gens. @returns où elle se trouve maintenant */
async function changerDeCote(page) {
  const [x, y] = await derniereDecoration(page);
  const { x: gauche, width } = await page.locator('#toile').boundingBox();
  const arrivee = [2 * gauche + width - x, y - 14];
  await glisser(page, [[x, y]], [arrivee]);
  return arrivee;
}

export const bonhomme = {
  avant: dejaPrise('rieuse', 'Village des lutins'),
  async jouer({ page }) {
    await onglet(page, 'decorations');
    await essayer(page, 'decorations', ['Bonhomme au chapeau noir'], 700);
    const [x, y] = await changerDeCote(page);
    const ecarter = (rayon) => [
      [x - rayon, y + rayon],
      [x + rayon, y - rayon],
    ];
    await glisser(page, ecarter(24), ecarter(34));
    await page.waitForTimeout(500);
    await essayer(page, 'decorations', ['Renard roux'], 700);
    await changerDeCote(page);
    await page.waitForTimeout(1500);
  },
};

export const paysage = {
  avant: dejaPrise('collegues', 'Pôle Nord'),
  async jouer({ page }) {
    await page.waitForTimeout(400);
    await essayer(page, 'fonds', ['Train des cadeaux', 'Grand sapin'], 1600);
    await onglet(page, 'accessoires');
    await essayer(page, 'accessoires', ['Lutin de velours', 'Bonnet étoilé'], 1200);
  },
};

/** Les quatre façons de montrer les photos, d'une touche. */
export const ecran = {
  avant: ({ ecran: page }) => page.waitForTimeout(3000),
  async jouer({ ecran: page }) {
    await page.waitForTimeout(2500);
    for (const touche of ['m', 's', 'b']) {
      await page.keyboard.press(touche);
      await page.waitForTimeout(4800);
    }
  },
};
