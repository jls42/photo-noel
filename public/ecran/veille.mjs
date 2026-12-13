// Garde l'écran allumé pendant toute la soirée.

async function retenir() {
  if (document.visibilityState !== 'visible') return;
  await navigator.wakeLock?.request('screen').catch(() => null);
}

export function garderAllume() {
  document.addEventListener('visibilitychange', retenir);
  return retenir();
}
