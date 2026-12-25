import type { Actor } from './actor';
import { ARML, ARMR, HEAD, LEGL, LEGR, TORSO, type PartId } from './body';

/** Zjednodušené tělo z kapslí pro zásahy střel. Pole se znovu používá, neukládat. */
export interface Caps { part: PartId; ax: number; ay: number; az: number; bx: number; by: number; bz: number; r: number }
const buf: Caps[] = Array.from({ length: 7 }, () => ({ part: 0, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, r: 0 })); let n = 0;
function put(a: Actor, part: PartId, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: number): void { const c = Math.cos(a.yaw), s = Math.sin(a.yaw), k = a.scaleK; const q = buf[n++]!; q.part = part; q.ax = a.x + (x0 * c + z0 * s) * k; q.az = a.z + (-x0 * s + z0 * c) * k; q.ay = a.y + y0 * k; q.bx = a.x + (x1 * c + z1 * s) * k; q.bz = a.z + (-x1 * s + z1 * c) * k; q.by = a.y + y1 * k; q.r = r * k; }
export function rig(a: Actor): { l: Caps[]; n: number } {
  n = 0; const p = a.body.p; const lying = a.st === 'dead' || a.loop === 'crawl' || a.loop === 'lie' || a.loop === 'sleep';
  if (a.dog) { put(a, TORSO, 0, 0.42, -0.28, 0, 0.44, 0.28, 0.15); put(a, HEAD, 0, 0.58, 0.42, 0, 0.55, 0.55, 0.1); put(a, LEGL, 0.08, 0.05, 0.22, 0.08, 0.35, 0.22, 0.05); put(a, LEGR, -0.08, 0.05, -0.24, -0.08, 0.35, -0.24, 0.05); return { l: buf, n }; }
  if (a.drone) { put(a, TORSO, -0.12, 0, 0, 0.12, 0, 0, 0.2); return { l: buf, n }; }
  if (lying) { put(a, HEAD, 0, 0.16, 0.72, 0, 0.16, 0.78, 0.13); put(a, TORSO, 0, 0.16, 0.08, 0, 0.17, 0.5, 0.19); if (!p[LEGL]!.gone) put(a, LEGL, 0.1, 0.12, -0.05, 0.12, 0.1, -0.85, 0.09); if (!p[LEGR]!.gone) put(a, LEGR, -0.1, 0.12, -0.05, -0.12, 0.1, -0.85, 0.09); if (!p[ARML]!.gone) put(a, ARML, 0.2, 0.15, 0.5, 0.3, 0.1, 0.9, 0.06); if (!p[ARMR]!.gone) put(a, ARMR, -0.2, 0.15, 0.5, -0.3, 0.1, 0.9, 0.06); return { l: buf, n }; }
  const c = a.crouch, low = a.st === 'down' || a.loop === 'beg' || a.loop === 'sit' || a.loop === 'crushed' || a.loop === 'cower' ? 0.42 : 0; const dn = c * 0.4 + low; const fw = c * 0.14 + (low ? 0.05 : 0);
  if (!p[HEAD]!.gone) put(a, HEAD, 0, 1.6 - dn, 0.03 + fw, 0, 1.68 - dn, 0.03 + fw, 0.125); put(a, TORSO, 0, 1.02 - dn * 0.8, fw * 0.4, 0, 1.36 - dn, fw, 0.2);
  if (!p[LEGL]!.gone) put(a, LEGL, 0.11, 0.06, 0.1, 0.09, 0.9 - dn * 0.8, 0, 0.09); if (!p[LEGR]!.gone) put(a, LEGR, -0.11, 0.06, -0.08, -0.09, 0.9 - dn * 0.8, 0, 0.09); const up = a.mode === 'n' ? 0 : 1; if (!p[ARML]!.gone) put(a, ARML, 0.22, 1.36 - dn, fw, 0.2 - up * 0.08, 0.92 + up * 0.32 - dn, 0.05 + up * 0.3, 0.065); if (!p[ARMR]!.gone) put(a, ARMR, -0.22, 1.36 - dn, fw, -0.22 + up * 0.08, 0.92 + up * 0.3 - dn, 0.05 + up * 0.28, 0.065); return { l: buf, n };
}
/** Nejbližší průnik paprsku s kapslí; vrací vzdálenost po paprsku nebo -1. */
export function rayCap(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, c: Caps, max: number): number {
  const ux = c.bx - c.ax, uy = c.by - c.ay, uz = c.bz - c.az, wx = ox - c.ax, wy = oy - c.ay, wz = oz - c.az; const b = dx * ux + dy * uy + dz * uz, uu = ux * ux + uy * uy + uz * uz, d = dx * wx + dy * wy + dz * wz, e = ux * wx + uy * wy + uz * wz; const D = uu - b * b; let s = D < 1e-6 ? 0 : (b * e - uu * d) / D, t = uu < 1e-6 ? 0 : (e + b * s) / uu; t = t < 0 ? 0 : t > 1 ? 1 : t; s = b * t - d; if (s < 0 || s > max) return -1; const px = wx + dx * s - ux * t, py = wy + dy * s - uy * t, pz = wz + dz * s - uz * t; const q = px * px + py * py + pz * pz; return q < c.r * c.r ? Math.max(0, s - Math.sqrt(c.r * c.r - q)) : -1;
}
