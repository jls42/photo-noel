// Les langues du README, dans l'ordre où elles s'affichent, et la barre qui mène de l'une à l'autre.

export const LANGUES = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  de: 'Deutsch',
  it: 'Italiano',
  nl: 'Nederlands',
  sv: 'Svenska',
  pl: 'Polski',
  ro: 'Română',
  ar: 'العربية',
  hi: 'हिन्दी',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
};

export const DOSSIER = 'docs/langues';
export const fichierDe = (langue) => `README.${langue}.md`;

const DEBUT = '<!-- langues -->';
const FIN = '<!-- /langues -->';
const ANCIENNE = new RegExp(String.raw`${DEBUT}[^]*?${FIN}\n\n`);

/** @param {string | null} ici la langue de la page ; null pour le README français, à la racine */
function barre(ici) {
  const vers = (langue) => (ici ? fichierDe(langue) : `${DOSSIER}/${fichierDe(langue)}`);
  const francais = ici ? '[Français](../../README.md)' : '**Français**';
  const autres = Object.entries(LANGUES).map(([langue, nom]) =>
    langue === ici ? `**${nom}**` : `[${nom}](${vers(langue)})`,
  );
  const liens = [francais, ...autres].join(' · ');
  return `${DEBUT}\n\n<details>\n<summary>🌍 Langues · Languages</summary>\n\n${liens}\n\n</details>\n\n${FIN}\n\n`;
}

export const sansBarre = (texte) => texte.replace(ANCIENNE, '');

/** Le logo passe avant le titre : c'est le titre qu'il faut viser, et non le premier paragraphe. */
export const sousLeTitre = (texte, ajout) => texte.replace(/^# .+\n\n/m, (titre) => `${titre}${ajout}`);

/** Pose la barre juste sous le titre, à la place de l'ancienne. */
export const avecBarre = (texte, ici = null) => sousLeTitre(sansBarre(texte), barre(ici));
