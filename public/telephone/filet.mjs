// Les erreurs que personne n'a attrapées, celles d'un appel qu'on n'attend pas comprises, vont au journal du PC.

import { signaler } from './pc.mjs';

export function signalerErreurs() {
  addEventListener('error', ({ message, filename, lineno }) =>
    signaler(`erreur ${message} (${filename?.split('/').pop()}:${lineno})`),
  );
  addEventListener('unhandledrejection', ({ reason }) => signaler(`erreur ${reason?.stack ?? reason}`));
}
