// Le disque vu de Windows : un antivirus ou une copie en cours tient parfois un fichier.

const VERROUS = new Set(['EPERM', 'EBUSY', 'EACCES']);

export const verrouille = (erreur) => VERROUS.has(erreur.code);

/** Recommence un peu plus tard tant que le fichier est tenu par un autre programme. */
export async function enInsistant(action, essais = 6) {
  for (let essai = 1; ; essai++) {
    try {
      return await action();
    } catch (erreur) {
      if (!verrouille(erreur) || essai >= essais) throw erreur;
      await new Promise((ok) => setTimeout(ok, 80 * essai));
    }
  }
}
