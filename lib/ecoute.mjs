// Qui peut joindre le programme : tout le réseau, ou ce PC seulement.

/** Un envoi commencé et jamais fini rend sa place. Large : une photo par un mauvais réseau mobile prend du temps. */
const DELAI_D_ENVOI = 120_000;
const CE_PC = ['127.0.0.1', '::1'];
const PARTOUT = [undefined];

/**
 * Sans l'accord du pare-feu, écouter le réseau ferait surgir une alerte de Windows, et un « Annuler » nous bloquerait pour de
 * bon. Le passage par Internet, lui, vient de ce PC : il n'a besoin de rien d'autre.
 */
export const adressesDEcoute = ({ ouvert }) => (ouvert ? PARTOUT : CE_PC);

function ouvrir(serveur, port, hote) {
  serveur.requestTimeout = DELAI_D_ENVOI;
  return new Promise((resoudre, rejeter) => {
    serveur.once('error', rejeter);
    serveur.listen(port, hote, () => {
      serveur.off('error', rejeter);
      resoudre(serveur.address().port);
    });
  });
}

/**
 * @param {() => import('node:net').Server} creer un serveur neuf pour chaque adresse
 * @returns {Promise<number>} le port
 */
export async function ecouter(creer, port, [premiere, ...autres]) {
  const ouvert = await ouvrir(creer(), port, premiere);
  // Un PC peut ne pas avoir d'IPv6 : la première adresse suffit alors.
  for (const hote of autres) await ouvrir(creer(), ouvert, hote).catch(() => null);
  return ouvert;
}
