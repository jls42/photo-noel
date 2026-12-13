// Ce que le doigt attrape sur la photo, et où se posent les décorations.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { agrandir, deplacer, viser } from '../public/telephone/cible.mjs';
import { redimensionner } from '../public/telephone/redimensionner.mjs';
import { plusProche } from '../public/telephone/reperes.mjs';
import { objetTouche, placeAuSol, poserObjet } from '../public/moteur/objets.mjs';
import { assortir, calquesPortes } from '../public/moteur/tenues/assortir.mjs';
import { reglageDe, trouverTenue } from '../public/moteur/tenues/trouver.mjs';
import { remplirLesVisages, toutLeMonde } from '../public/moteur/fond/presence.mjs';
import { garderLesPersonnes } from '../public/moteur/fond/silhouette.mjs';
import { deLoin, deplusPres } from '../public/moteur/fond/zones.mjs';

const proche = (obtenu, voulu) => assert.ok(Math.abs(obtenu - voulu) < 1e-6, `${obtenu} au lieu de ${voulu}`);

const BONNET = { calques: [{ pose: 'tete', image: 'bonnet' }, { pose: 'joues' }] };
const scene = (autres = {}) => ({
  theme: { tenues: { lutin: BONNET, rien: { calques: [] } } },
  images: new Map(),
  ailleurs: new Map(),
  objets: [],
  poses: [{ x: 500, y: 400, taille: 100, angle: 0, tenue: 'lutin' }],
  ...autres,
});
const LUTIN = { image: { width: 100, height: 200 }, regard: 'gauche' };

test('le doigt sur le bonnet ne prend que le bonnet, sur le visage toute la tenue', () => {
  const etat = scene();
  const [pose] = etat.poses;
  assert.deepEqual(viser(etat, [500, 330]), { pose, partie: 'haut' });
  assert.deepEqual(viser(etat, [500, 410]), { pose, partie: null });
  assert.deepEqual(viser(etat, [500, 500]), { pose, partie: null }, 'pas d’écharpe : rien à prendre en bas');
  pose.tenue = 'rien';
  assert.equal(viser(etat, [500, 330]).partie, null);
  assert.equal(plusProche([], [0, 0]), null);
});

test('un bonnet suit le doigt, même sur une tête penchée, et sa personne ne bouge pas', () => {
  const etat = scene();
  const [pose] = etat.poses;
  pose.angle = Math.PI / 2;
  deplacer({ pose, partie: 'haut' }, [600, 400], [600, 450]); // vers le bas de la photo : vers la droite de la tête
  const { x, y, taille, angle } = reglageDe(pose, 'haut');
  for (const [obtenu, voulu] of [
    [x, 0.5],
    [y, 0],
    [taille, 1],
    [angle, 0],
  ])
    proche(obtenu, voulu);
  assert.deepEqual([pose.x, pose.y], [500, 400]);
  assert.equal(reglageDe(pose, 'bas').x, 0, 'l’écharpe reste où elle est');
});

test('pincer agrandit un bonnet, sans dépasser le raisonnable', () => {
  const [pose] = scene().poses;
  const cible = { pose, partie: 'haut' };
  const ecarter = [
    [560, 340],
    [620, 340],
  ];
  agrandir(cible, [500, 340], ecarter, 2000);
  proche(reglageDe(pose, 'haut').taille, 2);
  agrandir(cible, [500, 340], ecarter, 2000);
  assert.equal(reglageDe(pose, 'haut').taille, 3, 'trois fois sa taille, pas plus');
});

test('« Réduire » garde chaque chose à sa place, et s’arrête avant qu’elle ne disparaisse', () => {
  const etat = scene();
  const [pose] = etat.poses;
  redimensionner({ pose, partie: 'haut' }, 0.5, 2000);
  assert.deepEqual([reglageDe(pose, 'haut').taille, pose.taille], [0.5, 100], 'le bonnet seul');
  redimensionner({ pose, partie: 'haut' }, 0.5, 2000);
  assert.equal(reglageDe(pose, 'haut').taille, 0.35);
  redimensionner({ pose, partie: null }, 0.5, 1000);
  assert.deepEqual([pose.x, pose.y, pose.taille], [500, 400, 50], 'toute la tenue, sur le même visage');
  const objet = { ...LUTIN, x: 500, y: 400, taille: 200, angle: 0 };
  redimensionner({ objet, partie: null }, 0.5, 1000);
  assert.deepEqual([objet.x, objet.y, objet.taille], [500, 450, 100], 'les pieds n’ont pas bougé');
});

test('une décoration passe avant la personne, et la plus en avant d’abord', () => {
  const dessous = { ...LUTIN, x: 500, y: 400, taille: 200, angle: 0 };
  const dessus = { ...dessous, x: 520 };
  const etat = scene({ objets: [dessous, dessus] });
  assert.equal(viser(etat, [510, 400]).objet, dessus);
  assert.equal(objetTouche([dessous], [600, 400]), null, 'à côté');
  assert.equal(
    objetTouche([{ ...dessous, angle: Math.PI / 2 }], [590, 400]).x,
    500,
    'couchée, elle est plus large',
  );
  deplacer({ objet: dessus }, [510, 400], [610, 380]);
  assert.deepEqual([dessus.x, dessus.y], [620, 380]);
});

test('une décoration se pose du côté libre, et la suivante ne cache ni elle ni le petit mot', () => {
  const photo = { width: 1600, height: 1000 };
  const poses = [{ x: 300, y: 700, taille: 120 }];
  const premiere = poserObjet(LUTIN, photo, { poses, objets: [] });
  assert.ok(premiere.x > 800, 'la personne est à gauche');
  const suivante = poserObjet(LUTIN, photo, { poses, objets: [premiere] });
  assert.ok(suivante.x < 800);
  const sol = { largeur: 1600, hauteur: 1000, petit: 1000, marge: 0 };
  assert.ok(placeAuSol([premiere, suivante], { ...sol, cote: 'droite' }) > 100);
  assert.equal(placeAuSol([premiere, suivante], { ...sol, cote: 'gauche' }), 0);
});

test('une tenue prise dans un autre thème vient avec ses images, une tenue inconnue ne casse rien', () => {
  const ailleurs = new Map([['banquise/bonnet', { calques: [1], images: 'siennes' }]]);
  assert.deepEqual(trouverTenue('banquise/bonnet', scene({ ailleurs })), { calques: [1], images: 'siennes' });
  for (const cle of ['inconnue', 'autre/inconnue', 'aucune', undefined, null])
    assert.deepEqual(trouverTenue(cle, scene()).calques, []);
});

test('un bonnet et une écharpe vont ensemble, deux bonnets se remplacent', () => {
  const tenue = (...poses) => ({ calques: poses.map((pose) => ({ pose })), images: poses.join() });
  const ailleurs = new Map([
    ['a/bonnet', tenue('joues', 'tete')],
    ['a/chapka', tenue('joues', 'tete')],
    ['b/echarpe', tenue('cou', 'joues')],
    ['b/renne', tenue('cou', 'nez-rouge', 'tete')],
  ]);
  const etat = scene({ ailleurs });
  const enchainer = (...choix) => choix.reduce((portee, cle) => assortir(portee, cle, etat), null);
  assert.equal(enchainer('a/bonnet', 'b/echarpe'), 'a/bonnet+b/echarpe');
  assert.equal(enchainer('a/bonnet', 'b/echarpe', 'a/chapka'), 'b/echarpe+a/chapka');
  assert.equal(enchainer('a/bonnet', 'b/echarpe', 'b/renne'), 'b/renne', 'il a déjà son écharpe');
  assert.equal(enchainer('a/bonnet', 'b/echarpe', 'a/bonnet'), 'b/echarpe', 'touché deux fois, il s’enlève');
  assert.equal(enchainer('a/bonnet', 'a/bonnet'), 'aucune');
  assert.equal(assortir('aucune', 'a/bonnet', etat), 'a/bonnet', 'après « Rien »');
  const dessines = calquesPortes('a/bonnet+b/echarpe', etat).map(({ calque, images }) => [
    calque.pose,
    images,
  ]);
  assert.deepEqual(dessines, [
    ['joues', 'joues,tete'],
    ['tete', 'joues,tete'],
    ['cou', 'cou,joues'],
  ]);
  assert.deepEqual(calquesPortes('aucune', etat), []);
});

const CARTE = { largeur: 100, hauteur: 100 };
const visage = (x, y = 30) => ({ x, y, taille: 10, angle: 0 });
/** Un masque de 100 pixels de côté, plein là où `dedans` est vrai. */
const masquer = (dedans) =>
  Float32Array.from({ length: 10_000 }, (_, i) => (dedans(i % 100, Math.floor(i / 100)) ? 1 : 0));

test('changer de lieu : si une seule personne manque au détourage, la photo garde sa salle', () => {
  const gauche = masquer((x) => x < 50);
  assert.equal(toutLeMonde(gauche, CARTE, [visage(20), visage(40)]), true);
  assert.equal(toutLeMonde(gauche, CARTE, [visage(20), visage(80)]), false, 'l’un des deux disparaîtrait');
  assert.equal(
    toutLeMonde(gauche, CARTE, [visage(20, 95)]),
    true,
    'torse hors de la photo : rien à lui reprocher',
  );
  const tete = masquer((x, y) => Math.hypot(x - 20, y - 31) < 8);
  assert.equal(toutLeMonde(tete, CARTE, [visage(20)]), false, 'une tête sans corps : une affiche au mur');
});

test('changer de lieu : sans visage trouvé non plus, la photo ne se vide pas de ses gens', () => {
  const personne = masquer(() => false);
  assert.equal(toutLeMonde(personne, CARTE, []), false, 'il ne resterait que le décor');
  assert.equal(toutLeMonde(personne.fill(0.2), CARTE, []), false, 'une ombre n’est pas quelqu’un');
  assert.equal(
    toutLeMonde(
      masquer((x) => x < 50),
      CARTE,
      [],
    ),
    true,
    'de dos : pas de visage, mais on le voit',
  );
});

test('un visage hésitant redevient plein, et le reste du masque ne bouge pas', () => {
  const pale = masquer(() => false).fill(0.4);
  remplirLesVisages(pale, CARTE, [visage(20)]);
  assert.equal(pale[31 * 100 + 20], 1);
  assert.ok(Math.abs(pale[60 * 100 + 20] - 0.4) < 1e-6);
});

test('un îlot trop petit s’efface, sauf si c’est quelqu’un', () => {
  const carre = (x0) => (x, y) => x >= x0 && x < x0 + 8 && y >= 40 && y < 48;
  const masque = masquer((x, y) => carre(10)(x, y) || carre(70)(x, y));
  garderLesPersonnes(masque, 100, new Set([44 * 100 + 14]));
  assert.deepEqual([masque[44 * 100 + 14], masque[44 * 100 + 74]], [1, 0]);
});

test('un grand groupe se regarde de près, par carrés qui se chevauchent et couvrent tout le monde', () => {
  const photo = { largeur: 900, hauteur: 600 };
  const rang = Array.from({ length: 10 }, (_, i) => ({ x: 100 + i * 75, y: 250, taille: 28 }));
  assert.equal(deLoin(rang, photo), true);
  assert.equal(deLoin([{ x: 400, y: 200, taille: 90 }], photo), false);
  const carres = deplusPres(rang, photo);
  assert.ok(carres.length >= 2 && carres.length <= 4);
  for (const { x, y, l, h } of carres) {
    assert.equal(l, h);
    assert.ok(x >= 0 && y >= 0 && x + l <= 900.001 && y + h <= 600.001);
  }
  for (const { x, y, taille } of rang)
    assert.ok(
      carres.some((c) => x - taille > c.x && x + taille < c.x + c.l && y > c.y),
      `personne à ${x}`,
    );
});

test('un grand personnage reste grand s’il a la place, et ne monte jamais sur un visage', () => {
  const photo = { width: 1200, height: 1600 };
  const REINE = { ...LUTIN, grandeur: 1.6 };
  const haut = ({ y, taille }) => y - taille / 2;
  const loin = [{ x: 400, y: 300, taille: 200, angle: 0 }];
  const ordinaire = poserObjet(LUTIN, photo, { poses: loin, objets: [] });
  proche(poserObjet(REINE, photo, { poses: loin, objets: [] }).taille, ordinaire.taille * 1.6);
  const dessous = [...loin, { x: 1000, y: 600, taille: 200, angle: 0 }];
  for (const poses of [dessous, dessous.map((pose) => ({ ...pose, x: 1200 - pose.x }))]) {
    const reine = poserObjet(REINE, photo, { poses, objets: [] });
    assert.ok(reine.taille > ordinaire.taille, 'plus grande quand même');
    for (const { x, y, taille } of poses) {
      const aCote = Math.abs(x - reine.x) > reine.taille / 4 + taille / 2;
      assert.ok(aCote || haut(reine) > y + taille * 0.8, `le visage en ${x}, ${y} est caché`);
    }
  }
});

test('des gens assis jusqu’aux deux bords : le personnage rapetisse plutôt que de cacher quelqu’un', () => {
  const photo = { width: 1920, height: 1440 };
  const assis = [100, 500, 960, 1420, 1820].map((x) => ({ x, y: 900, taille: 130, angle: 0 }));
  for (const modele of [LUTIN, { ...LUTIN, grandeur: 1.45 }]) {
    const { y, taille } = poserObjet(modele, photo, { poses: assis, objets: [] });
    assert.ok(y - taille / 2 >= 900 + 130 * 0.95, 'sous le menton');
    assert.ok(taille > 200, 'mais on le reconnaît encore');
  }
});
