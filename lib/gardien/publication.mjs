// Cloudflare donne l'adresse du tunnel aussitôt, mais ne la publie parfois que vingt minutes plus tard : c'est arrivé toute
// une soirée, en décembre 2026 (cloudflared, ticket 1835). Scanné avant, le QR code mène à une page introuvable, et le
// téléphone retient cette absence. On ne l'annonce donc qu'une fois publiée.

import dns from 'node:dns/promises';

const DOMAINE = 'trycloudflare.com';
const INTERVALLE = 3000;
const DELAI = { timeout: 3000, tries: 2 };

/** Celui qui fait foi, chez Cloudflare : il ne garde aucune absence en mémoire, contrairement à ceux d'une box. */
async function serveurDeNoms() {
  const [nom] = await dns.resolveNs(DOMAINE);
  const adresses = await dns.resolve4(nom);
  const serveur = new dns.Resolver(DELAI);
  serveur.setServers(adresses);
  return serveur;
}

/** Faux seulement si Cloudflare répond que ce nom n'existe pas. Un réseau qui bloque la question n'empêche rien. */
export async function estPubliee(adresse) {
  const serveur = await serveurDeNoms().catch(() => null);
  if (!serveur) return true;
  return serveur.resolve4(adresse).then(
    () => true,
    ({ code }) => code !== 'ENOTFOUND',
  );
}

/**
 * Retient « ouverte » jusqu'à ce que l'adresse existe pour tout le monde. Les autres nouvelles passent.
 * @param {(nouvelle: object) => void} dire
 * @param {() => boolean} enMarche faux dès qu'on est passé à une autre voie
 * @returns {(nouvelle: object) => void}
 */
export function attendreLaPublication(
  dire,
  enMarche,
  { verifier = estPubliee, intervalle = INTERVALLE } = {},
) {
  let publiee; // déjà vue : après une coupure, elle revient sans attendre
  let derniere;
  async function guetter(nouvelle, premiere) {
    const prete = await verifier(nouvelle.adresse);
    if (nouvelle !== derniere || !enMarche()) return; // coupée entre-temps, ou une autre voie choisie
    if (!prete) {
      if (premiere) dire({ etat: 'attente', raison: 'Publication' });
      setTimeout(() => guetter(nouvelle, false), intervalle);
      return;
    }
    publiee = nouvelle.adresse;
    dire(nouvelle);
  }
  return (nouvelle) => {
    derniere = nouvelle;
    if (nouvelle.etat !== 'ouverte' || nouvelle.adresse === publiee) dire(nouvelle);
    else void guetter(nouvelle, true);
  };
}
