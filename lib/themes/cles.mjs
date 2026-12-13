// Le nom de chaque élément que l'on peut écarter : « fond/pole-nord », « tenue/banquise/bonnet », « personnage/ours ».

export const cleDuFond = ({ id }) => `fond/${id}`;
export const cleDeLaTenue = (theme, nom) => `tenue/${theme.id}/${nom}`;
/** Un même dessin sert parfois à plusieurs thèmes : son fichier porte alors le même nom partout. */
export const cleDuPersonnage = ({ fichier }) => `personnage/${fichier.replace(/\.webp$/, '')}`;
