import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Confirmation } from '../public/commun/confirmation.mjs';
import { etat as ecran } from '../public/ecran/etat.mjs';
import { Programme } from '../public/ecran/programme.mjs';
import { duree } from '../public/ecran/rythme.mjs';
import { placer } from '../public/ecran/scenes/boules.mjs';
import { grille } from '../public/ecran/scenes/grille.mjs';
import { portion } from '../public/ecran/vignettes.mjs';
import { carre } from '../public/ecran/medaillon.mjs';
import { texteWifi } from '../public/ecran/qr.mjs';
import { hasard, melanger } from '../public/commun/hasard.mjs';
import { parPaquets } from '../public/commun/paquets.mjs';
import { insecable } from '../public/commun/texte.mjs';
import { distribuer } from '../public/moteur/tenues/habiller.mjs';
import { tournerCouleurs } from '../public/moteur/teinte.mjs';
import { margeUtile } from '../public/moteur/marge.mjs';
import { glisser, pincer } from '../public/telephone/transformation.mjs';
import { fusionner } from '../public/telephone/envoi/fusion.mjs';

const ids = (n) => Array.from({ length: n }, (_, i) => `p${i + 1}`);
const derouler = (programme, affichage, fois) => {
  let actuelle = null;
  return Array.from({ length: fois }, () => {
    const plan = programme.suivant(affichage, actuelle);
    actuelle = plan?.id ?? null;
    return plan?.id ?? plan?.scene;
  });
};

test('programme : toutes les photos défilent, dans l’ordre, puis on recommence', () => {
  const programme = new Programme();
  programme.actualiser(ids(3));
  assert.deepEqual(derouler(programme, 'une', 6), ['p1', 'p2', 'p3', 'p1', 'p2', 'p3']);
});

test('programme : une nouvelle photo passe tout de suite, sans décaler les autres', () => {
  const programme = new Programme();
  programme.actualiser(ids(3));
  assert.deepEqual(derouler(programme, 'une', 1), ['p1']);
  programme.actualiser(ids(4));
  assert.deepEqual(programme.suivant('une', 'p1'), { scene: 'une', id: 'p4', nouvelle: true });
  assert.equal(programme.suivant('une', 'p4').id, 'p2');
});

test('programme : une photo retirée avant son passage n’est jamais montrée', () => {
  const programme = new Programme();
  programme.actualiser(ids(2));
  programme.actualiser(ids(3));
  programme.actualiser(ids(2));
  assert.equal(programme.nouvelles, 0);
  assert.ok(!derouler(programme, 'une', 8).includes('p3'));
});

test('programme : « un peu de tout » alterne mur et sapin, « mur » attend d’avoir assez de photos', () => {
  const programme = new Programme();
  programme.actualiser(ids(10));
  const scenes = derouler(programme, 'melange', 14).filter((plan) => !plan.startsWith('p'));
  assert.deepEqual(scenes, ['mur', 'sapin']);
  const plans = new Programme();
  plans.actualiser(ids(10));
  const sousVerre = Array.from({ length: 7 }, () => plans.suivant('melange')).filter(
    (p) => p.scene === 'globe',
  );
  assert.equal(sousVerre.length, 1, 'une photo sur six passe dans la boule à neige');
  assert.ok(sousVerre[0].id);
  const petit = new Programme();
  petit.actualiser(ids(2));
  assert.equal(petit.suivant('mur').scene, 'une');
  assert.equal(new Programme().suivant('mur'), null, 'sans photo, rien à montrer');
});

test('vitesse : le réglage change tout, du mur à la boule à neige', () => {
  const enSecondes = (reglage) => {
    ecran.reglages = { duree: reglage };
    const plans = [{ scene: 'une', id: 'a' }, { scene: 'une', id: 'a', nouvelle: true }, { scene: 'mur' }];
    return [...plans, { scene: 'globe', id: 'a' }].map((plan) => duree(plan) / 1000);
  };
  assert.deepEqual(enSecondes('8'), [8, 12, 24, 12]);
  assert.deepEqual(enSecondes('20'), [20, 30, 60, 30]);
  assert.deepEqual(enSecondes('3'), [3, 4.5, 9, 8], 'la neige a toujours le temps de retomber');
});

test('sapin : chaque photo a sa boule, dans le sapin, sans en cacher une autre', () => {
  for (const nombre of [1, 2, 3, 7, 24, 45]) {
    const boules = placer(nombre);
    assert.equal(boules.length, nombre);
    for (const [i, a] of boules.entries()) {
      assert.ok(a.y - a.rayon > 0.05 && a.y + a.rayon < 1, `boule ${i} sur ${nombre} hors du sapin`);
      for (const b of boules.slice(0, i)) {
        const ecart = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(ecart > a.rayon * 1.6, `boules trop serrées à ${nombre} photos`);
      }
    }
  }
});

test('cadrage : la portion montrée contient les visages et reste dans la photo', () => {
  for (const taille of [
    { largeur: 1440, hauteur: 1920 },
    { largeur: 1920, hauteur: 1080 },
  ]) {
    for (const cadre of [
      { x: 0.5, y: 0.4, rayon: 0.35 },
      { x: 0, y: 0, rayon: 0.05 },
      { x: 1, y: 1, rayon: 1 },
    ]) {
      for (const format of [1, 16 / 9, 0.7]) {
        const vue = portion(taille, cadre, format);
        assert.ok(vue.gauche >= -0.01 && vue.gauche + vue.largeur <= taille.largeur + 0.01);
        assert.ok(vue.haut >= -0.01 && vue.haut + vue.hauteur <= taille.hauteur + 0.01);
        assert.ok(Math.abs(vue.largeur / vue.hauteur - format) < 0.01, 'format respecté');
      }
    }
  }
});

test('Wi-Fi : les caractères spéciaux du mot de passe sont protégés', () => {
  assert.equal(
    texteWifi('Chez nous', String.raw`a;b:c\d"`),
    String.raw`WIFI:T:WPA;S:Chez nous;P:a\;b\:c\\d\";;`,
  );
  assert.equal(texteWifi('Ouvert', ''), 'WIFI:T:nopass;S:Ouvert;;');
});

test('hasard : reproductible, et un mélange ne perd personne', () => {
  const suite = (graine) => Array.from({ length: 5 }, hasard(graine));
  assert.deepEqual(suite(42), suite(42));
  assert.notDeepEqual(suite(42), suite(43));
  assert.deepEqual(melanger(ids(9), hasard(7)).sort(), ids(9).sort());
});

test('tenues : toutes servent avant qu’une revienne, et un choix personnel ne bouge pas', () => {
  const theme = { tenues: { a: {}, b: {}, c: {} } };
  const poses = [{}, { tenue: 'b', choisie: true }, {}, {}];
  distribuer(poses, theme, 5);
  assert.equal(poses[1].tenue, 'b');
  assert.deepEqual([poses[0], poses[2], poses[3]].map(({ tenue }) => tenue).sort(), ['a', 'b', 'c']);
});

test('réglage au doigt : glisser déplace, pincer agrandit et tourne autour du doigt fixe', () => {
  const pose = { x: 100, y: 100, taille: 50, angle: 0 };
  glisser(pose, [0, 0], [10, -5]);
  assert.deepEqual([pose.x, pose.y], [110, 95]);
  const autre = { x: 100, y: 0, taille: 50, angle: 0 };
  pincer(
    autre,
    [0, 0],
    [
      [10, 0],
      [0, 20],
    ],
    [1, 1000],
  );
  assert.ok(Math.abs(autre.x) < 1e-9 && Math.abs(autre.y - 200) < 1e-9);
  assert.ok(Math.abs(autre.taille - 100) < 1e-9 && Math.abs(autre.angle - Math.PI / 2) < 1e-9);
});

test('effacer : un double-clic ne compte que pour un, et l’hésitation redemande', () => {
  const confirmation = new Confirmation({ tropTot: 500, tropTard: 3000 });
  assert.equal(confirmation.appuyer(1000), 'demander');
  assert.equal(confirmation.appuyer(1200), 'attendre');
  assert.equal(confirmation.appuyer(1600), 'agir');
  assert.equal(confirmation.appuyer(1700), 'demander', 'une fois agi, on recommence');
  assert.equal(confirmation.appuyer(9000), 'demander', 'trop tard : on redemande');
  confirmation.annuler();
  assert.equal(confirmation.appuyer(9600), 'demander');
});

test('teinte : le rouge devient vert puis bleu, le gris et la transparence ne bougent pas', () => {
  const tourner = (couleur, degres) => {
    const pixels = Uint8ClampedArray.from(couleur);
    tournerCouleurs(pixels, degres);
    return [...pixels];
  };
  const [r, v, b, a] = tourner([220, 20, 20, 200], 120);
  assert.ok(v > r && v > b, `vert : ${r}, ${v}, ${b}`);
  assert.equal(a, 200);
  const [r2, v2, b2] = tourner([220, 20, 20, 255], 240);
  assert.ok(b2 > r2 && b2 > v2, `bleu : ${r2}, ${v2}, ${b2}`);
  const gris = tourner([128, 128, 128, 255], 77);
  assert.ok(gris.slice(0, 3).every((valeur) => Math.abs(valeur - 128) <= 1));
  assert.deepEqual(tourner([220, 20, 20, 255], 0), [220, 20, 20, 255]);
});

test('mur : une grille pleine, jamais de case étroite, sur un écran large comme sur un 4/3', () => {
  for (const format of [16 / 9, 4 / 3, 1.13]) {
    for (let nombre = 4; nombre <= 60; nombre++) {
      const { colonnes, rangees } = grille(nombre, format);
      assert.ok(
        colonnes * rangees <= nombre && colonnes * rangees >= Math.min(4, nombre),
        `${nombre} photos`,
      );
      assert.ok((format * rangees) / colonnes >= 1, `case trop étroite : ${colonnes} × ${rangees}`);
    }
  }
  assert.deepEqual(grille(24, 16 / 9), { colonnes: 5, rangees: 4 });
  assert.deepEqual(grille(1, 16 / 9), { colonnes: 1, rangees: 1 });
});

test('paquets : tout y passe, dans l’ordre, jamais plus de quatre à la fois', async () => {
  let enCours = 0;
  let pire = 0;
  const doubler = async (valeur, rang) => {
    enCours += 1;
    pire = Math.max(pire, enCours);
    await new Promise((ok) => setTimeout(ok, 2));
    enCours -= 1;
    return [rang, valeur * 2];
  };
  const resultats = await parPaquets([1, 2, 3, 4, 5, 6, 7, 8, 9], doubler);
  assert.deepEqual(resultats.at(-1), [8, 18]);
  assert.equal(resultats.length, 9);
  assert.equal(pire, 4);
});

test('marge : les têtes passent sous le décor du haut, même quand la photo grandit', () => {
  const photo = { width: 1200, height: 1600 };
  const tete = { x: 600, y: 420, taille: 400, tenue: 'a' }; // le crâne est à 120 pixels du bord
  const marge = (element, decor = true, plan = 'derriere') =>
    margeUtile(photo, {
      poses: [tete],
      theme: { tenues: { a: { calques: [] } }, decor: { [plan]: [{ element }] } },
      images: new Map(),
      decor,
    });
  for (const [element, part] of [
    ['guirlande', 0.13],
    ['aurore', 0.2],
  ]) {
    const m = marge(element);
    assert.ok(120 + m >= part * (1600 + m) - 1, `${element} : ${m} pixels`);
    assert.ok(m < 1600 * 0.3);
  }
  assert.ok(marge('aurore') > marge('guirlande'));
  assert.equal(marge('aurore', false), 0, 'sans décor, la photo ne change pas');
  assert.equal(marge('neige-au-sol'), 0);
});

test('boule à neige : tout le groupe tient dans le rond, même plus large que haut', () => {
  const photo = { largeur: 1600, hauteur: 1066 };
  const seul = carre(photo, { x: 0.3, y: 0.4, rayon: 0.12 });
  assert.ok(seul.gauche >= 0 && seul.haut >= 0 && seul.haut + seul.cote <= photo.hauteur);
  const groupe = { x: 0.5, y: 0.35, rayon: 0.55 };
  const vue = carre(photo, groupe);
  assert.ok(vue.cote > photo.hauteur && vue.haut < 0, 'on voit plus grand que la photo');
  const demiLargeur = groupe.rayon * photo.hauteur;
  assert.ok(groupe.x * photo.largeur - demiLargeur > vue.gauche);
  assert.ok(groupe.x * photo.largeur + demiLargeur < vue.gauche + vue.cote);
});

test('deux onglets : un retrait l’emporte, une photo partie ailleurs ne repart pas, une nouvelle s’ajoute', () => {
  const photo = (cle, gardee = true) => [cle, { cle, gardee }];
  const envois = {
    enAttente: new Map([photo('retiree'), photo('partie'), photo('ici'), photo('non-rangee', false)]),
    recus: new Map([photo('recue-puis-retiree')]),
    retraits: new Set(['deja-demande']),
  };
  fusionner(envois, [
    { cle: 'retiree', aRetirer: true },
    { cle: 'recue-puis-retiree', aRetirer: true },
    { cle: 'ici', image: new Blob(['a']) },
    { cle: 'venue-d-ailleurs', image: new Blob(['b']) },
  ]);
  assert.deepEqual([...envois.enAttente.keys()], ['ici', 'non-rangee', 'venue-d-ailleurs']);
  assert.equal(envois.recus.size, 0);
  assert.deepEqual([...envois.retraits], ['deja-demande', 'retiree', 'recue-puis-retiree']);
});

test('typographie : un guillemet ou un point d’interrogation ne commence jamais une ligne', () => {
  assert.equal(
    insecable('Rien ne s’ouvre ? Touche « Oui » : la page revient.'),
    'Rien ne s’ouvre\u00a0? Touche «\u00a0Oui\u00a0»\u00a0: la page revient.',
  );
  assert.equal(insecable('http://192.168.1.2:8420'), 'http://192.168.1.2:8420');
});
