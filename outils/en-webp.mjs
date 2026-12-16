// Une capture PNG de Chrome, convertie en WebP par Chrome lui-même : pas d'outil de plus à installer.

/** @returns {Promise<Buffer>} l'image, fond transparent compris */
export async function enWebp(page, png, qualite) {
  const webp = await page.evaluate(
    async ([image, q]) => {
      const source = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const toile = Object.assign(document.createElement('canvas'), {
        width: source.width,
        height: source.height,
      });
      toile.getContext('2d').drawImage(source, 0, 0);
      return toile.toDataURL('image/webp', q).split(',')[1];
    },
    [png.toString('base64'), qualite],
  );
  return Buffer.from(webp, 'base64');
}
