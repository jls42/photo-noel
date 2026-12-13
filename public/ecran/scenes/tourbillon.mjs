// La neige de la boule : on vient de la secouer, elle tourbillonne, se calme, puis tombe doucement.
// Repère : le centre du verre en zéro, son bord à une distance de 1.

import { auHasard } from '../../commun/hasard.mjs';

const FLOCONS = 170;
const CALME = 2.4; // secondes : le temps que le tourbillon perde les deux tiers de sa force
const BORD = 0.97;
const SOL = 0.8;

const entre = (bas, haut) => bas + auHasard() * (haut - bas);

function nouveauFlocon() {
  const angle = entre(0, Math.PI * 2);
  const distance = Math.sqrt(auHasard()) * BORD;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rayon: entre(0.004, 0.015),
    phase: entre(0, 7),
  };
}

function avancer(flocon, age, secondes) {
  const force = Math.exp(-age / CALME);
  const { x, y, rayon, phase } = flocon;
  const derive = Math.sin(age * 0.9 + phase) * 0.05;
  flocon.x += secondes * (force * (-y * 1.9 + Math.sin(phase * 9) * 0.5) + derive);
  flocon.y += secondes * (force * (x * 1.9 - 0.35) + (1 - force) * (0.05 + rayon * 7));
  const distance = Math.hypot(flocon.x, flocon.y);
  if (distance > BORD) {
    // Il rebondit sur le verre, plus ou moins loin : sans cela, les flocons s'aligneraient au bord.
    const retour = (BORD / distance) * entre(0.82, 1);
    flocon.x *= retour;
    flocon.y *= retour;
  }
  // Arrivé en bas, il repart d'en haut : la neige tombe tant que la boule est à l'écran.
  if (flocon.y > SOL) Object.assign(flocon, { x: entre(-0.5, 0.5), y: -0.84 });
}

export class Tourbillon {
  #flocons = Array.from({ length: FLOCONS }, nouveauFlocon);
  #age = 0;

  avancer(secondes) {
    this.#age += secondes;
    for (const flocon of this.#flocons) avancer(flocon, this.#age, secondes);
  }

  dessiner(ctx) {
    const demi = ctx.canvas.width / 2;
    ctx.clearRect(0, 0, demi * 2, demi * 2);
    for (const { x, y, rayon } of this.#flocons) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + rayon * 30})`;
      ctx.beginPath();
      ctx.arc(demi * (1 + x), demi * (1 + y), Math.max(1, demi * rayon), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
