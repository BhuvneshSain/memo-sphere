export function generateSpherePosition(
  idx: number,
  total: number,
  radius: number,
): [number, number, number] {
  const phi = Math.acos(-1 + (2 * idx) / total)
  const theta = Math.sqrt(total * Math.PI) * phi

  return [
    Math.cos(theta) * Math.sin(phi) * radius,
    Math.sin(theta) * Math.sin(phi) * radius,
    Math.cos(phi) * radius,
  ]
}
