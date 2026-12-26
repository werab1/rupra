import { clamp, hyp } from '../core/math';
import type { Actor } from '../sim/actor';
import type { Ev } from '../sim/events';
import type { LevelData } from '../sim/leveldata';
import { Mission, noMini, type StageDef } from '../sim/mission';
import type { Stage } from '../render/stage';
import type { View } from '../render/view';
import type { StoryState } from '../story/state';
import type { Script } from '../story/talk';
import { Control } from './control';
import type { Input } from './input';

export interface RunOpt { state: StoryState; stage: StageDef; /** už postavená úroveň */ level?: LevelData; tune?: Partial<Record<'din' | 'dout' | 'dacc' | 'dtime', number>>; script: Script; strs: (k: string) => string; seed: number; /** co ještě přednačíst */ looks?: readonly string[]; /** druhý hráč */ coop?: boolean; prep?: (m: Mission) => void }
/** Řidič: hráč nebo bot. */
export interface Driver { step(m: Mission, dt: number): void }
const STEP = 1 / 60;
/** Jedna běžící etapa: pevný krok simulace, vstup, obraz. */
export class Session {
  m: Mission | null = null; acc = 0; alpha = 0; readonly ctl = [new Control(0), new Control(1)] as const; driver: Driver | null = null; paused = false; stopT = 0; slowT = 0; slowK = 1; ready = false; onEvents: (l: Ev[]) => void = () => undefined; opt: RunOpt | null = null; frames = 0; simMs = 0; lastPick = -1; onStep: ((dt: number) => void) | null = null; freeCam = false; mouse = { x: 0, y: 0 }; private miniWas = { a: false, b: false }; timeScale = 1;
  constructor(readonly st: Stage, readonly view: View, readonly input: Input) {}
  get lead(): Actor | null { return this.m?.w.players[0] ?? null; }
  /** Připraví úroveň, postavy a skript. */
  async open(o: RunOpt, prog: (k: number, what: string) => void = () => undefined): Promise<void> {
    this.close(); this.opt = o; prog(0.02, 'level'); const level = o.level ?? o.stage.level(); await tickFrame(); const m = new Mission(o.state, level, o.script, o.strs, o.seed); this.m = m; if (o.tune) { const d = m.w.diff, t = o.tune; (m.w as { diff: typeof d }).diff = { ...d, in: d.in * (t.din ?? 1), out: d.out * (t.dout ?? 1), acc: d.acc * (t.dacc ?? 1), timing: d.timing * (t.dtime ?? 1), bleedout: d.bleedout * (t.dtime ?? 1) }; } this.view.reset(); prog(0.12, 'level'); this.st.load(level); await tickFrame(); prog(0.25, 'level'); this.view.bind(m); o.prep?.(m); m.start(o.stage.run); m.step(STEP); const looks = new Set<string>([...m.w.actors.map((a) => a.look), ...(o.looks ?? [])]); await this.view.bank.load([...looks], (k) => prog(0.25 + k * 0.7, 'look')); this.view.bank.trim(26, looks); this.view.bind(m); this.view.people.update(0, 1, this.st.cam); this.view.people.capture(); this.view.people.capture(); this.flushEvents(); const cr = o.state.crimes.filter((c) => c.level === level.id); for (const c of cr) this.view.restore(c.marks as never); this.acc = 0; this.ready = true; this.paused = false; this.stopT = 0; this.slowT = 0; for (const c of this.ctl) { c.flush(); c.crouch = false; } prog(1, 'done');
  }
  close(): void { this.ready = false; if (this.m) { this.view.reset(); this.st.unload(); this.m = null; } }
  /** Uloží stopy krve do stavu příběhu, místo činu zůstane. */
  keepScene(): void { const m = this.m; const o = this.opt; if (!m || !o) return; const marks = this.view.gore.scene(); if (!marks.length) return; const c = o.state.crimes.find((q) => q.level === m.level.id); if (c) { c.marks = [...c.marks, ...(marks as never[])].slice(-160); c.ep = o.state.ep; } else { o.state.crimes.push({ level: m.level.id, ep: o.state.ep, marks: marks.slice(-160) as never }); if (o.state.crimes.length > 14) o.state.crimes.shift(); } }
  private flushEvents(): void { const w = this.m!.w; const l = w.ev; if (!l.length) return; w.ev = []; this.view.events(l); this.feel(l); this.onEvents(l); }
  /** Krátké zastavení při tvrdém zásahu. */
  private feel(l: Ev[]): void { for (const e of l) { if (e.k === 'hurt' && e.d.src && e.d.src.ctl >= 0 && e.a !== e.d.src && e.depth > 0 && e.d.type !== 'burn' && e.d.type !== 'acid' && e.d.type !== 'shot') { this.stopT = Math.max(this.stopT, clamp(e.d.force * 0.0011, 0.02, 0.075)); this.input.rumble(clamp(e.d.force / 90, 0.2, 0.9), 90, e.d.src.ctl); } else if (e.k === 'sever' && e.d.src && e.d.src.ctl >= 0) this.stopT = Math.max(this.stopT, 0.085); else if (e.k === 'blocked' && e.parry && e.a.ctl >= 0) { this.stopT = 0.1; this.slowT = 0.35; this.slowK = 0.35; } else if (e.k === 'finev' && /crack|rip|sever|shot|cut/.test(e.what) && e.a.ctl >= 0) this.stopT = Math.max(this.stopT, 0.07); else if (e.k === 'hurt' && e.a.ctl >= 0 && e.hp > 2) this.input.rumble(clamp(e.hp / 40, 0.25, 1), 140, e.a.ctl); else if (e.k === 'boom') this.input.rumble(0.9, 260); } }
  /** Jeden snímek. dt je skutečný čas. */
  frame(dt: number, live = true): void {
    const m = this.m; if (!m || !this.ready) { this.st.render(dt); return; } const w = m.w; dt = Math.min(dt, 0.1); const lead = this.lead; const i = this.input; const on = live && !this.paused; const act = on && !m.bars && !m.mini && m.free && !m.picks && !this.freeCam; let sdt = 0;
    if (!this.paused) { if (!this.driver) { this.ctl[0].frame(i, this.view.cam, w, lead, dt, act || (on && !!m.picks && !m.bars && !m.mini)); if (on) this.talk(m, dt); if (act) this.team(m, w, i); this.mini(m, on); } let k = m.slowmo * this.timeScale; if (this.stopT > 0) { this.stopT -= dt; k *= 0.04; } else if (this.slowT > 0) { this.slowT -= dt; k *= this.slowK; } sdt = dt * k; this.acc += sdt; let n = 0; const t0 = performance.now(); while (this.acc >= STEP && n < 6) { this.acc -= STEP; n++; this.one(); if (m.done || m.failed) break; } if (n >= 6) this.acc = 0; this.simMs = performance.now() - t0; }
    this.alpha = clamp(this.acc / STEP, 0, 1); const c = this.ctl[0]; const v = this.view; v.pt.freeze = v.deb.freeze = w.stopFor ? 1 : 0; if (!this.freeCam) v.update(this.paused ? 0 : sdt, this.alpha, c.aim && !!lead && (lead.it.aim || lead.guard), this.lead); this.st.render(this.paused ? 0 : sdt); v.after(); this.frames++;
  }
  one(): void { const m = this.m!; if (this.driver) this.driver.step(m, STEP); else if (!m.bars && !m.mini && m.free) this.ctl[0].step(this.lead); else this.ctl[0].flush(); m.step(STEP); this.onStep?.(STEP); this.view.people.capture(); this.flushEvents(); }
  /** Rychlé přetočení bez kreslení (testy a snímky). */
  skip(sec: number): void { const n = Math.round(sec * 60); for (let i = 0; i < n && this.m && !this.m.done && !this.m.failed; i++) { this.one(); if (i % 2 === 0) { this.view.people.update(STEP * 2, 1, this.st.cam); this.view.gore.update(STEP * 2); this.view.pt.update(STEP * 2, this.st.cam); this.view.deb.update(STEP * 2); this.view.beams.update(STEP * 2); this.view.orbs.update(STEP * 2); this.view.rings.update(STEP * 2); } } }
  private talk(m: Mission, dt: number): void { void dt; const i = this.input; if (m.line && m.bars && (i.hit('skip') || i.hit('attack') || i.hit('use'))) m.next = true; const p = m.picks; if (!p) return; const n = p.opts.length; if (i.hit('w1')) p.sel = 0; else if (i.hit('w2') && n > 1) p.sel = 1; else if (i.hit('w3') && n > 2) p.sel = 2; else if (i.hit('w4') && n > 3) p.sel = 3; }
  private cmdT = 0;
  /** Přepnutí postavy a povel parťákovi: krátce = co mám před sebou, podruhé zpátky ke mně. */
  private team(m: Mission, w: Mission['w'], i: Input): void {
    const a = this.lead; if (!a) return; this.cmdT -= 1 / 60; if (i.hit('swap') && a.able && !a.a && !m.onlyLead) { if (!m.handOver(a)) w.emit({ k: 'sfx', id: 'error', x: a.x, y: a.y, z: a.z }); } if (!i.hit('cmd') || !w.crew.some((c) => c !== a && c.able)) return; const c = this.view.cam; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); let t: Actor | null = null, bd = 0.32; for (const q of w.actors) { if (!q.alive || q.ignore || !w.hostile(a, q) || (q.hero && !q.exposed)) continue; const d = a.dist(q); if (d > 24) continue; const e = 1 - ((q.x - a.x) * s + (q.z - a.z) * k) / (d || 1); if (e < bd) { bd = e; t = q; } }
    const u = t ? null : (w.uses.filter((q) => !q.off && q.obj && hyp(q.x - a.x, q.z - a.z) < 9 && (!q.who || w.crew.some((p) => p !== a && q.who!(p)))).sort((p, q) => hyp(p.x - a.x, p.z - a.z) - hyp(q.x - a.x, q.z - a.z))[0] ?? null); const o = w.order; if (t && !(o.k === 'attack' && o.a === t)) { o.k = 'attack'; o.a = t; } else if (u && o.k !== 'use') { o.k = 'use'; o.u = u; } else if (o.k === 'follow') { o.k = 'hold'; const p = w.crew.find((q) => q !== a)!; o.x = p.x; o.z = p.z; } else o.k = 'follow'; o.t = w.t; w.emit({ k: 'sfx', id: 'whistle', x: a.x, y: a.y + 1.5, z: a.z }); m.toast('hud.order.' + o.k);
  }
  private mini(m: Mission, on: boolean): void { const q = noMini(); const i = this.input; if (m.mini && on) { const [x, y] = i.move(0); q.x = x; q.y = y; const [tx, ty] = i.turn(1 / 60, 0); q.dx = i.mdx + (i.device === 'pad' ? tx * 260 : 0); q.dy = i.mdy + (i.device === 'pad' ? ty * 260 : 0); q.a = i.held('attack') || i.held('use'); q.b = i.held('aim'); q.aP = i.hit('attack') || i.hit('use') || i.hit('dodge'); q.bP = i.hit('aim'); q.q = i.held('sk1'); q.e = i.held('sk2'); } m.miniIn = q; this.miniWas = { a: q.a, b: q.b }; }
  dist(a: { x: number; z: number }): number { const c = this.st.cam.position; return hyp(a.x - c.x, a.z - c.z); }
}
export const tickFrame = (): Promise<void> => new Promise((r) => setTimeout(r, 0));
