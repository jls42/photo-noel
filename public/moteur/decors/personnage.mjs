// Le personnage du thème, dans un coin du bas.

import { placer } from './place.mjs';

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
