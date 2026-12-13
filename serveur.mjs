// Photo de Noël : le PC reçoit les photos du téléphone et les montre en diaporama.
//
//   node serveur.mjs [--dossier <chemin>] [--port 8420]
//
// Le programme n'appelle jamais Internet, et interdit aux pages de le faire. Lancé par gardien.mjs, il est enfermé :
// il n'a accès qu'à ses fichiers. Lancé seul, il marche aussi, mais sans le Wi-Fi du PC ni le tunnel.

import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { creerApplication } from './lib/application.mjs';
import { creerJournal, ouvrirPorts, resister } from './lib/demarrage.mjs';
import { lienAvecLeGardien } from './lib/gardien/lien.mjs';
import { PORT, lirePort } from './lib/ports.mjs';

const FINI = 3; // ce code dit à windows/lancer.cmd de ne pas relancer le programme
const ICI = import.meta.dirname;

const { values } = parseArgs({
  options: {
    dossier: { type: 'string', default: path.join(ICI, 'donnees') },
    port: { type: 'string', default: String(PORT) },
    voie: { type: 'string' }, // donnée par le gardien quand il relance le programme : celle qui est encore ouverte
  },
});
const dossier = path.resolve(values.dossier);
await fs.mkdir(dossier, { recursive: true });
const journal = creerJournal(dossier);

async function demarrer() {
  const gardien = lienAvecLeGardien();
  const quitter = () => process.exit(FINI);
  const application = await creerApplication({ dossier, journal, quitter, gardien });
  gardien?.ecouter((nouvelle) => application.voies.recevoir(nouvelle));
  await ouvrirPorts(application, { dossier, port: lirePort(values.port) });
  await application.reglages.garder();
  resister(journal);
  application.comprimer().catch((erreur) => journal(`compression impossible : ${erreur.message}`));
  // Le code secret ne va pas dans le journal : seule l'adresse du PC aide au dépannage.
  const { url, carte } = await application.liaison.adresse();
  const reseau = url ? `${new URL(url).host} (${carte})` : 'absent';
  const { themes, fonds } = application.catalogue;
  const contenu = `${themes.length} thème(s), ${fonds.length} fond(s)`;
  journal(`prêt : écran http://localhost:${application.ports.http}/ecran, réseau ${reseau}, ${contenu}`);
  application.voies.reprendre(values.voie);
}

try {
  await demarrer();
} catch (erreur) {
  const dejaLance = erreur.code === 'EADDRINUSE';
  journal(
    dejaLance
      ? `le programme tourne déjà, ou un autre programme occupe le port ${erreur.port}`
      : `démarrage impossible : ${erreur.stack}`,
  );
  process.exit(dejaLance ? FINI : 1);
}
