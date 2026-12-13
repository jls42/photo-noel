// Le petit mot et le logo de la soirée, choisis sur le PC. Ils peuvent changer en cours de route.

import { changer, ecouter, etat } from './etat.mjs';
import { adresseDuLogo, signaler } from './pc.mjs';

let logoVoulu = null; // le dernier annoncé : une image en retard ne remplace pas la suivante

async function chargerLogo(version) {
  if (!version) return null;
  const image = new Image();
  image.src = adresseDuLogo(version);
  await image.decode();
  return image;
}

/** @returns {Promise<boolean>} faux si un autre logo a été annoncé entre-temps */
async function changerDeLogo(logo) {
  logoVoulu = logo;
  const image = await chargerLogo(logo).catch(() => signaler('logo non chargé'));
  if (logoVoulu !== logo) return false;
  if (logo && !image) logoVoulu = null; // à redemander au prochain signe du PC
  changer({ marque: { ...etat.marque, logo: image ?? null } });
  return true;
}

async function actualiser() {
  const { message, logo } = etat.pc.marque ?? {};
  if (message === etat.marque.message && logo === logoVoulu) return;
  if (logo !== logoVoulu && !(await changerDeLogo(logo))) return;
  changer({ marque: { ...etat.marque, message } }, 'scene');
}

export const brancherMarque = () => ecouter('liaison', actualiser);
