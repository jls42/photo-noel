// Ce que les téléphones proposent : les images du style voulu, sauf ce que le PC a écarté.
//
// Deux familles d'images ne se mélangent que si on le demande : « vrai », qui ressemble à des photos, et « dessin ». Un
// thème ou un fond qui ne dit pas son style est de toutes les fêtes.
//
// Chaque thème et chaque fond dit de quelles fêtes il est : seuls ceux de la fête choisie partent d'ici.
//
// Le père Noël peut faire peur à quelqu'un. Coupé d'une case sur le PC, il ne part plus d'ici : aucun téléphone ne reçoit
// les thèmes et les fonds où il apparaît, marqués `pereNoel`. Partout ailleurs, il n'y en a aucune trace.
//
// De même, les personnages et les fonds marqués `humain` montrent quelqu'un, lutin ou fée compris, en vrai ou en dessin :
// tout le monde n'en veut pas sur ses photos. Et ceux marqués `alcool`, un verre ou une bouteille.
//
// Une image où l'on lit une année porte cette `annee` : elle s'efface d'elle-même quand on en fête une autre.

import crypto from 'node:crypto';

import { anneeSouhaitee, estDe } from '../../public/commun/fetes.mjs';
import { cleDeLaTenue, cleDuFond, cleDuPersonnage } from './cles.mjs';

/** @param {{tenue: (cle: string) => boolean, personnage: (image: object) => boolean}} garde */
function alleger(theme, garde) {
  const reste = (cle) => garde.personnage(theme.images[cle]);
  const tenues = Object.entries(theme.tenues).filter(([nom]) => garde.tenue(cleDeLaTenue(theme, nom)));
  const devant = (theme.decor.devant ?? []).map((element) => {
    if (element.element !== 'personnage') return element;
    return { ...element, images: element.images.filter(reste) };
  });
  // Son visage ne doit pas rester sur le bouton du thème.
  const icone = theme.icone && reste(theme.icone) ? theme.icone : undefined;
  return { ...theme, icone, tenues: Object.fromEntries(tenues), decor: { ...theme.decor, devant } };
}

/** Le catalogue, sans ce qui est écarté. Un thème vidé de ses tenues reste : ses personnages servent encore. */
export function proposer({ themes, fonds }, reglages, date = new Date()) {
  const { fete, sansPereNoel, sansHumains, sansAlcool, style, ecartes } = reglages;
  const refuses = new Set(ecartes);
  const garde = (cle) => !refuses.has(cle);
  const genante = ({ humain, alcool }) => (sansHumains && humain) || (sansAlcool && alcool);
  const passee = ({ annee }) => annee !== undefined && annee !== anneeSouhaitee(date);
  const personnage = (image) => garde(cleDuPersonnage(image)) && !genante(image) && !passee(image);
  const duStyle = (element) => style === 'tout' || [undefined, style].includes(element.style);
  const refuse = (element) => (sansPereNoel && element.pereNoel) || genante(element);
  const deLaFete = estDe(fete);
  const permis = (element) => deLaFete(element) && duStyle(element) && !refuse(element);
  return {
    themes: themes.filter(permis).map((theme) => alleger(theme, { tenue: garde, personnage })),
    fonds: fonds.filter((fond) => permis(fond) && garde(cleDuFond(fond))),
  };
}

/** Change avec l'offre : les téléphones déjà reliés savent alors la relire. */
export const empreinte = ({ fete, sansPereNoel, sansHumains, sansAlcool, style, ecartes }) =>
  crypto
    .createHash('sha256')
    .update(JSON.stringify([fete, sansPereNoel, sansHumains, sansAlcool, style, ecartes]))
    .digest('hex')
    .slice(0, 12);
