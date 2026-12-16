// Ce que l'on joue devant la caméra. Un film est une suite de prises : `avant` se joue sans filmer, puis `jouer`.
// Chaque prise touche la vraie page, comme une vraie main.

import { derniereDecoration } from '../../tests/doigt.mjs';
import { attendreResultat } from '../../tests/parcours.mjs';

import { personnes } from './album-photos.mjs';
import { glisser, toucher } from './doigt.mjs';
import { choisir, essayer, onglet, preparer } from './mains.mjs';

/** La photo toute simple, puis la même dans son décor de fête. On ne filme qu'elle, sans les boutons. */
const avantApres = (nom, fond, accessoires, compagnon) => ({
  async avant(tournage) {
    const { page } = tournage;
    await preparer(tournage, nom, { fond: 'Sans fond' });
    await page.evaluate(() => {
      const cadre = document.querySelector('#decor');
      if (cadre.getAttribute('aria-pressed') === 'true') cadre.click();
      cadre.closest('.pastilles').style.visibility = 'hidden';
    });
  },
  async jouer({ page }) {
    await page.waitForTimeout(1000);
    await page.evaluate(() => document.querySelector('#decor').click());
    await choisir(page, 'fonds', [fond], 1500);
    await choisir(page, 'accessoires', accessoires, 450);
    await choisir(page, 'decorations', [compagnon], 2100);
  },
});

export const magie = [
  avantApres('trois-amis', 'Clairière des rennes', ['Renne en écharpe'], "Renne à l'écharpe"),
  avantApres('equipe', 'Pain d', ['Serre-tête de houx', 'Écharpe écossaise'], "Bonhomme de pain d'épices"),
  avantApres('groupe', 'Traîneau devant la lune', ['Bois de renne'], 'Renne au harnais'),
  avantApres('grands-parents', 'Aurore boréale', ['Serre-tête de houx'], 'Bonhomme au chapeau noir'),
];

export const nouvelAn = [
  avantApres('copains', 'Club disco', ['Serre-tête disco'], 'Panda DJ'),
  avantApres('trois-amis', 'Plage de minuit', ['Lunettes ananas'], 'Toucan élégant'),
  avantApres('grands-parents', 'Grand hôtel', ['Haut-de-forme doré'], 'Bouchon qui saute'),
  avantApres('equipe', 'Station spatiale', ['Serre-tête des planètes'], 'Chien astronaute'),
  avantApres('collegues', 'Paris', ['Langue de belle-mère'], 'Ballons 2027'),
];

/** Touche « Prendre la photo » : l'appareil du téléphone rend aussitôt la photo inventée. */
async function prendre({ parcours, page }, nom) {
  const [appareil] = await Promise.all([
    page.waitForEvent('filechooser'),
    toucher(page, '#accueil [data-ouvre="appareil"]', 0),
  ]);
  await appareil.setFiles(personnes(nom));
  await parcours.voyager(page);
}

/** Envoie la photo, et laisse le temps de la voir arriver sur le grand écran. */
async function envoyer(page, attente = 5500) {
  await page.waitForTimeout(600);
  await toucher(page, '#envoyer', 0);
  await attendreResultat(page);
  await page.waitForTimeout(attente);
}

export const fete = [
  {
    avant: ({ page }) => page.waitForTimeout(4000), // le mur a fini de se remplir
    async jouer(tournage) {
      const { page } = tournage;
      await prendre(tournage, 'copains');
      await essayer(page, 'fonds', ['Village des lutins'], 1500);
      await onglet(page, 'accessoires');
      await essayer(page, 'accessoires', ['Rien', 'Serre-tête de houx', 'Nœud de velours'], 800);
      await onglet(page, 'decorations');
      await essayer(page, 'decorations', ['Lutin à la lanterne'], 900);
      await envoyer(page);
    },
  },
];

export const decor = [
  {
    avant: (tournage) =>
      preparer(tournage, 'couple', { fond: 'Au coin du feu', accessoires: ['Serre-tête de houx'] }),
    async jouer({ page }) {
      await page.waitForTimeout(500);
      await essayer(page, 'fonds', ['Reine des neiges', 'Aurore boréale', 'Traîneau devant la lune'], 1600);
      await envoyer(page, 4500);
    },
  },
];

export const accessoires = [
  {
    avant: (tournage) => preparer(tournage, 'voisines', { fond: 'Allée de lumières' }),
    async jouer({ page }) {
      await onglet(page, 'accessoires');
      await essayer(page, 'accessoires', ['Serre-tête de houx', 'Bois de renne'], 1100);
      // Toucher quelqu'un : le choix suivant ne vaut que pour cette personne.
      const { x, y, width, height } = await page.locator('#toile').boundingBox();
      await page.touchscreen.tap(x + width * 0.29, y + height * 0.5);
      await page.waitForTimeout(700);
      await essayer(page, 'accessoires', ['Cache-oreilles blanc'], 1200);
      await envoyer(page, 4500);
    },
  },
];

/** Emmène la dernière décoration de l'autre côté des gens. @returns où elle se trouve maintenant */
async function changerDeCote(page) {
  const [x, y] = await derniereDecoration(page);
  const { x: gauche, width } = await page.locator('#toile').boundingBox();
  const arrivee = [2 * gauche + width - x, y - 14];
  await glisser(page, [[x, y]], [arrivee]);
  return arrivee;
}

export const bonhomme = [
  {
    avant: (tournage) =>
      preparer(tournage, 'rieuse', {
        fond: 'Village des lutins',
        accessoires: ['Serre-tête de houx', 'Grosse écharpe rouge'],
      }),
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
      await essayer(page, 'decorations', ["Bonhomme de pain d'épices"], 700);
      await changerDeCote(page);
      await envoyer(page, 4500);
    },
  },
];

export const paysage = [
  {
    avant: (tournage) => preparer(tournage, 'collegues', { fond: 'Marché de Noël' }),
    async jouer({ page }) {
      await page.waitForTimeout(400);
      await essayer(page, 'fonds', ['Carrousel'], 1500);
      await onglet(page, 'accessoires');
      await essayer(page, 'accessoires', ['Couronne de lumière', 'Nœud de velours'], 1000);
      await onglet(page, 'decorations');
      await essayer(page, 'decorations', ["Bonhomme de pain d'épices"], 900);
      await envoyer(page);
    },
  },
];

/** Les quatre façons de montrer les photos, d'une touche. */
export const ecran = [
  {
    avant: ({ ecran: page }) => page.waitForTimeout(3000),
    async jouer({ ecran: page }) {
      await page.waitForTimeout(2500);
      for (const touche of ['m', 's', 'b']) {
        await page.keyboard.press(touche);
        await page.waitForTimeout(4800);
      }
    },
  },
];
