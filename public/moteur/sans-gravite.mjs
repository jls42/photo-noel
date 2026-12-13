// Un élément mal décrit par un thème ne doit pas empêcher la photo de partir : il est sauté, et signalé.

const signales = new Set(); // une fois suffit : le direct dessine cinquante fois par seconde

/** @param {CanvasRenderingContext2D} ctx son état est rendu intact, quoi qu'il arrive */
export function dessinerSansGravite(ctx, nom, dessiner) {
  ctx.save();
  try {
    dessiner();
  } catch (erreur) {
    if (!signales.has(nom)) reportError(new Error(`« ${nom} » n'a pas pu être dessiné : ${erreur.message}`));
    signales.add(nom);
  } finally {
    ctx.restore();
  }
}
