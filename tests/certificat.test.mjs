import assert from 'node:assert/strict';
import { X509Certificate } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import tls from 'node:tls';

import { fabriquerCertificat } from '../lib/certificat/fabriquer.mjs';
import { certificatDuPC } from '../lib/certificat/garder.mjs';

const AN = 365 * 24 * 3600 * 1000;

test('le certificat fait maison est valable, pour les adresses du PC', () => {
  const { cle, certificat } = fabriquerCertificat(['192.168.0.12', '10.0.0.7']);
  const lu = new X509Certificate(certificat);
  assert.equal(lu.subject, 'CN=Photo de Noel');
  assert.equal(lu.verify(lu.publicKey), true, 'signé par sa propre clé');
  assert.equal(lu.checkIP('192.168.0.12'), '192.168.0.12');
  assert.equal(lu.checkIP('192.168.0.1'), undefined);
  assert.equal(lu.ca, false);
  assert.ok(Date.parse(lu.validTo) > Date.now() + AN - 60_000);
  assert.doesNotThrow(() => tls.createSecureContext({ key: cle, cert: certificat }));
});

test('un serveur et un client s’entendent avec ce certificat', async () => {
  const { cle, certificat } = fabriquerCertificat(['127.0.0.1']);
  const serveur = tls.createServer({ key: cle, cert: certificat }, (lien) => lien.end('bonjour'));
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  const lien = tls.connect({ port: serveur.address().port, host: '127.0.0.1', ca: certificat });
  const recu = await new Promise((ok, echec) => lien.on('data', (d) => ok(String(d))).on('error', echec));
  assert.equal(recu, 'bonjour');
  serveur.close();
});

test('il est gardé d’un lancement à l’autre, et refait s’il se périme ou s’abîme', async () => {
  const dossier = await fs.mkdtemp(path.join(os.tmpdir(), 'photo-noel-certificat-'));
  const premier = await certificatDuPC(dossier, []);
  assert.deepEqual(await certificatDuPC(dossier, []), premier);
  const fichier = path.join(dossier, 'certificat.json');
  await fs.writeFile(fichier, JSON.stringify(fabriquerCertificat([], Date.now() - AN + 1000)));
  assert.notDeepEqual(await certificatDuPC(dossier, []), premier, 'périmé : un neuf');
  await fs.writeFile(fichier, 'abîmé');
  assert.ok((await certificatDuPC(dossier, [])).cle);
  await fs.rm(dossier, { recursive: true });
});
