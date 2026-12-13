// Le logo et le petit mot : choisis sur l'écran du PC, donnés aux seuls téléphones de la soirée.

import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import { ECRAN, JPEG, PNG, Soiree } from './aides.mjs';

let soiree;

beforeEach(async () => {
  soiree = new Soiree();
  await soiree.demarrer();
});
afterEach(() => soiree.finir());

const envoyer = (body, headers = ECRAN) => soiree.pc('/api/ecran/logo', { method: 'POST', headers, body });
const etatDuTelephone = async () =>
  (await soiree.ailleurs(`/api/t/${soiree.application.reglages.code}/etat`)).json();

test('un logo choisi sur le PC arrive au téléphone, et sa marque change avec lui', async () => {
  assert.deepEqual((await etatDuTelephone()).marque, { message: 'Joyeux Noël', logo: null });
  const { logo } = await (await envoyer(PNG)).json();
  assert.match(logo, /^[0-9a-f]{12}$/);
  assert.equal((await etatDuTelephone()).marque.logo, logo);

  const recu = await soiree.ailleurs(`/api/t/${soiree.application.reglages.code}/logo`);
  assert.equal(recu.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await recu.arrayBuffer()), PNG);

  const autre = Buffer.concat([PNG, Buffer.from('autre')]);
  assert.notEqual((await (await envoyer(autre)).json()).logo, logo);
});

test('le logo survit à un redémarrage, et « Retirer » l’efface du disque', async () => {
  const { logo } = await (await envoyer(PNG)).json();
  await soiree.arreter();
  await soiree.demarrer();
  assert.equal((await etatDuTelephone()).marque.logo, logo);
  await soiree.pc('/api/ecran/logo', { method: 'DELETE', headers: ECRAN });
  assert.equal((await etatDuTelephone()).marque.logo, null);
  assert.equal((await soiree.pc('/api/ecran/logo')).status, 404);
});

test('ni autre chose qu’un PNG, ni un autre appareil, ni une page piégée', async () => {
  assert.equal((await envoyer(JPEG)).status, 400);
  // Refusé sans être lu : selon le système, la réponse arrive, ou la connexion se coupe avant.
  const tropGros = await envoyer(Buffer.alloc(3 * 1024 * 1024)).catch(() => null);
  if (tropGros) assert.equal(tropGros.status, 413);
  assert.equal((await envoyer(PNG, {})).status, 403);
  assert.equal(
    (await soiree.ailleurs('/api/ecran/logo', { method: 'POST', headers: ECRAN, body: PNG })).status,
    403,
  );
  assert.equal((await soiree.ailleurs('/api/t/AAAAAAAAAA/logo')).status, 403);
  assert.equal((await etatDuTelephone()).marque.logo, null);
});

test('le petit mot se change, et peut disparaître', async () => {
  for (const mot of ['Noël 2026', '']) {
    await soiree.regler('message', mot);
    assert.equal((await etatDuTelephone()).marque.message, mot);
  }
  assert.equal((await soiree.regler('message', 'x'.repeat(29))).status, 400);
});
