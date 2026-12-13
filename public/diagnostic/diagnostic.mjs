// Contrôle tout ce dont la page des photos a besoin, et l'écrit dans le journal du PC.

import { parPaquets } from '../commun/paquets.mjs';
import { chargerDetecteur } from '../moteur/visages/detecteur.mjs';
import { detecter } from '../moteur/visages/trouver.mjs';

const API = `/api${location.pathname.replace(/\/diagnostic\/?$/, '')}`;
const $ = (id) => document.getElementById(id);

const noter = (texte) =>
  fetch(`${API}/journal`, { method: 'POST', body: `diagnostic : ${texte}` }).catch(() => null);

function afficher(titre, detail, bon = true) {
  const ligne = document.createElement('li');
  ligne.classList.toggle('mauvais', !bon);
  const nom = document.createElement('strong');
  nom.textContent = titre;
  const texte = document.createElement('span');
  texte.textContent = detail;
  ligne.append(nom, texte);
  $('controles').append(ligne);
  void noter(`${bon ? 'bon' : 'MAUVAIS'} · ${titre} · ${detail}`);
}

async function controler(titre, action) {
  try {
    const { detail, bon } = await action();
    afficher(titre, detail, bon);
  } catch (error) {
    afficher(titre, `${error.name} : ${error.message}`, false);
  }
}

const chrono = async (action) => {
  const debut = performance.now();
  const resultat = await action();
  return [Math.round(performance.now() - debut), resultat];
};

await controler('Liaison avec le PC', async () => {
  const mesurer = async () => (await chrono(() => fetch(`${API}/etat`, { cache: 'no-store' })))[0];
  const temps = await parPaquets([1, 2, 3, 4, 5], mesurer, 1);
  temps.sort((a, b) => a - b);
  const [, , ordinaire, , pire] = temps;
  return { detail: `réponse en ${ordinaire} ms (au pire ${pire} ms)`, bon: ordinaire < 500 };
});

await controler('Vitesse du Wi-Fi', async () => {
  const [ms, octets] = await chrono(async () => {
    const reponse = await fetch(`/vendor/modeles/visages.tflite?${performance.now()}`, { cache: 'no-store' });
    return (await reponse.arrayBuffer()).byteLength;
  });
  const debit = (octets * 8) / 1000 / ms;
  return { detail: `${debit.toFixed(1)} Mbit/s`, bon: debit > 4 };
});

await controler('Détection des visages', async () => {
  const [chargement, detecteur] = await chrono(chargerDetecteur);
  // Le lutin du décor a un vrai visage : il sert de mire.
  const image = new Image();
  image.src = '/images/lutin.webp';
  await image.decode();
  const toile = Object.assign(document.createElement('canvas'), { width: 1440, height: 1920 });
  const ctx = toile.getContext('2d');
  ctx.fillStyle = '#8a9a8f';
  ctx.fillRect(0, 0, toile.width, toile.height);
  ctx.drawImage(image, 0, 0, 482, 400, 120, 200, 1200, 996);
  const [premiere, visages] = await chrono(() => detecter(detecteur, toile));
  const [suivante] = await chrono(() => detecter(detecteur, toile));
  return {
    detail: `${visages.length} visage sur 1, chargée en ${chargement} ms, puis ${premiere} et ${suivante} ms par photo`,
    bon: visages.length === 1,
  };
});

const direct = Boolean(navigator.mediaDevices?.getUserMedia);
afficher(
  'Page sécurisée',
  isSecureContext ? 'oui : la caméra en direct est possible' : 'non : normal pour le mode photo simple',
);
afficher(
  'Téléphone',
  `${navigator.userAgent} · écran ${screen.width}×${screen.height} · ${navigator.hardwareConcurrency} cœurs`,
);
$('essai-direct').hidden = !direct;

$('essai-appareil').addEventListener('change', () =>
  controler('Appareil photo', async () => {
    const [fichier] = $('essai-appareil').files;
    const image = new Image();
    image.src = URL.createObjectURL(fichier);
    const [ms] = await chrono(() => image.decode());
    URL.revokeObjectURL(image.src);
    const taille = (fichier.size / 1048576).toFixed(1);
    return {
      detail: `${image.naturalWidth}×${image.naturalHeight}, ${taille} Mo, ${fichier.type}, lue en ${ms} ms`,
      bon: true,
    };
  }),
);

$('essai-direct').addEventListener('click', () =>
  controler('Caméra en direct', async () => {
    const flux = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
    });
    const [piste] = flux.getVideoTracks();
    const { width, height, frameRate } = piste.getSettings();
    piste.stop();
    return { detail: `${width}×${height} à ${Math.round(frameRate)} images par seconde`, bon: true };
  }),
);

dispatchEvent(new Event('page-prete')); // voir commun/secours.mjs
