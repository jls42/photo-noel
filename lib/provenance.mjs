// D'où vient une demande : de l'écran de ce PC, d'un téléphone du Wi-Fi, ou d'Internet par le tunnel.

const ICI = '127.0.0.1';
const BOUCLAGE = new Set([ICI, '::1', `::ffff:${ICI}`]);
const NOMS_DU_PC = new Set(['localhost', ICI, '[::1]']);

/** Le nom ou l'adresse que le navigateur a demandés, sans le port. */
export const nomDemande = (req) => (req.headers.host ?? '').replace(/:\d+$/, '');

/** Un relais, comme celui du tunnel, se reconnaît à ce qu'il ajoute à chaque demande. */
const RELAIS = ['cf-connecting-ip', 'cf-ray', 'x-forwarded-for', 'x-forwarded-host', 'forwarded'];
const relayee = (req) => RELAIS.some((entete) => entete in req.headers);

/**
 * Vrai seulement pour le navigateur de ce PC. Le contrôle de `Host` écarte un site web
 * piégé qui ferait pointer son propre nom vers 127.0.0.1. Et ce qui arrive par le tunnel vient d'Internet, même
 * si c'est un programme de ce PC qui nous le remet.
 */
export const vientDeCePC = (req) =>
  BOUCLAGE.has(req.socket.remoteAddress) && NOMS_DU_PC.has(nomDemande(req)) && !relayee(req);

/** Un en-tête maison : un autre site ne peut pas l'ajouter, donc pas déclencher une action à distance. */
export const actionVolontaire = (req) => req.headers['x-trombine'] === 'ecran';
