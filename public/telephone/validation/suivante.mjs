// Va chercher la prochaine photo d'invité à regarder.

import { $ } from '../../commun/dom.mjs';
import { compter } from '../../commun/texte.mjs';

import { demander } from '../pc.mjs';

const ILLISIBLE = 'Cette photo est abîmée : tu peux la refuser.';

/** @returns {Promise<{photo: object, adresse: string | null} | null>} la plus ancienne en attente */
export async function chercherSuivante() {
  const photos = await (await demander('/attente')).json();
  if (photos.length === 0) return null;
  const [photo] = photos;
  const reponse = await demander(`/attente/${photo.id}`);
  if (!reponse.ok) throw new Error('photo indisponible');
  const essai = new Image();
  essai.src = URL.createObjectURL(await reponse.blob());
  const lisible = await essai.decode().then(
    () => true,
    () => false, // elle ne doit pas bloquer les suivantes
  );
  $('validation-reste').textContent = lisible ? `${compter(photos.length, 'photo')} à regarder` : ILLISIBLE;
  return { photo, adresse: lisible ? essai.src : null };
}
