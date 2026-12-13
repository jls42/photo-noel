// Un rangement dans le navigateur (IndexedDB), qui survit à un rechargement de la page.

const PATIENCE = 3000; // ms

/** Attend une demande. Un rangement muet ne doit rien retenir : au-delà de la patience, il est en échec. */
export const aboutir = (demande) =>
  new Promise((ok, echec) => {
    demande.onsuccess = () => ok(demande.result);
    demande.onerror = () => echec(demande.error);
    setTimeout(() => echec(new Error('le rangement ne répond pas')), PATIENCE);
  });

/**
 * @param {{base: string, rayon: string, cle: string}} nom `cle` est la propriété qui distingue les objets
 * @returns une fonction qui exécute une action sur le rayon, d'un seul tenant : aucun autre onglet ne peut
 *   s'intercaler entre ses étapes. `(r) => aboutir(r.put(objet))`, `(r) => aboutir(r.getAll())`…
 */
export const creerRayon =
  ({ base, rayon, cle }) =>
  async (action) => {
    const ouverture = indexedDB.open(base, 1);
    ouverture.onupgradeneeded = () => ouverture.result.createObjectStore(rayon, { keyPath: cle });
    const connexion = await aboutir(ouverture);
    try {
      return await action(connexion.transaction(rayon, 'readwrite').objectStore(rayon));
    } finally {
      connexion.close();
    }
  };
