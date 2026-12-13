// Les dimensions d'un JPEG, lues dans son en-tête. Une image de quelques Ko peut en annoncer de gigantesques : le
// téléphone qui l'ouvrirait pour la valider y laisserait toute sa mémoire.

const REMPLISSAGE = 0xff;
const DEBUT_DES_PIXELS = 0xda;
/** Ceux-là n'ont pas de longueur, et n'ont rien à faire dans un en-tête. */
const INATTENDU = (type) => type <= 0x01 || (type >= 0xd0 && type <= 0xd9);
/** Les segments « SOF » portent les dimensions. C4, C8 et CC se glissent parmi eux, mais disent autre chose. */
const EST_CADRE = (type) => type >= 0xc0 && type <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(type);

/** Le segment qui commence là, comme un navigateur le lirait. @returns null s'il n'y en a pas de correct */
function lireSegment(tampon, ici) {
  if (tampon[ici] !== REMPLISSAGE) return null;
  let marqueur = ici + 1;
  while (tampon[marqueur] === REMPLISSAGE) marqueur += 1; // permis devant un marqueur, en nombre quelconque
  if (marqueur + 3 > tampon.length || INATTENDU(tampon[marqueur])) return null;
  const longueur = tampon.readUInt16BE(marqueur + 1);
  const suite = marqueur + 1 + longueur;
  return longueur < 2 || suite > tampon.length
    ? null
    : { type: tampon[marqueur], contenu: marqueur + 3, suite };
}

/**
 * Au moindre doute, l'image est refusée : il suffirait que le navigateur comprenne autrement que nous pour que ce
 * contrôle ne serve à rien.
 * @returns {{largeur: number, hauteur: number} | null}
 */
export function dimensionsDuJpeg(tampon) {
  let trouvees = null;
  let segment = lireSegment(tampon, 2);
  while (segment && segment.type !== DEBUT_DES_PIXELS) {
    if (EST_CADRE(segment.type)) {
      const { contenu, suite } = segment;
      if (trouvees || suite - contenu < 6) return null;
      trouvees = { hauteur: tampon.readUInt16BE(contenu + 1), largeur: tampon.readUInt16BE(contenu + 3) };
    }
    segment = lireSegment(tampon, segment.suite);
  }
  return segment ? trouvees : null;
}
