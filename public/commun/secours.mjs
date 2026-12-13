// Le filet de sécurité de chaque page. Il se charge en premier et ne dépend d'aucun autre fichier.
//
// Une page, c'est plusieurs dizaines de petits fichiers. Qu'un seul se perde en route, sur un Wi-Fi qui hésite ou
// pendant que le PC ouvre le sien, et plus rien ne répond. La page se recharge alors d'elle-même, dès que le PC est là.

const ESSAIS_MAX = 6;
const PATIENCE = 30_000; // au-delà, elle ne finira pas de se charger toute seule
const CLE = 'trombine-rechargements';
const STYLE = {
  position: 'fixed',
  zIndex: 99,
  inset: 'auto 0 0',
  margin: 0,
  padding: '1em',
  background: '#f0bd5b',
  color: '#2b1a00',
  font: '600 1rem system-ui, sans-serif',
  textAlign: 'center',
};

let prete = false;
let enCours = false;

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

const lePCRepond = () =>
  fetch('/sante', { cache: 'no-store', signal: AbortSignal.timeout(4000) }).then(
    ({ ok }) => ok,
    () => false,
  );

const attendreLePC = async () => (await lePCRepond()) || pause(1500).then(attendreLePC);

/** Écrit sans compter sur la feuille de style, qui manque peut-être aussi. */
function prevenir(texte) {
  const annonce = document.createElement('p');
  annonce.setAttribute('role', 'status');
  Object.assign(annonce.style, STYLE);
  annonce.textContent = texte;
  document.body.append(annonce);
}

async function recharger() {
  if (prete || enCours) return;
  enCours = true;
  const essai = Number(sessionStorage.getItem(CLE)) + 1;
  if (essai > ESSAIS_MAX) {
    sessionStorage.removeItem(CLE);
    prevenir('La page ne se charge pas. Vérifie le Wi-Fi, puis recharge-la.');
    return;
  }
  prevenir('La page se recharge…');
  await pause(essai * 700);
  await attendreLePC();
  sessionStorage.setItem(CLE, String(essai));
  location.reload();
}

// Un fichier manquant se signale sur la balise qui l'a demandé, et ne remonte pas : il faut l'attraper au passage.
// Une image qui manque n'empêche rien : seuls comptent les programmes et les feuilles de style.
addEventListener('error', ({ target }) => ['SCRIPT', 'LINK'].includes(target.tagName) && recharger(), true);
const garde = setTimeout(recharger, PATIENCE);

/** Chaque page envoie cet événement quand elle est prête à servir. */
addEventListener('page-prete', () => {
  prete = true;
  clearTimeout(garde);
  sessionStorage.removeItem(CLE);
});
