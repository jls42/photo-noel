// Le format DER, dans lequel s'écrit un certificat : une étiquette, une longueur, un contenu.

const ETIQUETTES = {
  booleen: 0x01,
  entier: 0x02,
  bits: 0x03,
  octets: 0x04,
  objet: 0x06,
  texte: 0x0c,
  date: 0x17,
  sequence: 0x30,
  ensemble: 0x31,
};

function longueur(nombre) {
  if (nombre < 128) return Buffer.from([nombre]);
  const hexa = nombre.toString(16);
  const octets = Buffer.from(hexa.padStart(hexa.length + (hexa.length % 2), '0'), 'hex');
  return Buffer.concat([Buffer.from([0x80 + octets.length]), octets]);
}

/** @param type un nom d'ETIQUETTES, ou directement un nombre pour les étiquettes propres aux certificats */
export function bloc(type, ...contenus) {
  const contenu = Buffer.concat(contenus.map((partie) => Buffer.from(partie)));
  return Buffer.concat([Buffer.from([ETIQUETTES[type] ?? type]), longueur(contenu.length), contenu]);
}

/** Un identifiant d'objet, « 2.5.4.3 » par exemple : sept bits par octet, le huitième dit qu'il y a une suite. */
export function objet(points) {
  const [premier, second, ...suite] = points.split('.').map(Number);
  const octets = [premier * 40 + second, ...suite].flatMap((nombre) => {
    const morceaux = [nombre % 128];
    for (let reste = Math.floor(nombre / 128); reste > 0; reste = Math.floor(reste / 128)) {
      morceaux.unshift(128 + (reste % 128));
    }
    return morceaux;
  });
  return bloc('objet', octets);
}

/** « AAMMJJHHMMSSZ », en temps universel. */
export const date = (jour) =>
  bloc('date', Buffer.from(`${jour.toISOString().replace(/\D/g, '').slice(2, 14)}Z`));
