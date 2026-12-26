import type { Actor } from '../sim/actor';
import type { Gen, Mission, StageDef } from '../sim/mission';
import { MEMBERS, type MemberId } from '../data/kits';
import { laundry, pawnshop } from '../levels/base';
import { alive, pick, type StoryState } from './state';
import type { EpisodeDef } from './episodes/def';
import { prop } from './kit';

const LOOP: Partial<Record<MemberId, Actor['loop']>> = { theo: 'type', ruth: 'read', danny: 'sit', jo: 'lean', bishop: 'sit_table', maggie: 'lean', clause: 'sleep' };
/** Základna mezi díly: chodí se po ní, mluví se, kupuje se a vybírá se dvojice. */
export const baseStage = (s: StoryState, e: EpisodeDef): StageDef => ({ id: 'base', music: 'base', level: () => (s.ep < 9 ? pawnshop() : laundry('pradelna', { snow: (s.ep > 8 && s.ep < 13) || s.ep > 37, day: s.ep > 24 && s.ep < 33 })), run: (m) => run(m, e) });
function* run(m: Mission, e: EpisodeDef): Gen {
  const s = m.s; m.music('base', 0); m.noFail = true; const me = pick(s, 'maggie', 'theo'); m.crew('start', [me], { weapons: { [me]: ['fists'] } }); m.lead.noHurt = true; let gone = false;
  for (const id of MEMBERS) { if (id === me || !alive(s, id)) continue; const a = m.npc(id, id, id); a.dirt = s.party[id].grime * 0.7; if (id === 'clause') { m.pose(a, 'sleep'); m.thing('t_clause', id, 'use.pet', () => { m.sfx('dogbark', a, 0.5); m.play(m.lead, 'use', 0.8); m.pose(a, '', false); m.follow(a, m.lead); }, { r: 1.4, once: true }); continue; } prop(a, LOOP[id] ?? ''); if (id === 'danny' || id === 'bishop') m.pose(a, LOOP[id]!); chat(m, id, a); }
  const vel = s.ep >= 3 ? m.npc('velma', 'velma', 'velma') : null; if (vel) { prop(vel, 'hips'); chat(m, 'velma', vel); } const ap = s.ep >= 3 ? m.npc('apple', 'apple', 'apple') : null; if (ap) { prop(ap, 'smoke'); chat(m, 'apple', ap); } if (s.ep >= 11 && m.level.marks.nikki) { const n = m.npc('nikki', 'nikki', 'nikki'); prop(n, 'type'); chat(m, 'nikki', n); } if (s.ep >= 10 && m.level.marks.frankie) { const n = m.npc('frankie', 'frankie', 'frankie'); prop(n, 'phone'); chat(m, 'frankie', n); }
  const open = (id: string, at: string, label: string, then?: (r: string) => Gen | void): void => { m.thing('p_' + id, at, label, () => { m.fork((function* (): Gen { const r = yield* m.open(id, e, ''); const g = then?.(r); if (g) yield* g; })(), 'panel'); }, { r: 1.7 }); };
  open('arms', 'zbrojnice', 'use.arms'); open('op', 'operace', 'use.op'); open('wall', 'zed', 'use.wall'); open('bar', 'bar', 'use.bar', (r) => (r.includes('+') ? drink(m, r.split('+') as MemberId[]) : undefined));
  const crew = e.crew?.(s); const leave = function* (): Gen { if (crew === null || crew === undefined) { const r = yield* m.open('pair', e, s.pair.join('+')); const l = r.split('+') as MemberId[]; if (!r) return; if (l.length === 2) s.pair = [l[0]!, l[1]!]; } gone = true; }; m.thing('p_out', 'vychod', 'use.leave', () => { m.fork(leave(), 'panel'); }, { r: 1.7 });
  if (m.script.talk.has('base')) { yield 0.5; yield* m.say('base'); } m.task('t_base', 'free', { mark: false }); const mk = m.at('vychod'); m.task('t_leave', 'go', { x: mk.x, y: mk.y, z: mk.z, r: 0.2 }); if (s.ep <= 3) m.hint('hint.base', 9); if (m.auto) { yield 0.2; yield* leave(); } yield () => gone; yield* m.dark(true, 0.5);
}
function chat(m: Mission, id: string, a: Actor): void { const has = m.script.talk.has('base.' + id); const key = has ? 'base.' + id : 'chat.' + id; if (!m.script.talk.has(key)) return; m.thing('t_' + id, { x: a.x, z: a.z, y: a.y }, 'use.talk', () => { m.lookAt(m.lead, a); m.fork((function* (): Gen { yield* m.say(key); })(), 'talk'); }, { r: 1.6, once: has }); }
/** Sklenička dvou lidí: krátká výměna, víc soudržnosti. */
function* drink(m: Mission, l: MemberId[]): Gen { const s = m.s; if (s.flags.bar === s.ep) { m.toast('hub.bar.twice'); return; } s.flags.bar = s.ep; yield* m.dark(true, 0.4); m.sfx('pour'); const k = ['bar.' + l.join('.'), 'bar.' + [...l].reverse().join('.')].find((q) => m.script.talk.has(q)) ?? 'bar.any'; yield* m.dark(false, 0.3); if (m.script.talk.has(k)) yield* m.say(k, { cam: 'keep' }); m.coh(6); if (l.includes('danny')) { s.party.danny.vice = Math.min(5, s.party.danny.vice + 0.4); } }
