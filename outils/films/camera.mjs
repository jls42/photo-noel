// Filme une page : Chrome envoie chaque image qui change, avec son heure.

import fs from 'node:fs/promises';
import path from 'node:path';

const QUALITE = 92;

/** Les images d'une page, datées en secondes. */
export class Camera {
  images = [];

  /** @param {import('playwright-core').Page} page @param {string} dossier où ranger les images */
  static async braquer(page, dossier) {
    const camera = new Camera();
    camera.dossier = dossier;
    await fs.mkdir(dossier, { recursive: true });
    camera.lien = await page.context().newCDPSession(page);
    camera.lien.on('Page.screencastFrame', (image) => camera.#ranger(image));
    return camera;
  }

  #ranger({ data, metadata, sessionId }) {
    const fichier = path.join(this.dossier, `${String(this.images.length).padStart(5, '0')}.jpg`);
    this.images.push({ fichier, heure: metadata.timestamp, ecrite: fs.writeFile(fichier, data, 'base64') });
    this.lien.send('Page.screencastFrameAck', { sessionId }).catch(() => null);
  }

  tourner() {
    return this.lien.send('Page.startScreencast', { format: 'jpeg', quality: QUALITE });
  }

  async couper() {
    await this.lien.send('Page.stopScreencast');
    await Promise.all(this.images.map(({ ecrite }) => ecrite));
  }

  /** Ne garde que cet élément de la page, agrandi à toute l'image. @param {string} cible sélecteur */
  async viser(page, cible) {
    const { x, y, width, height } = await page.locator(cible).boundingBox();
    const entiere = page.viewportSize();
    const part = (valeur) => `${valeur * 100}%`;
    this.morceau = {
      left: part(-x / width),
      top: part(-y / height),
      width: part(entiere.width / width),
      height: part(entiere.height / height),
    };
  }

  /** L'image que l'on voyait à cette heure. */
  a(heure) {
    return (this.images.findLast((image) => image.heure <= heure) ?? this.images[0])?.fichier;
  }
}
