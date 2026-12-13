// Ce que les téléphones proposent : les images du style voulu, sauf ce que le PC a écarté.
//
// Deux familles d'images ne se mélangent que si on le demande : « vrai », qui ressemble à des photos, et « dessin ». Un
// thème ou un fond qui ne dit pas son style est de toutes les fêtes.
//
// Le père Noël peut faire peur à quelqu'un. Coupé d'une case sur le PC, il ne part plus d'ici : aucun téléphone ne reçoit
// les thèmes et les fonds où il apparaît, marqués `pereNoel`. Partout ailleurs, il n'y en a aucune trace.

import crypto from 'node:crypto';

import { cleDeLaTenue, cleDuFond, cleDuPersonnage } from './cles.mjs';

function alleger(theme, garde) {
  const tenues = Object.entries(theme.tenues).filter(([nom]) => garde(cleDeLaTenue(theme, nom)));
  const devant = (theme.decor.devant ?? []).map((element) => {
    if (element.element !== 'personnage') return element;
    return { ...element, images: element.images.filter((cle) => garde(cleDuPersonnage(theme.images[cle]))) };
  });
  return { ...theme, tenues: Object.fromEntries(tenues), decor: { ...theme.decor, devant } };
}

/** Le catalogue, sans ce qui est écarté. Un thème vidé de ses tenues reste : ses personnages servent encore. */
export function proposer({ themes, fonds }, { sansPereNoel, style, ecartes }) {
  const refuses = new Set(ecartes);
  const garde = (cle) => !refuses.has(cle);
  const duStyle = (element) => style === 'tout' || [undefined, style].includes(element.style);
  const permis = (element) => duStyle(element) && !(sansPereNoel && element.pereNoel);
  return {
    themes: themes.filter(permis).map((theme) => alleger(theme, garde)),
    fonds: fonds.filter((fond) => permis(fond) && garde(cleDuFond(fond))),
  };
}

/** Change avec l'offre : les téléphones déjà reliés savent alors la relire. */
export const empreinte = ({ sansPereNoel, style, ecartes }) =>
  crypto
    .createHash('sha256')
    .update(JSON.stringify([sansPereNoel, style, ecartes]))
    .digest('hex')
    .slice(0, 12);
