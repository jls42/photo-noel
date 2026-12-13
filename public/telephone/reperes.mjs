// Où est le doigt par rapport aux gens.

/** Un point de la photo, vu depuis une personne : en largeurs de visage, à partir de ses yeux, tête droite. */
export function vuDe({ x, y, taille, angle }, point) {
  const [dx, dy] = [(point[0] - x) / taille, (point[1] - y) / taille];
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [dx * cos + dy * sin, dy * cos - dx * sin];
}

const CENTRE = -0.35; // le bonnet est au-dessus des yeux : on vise l'ensemble

/** La personne la plus proche d'un point. */
export function plusProche(poses, point) {
  const distance = (pose) => {
    const [x, y] = vuDe(pose, point);
    return Math.hypot(x, y - CENTRE);
  };
  return poses.reduce((m, pose) => (m === null || distance(pose) < distance(m) ? pose : m), null);
}
