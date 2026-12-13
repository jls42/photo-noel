// Un certificat fait maison, pour que Chrome ouvre la caméra en direct. Personne ne l'a signé : le
// téléphone affiche un avertissement, à passer une fois.

import crypto from 'node:crypto';
import net from 'node:net';

import { bloc, date, objet } from './der.mjs';

const JOUR = 24 * 3600 * 1000;
const DUREE = 365 * JOUR;
const NOM = 'Photo de Noel';

const OBJETS = {
  nomCommun: '2.5.4.3',
  signature: '1.2.840.10045.4.3.2', // ECDSA avec SHA-256
  contraintes: '2.5.29.19',
  autresNoms: '2.5.29.17',
  usages: '2.5.29.37',
  serveurWeb: '1.3.6.1.5.5.7.3.1',
};

const extension = (nom, valeur) => bloc('sequence', objet(OBJETS[nom]), bloc('octets', valeur));

/** Les adresses de ce PC, en plus d'un nom. Dans ce format, 7 annonce une adresse IP et 2 un nom. */
function autresNoms(adresses) {
  const ips = adresses.filter(net.isIPv4).map((ip) => bloc(0x87, ip.split('.').map(Number)));
  return bloc('sequence', bloc(0x82, Buffer.from('photo-noel.local')), ...ips);
}

function corps({ clePublique, adresses, maintenant }) {
  const algorithme = bloc('sequence', objet(OBJETS.signature));
  const attribut = bloc('sequence', objet(OBJETS.nomCommun), bloc('texte', Buffer.from(NOM)));
  const nom = bloc('sequence', bloc('ensemble', attribut));
  // Le premier bit à zéro : un numéro de série est un nombre positif.
  const serie = Buffer.concat([Buffer.from([0x01]), crypto.randomBytes(15)]);
  const validite = [new Date(maintenant - JOUR), new Date(maintenant + DUREE)].map(date);
  const extensions = [
    extension('contraintes', bloc('sequence')),
    extension('usages', bloc('sequence', objet(OBJETS.serveurWeb))),
    extension('autresNoms', autresNoms(adresses)),
  ];
  return bloc(
    'sequence',
    bloc(0xa0, bloc('entier', [2])), // version 3
    bloc('entier', serie),
    algorithme,
    nom,
    bloc('sequence', ...validite),
    nom,
    clePublique.export({ type: 'spki', format: 'der' }),
    bloc(0xa3, bloc('sequence', ...extensions)),
  );
}

/** @returns {{cle: string, certificat: string}} au format PEM */
export function fabriquerCertificat(adresses = [], maintenant = Date.now()) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const aSigner = corps({ clePublique: publicKey, adresses, maintenant });
  const signature = crypto.sign('sha256', aSigner, privateKey);
  const algorithme = bloc('sequence', objet(OBJETS.signature));
  const entier = bloc('sequence', aSigner, algorithme, bloc('bits', [0], signature));
  const lignes = entier.toString('base64').match(/.{1,64}/g);
  return {
    cle: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    certificat: ['-----BEGIN CERTIFICATE-----', ...lignes, '-----END CERTIFICATE-----', ''].join('\n'),
  };
}
