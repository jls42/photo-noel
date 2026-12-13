// Permet de tester sous Node les modules des pages : « /commun/… » y désigne le dossier public.

import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PUBLIC = path.join(import.meta.dirname, '..', 'public');

registerHooks({
  resolve(adresse, contexte, suivant) {
    if (!/^\/(?:commun|moteur|ecran|telephone|vendor)\//.test(adresse)) return suivant(adresse, contexte);
    return { url: pathToFileURL(path.join(PUBLIC, adresse)).href, shortCircuit: true };
  },
});
