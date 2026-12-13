// Ce que le téléphone retient d'une photo à l'autre, même si Android ferme la page entre-temps : « Sans fond ».

const CLE = 'trombine-sans-fond';
const ADRESSE = 'sansfond'; // la page du direct est à une autre adresse, et ne voit pas ce que celle-ci a retenu

/** Un navigateur qui refuse de retenir n'empêche rien : le choix tient tant que la page est ouverte. */
export function retenir(sansFond) {
  try {
    localStorage.setItem(CLE, String(sansFond));
  } catch {
    // navigation privée, ou plus de place
  }
}

/** À joindre à l'adresse de la page du direct. */
export const pourLeDirect = (sansFond) => `&${ADRESSE}=${sansFond}`;

/** Ce que l'adresse demande passe avant, une seule fois : le choix fait ensuite sur cette page reste le bon. */
function suivreLAdresse() {
  const adresse = new URL(location.href);
  const demande = adresse.searchParams.get(ADRESSE);
  if (demande === null) return;
  retenir(demande === 'true');
  adresse.searchParams.delete(ADRESSE);
  history.replaceState(history.state, '', adresse);
}

/** @returns {boolean} vrai si la dernière photo était voulue sans fond */
export function retrouver() {
  suivreLAdresse();
  try {
    return localStorage.getItem(CLE) === 'true';
  } catch {
    return false;
  }
}
