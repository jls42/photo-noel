// Parler au PC. Le code secret est dans l'adresse de la page, ouverte par le QR code.

const BASE = `/api${location.pathname.replace(/\/$/, '')}`;

/** Par le tunnel, la page vient d'une adresse publique, sans numéro de port. Sinon, tout se passe en Wi-Fi. */
export const parInternet = location.protocol === 'https:' && location.port === '';

/** Comme fetch, vers le PC, avec une attente limitée : le Wi-Fi peut avoir coupé. */
export const demander = (chemin, { delai = 8000, ...options } = {}) =>
  fetch(BASE + chemin, { cache: 'no-store', signal: AbortSignal.timeout(delai), ...options });

export const adresseDuLogo = (version) => `${BASE}/logo?v=${version}`;

/** Vrai si le PC a oublié ce code : « Tout effacer » est passé, il ne reste rien de la soirée. */
export const estPerimee = async (reponse) =>
  reponse?.status === 403 && Boolean((await reponse.json().catch(() => null))?.perime);

/** Écrit dans le journal du PC : c'est là qu'on cherche quand quelque chose coince. */
export function signaler(message) {
  demander('/journal', { method: 'POST', body: String(message).slice(0, 1500) }).catch(() => null);
}

export function signalerErreurs() {
  addEventListener('error', ({ message, filename, lineno }) =>
    signaler(`erreur ${message} (${filename?.split('/').pop()}:${lineno})`),
  );
  addEventListener('unhandledrejection', ({ reason }) => signaler(`erreur ${reason?.stack ?? reason}`));
}
