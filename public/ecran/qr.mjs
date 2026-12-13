// Dessine un QR code net à toute taille.

import { qrcode } from '../vendor/qrcode/qrcode.mjs';

const PAS = 12; // pixels par carré

export function dessinerQR(toile, texte) {
  if (toile.dataset.texte === texte) return;
  toile.dataset.texte = texte;
  const code = qrcode(0, 'M');
  code.addData(texte);
  code.make();
  const cote = code.getModuleCount();
  Object.assign(toile, { width: cote * PAS, height: cote * PAS });
  const ctx = toile.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, toile.width, toile.height);
  ctx.fillStyle = '#000';
  for (let rang = 0; rang < cote * cote; rang++) {
    const [x, y] = [rang % cote, Math.floor(rang / cote)];
    if (code.isDark(y, x)) ctx.fillRect(x * PAS, y * PAS, PAS, PAS);
  }
}

/** Le code que les téléphones comprennent pour se connecter à un Wi-Fi sans rien taper. */
export function texteWifi(nom, cle) {
  const proteger = (texte) => texte.replace(/[\\;,":]/g, String.raw`\$&`);
  return cle ? `WIFI:T:WPA;S:${proteger(nom)};P:${proteger(cle)};;` : `WIFI:T:nopass;S:${proteger(nom)};;`;
}
