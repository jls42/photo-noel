// Une demande d'un téléphone : son code dit qui il est, et ce qu'il peut demander.

import { rediriger } from './http/reponses.mjs';
import { trouverRoute } from './http/routeur.mjs';
import { refusPour } from './roles.mjs';
import { PAGES_TELEPHONE, ROUTES_TELEPHONE } from './routes/telephone.mjs';

/** Un invité exclu peut toujours retirer ses photos : il a pu changer d'avis entre-temps. */
const OUVERT_A_TOUS = '/envois/';

/** Découpe « /t/CODE/suite » et « /api/t/CODE/suite ». Rend null pour toute autre adresse. */
export function demandeTelephone(chemin) {
  const api = chemin.startsWith('/api/t/');
  if (!api && !chemin.startsWith('/t/')) return null;
  const [code, ...suite] = chemin.slice(api ? 7 : 3).split('/');
  return { api, code, suite: suite.length > 0 ? `/${suite.join('/')}` : null };
}

const toujoursPermis = (role, { api, suite }) => role && api && suite?.startsWith(OUVERT_A_TOUS);

function noterVisite({ req, liaison, journal }) {
  if (!liaison.telephoneVu) journal('téléphone connecté');
  liaison.noterVisite(req);
}

export function servirTelephone(demande, adresse) {
  const { api, code, suite } = adresse;
  const { req, res, reglages } = demande;
  const role = reglages.role(code);
  const refus = refusPour(role);
  if (refus && !toujoursPermis(role, adresse)) throw refus;
  if (suite === null) return rediriger(res, `/t/${code}/`);
  if (api) noterVisite(demande);
  const { action, parametres } = trouverRoute(api ? ROUTES_TELEPHONE : PAGES_TELEPHONE, req.method, suite);
  return action({ ...demande, code, role, parametres });
}
