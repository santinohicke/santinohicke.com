// Encuadre de la placa: la distancia de cámara para que el círculo que envuelve la placa
// (rota, así que su silueta cabe siempre en ese círculo) entre entero en el canvas.
export function fitDistance(radius: number, fovDeg: number, aspect: number, margin = 0.97): number {
  const vfov = (fovDeg * Math.PI) / 180;
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
  return (radius / Math.sin(Math.min(vfov, hfov) / 2)) * margin;
}
