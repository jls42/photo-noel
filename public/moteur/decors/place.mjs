// Où poser un personnage : dans le coin du bas où il gêne le moins, sans jamais cacher un visage.

const HAUT = (hauteur, petit) => Math.min(hauteur * 0.36, petit * 0.52);
const MENTON = 0.95; // sous les yeux, en largeurs de visage
const AU_BORD = 0.025; // du petit côté, entre ses pieds et le bas de la photo
const AU_MOINS = 0.5; // de sa hauteur ordinaire : plus petit, on ne le reconnaîtrait plus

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

/**
 * Sa hauteur. `grandeur` le montre plus grand que les autres, car une reine n'a pas la taille d'un lutin. Mais il
 * s'arrête sous le menton des gens, quitte à rapetisser.
 */
function hauteurDe({ image, grandeur = 1 }, { largeur, hauteur, petit, poses, cote }) {
  const ordinaire = HAUT(hauteur, petit);
  const emprise = (ordinaire * grandeur * image.width) / image.height;
  const dessus = poses.filter(
    ({ x, taille }) => (cote === 'gauche' ? x : largeur - x) < emprise + taille / 2,
  );
  const libre = Math.min(...dessus.map(({ y, taille }) => hauteur - petit * AU_BORD - y - taille * MENTON));
  return Math.max(ordinaire * AU_MOINS, Math.min(ordinaire * grandeur, libre));
}

/** Sa place dans le coin, tourné vers les gens : il ne regarde jamais dehors. */
export function placer(modele, scene) {
  const { image, regard = 'gauche' } = modele;
  const { largeur, hauteur, petit, cote, marque } = scene;
  // Un couple est large : avec un logo en face, il laisse de la place au petit mot.
  const permise = largeur * (marque?.logo ? 0.44 : 0.6);
  const l = Math.min(permise, (hauteurDe(modele, scene) * image.width) / image.height);
  const h = (l * image.height) / image.width;
  const marge = petit * 0.02;
  const x = cote === 'gauche' ? marge : largeur - marge - l;
  return { x, y: hauteur - h - petit * AU_BORD, l, h, retourner: regard === cote };
}
