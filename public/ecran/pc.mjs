// Parler au programme, qui tourne sur ce même PC.

const DELAI = 5000;

export async function lire(chemin) {
  const reponse = await fetch(`/api/ecran/${chemin}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(DELAI),
  });
  return reponse.json();
}

/** Une action. L'en-tête maison prouve qu'elle vient bien de cette page. */
export async function agir(chemin, { method = 'POST', corps } = {}) {
  const reponse = await fetch(`/api/ecran/${chemin}`, {
    method,
    headers: { 'X-Photo-Noel': 'ecran' },
    body: corps && JSON.stringify(corps),
  });
  return reponse.json();
}

/** @param {Blob} image un PNG. @returns les réglages à jour */
export async function envoyerLogo(image) {
  const headers = { 'X-Photo-Noel': 'ecran', 'Content-Type': image.type };
  return (await fetch('/api/ecran/logo', { method: 'POST', headers, body: image })).json();
}

export const retirerLogo = () => agir('logo', { method: 'DELETE' });
