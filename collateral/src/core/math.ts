/** Malá matematická knihovna simulace. Bez závislostí, bez alokací tam, kde to jde. */
export interface V3 { x: number; y: number; z: number }

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const v3 = (x = 0, y = 0, z = 0): V3 => ({ x, y, z });
export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const sat = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => { const s = sat(t); return s * s * (3 - 2 * s); };
export const remap = (v: number, a: number, b: number, c: number, d: number): number => c + (d - c) * sat((v - a) / (b - a));
export const hyp = (x: number, z: number): number => Math.sqrt(x * x + z * z);
export const dist2 = (ax: number, az: number, bx: number, bz: number): number => hyp(ax - bx, az - bz);
export const dist3 = (a: V3, b: V3): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
/** Exponenciální přiblížení nezávislé na kroku. */
export const damp = (a: number, b: number, k: number, dt: number): number => lerp(a, b, 1 - Math.exp(-k * dt));
export const approach = (a: number, b: number, d: number): number => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));

/** Úhel normalizovaný do (-PI, PI]. */
export function wrap(a: number): number {
  a = a % TAU;
  if (a > Math.PI) a -= TAU;
  else if (a <= -Math.PI) a += TAU;
  return a;
}
export const angDiff = (a: number, b: number): number => wrap(b - a);
export const dampAng = (a: number, b: number, k: number, dt: number): number => wrap(a + wrap(b - a) * (1 - Math.exp(-k * dt)));
export function turnTo(a: number, b: number, maxStep: number): number {
  const d = wrap(b - a);
  return wrap(a + clamp(d, -maxStep, maxStep));
}
/** Směr dopředu pro yaw = 0 je +Z. */
export const yawOf = (dx: number, dz: number): number => Math.atan2(dx, dz);

/** Vzdálenost bodu od úsečky v rovině XZ a parametr nejbližšího bodu. */
export function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number): { d: number; t: number } {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? sat(((px - ax) * dx + (pz - az) * dz) / l2) : 0;
  return { d: hyp(px - ax - dx * t, pz - az - dz * t), t };
}

export function shade(hex: number, k: number): number {
  const r = clamp(((hex >> 16) & 255) * k, 0, 255) | 0;
  const g = clamp(((hex >> 8) & 255) * k, 0, 255) | 0;
  const b = clamp((hex & 255) * k, 0, 255) | 0;
  return (r << 16) | (g << 8) | b;
}
export function mixHex(a: number, b: number, t: number): number {
  const r = lerp((a >> 16) & 255, (b >> 16) & 255, t) | 0;
  const g = lerp((a >> 8) & 255, (b >> 8) & 255, t) | 0;
  const l = lerp(a & 255, b & 255, t) | 0;
  return (r << 16) | (g << 8) | l;
}
