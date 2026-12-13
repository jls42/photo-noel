// Le personnage du thème, dans un coin du bas.

const HAUT = (hauteur, petit) => Math.min(hauteur * 0.36, petit * 0.52);

/** Nombre de visages que le personnage gênerait de ce côté. */
function gene(aGauche, { largeur, hauteur, petit, poses }) {
  const place = HAUT(hauteur, petit);
  return poses.reduce((total, { x, y, taille }) => {
    const distance = aGauche ? x : largeur - x;
    const recouvre = distance < place * 0.6 + taille && y > hauteur - place - taille;
    // À gêne égale, le côté dont les visages sont le plus loin l'emporte.
    return total + (recouvre ? 1 : 0) - distance * 1e-6;
  }, 0);
}

/** Le côté où il cache le moins de monde. À droite si personne n'est là pour en décider. */
export const coteDuPersonnage = (scene) =>
  scene.poses.length > 0 && gene(true, scene) < gene(false, scene) ? 'gauche' : 'droite';

/** Sa place dans le coin, tourné vers les gens : il ne regarde jamais dehors. */
export function placer({ image, regard = 'gauche' }, { largeur, hauteur, petit, cote, marque }) {
  // Un couple est large : avec un logo en face, il laisse de la place au petit mot.
  const permise = largeur * (marque?.logo ? 0.44 : 0.6);
  const l = Math.min(permise, (HAUT(hauteur, petit) * image.width) / image.height);
  const h = (l * image.height) / image.width;
  const marge = petit * 0.02;
  const x = cote === 'gauche' ? marge : largeur - marge - l;
  return { x, y: hauteur - h - petit * 0.025, l, h, retourner: regard === cote };
}

/** Un personnage du thème, différent d'une photo à l'autre. Posé comme décoration, il est dessiné plus tard. */
export function personnage(ctx, { images: noms }, scene) {
  const { images, hasard, objets } = scene;
  if (objets) return;
  const choisi = images.get(noms[Math.floor(hasard() * noms.length)]);
  if (!choisi) return;
  const { x, y, l, h, retourner } = placer(choisi, scene);
  scene.placeDuPersonnage = l + scene.petit * 0.04; // le message, dessiné ensuite, s'arrête avant
  ctx.save();
  ctx.translate(x, y);
  if (retourner) {
    ctx.translate(l, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(choisi.image, 0, 0, l, h);
  ctx.restore();
}
