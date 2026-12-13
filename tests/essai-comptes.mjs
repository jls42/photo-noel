// Un singe qui tient les comptes. Il photographie, envoie, retire et valide au hasard, pendant que le Wi-Fi coupe,
// que la page se recharge et que le PC redémarre. À la fin tout est rétabli, et le PC doit contenir exactement ce
// qu'on lui a demandé :
//
//   - chaque photo validée, une seule fois, sauf si elle a été retirée ;
//   - celle qu'on voyait en touchant « Envoyer », et pas une autre ;
//   - à l'écran, aucune photo d'invité sans un accord donné après l'avoir vue.
//
//   node tests/essai-comptes.mjs <dossier de sortie> [gestes] [graine] [principal|invite]
//
// Une minute environ par défaut ; mille gestes en prennent dix. Une graine rejoue les mêmes tirages, mais pas à la même milliseconde : si un compte est faux, lire la trace.

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { hasard } from '../public/commun/hasard.mjs';
import { Comptes } from './comptes.mjs';
import { Atelier } from './couleurs.mjs';
import { Parcours } from './parcours.mjs';
import { SoireeAgitee } from './soiree-agitee.mjs';

const USAGE = 'essai-comptes.mjs <dossier de sortie> [gestes] [graine] [principal|invite]';
const [sortie, gestes = '80', graine = String(Date.now() % 100_000), role = 'principal'] =
  process.argv.slice(2);
// Sans ce contrôle, des arguments dans le désordre joueraient zéro geste, et tout serait juste.
assert.ok(
  sortie && Number(gestes) > 0 && Number(graine) >= 0 && ['principal', 'invite'].includes(role),
  USAGE,
);
const tirage = hasard(Number(graine));
const validation = role === 'principal' || tirage() < 0.5; // chez un invité, les deux réglages sont essayés
const partie = `graine ${graine}, téléphone ${role}${validation ? '' : ', sans validation'}`;
console.log(partie);

const parcours = await Parcours.ouvrir({ sortie });
const { soiree } = parcours;
const atelier = await Atelier.ouvrir(parcours.navigateur);
const comptes = new Comptes();
const soir = new SoireeAgitee({ parcours, atelier, comptes, tirage, role });

/** Une image à la fois : une longue partie en laisse des centaines. */
async function lireLePC() {
  const photos = [];
  for (const dossier of ['photos', 'attente']) {
    for (const nom of await fs.readdir(path.join(soiree.dossier, dossier))) {
      const image = await fs.readFile(path.join(soiree.dossier, dossier, nom));
      const numero = await atelier.reconnaitre(image);
      // Gardée à côté de la trace : sans elle, impossible de dire si la photo est abîmée ou seulement mal lue.
      if (numero === null) await fs.writeFile(path.join(parcours.sortie, `meconnaissable-${nom}`), image);
      photos.push({ numero, aLEcran: dossier === 'photos' });
      soir.noter(`sur le PC, ${dossier} : photo ${numero}`);
    }
  }
  return photos;
}

async function jouer() {
  for (const [cle, valeur] of Object.entries({ invites: true, souvenir: true, validation })) {
    await soiree.regler(cle, valeur);
  }
  await soir.ouvrir();
  const juste = () => comptes.fautes.length + parcours.erreurs.length === 0;
  for (let i = 0; i < Number(gestes) && juste(); i++) await soir.avancer();
  if (!juste()) return; // la trace s'arrête là où tout a basculé : c'est ce qu'il faut lire
  await soir.calmer();
  const { validees } = comptes.bilan;
  if (validees < gestes / 25)
    comptes.signaler(`${validees} photos validées : l'essai n'a presque rien essayé`);
  comptes.verifier(await lireLePC(), { accordExige: role === 'invite' && validation });
}

await jouer().catch((error) => comptes.signaler(error.stack));
const fautes = [...comptes.fautes, ...new Set(parcours.erreurs)];
if (fautes.length > 0) {
  const trace = path.join(parcours.sortie, `comptes-${role}-${graine}.txt`);
  await fs.writeFile(trace, [partie, ...soir.trace, '', ...fautes, ''].join('\n'));
  console.log(`COMPTES FAUX\n  ${fautes.join('\n  ')}\ntrace : ${trace}`);
  process.exitCode = 1;
} else {
  const { validees, retirees, invitees, decidees } = comptes.bilan;
  console.log(
    `bon : ${gestes} gestes, ${validees} photos validées dont ${retirees} retirées, ${invitees} photos d'invités dont ${decidees} décidées`,
  );
}
parcours.erreurs = []; // déjà dites
await parcours.finir();
