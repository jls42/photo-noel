// Les trois façons de relier les téléphones, et ce qu'on en dit à la personne qui installe.

// En plein écran, la barre de Windows est cachée : ce raccourci montre les Wi-Fi par-dessus.
const OU_EST_LE_WIFI = /Windows/.test(navigator.userAgent) ? ' Les Wi-Fi sont sous Windows + A.' : '';

export const SE_PREPARE = 'Le QR code se prépare…';
const SCANNER = "Scanne ce code avec l'appareil photo. S'il pose une question : « Autoriser ».";

const TEXTES = {
  commun: {
    bouton: 'Le même Wi-Fi',
    etapes: [
      `Relie ce PC et le téléphone au même Wi-Fi. Il n'y en a pas ? Active le partage de connexion du téléphone, et connecte ce PC dessus.${OU_EST_LE_WIFI}`,
      SCANNER,
    ],
    attente: {
      titre: 'Il manque un réseau',
      texte: "Ce PC n'est relié à aucun réseau. Connecte-le à un Wi-Fi, ou choisis « Le Wi-Fi de ce PC ».",
    },
  },
  borne: {
    bouton: 'Le Wi-Fi de ce PC',
    etapes: [
      // Sans réponse, un OnePlus quitte le réseau, et un Pixel y reste mais passe par la 4G : la page ne s'ouvre pas.
      "Scanne le code 1 pour rejoindre le Wi-Fi de ce PC. S'il demande d'y rester sans Internet, parfois dans une notification : « Oui » ou « Continuer ».",
      // Sans la 4G, il ne reste que ce Wi-Fi : essayé aussi sans répondre à la question.
      "Scanne le code 2. S'il pose une question : « Autoriser ». Rien ne s'ouvre ? Coupe les données mobiles du téléphone, et recommence.",
    ],
    attente: { titre: SE_PREPARE, texte: 'Ce PC ouvre son Wi-Fi. Quelques secondes.' },
  },
  internet: {
    bouton: 'Par Internet',
    etapes: ['Ce PC doit avoir Internet. Le téléphone, lui, peut rester en 4G.', SCANNER],
    attente: {
      titre: SE_PREPARE,
      texte: 'Ce PC ouvre un passage par Internet. Dix secondes en général, parfois une minute.',
    },
    coupee: {
      titre: 'Internet est coupé',
      texte: 'Tout repartira à la même adresse, dès son retour.',
    },
    note: 'Les photos passent alors par un service extérieur, Cloudflare. À dire aux personnes photographiées.',
  },
};

export const VOIES = new Map(Object.entries(TEXTES));
