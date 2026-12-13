// Met d'accord la mémoire de cette page et la réserve du téléphone, qu'un autre onglet a pu changer.

/** Ce qui est parti ou a été retiré ailleurs quitte les listes d'ici. */
function oterLesAbsentes({ enAttente, recus, retraits }, aEnvoyer) {
  for (const { cle, gardee } of enAttente.values()) {
    if (retraits.has(cle) || (gardee && !aEnvoyer.has(cle))) enAttente.delete(cle);
  }
  for (const cle of retraits) recus.delete(cle);
}

/**
 * @param envois les listes de la page : { enAttente, recus, retraits }
 * @param {object[]} traces ce que garde la réserve : photos à envoyer, et retraits demandés
 */
export function fusionner(envois, traces) {
  const { enAttente, retraits } = envois;
  const aEnvoyer = new Map();
  for (const trace of traces) {
    if (trace.aRetirer) retraits.add(trace.cle);
    else aEnvoyer.set(trace.cle, trace);
  }
  oterLesAbsentes(envois, aEnvoyer);
  for (const [cle, trace] of aEnvoyer) {
    if (enAttente.has(cle) || retraits.has(cle)) continue;
    enAttente.set(cle, { ...trace, gardee: true, adresse: URL.createObjectURL(trace.image) });
  }
}
