import { hyp } from '../core/math';
import type { PartId } from './body';
import type { Actor } from './actor';
import type { World } from './world';

export type HazKind = 'fire' | 'gas' | 'smoke' | 'acid' | 'electric' | 'slick' | 'steam' | 'water' | 'grav' | 'lift' | 'glass' | 'freeze' | 'roots' | 'sleep' | 'crush';
/** Nebezpečná oblast. str = síla, t = zbývající čas. */
export interface Hazard { id: number; k: HazKind; x: number; y: number; z: number; r: number; t: number; T: number; src: Actor | null; str: number; tick: number }
export const DEADLY: ReadonlySet<HazKind> = new Set<HazKind>(['fire', 'gas', 'acid', 'electric', 'steam', 'crush', 'grav', 'sleep', 'roots']);
/** schopnosti, které vlastní lidi nechají na pokoji */ const KIND: ReadonlySet<HazKind> = new Set<HazKind>(['electric', 'roots', 'freeze', 'sleep', 'crush', 'grav']);
/** Hrozí v místě nebezpečí? Používá AI. */
export function danger(w: World, x: number, y: number, z: number, pad = 0.4): Hazard | null { for (const h of w.hazards) if (DEADLY.has(h.k) && Math.abs(h.y - y) < 2 && hyp(h.x - x, h.z - z) < h.r + pad) return h; return null; }
export function hazardStep(w: World, dt: number): void {
  for (let i = w.hazards.length - 1; i >= 0; i--) {
    const h = w.hazards[i]!; if (h.t < 900) h.t -= dt; if (h.t <= 0) { w.hazards.splice(i, 1); continue; } h.tick -= dt; const beat = h.tick <= 0; if (beat) h.tick = 0.4; if (h.k === 'smoke' || h.k === 'slick' || h.k === 'water') continue;
    for (const a of w.actors) {
      if (a.gone || a.ghost || a.drone || Math.abs(a.y - h.y) > 2.2 || hyp(a.x - h.x, a.z - h.z) > h.r + a.r * 0.5) continue; if (a.inv > 0 && a.a?.k === 'dodge') continue; const leg = (beat && w.rng.chance(0.5) ? 4 : 5) as PartId; const s = h.str * (a.team === 'crew' && h.src?.team === 'crew' ? 0.5 : 1); if (!a.alive) { if (h.k === 'fire' && beat) a.burn = Math.max(a.burn, 2); continue; } if (a.hero && !a.exposed) continue; const own = h.src === a; const mate = own || (h.src !== null && h.src.team === a.team); if (mate && KIND.has(h.k)) continue; const o = { src: own ? null : h.src, x: a.x, y: a.y + 0.4, z: a.z, noBlock: true, part: leg } as const;
      switch (h.k) {
        case 'fire': if (beat) { w.damage(a, { ...o, amt: 5 * s, force: 1, type: 'burn' }); a.burn = Math.max(a.burn, 1.6); } break;
        case 'acid': if (beat) w.damage(a, { ...o, amt: 6 * s, force: 1, type: 'acid' }); break;
        case 'steam': if (beat) w.damage(a, { ...o, part: 0, amt: 5 * s, force: 1, type: 'burn' }); break;
        case 'gas': if (beat && !a.dog) { w.damage(a, { ...o, part: 0, amt: 3.2 * s, force: 0, type: 'drown' }); a.slow = Math.max(a.slow, 0.6); if (a.able && !a.a) a.loop = 'cough'; a.data.cough = 0.6; } break;
        case 'electric': if (beat) w.damage(a, { ...o, amt: 9 * s, force: 6, type: 'shock', stun: 0.7 }); break;
        case 'crush': if (beat) w.damage(a, { ...o, part: 0, amt: 16 * s, force: 30, type: 'crush' }); a.slow = Math.max(a.slow, 0.3); break;
        case 'grav': a.slow = Math.max(a.slow, 0.2); a.data.heavy = Math.max(a.data.heavy ?? 0, s); if (beat) w.damage(a, { ...o, part: 0, amt: 4 * s, force: 2, type: 'crush' }); break;
        case 'lift': a.floatH = Math.max(a.floatH, 1.4 * s); a.data.lift = 0.3; break;
        case 'roots': a.slow = Math.max(a.slow, 0.3); if (beat) w.damage(a, { ...o, amt: 4 * s, force: 3, type: 'pierce' }); break;
        case 'sleep': a.data.zz = (a.data.zz ?? 0) + dt * s; a.slow = Math.max(a.slow, 0.3); break;
        case 'glass': if (hyp(a.vx, a.vz) > 1 && a.crouch < 0.5 && beat) { w.noise(a.x, a.z, 9, a); w.emit({ k: 'sfx', id: 'crunch', x: a.x, y: a.y, z: a.z, v: 0.5 }); } break;
        case 'freeze': a.slow = Math.max(a.slow, 0.3); break;
      }
    }
  }
}
