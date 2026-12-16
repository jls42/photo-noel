// Ce que fait un doigt sur le téléphone, et ce que sa réserve garde : commun aux essais de pannes.

/** Le PC ne reçoit plus les photos. Le reste passe encore. */
export const couper = (page) => page.route('**/api/t/**/photos', (route) => route.abort());
export const retablir = (page) => page.unroute('**/api/t/**/photos');

/** Combien de photos et de retraits le téléphone garde en attendant le PC. */
export const enReserve = (page) =>
  page.evaluate(async () => {
    const { retrouver } = await import('/telephone/envoi/reserve.mjs');
    return (await retrouver()).length;
  });

/** Le téléphone n'attend plus rien du PC : ni photo à envoyer, ni retrait à confirmer. */
export async function attendreReserveVide(page) {
  for (let i = 0; i < 40 && (await enReserve(page)) > 0; i++) await page.waitForTimeout(500);
}

/** Deux appuis espacés : trop rapprochés, ils ne comptent que pour un. */
export async function toucherDeuxFois(page, bouton) {
  await page.click(bouton);
  await page.waitForTimeout(900);
  await page.click(bouton);
}

/** Déplace un ou deux doigts sur la photo, étape par étape. */
export async function bouger(page, etapes) {
  const doigts = await page.context().newCDPSession(page);
  const envoyer = (type, points) =>
    doigts.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  await envoyer('touchStart', etapes[0]);
  for (const points of etapes.slice(1)) await envoyer('touchMove', points);
  await envoyer('touchEnd', []);
  await page.waitForTimeout(200);
}

export const suite = (n, etape) => Array.from({ length: n }, (_, i) => etape(i));

/** Où se trouve la dernière décoration posée, en pixels de la page. */
export const derniereDecoration = (page) =>
  page.evaluate(async () => {
    const { etat } = await import('/telephone/etat.mjs');
    const { x, y } = etat.objets.at(-1);
    const { left, top, width } = document.querySelector('#toile').getBoundingClientRect();
    const echelle = width / etat.source.width;
    return [left + x * echelle, top + (y + etat.marge) * echelle];
  });
