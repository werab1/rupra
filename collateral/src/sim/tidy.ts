import { PROPS } from '../data/props';
import type { PropDef } from '../data/propdef';
import type { LevelData } from './leveldata';

export interface Clear { x: number; y: number; z: number; yaw: number; w: number }
/** Uvolní průchody: neoznačená rekvizita, která by stála přímo za dveřmi, z úrovně zmizí. Vrací, co odstranila. */
export function tidy(d: LevelData, clear: readonly Clear[]): string[] {
  const out: string[] = []; if (!clear.length) return out;
  d.props = d.props.filter((p) => {
    const def: PropDef = PROPS[p.def]; if (p.noCol || p.tag || def.solid === false) return true; const h = (p.o.h ?? def.size[1]) * p.s; if (h < 0.3) return true;
    const hx = ((p.o.w ?? def.size[0]) * p.s) / 2, hz = ((p.o.d ?? def.size[2]) * p.s) / 2; const c = Math.cos(p.yaw), n = Math.sin(p.yaw); const ex = Math.abs(c) * hx + Math.abs(n) * hz, ez = Math.abs(n) * hx + Math.abs(c) * hz;
    for (const q of clear) { if (q.w > 7 || Math.abs(p.y - q.y) > 1.6 || Math.abs(p.x - q.x) + Math.abs(p.z - q.z) > 8) continue; const ax = Math.abs(Math.cos(q.yaw)), az = Math.abs(Math.sin(q.yaw)); const qx = ax * Math.max(0.5, q.w / 2 - 0.1) + az * 0.95, qz = az * Math.max(0.5, q.w / 2 - 0.1) + ax * 0.95; if (Math.abs(p.x - q.x) < ex + qx - 0.08 && Math.abs(p.z - q.z) < ez + qz - 0.08) { out.push(`${p.def}@${p.x.toFixed(1)},${p.z.toFixed(1)}`); return false; } }
    return true;
  });
  return out;
}
