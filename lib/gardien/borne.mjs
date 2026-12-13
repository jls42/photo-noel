// La borne : le Wi-Fi que ce PC crée lui-même, sans box ni Internet.
//
// Chaque système a son script. Tous parlent de la même façon, une nouvelle par ligne : « ouverte 192.168.137.1 »,
// « arrivee 2 », « depart 1 », « echec <raison> ». Tous s'arrêtent quand on ferme leur entrée.

import path from 'node:path';

const SCRIPTS = {
  win32: ['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'borne.ps1'],
  linux: ['bash', 'borne.sh'],
};

const NOM = /^[\x20-\x7e]{1,32}$/;
const CLE = /^[\x21-\x7e]{8,63}$/;

/** Sans le contrôle du type, une valeur absente passerait pour le mot « undefined ». */
const convient = (modele, texte) => typeof texte === 'string' && modele.test(texte);

/** @returns {object | null} la nouvelle contenue dans une ligne du script */
export function lireBorne(ligne) {
  const espace = `${ligne} `.indexOf(' ');
  const [etat, detail] = [ligne.slice(0, espace), ligne.slice(espace + 1)];
  if (etat === 'ouverte') return { etat, adresse: detail };
  // Le script de Windows attend encore quand le Wi-Fi a renoncé : il faut l'arrêter.
  return etat === 'echec' ? { raison: detail, finie: true } : null;
}

/**
 * @param {object} demande
 * @param {string} demande.outils dossier du programme, où se trouve « borne »
 * @param {string} demande.nom celui du Wi-Fi à créer
 * @param {string} demande.cle son mot de passe
 * @returns {object | null} null si ce système n'a pas de script, ou si le nom ou le mot de passe ne conviennent pas
 */
export function recetteDeLaBorne({ outils, nom, cle }) {
  const [programme, ...parametres] = SCRIPTS[process.platform] ?? [];
  if (!programme || !convient(NOM, nom) || !convient(CLE, cle)) return null;
  const script = path.join(outils, 'borne', parametres.pop());
  return {
    programme,
    parametres: [...parametres, script],
    env: { BORNE_NOM: nom, BORNE_CLE: cle },
    lecteur: () => lireBorne,
    pauses: [2000, 5000, 15_000],
    patience: 30_000,
    raison: 'Muette',
  };
}
