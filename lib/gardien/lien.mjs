// Le fil entre le programme enfermé et son gardien.

/** @returns {{demander: (demande: object) => void, ecouter: (suite: (nouvelle: object) => void) => void} | null} */
export function lienAvecLeGardien() {
  if (!process.send) return null;
  // Sans gardien, plus de Wi-Fi ni de tunnel, et le port resterait pris : autant repartir ensemble.
  process.on('disconnect', () => process.exit(1));
  return {
    demander: (demande) => process.send(demande),
    ecouter: (suite) => process.on('message', suite),
  };
}
