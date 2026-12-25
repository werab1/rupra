import { describe, expect, it } from 'vitest';
import { LevelBuilder } from '../src/sim/builder';
import { S } from '../src/geo/styles';
import { DIFFS, slot, World } from '../src/sim/world';
import { foe, hero, member, raise, wireSummons } from '../src/sim/spawn';
import { FOES, type FoeId } from '../src/data/foes';
import { HEROES } from '../src/data/kits';
import { finish } from '../src/sim/finish';
import { useTick } from '../src/sim/uses';
import { FIN } from '../src/data/finishers';

const arena = () => { const b = new LevelBuilder('arena', [-20, -20, 20, 20], { sky: ['#101418', '#1b1f24', '#2a2a22'], fog: ['#1b1f24', 0.02], amb: ['#8090a0', 0.5], room: 'hall', amb1: 'hum', grade: { exp: 1, sat: 1, con: 1, lift: 0, gain: 1, vig: 0.2, grain: 0 } } as never); b.floor(-20, -20, 20, 20, S.concrete, 0, 'stone'); b.prop('crate', 4, 0, 0); b.prop('crate', -4, 3, 0.4); b.prop('barrier', 0, 6, 0); b.prop('barrel_boom', 6, 6, 0); b.prop('desk', -6, -3, 0); return b.done(); };
const run = (w: World, s: number) => { for (let i = 0; i < s * 60; i++) { for (const a of w.crew) if (a.ctl < 0 && a.brain) useTick(w, a); w.step(1 / 60); w.ev.length = 0; for (const a of w.actors) { if (!Number.isFinite(a.x + a.y + a.z + a.yaw + a.hp)) throw new Error('NaN u ' + a.name + ' v ' + w.t); } } };
describe('simulace', () => {
  it('parta porazí strážné a je to deterministické', () => { const go = () => { const w = new World(arena(), DIFFS.story, 7); wireSummons(w); member(w, 'maggie', { x: 0, z: -10, weapons: [slot('shotgun', 40), slot('ripper')], ctl: -1 }); member(w, 'danny', { x: 1, z: -11, weapons: [slot('chain')] }); for (let i = 0; i < 4; i++) foe(w, 'guard', -6 + i * 4, 12, { alert: true }); run(w, 90); return { dead: w.actors.filter((a) => a.st === 'dead').length, k: w.st.kills, x: w.crew[0]!.x, sev: w.st.sever }; }; const a = go(), b = go(); expect(a).toEqual(b); expect(a.k).toBeGreaterThanOrEqual(3); });
  it('každý archetyp umí bojovat bez pádu', () => { for (const id of Object.keys(FOES) as FoeId[]) { const w = new World(arena(), DIFFS.pro, 3); wireSummons(w); const m = member(w, 'theo', { x: 0, z: -6, weapons: [slot('nailgun', 200)] }); m.maxHp = m.hp = 5000; const f = foe(w, id, 3, 9, { alert: true }); foe(w, id, -3, 9, { alert: true }); run(w, 25); expect(m.hp < 5000 || !f.alive, id).toBe(true); } }, 60000);
  it('každý hrdina použije schopnosti', () => { for (const id of HEROES) { const w = new World(arena(), DIFFS.pro, 5); wireSummons(w); const m = member(w, 'danny', { x: 0, z: -4 }); m.maxHp = m.hp = 9000; const h = hero(w, id, 0, 6, { exposed: true, alert: true }); h.maxHp = h.hp = 9000; run(w, 20); expect(m.hp, id).toBeLessThan(9000); } }, 60000);
  it('všechna zakončení doběhnou a zabijí', () => { for (const id of Object.keys(FIN)) { const w = new World(arena(), DIFFS.pro, 5); const m = member(w, 'maggie', { x: 0, z: 0, weapons: [slot('crowbar')] }); const f = foe(w, 'guard', 0, 1.2, { calm: true }); f.st = 'wounded'; f.data.wm = 2; expect(finish(w, m, f, id), id).toBe(true); run(w, 4); expect(f.st, id).toBe('dead'); expect(m.a, id).toBeNull(); expect(m.st).toBe('ok'); } });
  it('mrtvý vstane a zvednutý parťák žije', () => { const w = new World(arena(), DIFFS.pro, 5); const a = member(w, 'maggie', { x: 0, z: 0 }), b = member(w, 'ruth', { x: 1, z: 0 }); const f = foe(w, 'guard', 6, 6, { calm: true }); w.kill(f); run(w, 1); expect(f.st).toBe('dead'); raise(w, f, 'dead'); expect(f.alive).toBe(true); w.kill(f); w.down(b); expect(b.st).toBe('down'); void a; run(w, 9); expect(b.st).toBe('ok'); });
});
