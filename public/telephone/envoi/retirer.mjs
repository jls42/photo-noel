// Effacer une photo du PC, qu'elle soit arrivée, en route ou encore en attente. Le PC la retrouve par sa
// clé d'envoi : le téléphone n'a pas besoin de savoir où elle en est.

import { demander, estPerimee } from '../pc.mjs';
import { noterRetrait } from './reserve.mjs';

/** @returns {Promise<boolean>} faux si le PC n'a pas répondu : la demande reste à refaire */
export async function confirmerRetrait(cle) {
  const reponse = await demander(`/envois/${cle}`, { method: 'DELETE' }).catch(() => null);
  // Ou bien la soirée entière a été effacée, cette photo comprise.
  const fait = Boolean(reponse?.ok) || (await estPerimee(reponse));
  if (fait) await noterRetrait(cle, false);
  return fait;
}
