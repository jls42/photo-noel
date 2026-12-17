// Les adresses où un téléphone peut entrer, selon la voie choisie.

import { adressesTriees } from '../reseau.mjs';

/** Le nom public du tunnel quand il est ouvert, ou null. */
export const nomPublic = ({ voie, adresse }) => (voie === 'internet' && adresse) || null;

/** La meilleure porte en premier. Rien tant que la voie s'ouvre : un code trop tôt à l'écran ne mènerait nulle part. */
export async function trouverEntrees(actuelle, port) {
  const locale = ({ ip, carte }) => ({ base: `http://${ip}:${port}`, carte });
  if (actuelle.etat !== 'ouverte') return [];
  if (actuelle.voie === 'commun') return (await adressesTriees()).map(locale);
  if (actuelle.voie === 'internet') return [{ base: `https://${actuelle.adresse}`, carte: 'Internet' }];
  return [locale({ ip: actuelle.adresse, carte: 'Wi-Fi de ce PC' })];
}

/** Toutes les façons dont un téléphone déjà relié peut encore nous joindre, même après un changement de voie. */
export const adressesValables = async (actuelle) => [
  ...(await adressesTriees()).map(({ ip }) => ip),
  actuelle.adresse,
];
