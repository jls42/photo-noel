// Reconnaît une image à ses octets, jamais à son extension.

const SIGNATURES = [
  ['image/jpeg', (o) => o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff],
  ['image/png', (o) => o.toString('latin1', 0, 8) === '\x89PNG\r\n\x1a\n'],
  ['image/webp', (o) => o.toString('latin1', 0, 4) === 'RIFF' && o.toString('latin1', 8, 12) === 'WEBP'],
];
const TAILLE_MINIMALE = 100;

export const OCTETS_UTILES = 16;

export const typeImage = (octets) => SIGNATURES.find(([, correspond]) => correspond(octets))?.[0] ?? null;

/** Un JPEG complet se termine par le marqueur FF D9 : sinon l'envoi a été coupé. */
export function jpegComplet(tampon) {
  const fin = tampon.subarray(-2);
  return (
    typeImage(tampon) === 'image/jpeg' &&
    tampon.length > TAILLE_MINIMALE &&
    fin[0] === 0xff &&
    fin[1] === 0xd9
  );
}
