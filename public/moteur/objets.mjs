// Les décorations posées sur la photo : lutins, rennes, cadeaux. Chacune se déplace, s'agrandit et tourne, comme un
// autocollant. Une décoration : { image, x, y, taille, angle, miroir, derriere }, son centre et sa hauteur en pixels
// de la photo ; `derriere` la fait passer derrière les gens.

import { coteDuPersonnage, placer } from './decors/personnage.mjs';

const AU_SOL = 0.14; // du petit côté : au-dessus, une décoration ne gêne plus le petit mot

export const largeurDe = ({ image, taille }) => (taille * image.width) / image.height;

export function dessinerObjets(ctx, objets, marge) {
  for (const objet of objets) {
    const largeur = largeurDe(objet);
    ctx.save();
    ctx.translate(objet.x, objet.y + marge);
    ctx.rotate(objet.angle);
    if (objet.miroir) ctx.scale(-1, 1);
    ctx.drawImage(objet.image, -largeur / 2, -objet.taille / 2, largeur, objet.taille);
    ctx.restore();
  }
}

/** Celle que désigne ce point : la plus en avant, donc la dernière posée. @returns {object | null} */
export function objetTouche(objets, [x, y]) {
  const dessous = (objet) => {
    const [dx, dy] = [x - objet.x, y - objet.y];
    const [cos, sin] = [Math.cos(objet.angle), Math.sin(objet.angle)];
    const dansLargeur = Math.abs(dx * cos + dy * sin) < largeurDe(objet) / 2;
    return dansLargeur && Math.abs(dy * cos - dx * sin) < objet.taille / 2;
  };
  return objets.findLast(dessous) ?? null;
}

/**
 * Une décoration prête à poser : la première dans le coin où elle gêne le moins. Les suivantes alternent, un peu plus
 * loin, donc plus petites et plus hautes : elles ne cachent ni la première, ni le petit mot.
 * @param {{image: CanvasImageSource, regard?: string}} modele
 */
export function poserObjet(modele, { width: largeur, height: hauteur }, { poses, objets }) {
  const scene = { largeur, hauteur, petit: Math.min(largeur, hauteur), poses };
  const rang = objets.length;
  const cote = coteDuPersonnage(scene);
  const autre = cote === 'gauche' ? 'droite' : 'gauche';
  const { x, y, l, h, retourner } = placer(modele, { ...scene, cote: rang % 2 ? autre : cote });
  const recul = rang === 0 ? 1 : 0.8;
  const decale = Math.floor(rang / 2) * l * 0.6 * (x < largeur / 2 ? 1 : -1);
  return {
    ...modele,
    x: x + l / 2 + decale,
    y: y + h / 2 - (rang === 0 ? 0 : scene.petit * AU_SOL - (h * (1 - recul)) / 2),
    ...{ taille: h * recul, angle: 0, miroir: retourner },
  };
}

/** Largeur prise en bas, de ce côté, par les décorations posées au sol : le petit mot s'arrête avant elles. */
export function placeAuSol(objets, { largeur, hauteur, petit, cote, marge }) {
  const bords = objets
    .filter(({ y, taille }) => y + marge + taille / 2 > hauteur - petit * AU_SOL)
    .filter(({ x }) => (cote === 'gauche') === x < largeur / 2)
    .map((objet) => {
      const demi = largeurDe(objet) / 2;
      return cote === 'gauche' ? objet.x + demi : largeur - objet.x + demi;
    });
  return Math.max(0, ...bords);
}
