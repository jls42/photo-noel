// Le petit mot en bas de la photo : sur une ligne tant qu'il reste lisible, sur deux sinon.

export const police = (taille) => `${taille}px "Carter One", "Trebuchet MS", sans-serif`;

/** Coupe à l'espace qui donne les deux lignes les plus proches l'une de l'autre. */
function couper(texte) {
  const mots = texte.split(' ');
  const coupures = mots.slice(1).map((_, i) => [mots.slice(0, i + 1).join(' '), mots.slice(i + 1).join(' ')]);
  const ecart = ([haut, bas]) => Math.abs(haut.length - bas.length);
  return coupures.sort((un, deux) => ecart(un) - ecart(deux))[0] ?? [texte];
}

/** Trop long, le mot passe sur deux lignes, puis rapetisse, plutôt que de toucher le personnage. */
export function composerMot(ctx, texte, { place, taille }) {
  const ajuster = (lignes, base) => {
    ctx.font = police(base);
    const largeur = Math.max(1, ...lignes.map((ligne) => ctx.measureText(ligne).width));
    return { lignes, corps: base * Math.min(1, place / largeur) };
  };
  const seule = ajuster([texte], taille);
  return seule.corps > taille * 0.72 ? seule : ajuster(couper(texte), taille * 0.72);
}

/** Un texte sombre veut un liseré clair, et inversement. Couleur attendue : « #rrggbb ». */
function lisere(couleur) {
  const [rouge, vert, bleu] = [1, 3, 5].map((ici) => Number.parseInt(couleur.slice(ici, ici + 2), 16));
  return 0.3 * rouge + 0.59 * vert + 0.11 * bleu > 140 ? 'rgb(30 8 20 / 0.6)' : 'rgb(255 255 255 / 0.85)';
}

/** Écrit avec un fin liseré : là où le mot dépasse de la neige, il reste lisible sur un vêtement ou un mur. */
export function ecrire(ctx, ligne, [x, y], { couleur, corps }) {
  Object.assign(ctx, { lineJoin: 'round', lineWidth: corps * 0.16, strokeStyle: lisere(couleur) });
  ctx.strokeText(ligne, x, y);
  ctx.fillStyle = couleur;
  ctx.fillText(ligne, x, y);
}
