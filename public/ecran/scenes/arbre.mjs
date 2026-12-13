// Dessine le sapin lui-même : des milliers d'aiguilles, de petites lumières et une étoile.

import { hasard } from '../../commun/hasard.mjs';

const ETAGES = 8;
const AIGUILLES = 420; // par étage et par rang : les étages du bas, plus larges, en ont davantage
const LUMIERES = 90;
const POINTE = { y: 0.085, rayon: 0.04, lueur: 0.085 }; // l'étoile, en parts de la hauteur

/** Un étage de branches : les aiguilles partent du tronc et retombent vers l'extérieur. */
function dessinerEtage(ctx, { haut, bas, demiLargeur, h, nombre }, tirage) {
  for (let i = 0; i < nombre; i++) {
    const part = tirage() ** 0.55;
    const cote = tirage() * 2 - 1;
    const x = cote * demiLargeur * part;
    const y = haut + (bas - haut) * part + tirage() * h * 0.014;
    const longueur = h * (0.02 + tirage() * 0.024);
    const pente = cote * 0.85 + (tirage() - 0.5) * 0.8;
    // Sombre près du tronc, plus clair au bout des branches : c'est ce qui donne du volume.
    const clair = 11 + part * 15 + tirage() * 12;
    ctx.strokeStyle = `hsl(${146 + tirage() * 18} ${40 + tirage() * 18}% ${clair}%)`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + pente * longueur, y + longueur);
    ctx.stroke();
  }
}

function lueur(ctx, [x, y], rayon, couleur) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, rayon);
  halo.addColorStop(0, `rgba(${couleur}, 0.95)`);
  halo.addColorStop(0.25, `rgba(${couleur}, 0.5)`);
  halo.addColorStop(1, `rgba(${couleur}, 0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2);
}

/** Des lumières chaudes, fixes : rien ne clignote. */
function dessinerLumieres(ctx, h, tirage) {
  for (let i = 0; i < LUMIERES; i++) {
    const part = 0.06 + 0.94 * tirage() ** 0.6;
    const x = (tirage() * 2 - 1) * h * 0.4 * part;
    lueur(ctx, [x, h * (0.12 + 0.8 * part)], h * (0.008 + tirage() * 0.008), '255, 214, 140');
  }
}

function dessinerEtoile(ctx, h) {
  const y = h * POINTE.y;
  lueur(ctx, [0, y], h * POINTE.lueur, '255, 208, 110');
  ctx.fillStyle = '#ffdf85';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rayon = h * POINTE.rayon * (i % 2 ? 0.45 : 1);
    ctx.lineTo(Math.cos(angle) * rayon, y + Math.sin(angle) * rayon);
  }
  ctx.fill();
}

/** Dessine le sapin, pointe en haut, axe au milieu de la toile. */
export function dessinerSapin(toile) {
  const ctx = toile.getContext('2d');
  const h = toile.height;
  const tirage = hasard(2412);
  ctx.setTransform(1, 0, 0, 1, toile.width / 2, 0);
  ctx.fillStyle = '#4a2f1b';
  ctx.fillRect(-h * 0.028, h * 0.9, h * 0.056, h * 0.085);
  ctx.lineWidth = Math.max(1.5, h / 480);
  ctx.lineCap = 'round';
  // Du bas vers le haut : chaque étage recouvre le haut du précédent.
  for (let etage = ETAGES; etage >= 1; etage--) {
    const bas = h * (0.11 + (0.83 * etage) / ETAGES);
    const demiLargeur = h * 0.44 * (etage / ETAGES) ** 0.9;
    dessinerEtage(
      ctx,
      { haut: bas - h * (0.12 + 0.012 * etage), bas, demiLargeur, h, nombre: AIGUILLES * (etage + 1) },
      tirage,
    );
  }
  dessinerLumieres(ctx, h, tirage);
  dessinerEtoile(ctx, h);
}
