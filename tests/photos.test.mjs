import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

import { creerApplication } from '../lib/application.mjs';
import { ECRAN, JPEG, PNG, Soiree, nouvelleCle } from './aides.mjs';

let soiree;
beforeEach(async () => {
  soiree = new Soiree();
  await soiree.demarrer();
});
afterEach(() => soiree.finir());

const photos = async () => (await soiree.liste()).photos;
const dossier = () => path.join(soiree.dossier, 'photos');

test('une photo envoyée par le téléphone apparaît sur l’écran, à l’identique', async () => {
  const reponse = await soiree.envoyer();
  assert.equal(reponse.status, 201);
  const { id } = await reponse.json();
  assert.equal((await photos())[0].id, id);
  const image = await soiree.pc(`/photos/${id}`);
  assert.equal(image.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), JPEG);
});

test('le cadrage des visages suit la photo, même après un redémarrage', async () => {
  await soiree.envoyer({ entetes: { 'x-cadre': '0.25,0.5,0.125' } });
  assert.deepEqual((await photos())[0].cadre, { x: 0.25, y: 0.5, rayon: 0.13 });
  await soiree.arreter();
  await soiree.demarrer();
  assert.deepEqual((await photos())[0].cadre, { x: 0.25, y: 0.5, rayon: 0.13 });
});

test('un cadrage farfelu est ignoré, la photo est gardée', async () => {
  for (const cadre of ['abc', '1,2', '9,9,9', '../../x,0,0', '-1,0,0']) {
    assert.equal((await soiree.envoyer({ entetes: { 'x-cadre': cadre } })).status, 201, cadre);
  }
  for (const photo of await photos()) assert.deepEqual(photo.cadre, { x: 0.5, y: 0.4, rayon: 0.35 });
});

test('ce qui n’est pas un JPEG complet est refusé', async () => {
  const faux = Buffer.from('<html>pas une image</html>'.repeat(20));
  for (const corps of [faux, PNG, JPEG.subarray(0, JPEG.length - 2)]) {
    assert.equal((await soiree.envoyer({ corps })).status, 400);
  }
  assert.equal((await photos()).length, 0);
});

test('un fichier trop gros est refusé', async () => {
  const fin = Buffer.from('ffd9', 'hex');
  const corps = Buffer.concat([JPEG.subarray(0, 24), Buffer.alloc(13 * 1024 * 1024), fin]);
  const reponse = await soiree.envoyer({ corps }).catch(() => null);
  if (reponse) assert.equal(reponse.status, 413);
  assert.equal((await photos()).length, 0);
});

test('un envoi répété après une coupure ne crée qu’une photo', async () => {
  const entetes = { 'x-envoi': 'meme-envoi' };
  const reponses = await Promise.all([1, 2, 3].map(() => soiree.envoyer({ entetes })));
  const ids = await Promise.all(reponses.map(async (reponse) => (await reponse.json()).id));
  assert.equal(new Set(ids).size, 1);
  assert.equal((await photos()).length, 1);
});

test('« Retirer » efface vraiment le fichier, depuis le téléphone comme depuis le PC', async () => {
  const cle = nouvelleCle();
  const un = await (await soiree.envoyer({ cle })).json();
  const deux = await (await soiree.envoyer()).json();
  assert.equal((await soiree.retirer(cle)).status, 200);
  assert.equal((await soiree.pc(`/photos/${un.id}`)).status, 404);
  const depuisLePC = { method: 'DELETE', headers: ECRAN };
  assert.equal((await soiree.pc(`/api/ecran/photos/${deux.id}`, depuisLePC)).status, 200);
  assert.deepEqual(await fs.readdir(dossier()), []);
});

test('une image copiée à la main est montrée, le reste est ignoré', async () => {
  await fs.writeFile(path.join(dossier(), 'IMG 2026 (1) été.jpg'), JPEG);
  await fs.writeFile(path.join(dossier(), 'capture.png'), PNG);
  await fs.writeFile(path.join(dossier(), 'virus.jpg'), 'MZ pas une image');
  await fs.writeFile(path.join(dossier(), 'notes.txt'), 'bonjour');
  assert.equal((await photos()).length, 0, 'au premier passage, on attend que la copie soit finie');
  assert.equal((await photos()).length, 2);
});

test('une copie encore en cours n’est pas montrée', async () => {
  const fichier = path.join(dossier(), 'en-cours.jpg');
  await fs.writeFile(fichier, JPEG);
  await photos();
  await fs.appendFile(fichier, Buffer.alloc(10));
  assert.equal((await photos()).length, 0);
  assert.equal((await photos()).length, 1);
});

test('après un redémarrage, les photos et le lien du téléphone sont toujours là', async () => {
  await soiree.envoyer();
  const { code } = soiree.application.reglages;
  await soiree.arreter();
  await soiree.demarrer();
  assert.equal(soiree.application.reglages.code, code);
  assert.equal((await photos()).length, 1);
  assert.equal((await soiree.ailleurs(`/t/${code}/`)).status, 200);
});

test('« Tout effacer » vide le dossier et change les codes', async () => {
  await soiree.envoyer();
  const ancien = soiree.application.reglages.code;
  const reponse = await soiree.pc('/api/ecran/tout-effacer', { method: 'POST', headers: ECRAN });
  assert.deepEqual(await reponse.json(), { ok: true, restantes: 0 });
  assert.equal((await soiree.ailleurs(`/api/t/${ancien}/etat`)).status, 403);
  assert.deepEqual(await fs.readdir(dossier()), []);
});

test('« Quitter » répond, puis arrête le programme', async () => {
  let arrets = 0;
  const { traiter } = await creerApplication({
    dossier: soiree.dossier,
    journal: () => {},
    quitter: () => {
      arrets += 1;
    },
  });
  soiree.serveur.removeAllListeners('request').on('request', traiter);
  assert.equal(
    (await soiree.pc('/api/ecran/quitter', { method: 'POST' })).status,
    403,
    'sans l’en-tête maison',
  );
  assert.equal(arrets, 0);
  const reponse = await soiree.pc('/api/ecran/quitter', { method: 'POST', headers: ECRAN });
  assert.deepEqual(await reponse.json(), { ok: true });
  await new Promise((ok) => setTimeout(ok, 50));
  assert.equal(arrets, 1);
});
