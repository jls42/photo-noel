// Pourquoi une voie ne s'est pas ouverte, dit simplement, avec quoi faire à la place.

const SANS_WIFI =
  'Ce PC n’a pas pu créer de Wi-Fi : sa carte n’en est sans doute pas capable, ou elle est coupée.';
const TELEPHONE = 'Utilise le partage de connexion du téléphone.';

const BORNE = {
  RadioNotAvailable: 'Le Wi-Fi de ce PC est coupé. Rallume-le, puis réessaie.',
  ResourceInUse: 'Le Wi-Fi de ce PC est déjà pris par un autre point d’accès. Coupe-le, puis réessaie.',
  Coupee: 'Le Wi-Fi de ce PC s’est coupé. Choisis-le de nouveau pour le rouvrir.',
  Muette: 'Le Wi-Fi de ce PC n’a pas répondu. Réessaie, ou choisis une autre façon de relier le téléphone.',
};

const TUNNEL = {
  ENOENT: 'Il manque l’outil « cloudflared » à côté du programme.',
  Limite: 'Cloudflare refuse pour le moment : trop d’ouvertures en peu de temps. Attends quelques minutes.',
};
const SANS_INTERNET =
  'Le passage par Internet ne s’ouvre pas : ce PC n’a pas Internet, ou le réseau le bloque.';
const NOUVEL_ESSAI = {
  borne: 'Le Wi-Fi de ce PC s’est coupé. Il se rouvre…',
  internet:
    'Internet ne répond pas. Le programme réessaie ; en attendant, choisis une autre façon de relier.',
};

export const SANS_ACCORD = 'Windows n’a pas eu ton accord. Réessaie, ou choisis « Par Internet ».';

/** Tout va bien, il faut seulement attendre. */
const PATIENCE = {
  Publication:
    'Le passage est ouvert, mais Cloudflare n’a pas encore publié son adresse. Certains jours, cela prend 5 à 20 minutes : le code s’affichera tout seul. Pressé ? Choisis une autre façon de relier.',
};

/** @returns {string} une phrase pour la personne qui anime */
export function pourquoi(voie, raison, { encore = false } = {}) {
  if (encore) return PATIENCE[raison] ?? NOUVEL_ESSAI[voie];
  if (voie === 'borne') return BORNE[raison] ?? `${SANS_WIFI} ${TELEPHONE}`;
  return TUNNEL[raison] ?? SANS_INTERNET;
}
