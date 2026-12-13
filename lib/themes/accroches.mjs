// Ce que chaque façon de porter un accessoire réclame. Sans cela, la photo ne pourrait pas être dessinée.

const BORDS = ['gauche', 'droite'];

/** pose -> points d'accroche attendus sur l'image, et mesure attendue dans le calque */
export const EXIGENCES = {
  tete: { points: BORDS, mesure: 'largeur' },
  yeux: { points: BORDS, mesure: 'largeur' },
  cou: { points: BORDS, mesure: 'largeur' },
  bouche: { points: ['bouche', ...BORDS], mesure: 'largeur' },
  nez: { points: ['attache'], mesure: 'largeur' },
  oreilles: { points: ['attache'], mesure: 'hauteur' },
  pendants: { points: ['attache'], mesure: 'hauteur' },
  joues: { points: [] },
  'nez-rouge': { points: [] },
};

const estPoint = (valeur) => Array.isArray(valeur) && valeur.length === 2 && valeur.every(Number.isFinite);

/** @returns {string[]} ce qui manque à un calque pour être porté */
export function defautsDuCalque(calque, images) {
  const { pose, image } = calque;
  if (!Object.hasOwn(EXIGENCES, pose)) return [`pose « ${pose} » inconnue`];
  const { points, mesure } = EXIGENCES[pose];
  const mesuree = mesure === undefined || Number(calque[mesure]) > 0;
  const manquants = points.filter((point) => !estPoint(images[image]?.[point]));
  return [
    ...manquants.map((point) => `image « ${image} » : point « ${point} » manquant pour « ${pose} »`),
    ...(mesuree ? [] : [`pose « ${pose} » : « ${mesure} » manquante`]),
  ];
}
