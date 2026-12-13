// Dirige chaque demande : l'écran (ce PC seulement), le téléphone (avec son code), ou un simple fichier.

import { Refus, introuvable } from './http/erreurs.mjs';
import { rediriger, repondre } from './http/reponses.mjs';
import { trouverRoute } from './http/routeur.mjs';
import { vientDeCePC } from './provenance.mjs';
import { refusPour } from './roles.mjs';
import { ROUTES_ECRAN } from './routes/ecran.mjs';
import { PAGES_TELEPHONE, ROUTES_TELEPHONE } from './routes/telephone.mjs';

const POUR_ECRAN = /^\/(?:$|ecran$|api\/ecran\/|photos\/)/;
/** Un invité exclu peut toujours retirer ses photos : il a pu changer d'avis entre-temps. */
const OUVERT_A_TOUS = /^\/envois\//;

function cheminDemande(req) {
  try {
    return decodeURIComponent(new URL(req.url, 'http://pc').pathname);
  } catch {
    throw new Refus(400, 'Adresse illisible.');
  }
}

/** Découpe « /t/CODE/suite » et « /api/t/CODE/suite ». Rend null pour toute autre adresse. */
function demandeTelephone(chemin) {
  const api = chemin.startsWith('/api/t/');
  if (!api && !chemin.startsWith('/t/')) return null;
  const [code, ...suite] = chemin.slice(api ? 7 : 3).split('/');
  return { api, code, suite: suite.length > 0 ? `/${suite.join('/')}` : null };
}

function servirTelephone(demande, { api, code, suite }) {
  const { req, res, reglages, liaison, journal } = demande;
  const role = reglages.role(code);
  const refus = refusPour(role);
  if (refus && !(role && api && OUVERT_A_TOUS.test(suite))) throw refus;
  if (suite === null) return rediriger(res, `/t/${code}/`);
  if (api && !liaison.telephoneVu) journal('téléphone connecté');
  if (api) liaison.noterVisite(req);
  const { action, parametres } = trouverRoute(api ? ROUTES_TELEPHONE : PAGES_TELEPHONE, req.method, suite);
  return action({ ...demande, code, role, parametres });
}

export async function aiguiller(demande) {
  const { req, res, pages, themesPublics } = demande;
  const chemin = cheminDemande(req);
  if (chemin === '/sante') return repondre(res, 200, 'photo-noel');
  if (POUR_ECRAN.test(chemin)) {
    if (!vientDeCePC(req)) throw new Refus(403, 'Scanne le QR code affiché sur l’écran du PC.');
    if (chemin === '/') return rediriger(res, '/ecran');
    const { action, parametres } = trouverRoute(ROUTES_ECRAN, req.method, chemin);
    return action({ ...demande, parametres });
  }
  const telephone = demandeTelephone(chemin);
  if (telephone) return servirTelephone(demande, telephone);
  if (req.method !== 'GET') throw introuvable();
  if (chemin.startsWith('/themes/')) return themesPublics.servir(req, res, chemin.slice(8));
  return pages.servir(req, res, chemin.slice(1));
}
