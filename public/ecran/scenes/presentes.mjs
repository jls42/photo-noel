import { etat } from '../etat.mjs';

/** Une photo a pu être retirée pendant que la scène se préparait : elle n'y entre pas. */
export const presentes = (elements) =>
  elements.filter((element) => element && etat.photos.has(element.dataset.photo));
