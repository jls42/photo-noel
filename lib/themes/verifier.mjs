// Contrôle d'un thème avant de le proposer : un dossier mal rempli ne doit pas gâcher la soirée.

import { defautsDuCalque } from './accroches.mjs';
import { defautsDeLElement } from './decor.mjs';
import { defautDuFichier } from './fichiers.mjs';

const estObjet = (valeur) => valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);

const elementsDe = ({ derriere = [], devant = [] }) => [...derriere, ...devant];

/** Les images citées par le thème, ses tenues et son décor : toutes doivent être déclarées. */
function imagesCitees({ icone, tenues = {}, decor = {} }) {
  const calques = Object.values(tenues).flatMap((tenue) => tenue.calques ?? []);
  const elements = elementsDe(decor);
  const icones = Object.values(tenues).map((tenue) => tenue.icone);
  const citees = [...calques, ...elements].flatMap(({ image, images }) => [image, ...(images ?? [])]);
  return [...new Set([icone, ...citees, ...icones])].filter(Boolean);
}

/** Les rubriques obligatoires, chacune avec le contrôle qui dit si elle est remplie. */
const RUBRIQUES = {
  nom: (valeur) => typeof valeur === 'string' && valeur.trim() !== '',
  images: estObjet,
  tenues: (valeur) => estObjet(valeur) && Object.keys(valeur).length > 0,
  decor: estObjet,
};

/** @returns {string[]} les défauts trouvés, vide si le thème est bon */
export function defautsDuTheme(theme, fichiers) {
  if (!estObjet(theme)) return ['theme.json illisible'];
  const manquantes = Object.entries(RUBRIQUES).filter(([nom, remplie]) => !remplie(theme[nom]));
  if (manquantes.length > 0) return manquantes.map(([nom]) => `« ${nom} » manque ou est mal rempli`);
  const inconnues = imagesCitees(theme).filter((cle) => !Object.hasOwn(theme.images, cle));
  if (inconnues.length > 0) return inconnues.map((cle) => `image « ${cle} » utilisée mais pas déclarée`);
  const calques = Object.values(theme.tenues).flatMap((tenue) => tenue.calques ?? []);
  return [
    ...Object.entries(theme.images).map((image) => defautDuFichier(image, fichiers)),
    ...calques.flatMap((calque) => defautsDuCalque(calque, theme.images)),
    ...elementsDe(theme.decor).flatMap(defautsDeLElement),
  ].filter(Boolean);
}
