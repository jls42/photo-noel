// Ce que les scènes ont en commun : choisir dans une rangée, devant la caméra ou en coulisses.

import { personnes } from './album-photos.mjs';
import { toucher } from './doigt.mjs';

const choix = (page, rangee, nom) => page.locator(`#rangee-${rangee} .choix`, { hasText: nom }).first();

export const onglet = (page, nom) => toucher(page, `#onglet-${nom}`, 450);

/** Devant la caméra. @param {string} rangee @param {string[]} noms les boutons à toucher, l'un après l'autre */
export async function essayer(page, rangee, noms, attente) {
  for (const nom of noms) await toucher(page, choix(page, rangee, nom), attente);
}

/** Sans que le doigt ni l'onglet se voient. */
export async function choisir(page, rangee, noms, attente = 300) {
  for (const nom of noms) {
    await choix(page, rangee, nom).evaluate((bouton) => bouton.click());
    await page.waitForTimeout(attente);
  }
}

/**
 * La photo est déjà prise et habillée quand le film commence.
 * @param {string} nom @param {{fond: string, accessoires?: string[], decorations?: string[]}} tenue
 */
export async function preparer({ parcours, page }, nom, { fond, accessoires = [], decorations = [] }) {
  await parcours.photographier(page, personnes(nom));
  await parcours.voyager(page);
  await choisir(page, 'accessoires', ['Rien', ...accessoires]);
  await choisir(page, 'decorations', ['Aucune', ...decorations]);
  await choisir(page, 'fonds', [fond], 1500);
}
