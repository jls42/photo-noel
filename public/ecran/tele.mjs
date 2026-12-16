// « Sur une télé » : Chrome et Edge savent envoyer une page vers un Chromecast, une télé compatible ou un second écran.
//
// Le navigateur ouvre alors une seconde fois cette page, avec « #tele », et n'en envoie que l'image : tout reste servi par
// ce PC. Voir tele-recue.mjs pour cette seconde page.

import { annoncer } from './annonce.mjs';
import { ecouter } from './etat.mjs';
import { regie } from './regie.mjs';
import { MARQUE } from './tele-recue.mjs';

const SOUCIS = new Map([
  ['NotFoundError', 'Aucune télé trouvée. Elle doit être allumée, et sur le même Wi-Fi que ce PC.'],
  ['NotAllowedError', ''], // la fenêtre a été refermée sans choisir
  ['AbortError', ''],
]);
const SANS_OUTIL = 'Ce navigateur ne sait pas envoyer sur une télé. Sous Windows, essaie Windows + K.';

let liaison = null;

const envoyer = (plan) => {
  if (plan && liaison?.state === 'connected') liaison.send(JSON.stringify(plan));
};

function suivre(ouverte) {
  liaison = ouverte;
  const lacher = () => {
    if (liaison === ouverte) liaison = null;
  };
  ouverte.addEventListener('connect', () => envoyer(regie.plan));
  ouverte.addEventListener('close', lacher);
  ouverte.addEventListener('terminate', lacher);
  envoyer(regie.plan);
}

/** Envoie l'écran sur une télé, choisie dans la fenêtre du navigateur. Déjà envoyé : l'arrête. */
export async function basculerTele() {
  if (liaison) {
    liaison.terminate();
    annoncer('La télé est libérée.');
    return;
  }
  if (!('PresentationRequest' in globalThis)) return annoncer(SANS_OUTIL);
  try {
    suivre(await new PresentationRequest([`${location.origin}/ecran${MARQUE}`]).start());
    annoncer('Les photos passent aussi sur la télé.');
  } catch ({ name }) {
    const souci = SOUCIS.get(name) ?? 'La télé n’a pas répondu. Réessaie dans un instant.';
    if (souci) annoncer(souci);
  }
}

/** Tout ce qui passe à l'écran du PC passe aussi sur la télé. */
export const brancherTele = () => ecouter('plan', envoyer);
