import { angDiff, hyp, turnTo, yawOf } from '../core/math';
import type { Actor } from './actor';
import { danger } from './hazards';
import type { World } from './world';

/** Chůze po cestě s vyhýbáním. Jeden na mozek. */
export class Walker {
  private path: number[] | null = null; private i = 0; private gx = 1e9; private gz = 1e9; private t = 0; private stuck = 0; private lx = 0; private lz = 0; private side = 1; private slip = 0; fail = 0;
  /** Jde k cíli. Vrací true, když je u něj. */
  go(w: World, a: Actor, x: number, y: number, z: number, dt: number, o: { near?: number; run?: boolean; crouch?: boolean; face?: number | null; slow?: number; direct?: boolean } = {}): boolean {
    const near = o.near ?? 0.45; const d = hyp(x - a.x, z - a.z); if (d < near && Math.abs(y - a.gy) < 1.2) { a.it.mx = a.it.mz = 0; this.path = null; return true; } this.t -= dt; const moved = hyp(x - this.gx, z - this.gz); const straight = d < 14 && Math.abs(y - a.gy) < 0.5 && w.site.nav.line(a.x, a.gy, a.z, x, z); let tx = x, tz = z;
    if (!straight && !o.direct) { if (!this.path || (this.t <= 0 && moved > 0.7) || this.t < -2.2) { const p = w.site.nav.path(a.x, a.gy, a.z, x, y, z); this.path = p; this.i = 1; this.gx = x; this.gz = z; this.t = 0.35 + w.rng.next() * 0.3; if (!p) this.fail++; else this.fail = 0; } const p = this.path; if (p) { while (this.i * 3 < p.length - 3) { const q = hyp(p[this.i * 3]! - a.x, p[this.i * 3 + 2]! - a.z); if (q < 0.17 || (q < 0.45 && w.site.nav.line(a.x, a.gy, a.z, p[this.i * 3 + 3]!, p[this.i * 3 + 5]!))) this.i++; else break; } tx = p[this.i * 3] ?? x; tz = p[this.i * 3 + 2] ?? z; } else if (this.fail > 3) { a.it.mx = a.it.mz = 0; return false; } } else { this.path = null; }
    let mx = tx - a.x, mz = tz - a.z; const l = hyp(mx, mz) || 1; mx /= l; mz /= l; for (const b of w.actors) { if (b === a || !b.alive || b.ghost || b.heldBy || b.rides) continue; const ox = a.x - b.x, oz = a.z - b.z, q = hyp(ox, oz); if (q > 1.15 || q < 0.01 || Math.abs(a.y - b.y) > 1.2) continue; const k = (1.15 - q) * 0.9; const ah = (-ox * mx - oz * mz) / q; mx += (ox / q) * k; mz += (oz / q) * k; if (ah > 0.6) { mx += -mz * 0.5 * this.side * k; mz += mx * 0.5 * this.side * k; } }
    const h = a.dog || !a.hero ? danger(w, a.x + mx * 0.9, a.y, a.z + mz * 0.9, 0.2) : null; if (h && !danger(w, a.x, a.y, a.z, 0)) { const ox = a.x - h.x, oz = a.z - h.z, q = hyp(ox, oz) || 1; const sx = -oz / q, sz = ox / q; const s = sx * mx + sz * mz >= 0 ? 1 : -1; mx = sx * s + (ox / q) * 0.35; mz = sz * s + (oz / q) * 0.35; }
    if (hyp(a.x - this.lx, a.z - this.lz) < 0.012) { this.stuck += dt; if (this.stuck > 0.4) { this.side = w.rng.sign(); this.stuck = 0; this.t = -9; this.path = null; this.slip = 0.5; } } else this.stuck = Math.max(0, this.stuck - dt * 2); this.lx = a.x; this.lz = a.z;
    if (this.slip > 0) { this.slip -= dt; const ox = mx; mx = mx * 0.15 + this.side * mz; mz = mz * 0.15 - this.side * ox; }
    const ml = hyp(mx, mz) || 1; const sp = o.slow ?? 1; a.it.mx = (mx / ml) * sp; a.it.mz = (mz / ml) * sp; a.it.run = !!o.run && d > 1.4; a.it.crouch = !!o.crouch; if (o.face === undefined) a.it.yaw = turnTo(a.it.yaw, yawOf(mx, mz), dt * 7); else if (o.face !== null) a.it.yaw = turnTo(a.it.yaw, o.face, dt * 9); return false;
  }
  stop(a: Actor): void { a.it.mx = a.it.mz = 0; a.it.run = false; this.path = null; }
  /** Vystoupí z nebezpečné zóny. */
  flee(w: World, a: Actor): boolean { const h = danger(w, a.x, a.y, a.z, 0.35); if (!h || (h.src && !w.hostile(h.src, a) && h.src !== a)) return false; const ox = a.x - h.x, oz = a.z - h.z, q = hyp(ox, oz) || 1; let bx = ox / q, bz = oz / q; for (let i = 0; i < 6; i++) { const an = i * 1.05; const x = Math.cos(an) * bx - Math.sin(an) * bz, z = Math.sin(an) * bx + Math.cos(an) * bz; if (w.site.nav.line(a.x, a.y, a.z, a.x + x * 2, a.z + z * 2)) { bx = x; bz = z; break; } } a.it.mx = bx; a.it.mz = bz; a.it.run = true; return true; }
}
export const face = (a: Actor, x: number, z: number, dt: number, sp = 8): number => { const y = yawOf(x - a.x, z - a.z); a.it.yaw = turnTo(a.it.yaw, y, sp * dt); return Math.abs(angDiff(a.yaw, y)); };
