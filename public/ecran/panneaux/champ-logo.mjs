// Le réglage du logo : on choisit une image sur le PC, on la voit comme elle sera, on peut la retirer.

import { creer } from '../../commun/dom.mjs';

import { envoyerLogo, retirerLogo } from '../pc.mjs';
import { mettreEnCartouche } from './cartouche.mjs';

/** @param {string | null} marque celle du logo en place ; `suite` reçoit les réglages à jour */
export function champLogo(marque, suite) {
  const apercu = creer('img', { alt: '', className: 'apercu' });
  const choisir = creer('input', { type: 'file', accept: 'image/*', hidden: true });
  const bouton = creer('button', { type: 'button' });
  const retirer = creer('button', { type: 'button', textContent: 'Retirer' });
  const montrer = ({ logo }) => {
    apercu.hidden = retirer.hidden = !logo;
    bouton.textContent = logo ? 'Changer' : 'Choisir une image';
    if (logo) apercu.src = `/api/ecran/logo?v=${logo}`;
  };
  const noter = (valeurs) => {
    montrer(valeurs);
    suite(valeurs);
  };
  bouton.addEventListener('click', () => choisir.click());
  retirer.addEventListener('click', async () => noter(await retirerLogo()));
  choisir.addEventListener('change', async () => {
    const image = await mettreEnCartouche(choisir.files[0]).catch(() => null);
    if (image) noter(await envoyerLogo(image));
    else bouton.textContent = 'Image illisible : une autre ?';
    choisir.value = ''; // la même image, corrigée entre-temps, doit pouvoir être choisie de nouveau
  });
  montrer({ logo: marque });
  return creer('div', { className: 'choix-logo' }, apercu, bouton, retirer, choisir);
}
