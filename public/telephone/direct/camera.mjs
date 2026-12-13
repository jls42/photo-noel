// La caméra du téléphone. N'existe que sur la page sécurisée : Chrome l'exige.

import { $ } from '../../commun/dom.mjs';

const BLOQUEE = "L'appareil photo est bloqué pour cette page. Utilise « Prendre la photo ».";
const EN_PANNE = "La caméra ne s'ouvre pas en direct. Utilise « Prendre la photo ».";

export const cameraPossible = () => Boolean(navigator.mediaDevices?.getUserMedia);

/**
 * L'ouverture prend parfois une seconde : entre-temps, la personne a pu fermer ou retourner la caméra.
 * @param {() => boolean} voulue redit si on attend toujours celle-ci
 * @returns {Promise<{video: HTMLVideoElement, fermer: () => void} | null>} null si elle arrive trop tard
 */
export async function ouvrirCamera(arriere, voulue) {
  const video = $('video');
  const flux = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: arriere ? 'environment' : 'user',
      width: { ideal: 1920 },
      height: { ideal: 1080 },
    },
  });
  const fermer = () => {
    for (const piste of flux.getTracks()) piste.stop();
    if (video.srcObject === flux) video.srcObject = null;
  };
  if (!voulue()) {
    fermer();
    return null;
  }
  video.srcObject = flux;
  // Sans attendre : la boucle patiente jusqu'à la première image, et on peut refermer à tout moment.
  video.play().catch(() => null);
  return { video, fermer };
}

export const expliquerRefus = ({ name }) => (name === 'NotAllowedError' ? BLOQUEE : EN_PANNE);

/** Copie l'image courante. En miroir, on se voit comme on en a l'habitude. */
export function copierImage(video, toile, { miroir }) {
  const ctx = toile.getContext('2d');
  ctx.save();
  if (miroir) {
    ctx.translate(toile.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, toile.width, toile.height);
  ctx.restore();
}
