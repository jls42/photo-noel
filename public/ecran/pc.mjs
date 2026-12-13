// Parler au programme, qui tourne sur ce même PC.

const DELAI = 5000;
const ENTETE = { 'X-Trombine': 'ecran' }; // prouve qu'une action vient bien de cette page

async function demander({ chemin, ...options }) {
  const reponse = await fetch(`/api/ecran/${chemin}`, options);
  return reponse.json();
}

export const lire = (chemin) => demander({ chemin, cache: 'no-store', signal: AbortSignal.timeout(DELAI) });

export const agir = (chemin, { method = 'POST', corps } = {}) =>
  demander({ chemin, method, headers: ENTETE, body: corps && JSON.stringify(corps) });

/** @param {Blob} image un PNG. @returns les réglages à jour */
export const envoyerLogo = (image) =>
  demander({
    chemin: 'logo',
    method: 'POST',
    headers: { ...ENTETE, 'Content-Type': image.type },
    body: image,
  });

export const retirerLogo = () => agir('logo', { method: 'DELETE' });
