// Le givre : un voile blanc sur les bords, et des cristaux à six branches.

const CRISTAUX = 34;

/** Une branche et ses ramifications, dessinées vers la droite. */
function branche(ctx, longueur) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(longueur, 0);
  for (const part of [0.35, 0.55, 0.75]) {
    const rameau = longueur * 0.34 * (1.15 - part);
    for (const sens of [-1, 1]) {
      ctx.moveTo(longueur * part, 0);
      ctx.lineTo(longueur * part + rameau * 0.5, sens * rameau * 0.87);
    }
  }
  ctx.stroke();
}

function cristal(ctx, { x, y, rayon, angle }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < 6; i++) {
    branche(ctx, rayon);
    ctx.rotate(Math.PI / 3);
  }
  ctx.restore();
}

/** Un point près d'un bord, d'autant plus rare qu'on s'en éloigne. */
function presDuBord({ largeur, hauteur, petit, hasard }) {
  const avance = hasard() ** 1.8 * petit * 0.15;
  const le = hasard();
  const bords = [
    [le * largeur, avance],
    [largeur - avance, le * hauteur],
    [le * largeur, hauteur - avance],
    [avance, le * hauteur],
  ];
  return bords[Math.floor(hasard() * 4)];
}

function voile(ctx, couleur, { largeur, hauteur }) {
  const blanc = ctx.createRadialGradient(0, 0, 0.62, 0, 0, 1.42);
  blanc.addColorStop(0, `rgba(${couleur}, 0)`);
  blanc.addColorStop(1, `rgba(${couleur}, 0.85)`);
  ctx.save();
  ctx.translate(largeur / 2, hauteur / 2);
  ctx.scale(largeur / 2, hauteur / 2);
  ctx.fillStyle = blanc;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function givre(ctx, { couleur = '226, 242, 255' }, scene) {
  const { petit, hasard, poses } = scene;
  voile(ctx, couleur, scene);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < CRISTAUX; i++) {
    const [x, y] = presDuBord(scene);
    const rayon = petit * (0.025 + hasard() ** 2 * 0.075);
    if (poses.some((pose) => Math.hypot(pose.x - x, pose.y - y) < pose.taille + rayon)) continue;
    ctx.lineWidth = petit * (0.0016 + hasard() * 0.0016);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + hasard() * 0.45})`;
    cristal(ctx, { x, y, rayon, angle: hasard() * Math.PI });
  }
  ctx.restore();
}
