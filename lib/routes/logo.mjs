// Le logo : choisi sur l'écran du PC, lu par les téléphones pour le poser sur les photos.

import { lireCorps } from '../http/corps.mjs';
import { introuvable } from '../http/erreurs.mjs';
import { repondre, repondreJSON } from '../http/reponses.mjs';
import { LOGO_MAX } from '../reglages/logo.mjs';
import { action } from './action.mjs';

export async function montrerLogo({ res, logo }) {
  const image = await logo.lire();
  if (!image) throw introuvable();
  // Son adresse change avec lui : elle peut donc être gardée sans crainte.
  repondre(res, 200, image, { 'Content-Type': 'image/png', 'Cache-Control': 'private, max-age=86400' });
}

async function changer({ req, res, logo, reglages, journal }) {
  const marque = await logo.remplacer(await lireCorps(req, LOGO_MAX));
  await reglages.modifier('logo', marque);
  journal('logo changé');
  repondreJSON(res, 200, reglages.valeurs);
}

async function retirer({ res, logo, reglages, journal }) {
  await reglages.modifier('logo', null);
  await logo.retirer();
  journal('logo retiré');
  repondreJSON(res, 200, reglages.valeurs);
}

export const ROUTES_LOGO = [
  ['GET', /^\/api\/ecran\/logo$/, montrerLogo],
  ['POST', /^\/api\/ecran\/logo$/, action(changer)],
  ['DELETE', /^\/api\/ecran\/logo$/, action(retirer)],
];
