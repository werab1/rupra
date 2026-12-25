import { hyp } from '../core/math';
import type { WeaponId } from '../data/weapons';
import type { Actor, Slot } from './actor';
import { blast, damage, dmg, knock } from './damage';
import { rayCap, rig } from './rig';
import { BM } from './space';
import type { World } from './world';

/** Letící věc: výbušnina, molotov, nůž, předmět. */
export interface Thrown { id: number; kind: 'bomb' | 'molotov' | 'flash' | 'knife' | 'prop' | 'vial' | 'orb' | 'spike' | 'coin' | 'card' | 'debris'; x: number; y: number; z: number; vx: number; vy: number; vz: number; src: Actor | null; fuse: number; p: number; r: number; slot: WeaponId | ''; spin: number; dead: boolean; /** co se vykreslí */ prop?: string; grav?: number; home?: Actor | null; onHit?: (w: World, a: Actor | null, x: number, y: number, z: number) => void; big?: boolean }
export interface Drop { id: number; k: 'weapon' | 'bandage' | 'ammo' | 'money' | 'pills' | 'graft' | 'key'; s: Slot | null; x: number; y: number; z: number; yaw: number; n: number; t: number }

export function stepThrown(w: World, dt: number): void {
  for (let i = w.thrown.length - 1; i >= 0; i--) {
    const o = w.thrown[i]!; o.fuse -= dt; o.spin += dt * 9; if (o.home && o.home.alive) { const t = o.home; const dx = t.x - o.x, dy = t.y + 1.1 - o.y, dz = t.z - o.z, l = Math.hypot(dx, dy, dz) || 1; const v = Math.hypot(o.vx, o.vy, o.vz); const k = Math.min(1, dt * 5); o.vx += ((dx / l) * v - o.vx) * k; o.vy += ((dy / l) * v - o.vy) * k; o.vz += ((dz / l) * v - o.vz) * k; } else o.vy -= 12 * (o.grav ?? 1) * dt;
    const sp = Math.hypot(o.vx, o.vy, o.vz); const st = sp * dt; if (st > 1e-4) {
      const dx = o.vx / sp, dy = o.vy / sp, dz = o.vz / sp; const h = w.site.sp.ray(o.x, o.y, o.z, dx, dy, dz, st + 0.06, BM.SHOT); let bt = h ? h.t : st + 1, ba: Actor | null = null, part = 0;
      for (const a of w.actors) { if (a === o.src || !a.alive || a.gone || a.ghost || (o.src && !w.canHurt(o.src, a)) || (o.kind === 'bomb' && o.fuse > 0.1)) continue; if (hyp(a.x - o.x, a.z - o.z) > 1.4 + st) continue; const { l, n } = rig(a); for (let q = 0; q < n; q++) { const c = l[q]!; const cc = o.big ? { ...c, r: c.r + 0.35 } : c; const t = rayCap(o.x, o.y, o.z, dx, dy, dz, cc, st + 0.2); if (t >= 0 && t < bt) { bt = t; ba = a; part = c.part; } } }
      if (ba) { o.x += dx * bt; o.y += dy * bt; o.z += dz * bt; hit(w, o, ba, part, dx, dy, dz); }
      else if (h && h.t <= st + 0.05) { const boom = o.kind === 'molotov' || o.kind === 'vial' || o.kind === 'knife' || o.kind === 'spike' || o.kind === 'orb' || o.kind === 'card' || o.kind === 'coin' || o.kind === 'prop' || o.kind === 'debris'; o.x = h.x + h.nx * 0.05; o.y = h.y + h.ny * 0.05; o.z = h.z + h.nz * 0.05; if (h.col?.kind === 'glass') { w.site.hitCol(h.col, 20, dx, dz); if (!boom || o.kind === 'prop') { o.x += dx * 0.3; o.z += dz * 0.3; continue; } } if (boom) hit(w, o, null, 0, dx, dy, dz); else { const d = o.vx * h.nx + o.vy * h.ny + o.vz * h.nz; o.vx = (o.vx - 1.45 * d * h.nx) * 0.62; o.vy = (o.vy - 1.45 * d * h.ny) * 0.62; o.vz = (o.vz - 1.45 * d * h.nz) * 0.62; if (Math.abs(d) > 1.2) { w.emit({ k: 'sfx', id: 'clunk', x: o.x, y: o.y, z: o.z, v: Math.min(1, Math.abs(d) / 8) }); w.noise(o.x, o.z, 8, o.src); } } }
      else { o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; }
    }
    if (o.y < -30) o.dead = true; if (!o.dead && o.fuse <= 0) { o.dead = true; if (o.kind === 'bomb') blast(w, o.x, o.y + 0.2, o.z, o.r, o.p, o.src, 'fire', o.slot); else if (o.kind === 'flash') blast(w, o.x, o.y + 0.3, o.z, 7, 10, o.src, 'flash', o.slot); else if (o.kind === 'molotov') fire(w, o); else o.onHit?.(w, null, o.x, o.y, o.z); } if (o.dead) w.thrown.splice(i, 1);
  }
}
function fire(w: World, o: Thrown): void { w.emit({ k: 'boom', x: o.x, y: o.y, z: o.z, r: 2.4, kind: 'fire' }); w.noise(o.x, o.z, 18, o.src); w.hazard('fire', o.x, w.site.sp.ground(o.x, o.z, o.y + 0.3), o.z, 2.1, 9, o.src); }
function hit(w: World, o: Thrown, a: Actor | null, part: number, dx: number, dy: number, dz: number): void {
  o.dead = true; if (o.onHit) { o.onHit(w, a, o.x, o.y, o.z); return; } switch (o.kind) {
    case 'molotov': fire(w, o); if (a) a.burn = Math.max(a.burn, 4); break; case 'vial': w.emit({ k: 'fx', id: 'vial', x: o.x, y: o.y, z: o.z, r: 1.6 }); w.hazard('acid', o.x, w.site.sp.ground(o.x, o.z, o.y + 0.3), o.z, o.r, 6, o.src); for (const t of w.actors) if (t.alive && (!o.src || w.canHurt(o.src, t)) && hyp(t.x - o.x, t.z - o.z) < o.r + 0.3) damage(w, t, dmg({ src: o.src, amt: o.p, type: 'acid', force: 8, part: t === a ? (part as 0) : 0, x: t.x, y: t.y + 1.2, z: t.z, dx, dy, dz, wpn: 'acid' })); break;
    case 'bomb': case 'flash': if (o.fuse > 0) { o.dead = false; o.vx *= -0.2; o.vz *= -0.2; } break;
    default: if (a) { const pr = o.kind === 'prop' || o.kind === 'debris'; damage(w, a, dmg({ src: o.src, amt: o.p, force: pr ? o.p * 2.2 : o.p * 0.7, type: pr || o.kind === 'coin' ? 'blunt' : 'pierce', part: part as 0, x: o.x, y: o.y, z: o.z, dx, dy, dz, wpn: o.slot, noBlock: false })); if (pr && o.p > 25 && a.alive && !a.hero) knock(w, a, dx * 5, 2, dz * 5); } else w.emit({ k: 'impact', x: o.x, y: o.y, z: o.z, nx: -dx, ny: -dy, nz: -dz, mat: o.kind === 'prop' ? 'wood' : 'stone', w: o.slot, force: 20 }); w.noise(o.x, o.z, 9, o.src);
  }
}
