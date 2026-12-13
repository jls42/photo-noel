// Petites phrases justes.

/** accorder(1, 'nouvelle') « 1 nouvelle », 3 « 3 nouvelles ». */
export const accorder = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;

/** compter(0, 'photo') « Aucune photo », 1 « Une photo », 3 « 3 photos ». Pour les mots féminins en -s. */
export function compter(nombre, mot) {
  if (nombre === 0) return `Aucune ${mot}`;
  return nombre === 1 ? `Une ${mot}` : accorder(nombre, mot);
}

/** Un guillemet ne reste pas seul d'un côté de la coupure, et une ligne ne commence ni par « : » ni par « ? ». */
export const insecable = (texte) => texte.replaceAll('« ', '«\u00a0').replaceAll(/ (?=[»:;!?])/g, '\u00a0');
