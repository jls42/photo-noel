// Une photo en grand, en fondu avec la précédente.

import { $ } from '../../commun/dom.mjs';

const plans = [...document.querySelectorAll('.plan')];

export async function montrer({ id, nouvelle = false }) {
  const avant = plans.find((plan) => plan.classList.contains('visible'));
  const apres = plans.find((plan) => plan !== avant);
  const image = apres.querySelector('img');
  image.src = `/photos/${id}`;
  await image.decode();
  avant?.classList.remove('visible');
  apres.classList.add('visible');
  $('ruban').classList.toggle('visible', nouvelle);
}

export function vider() {
  for (const plan of plans) {
    plan.classList.remove('visible');
    plan.querySelector('img').removeAttribute('src');
  }
  $('ruban').classList.remove('visible');
}
