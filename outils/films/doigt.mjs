// Le doigt qu'on voit dans les films : un rond sous chaque appui, et des gestes au rythme d'une vraie main.

const PAS = 33; // ms entre deux positions du doigt

/** Dessine un rond sous chaque doigt posé. La page garde ses propres gestes. */
export const montrerLesDoigts = (page) =>
  page.evaluate(() => {
    const ronds = new Map();
    const placer = (rond, { clientX, clientY }) => {
      rond.style.transform = `translate(${clientX - 26}px, ${clientY - 26}px)`;
    };
    const style =
      'position:fixed;left:0;top:0;width:52px;height:52px;border-radius:50%;z-index:99999;pointer-events:none;' +
      'background:rgb(255 255 255 / .45);border:3px solid rgb(255 255 255 / .95);' +
      'box-shadow:0 2px 10px rgb(0 0 0 / .45);transition:opacity .35s';
    const poser = (evenement) => {
      const rond = document.createElement('div');
      rond.style.cssText = style;
      placer(rond, evenement);
      document.body.append(rond);
      ronds.set(evenement.pointerId, rond);
    };
    const lever = ({ pointerId }) => {
      const rond = ronds.get(pointerId);
      ronds.delete(pointerId);
      if (!rond) return;
      setTimeout(() => (rond.style.opacity = '0'), 180);
      setTimeout(() => rond.remove(), 560);
    };
    addEventListener('pointerdown', poser, true);
    addEventListener('pointermove', (e) => ronds.has(e.pointerId) && placer(ronds.get(e.pointerId), e), true);
    for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, lever, true);
  });

/** Fait défiler jusqu'au bouton, le touche, puis laisse voir le résultat. */
export async function toucher(page, cible, attente = 900) {
  const bouton = typeof cible === 'string' ? page.locator(cible) : cible;
  await bouton.evaluate((e) => e.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }));
  await page.waitForTimeout(650);
  await bouton.tap();
  await page.waitForTimeout(attente);
}

const doux = (t) => (1 - Math.cos(Math.PI * t)) / 2;

/**
 * Pose un ou deux doigts et les mène au but, doucement.
 * @param {number[][]} depart @param {number[][]} arrivee une position [x, y] par doigt
 */
export async function glisser(page, depart, arrivee, duree = 900) {
  const doigts = await page.context().newCDPSession(page);
  const envoyer = (type, points) =>
    doigts.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    });
  await envoyer('touchStart', depart);
  await page.waitForTimeout(250);
  const n = Math.round(duree / PAS);
  for (let i = 1; i <= n; i++) {
    const t = doux(i / n);
    await envoyer(
      'touchMove',
      depart.map(([x, y], d) => [x + (arrivee[d][0] - x) * t, y + (arrivee[d][1] - y) * t]),
    );
    await page.waitForTimeout(PAS);
  }
  await page.waitForTimeout(200);
  await envoyer('touchEnd', []);
  await page.waitForTimeout(300);
}
