// Charge le modèle qui sépare les personnes du reste de la photo. Il vient du PC : rien ne sort de la salle.

const MOTEUR = '/vendor/mediapipe';
const MODELE = '/vendor/modeles/personnes.tflite';

let chargement = null;

async function charger() {
  const { FilesetResolver, ImageSegmenter } = await import('../../vendor/mediapipe/vision_bundle.mjs');
  const fichiers = await FilesetResolver.forVisionTasks(`${MOTEUR}/wasm`);
  return ImageSegmenter.createFromOptions(fichiers, {
    baseOptions: { modelAssetPath: MODELE, delegate: 'CPU' },
    runningMode: 'IMAGE',
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
}

/** Une seule fois pour toute la page. Un échec n'est pas retenu : on pourra réessayer. */
export function chargerDecoupeur() {
  chargement ??= charger().catch((error) => {
    chargement = null;
    throw error;
  });
  return chargement;
}

/** Rend sa mémoire au téléphone. Le modèle, resté en cache, revient à la photo suivante. */
export function fermerDecoupeur() {
  chargement?.then(
    (decoupeur) => decoupeur.close(),
    () => null,
  );
  chargement = null;
}

/** Met le modèle en cache pendant que la personne cadre, sans occuper la mémoire. */
export const prechaufferDecoupeur = () =>
  chargement
    ? undefined
    : fetch(MODELE).then(
        (reponse) => reponse.arrayBuffer(),
        () => null,
      );
