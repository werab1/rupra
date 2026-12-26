import type { Actor } from '../sim/actor';
import type { WeaponId } from '../data/weapons';
import type { FoeId } from '../data/foes';
import type { FoeOpt } from '../sim/spawn';
import type { Gen, Mission, Spot, Task } from '../sim/mission';
import { hyp } from '../core/math';
import { revive } from '../sim/uses';
import { Walker } from '../sim/walker';

export interface BeginOpt { ids?: readonly string[]; w?: Partial<Record<string, WeaponId[]>>; music?: readonly [string, number]; t?: string; sub?: string; talk?: string; wait?: number; cam?: 'auto' | 'keep' | 'free' }
/** Začátek etapy: parta na místo, roztmívačka, titulek, úvodní rozhovor. */
export function* begin(m: Mission, at: readonly Spot[], o: BeginOpt = {}): Gen<Actor[]> {
  m.fade = 1; m.fadeTo = 0; const c = m.crew(at[0]!, o.ids, o.w ? { weapons: o.w } : {}); at.slice(1).forEach((p, i) => { const a = c[i + 1]; if (a) m.tele(a, p); }); if (o.music) m.music(o.music[0], o.music[1]); yield o.wait ?? 0.8; if (o.t) m.title(o.t, o.sub ?? ''); if (o.talk) yield* m.say(o.talk, { cam: o.cam ?? 'auto' }); return c;
}
/** Konec etapy: poslední rozhovor a zatmívačka. */
export function* close(m: Mission, talk = '', cam: 'auto' | 'keep' | 'free' = 'auto'): Gen { m.free = talk === ''; if (talk) yield* m.say(talk, { cam }); m.fadeTo = 1; yield 1.2; }
/** Hodí na scénu bdělé nepřátele a počká, až je po nich. */
export function* fight(m: Mission, id: string, l: readonly (readonly [FoeId, Spot, FoeOpt?])[], o: FoeOpt & { left?: number; opt?: boolean } = {}): Gen { const { left, opt, ...q } = o; const tag = 'f_' + id; m.foes(tag, l, { alert: true, ...q }); yield* m.kill(id, tag, { left, opt }); }
/** Několik stejných věcí v libovolném pořadí: každá má svou značku, úkol počítá, kolik je hotovo. Vrátí se, až je jich dost. */
export function* gather(m: Mission, id: string, l: readonly { at: Spot; label?: string; on?: (a: Actor, i: number) => void; y?: number; r?: number }[], o: { need?: number; hold?: number; clip?: Actor['loop']; label?: string; opt?: boolean; stop?: () => boolean; mark?: boolean } = {}): Gen<number> {
  const need = o.need ?? l.length; let n = 0; const open = new Set(l.map((_, i) => i)); const t: Task = m.task(id, 'use', { of: need, opt: !!o.opt, mark: o.mark ?? true, r: 1.5 }); const near = (): void => { let b = -1, bd = 1e9; for (const i of open) { const p = m.at(l[i]!.at); const d = hyp(p.x - m.lead.x, p.z - m.lead.z) + Math.abs(p.y - m.lead.y) * 2; if (d < bd) { bd = d; b = i; } } if (b >= 0) { const p = m.at(l[b]!.at); t.x = p.x; t.y = p.y; t.z = p.z; t.r = l[b]!.r ?? 1.5; } };
  l.forEach((q, i) => m.thing(`${id}_${i}`, q.at, q.label ?? o.label ?? 'use.use', (a) => { if (!open.has(i)) return; open.delete(i); n++; t.n = n; m.sfx('task'); q.on?.(a, i); }, { hold: o.hold ?? 0.8, clip: (o.clip ?? 'plant') as never, r: q.r ?? 1.5, y: q.y ?? 0 })); near();
  while (n < need && !o.stop?.()) { near(); yield 0.1; } m.end(t); for (const i of open) m.w.dropUse(`${id}_${i}`); return n;
}
/** Odpočet s ukazatelem. Vrací true, když čas doběhl dřív, než nastalo stop. */
export function* clock(m: Mission, sec: number, label: string, stop: () => boolean = () => false): Gen<boolean> { const t0 = m.t; let tick = 99; for (;;) { const v = sec - (m.t - t0); if (stop()) { m.gauge = null; return false; } if (v <= 0) { m.gauge = null; return true; } m.gauge = { text: m.t9(label), v: v / sec, lo: 0, hi: v / sec, bad: v < sec * 0.25 }; if (v < 10 && Math.ceil(v) < tick) { tick = Math.ceil(v); m.sfx('tick'); } yield 0.05; } }
/** Řetěz výbuchů: každý se chvíli předem ohlásí jiskrou. */
export function* blasts(m: Mission, l: readonly (readonly [number, number, number?])[], o: { gap?: number; r?: number; p?: number; kind?: 'fire' | 'gas' | 'power' | 'flash'; warn?: number; y?: number } = {}): Gen { for (const [x, z, y] of l) { m.fx('sparks', { x, z, y: y ?? 0, yaw: 0 }, 1, 1, 0.5); m.sfx('zap', [x, z]); yield o.warn ?? 0.7; m.w.boom(x, (y ?? 0) + 0.4, z, o.r ?? 3.5, o.p ?? 70, null, o.kind ?? 'fire'); yield o.gap ?? 0.6; } }
/** Druhá půlka dvojice pro rozhovor: kdo je po ruce kromě vedoucího. */
export const mate = (m: Mission): Actor => m.w.crew.find((c) => c !== m.lead && c.alive) ?? m.lead;
/** Postaví celou partu na nohy bez léčení. */
export function up(m: Mission): void { for (const c of m.w.crew) if (c.st === 'down') revive(m.w, c); }
/** Zůstane stát čas, dokud běží fn. */
export const near = (a: Actor, b: Actor | { x: number; z: number }, r: number): boolean => hyp(a.x - b.x, a.z - b.z) < r;
/** Postava odejde a zmizí. */
export function leave(m: Mission, a: Actor, to: Spot, run = false): void { m.send(a, to, { run }); m.w.later(run ? 5 : 8, () => { if (a.alive) m.w.remove(a); }); }
/** Dovede kteroukoli postavu (i hrdinu) na místo. Vlastní mozek jí na tu chvíli vypne. */
export function* march(m: Mission, a: Actor, to: Spot, o: { run?: boolean; near?: number; max?: number; stop?: () => boolean } = {}): Gen<boolean> { const p = m.at(to), br = a.brain, k = new Walker(), t0 = m.t; a.brain = null; a.still = false; a.it.attack = a.it.heavy = a.it.block = false; let ok = false; while (a.able && m.t - t0 < (o.max ?? 8) && !o.stop?.()) { if (k.go(m.w, a, p.x, p.y, p.z, 1 / 60, { near: o.near ?? 0.6, run: o.run })) { ok = true; break; } yield 0.01; } a.it.mx = a.it.mz = 0; a.brain = br; return ok; }
/** Skok obloukem na místo (z kamionu na kamion, přes díru, z okna). */
export function* leap(m: Mission, a: Actor, to: Spot, o: { h?: number; t?: number } = {}): Gen { const p = m.at(to), x = a.x, y = a.y, z = a.z, T = o.t ?? 0.75; a.data.leap = 1; a.clearAct(); a.yaw = a.it.yaw = Math.atan2(p.x - x, p.z - z); a.setAct('vault', 'cine', T); m.sfx('whoosh', a); for (let t = 0; t < T; t += 1 / 60) { const u = t / T; a.x = x + (p.x - x) * u; a.z = z + (p.z - z) * u; a.y = a.gy = y + (p.y - y) * u + Math.sin(u * Math.PI) * (o.h ?? 1.1); a.vx = a.vz = 0; yield 0.01; } a.x = p.x; a.z = p.z; a.y = a.gy = p.y; a.data.leap = 0; m.sfx('land', a); }
