/** Ce qu'un objet range sous cette clé, ou rien. Jamais ce dont il hérite, comme « constructor ». */
export const prendre = (objet, cle) =>
  objet && Object.hasOwn(objet, cle) ? Reflect.get(objet, cle) : undefined;
