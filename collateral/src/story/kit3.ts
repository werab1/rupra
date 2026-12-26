import type { Actor } from '../sim/actor';
import type { DmgType } from '../data/weapons';
import type { Gen, Mission, Spot } from '../sim/mission';
import { hyp } from '../core/math';

/** Zraní postavu bez útočníka (pravidla, prostředí, cizí síla). */
export function hurt(m: Mission, a: Actor, amt: number, type: DmgType, o: { part?: number; force?: number; dx?: number; dz?: number } = {}): void { m.w.damage(a, { amt, type, part: o.part ?? 0, force: o.force ?? 10, x: a.x, y: a.y + 1.1, z: a.z, dx: o.dx ?? 0, dy: 0, dz: o.dz ?? 1, src: null } as never); }
export interface Rule { id: string; bad: (a: Actor) => boolean; /** jak se má chovat bot */ bot?: 'walk' | 'stop'; /** jak dlouho platí */ T?: number }
const moving = (a: Actor): number => hyp(a.vx, a.vz);
/** Pravidla, která jdou použít na večírku i na mítinku. */
export const RULE: Record<string, Rule> = { nebehat: { id: 'nebehat', bad: (a) => moving(a) > 3.6, bot: 'walk' }, stat: { id: 'stat', bad: (a) => moving(a) > 0.7, bot: 'stop', T: 4.5 }, nekrcit: { id: 'nekrcit', bad: (a) => a.crouch > 0.5 }, nezbran: { id: 'nezbran', bad: (a) => a.wpn.id !== 'fists' && a.wpn.id !== 'fistsBig' }, netocit: { id: 'netocit', bad: (a) => a.it.attack || a.it.heavy } };
/** Střídá pravidla. Kdo je poruší, dostane křeč. Pravidlo je vidět nahoře i s časem, který mu zbývá. */
export function* rules(m: Mission, l: readonly Rule[], o: { every?: number; pause?: number; dmg?: number; on?: (r: Rule) => void; fault?: (r: Rule, n: number) => void; stop?: () => boolean } = {}): Gen {
  let i = -1, n = 0; const T = o.every ?? 14; try { for (;;) { if (o.stop?.()) return; const r = l[++i % l.length]!; m.sfx('ding'); o.on?.(r); const g = { text: m.t9('rule.' + r.id), v: 1, lo: 0, hi: 1, bad: false }; m.gauge = g; for (let t = 0; t < 1.3; t += 0.1) { g.bad = Math.floor(t * 5) % 2 === 0; yield 0.1; } g.bad = false; m.vars.klid = r.bot === 'walk' ? 1 : r.bot === 'stop' ? 2 : 0; let cd = 0; const Q = r.T ?? T; for (let t = 0; t < Q; t += 0.1) { if (o.stop?.()) return; g.v = 1 - t / Q; g.hi = g.v; cd -= 0.1; if (!m.bars && !m.mini && cd <= 0) for (const c of m.w.crew) if (c.able && c === m.lead && r.bad(c)) { cd = 1.4; n++; c.shock = Math.max(c.shock, 0.45); hurt(m, c, o.dmg ?? 7, 'shock', { force: 12 }); m.sfx('zap', c); m.fx('rule', c, 1.2, 1, 1); g.bad = true; o.fault?.(r, n); } yield 0.1; } m.vars.klid = 0; m.gauge = null; yield o.pause ?? 4; } } finally { m.vars.klid = 0; m.gauge = null; }
}
/** Světla: jdi, dokud tiká; stůj, když utichne. Vrátí se, až stop() platí. Hluk dělá i běh a rány. */
export function* metronome(m: Mission, o: { go?: number; hold?: number; label?: string; stop: () => boolean; caught: () => void; noise?: { v: number } }): Gen {
  const nz = o.noise ?? { v: 0 }; let tik = 0; const g = { text: '', v: 0, lo: 0, hi: 0, bad: false }; m.gauge = g; try { while (!o.stop()) { for (let t = 0; t < (o.go ?? 3); t += 0.1) { if (o.stop()) return; if ((tik += 0.1) >= 0.5) { tik = 0; m.sfx('tick', undefined, 1); } m.vars.klid = 1; hush(m, nz, 0.035, 3.7); show(m, g, nz.v, 'g_jdi'); if (nz.v >= 1) { nz.v = 0.45; o.caught(); } yield 0.1; } m.vars.klid = 2; m.sfx('off'); for (let t = 0; t < (o.hold ?? 1.5); t += 0.1) { if (o.stop()) return; if (t > 0.35) hush(m, nz, 0.14, 0.8); show(m, g, nz.v, 'g_stuj'); g.bad = true; if (nz.v >= 1) { nz.v = 0.45; o.caught(); } yield 0.1; } } } finally { m.vars.klid = 0; m.gauge = null; }
}
const show = (m: Mission, g: { text: string; v: number; hi: number; bad: boolean }, v: number, id: string): void => { g.text = m.t9(id); g.v = v; g.hi = v; g.bad = v > 0.75; };
function hush(m: Mission, n: { v: number }, k: number, lim: number): void { const a = m.lead; if (m.bars || m.mini) return; const s = moving(a); const c = a.crouch > 0.5 ? 0.35 : 1; n.v = Math.max(0, Math.min(1, n.v + (s > lim ? k * c : -0.012) + (a.it.attack || a.it.heavy ? 0.03 : 0))); }
/** Kolem padají věci: ohlásí se stínem a jiskrou, pak dopadnou. */
export function* falling(m: Mission, o: { every: number; n?: number; r?: number; dmg?: number; type?: DmgType; fx?: string; snd?: string; haz?: 'glass' | 'fire'; warn?: number; stop: () => boolean; box?: readonly [number, number, number, number]; y?: number }): Gen {
  while (!o.stop()) { const l: { x: number; z: number }[] = []; for (let i = 0; i < (o.n ?? 3); i++) { const c = m.rng.pick(m.w.crew.filter((q) => q.able)) ?? m.lead; const b = o.box; l.push({ x: Math.max(b?.[0] ?? -1e3, Math.min(b?.[2] ?? 1e3, c.x + m.rng.range(-3, 3))), z: Math.max(b?.[1] ?? -1e3, Math.min(b?.[3] ?? 1e3, c.z + m.rng.range(-3, 3))) }); } for (const p of l) { m.fx('sparks', { ...p, y: 0, yaw: 0 }, 0.8, o.warn ?? 1, 0.1); m.fx('dust', { ...p, y: 0, yaw: 0 }, o.r ?? 1.2, 1, 0.1); } yield o.warn ?? 1; for (const p of l) { m.sfx(o.snd ?? 'glass', p as Spot); m.fx(o.fx ?? 'crystal', { ...p, y: 0, yaw: 0 }, o.r ?? 1.2, 1, 0.6); for (const a of m.w.actors) if (!a.gone && a.st !== 'dead' && !a.noHurt && hyp(a.x - p.x, a.z - p.z) < (o.r ?? 1.2) && Math.abs(a.y - (o.y ?? 0)) < 2.4) hurt(m, a, o.dmg ?? 18, o.type ?? 'cut', { part: 1, force: 30 }); if (o.haz) m.w.hazard(o.haz, p.x, o.y ?? 0, p.z, 0.9, 5, null, 0.6); } yield o.every; }
}
/** Pomůcka pro rozhovory s cizím hlasem v uchu: řekne se jen, když je ticho. */
export function* quiet(m: Mission): Gen { yield () => !m.line && !m.bars && !m.mini; }
/** Několik cest k jednomu cíli: která se udělá první, ta platí, ostatní zmizí ze seznamu. */
export function* firstOf(m: Mission, l: readonly { id: string; at: Spot; label: string; clip?: string; hold?: number; r?: number }[]): Gen<string> {
  let hit = ''; const ts = l.map((q) => { const p = m.at(q.at); const u = m.thing(q.id, q.at, q.label, () => { hit = hit || q.id; }, { r: q.r ?? 1.6, hold: q.hold ?? 1, clip: (q.clip ?? 'use') as never }); return m.task(q.id, 'use', { x: p.x, y: p.y, z: p.z, r: 1.6, u }); }); yield () => hit !== '';
  ts.forEach((t, i) => { m.w.dropUse(l[i]!.id); if (l[i]!.id === hit) m.end(t); else { const k = m.tasks.indexOf(t); if (k >= 0) m.tasks.splice(k, 1); } }); return hit;
}
