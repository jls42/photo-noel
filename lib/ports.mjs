// Les deux portes du programme : la page, et la page sécurisée pour la caméra en direct. Le pare-feu de Windows
// ouvre celles d'origine : voir windows/installation.ps1.

export const PORT = 8420;

export const portSecurise = (port) => port + 1;

/** Le port demandé au lancement : voir lancement.mjs. */
export const lirePort = (texte) => {
  const port = Number(texte);
  if (!Number.isInteger(port) || port < 1 || port > 65534) throw new Error(`port refusé : ${texte}`);
  return port;
};
