import { vila } from '../../levels/e11';
import type { Actor } from '../../sim/actor';
import type { Gen, Mission, Spot } from '../../sim/mission';
import { beat, kneel, prop, removal, rest, ways } from '../kit';
import { begin, close, gather, leave, march, up } from '../kit2';
import { hurt, lasers } from '../kit3';
import { ep } from './def';

const PI = Math.PI, H = PI / 2, CARA = ['cara0', 'cara1', 'cara2', 'cara3'];
/** Ada a Ida: jeden Graft, dvě těla, jedna mysl. */
function dve(m: Mission, a: Spot, b: Spot): [Actor, Actor] { const A = m.hero('duet', a, { tag: 'duet' }); const I = m.hero('duet', b, { tag: 'duet2', look: 'duet2' }); I.name = 'duet2'; return [A, I]; }
/** Etapa 1: dvě smlouvy, dvě půlky domu a právnička přesně na čáře. */
function* den(m: Mission): Gen {
  const w = m.w; const [A, I] = dve(m, 'b1', 'b2'); for (const q of [A, I]) { prop(q, 'hips'); q.essential = true; q.brain = null; q.yaw = q.it.yaw = PI; } const ir = m.npc('irma', 'irma', 'irma', { still: true, brave: true, essential: true, loop: 'write' }); ir.noHurt = true; let konec = false;
  yield* begin(m, ['start', 'start2'], { music: ['stealth', 0.2], t: 'ep.t', sub: 'ep.s1' }); m.free = false; m.cut([0, 1.7, -14.6], [0, 1.5, -9.8], 42, { p2: [0, 1.6, -13.4], hand: 1 }); m.bars = true; const k = yield* m.say('vitani', { cam: 'keep' }); m.uncut(); m.bars = false; m.flag('smlouva_' + k); m.sfx('paper'); leave(m, A, { x: -3.4, z: -6.6 }); leave(m, I, { x: 3.4, z: -6.6 }); m.w.later(3, () => { for (const q of [A, I]) if (!q.gone) w.remove(q); }); m.free = true;
  m.fork(lasers(m, CARA, { on: 2.6, off: 2.2, dmg: 16, stop: () => konec, phase: (i) => i * 1.2 }), 'cara'); m.hint('h_cara', 10); yield* m.goto('t_irma', 'irma', { r: 2.6 }); m.lookAt(ir, m.lead); yield* m.say('irma');
  const bili = m.foes('bili', [['thug', 'hA1', { name: 'hajduk_a' }], ['goon', 'hA2', { name: 'hajduk_a' }]], { calm: true }), cerni = m.foes('cerni', [['thug', 'hB1', { name: 'hajduk_b' }], ['goon', 'hB2', { name: 'hajduk_b' }]], { calm: true }); for (const g of [...bili, ...cerni]) g.team = 'mob'; for (const g of cerni) g.team = 'law'; let n = 0; const vzal = (): void => { m.sfx('page'); if (n++) { m.shout('druha'); return; } w.war('mob', 'law'); w.war('mob', 'crew'); w.war('law', 'crew'); m.wake('bili'); m.wake('cerni'); m.shout('prvni'); m.music('fire', 0.6); };
  for (const [x, y] of [['mob', 'crew'], ['law', 'crew'], ['mob', 'law']] as const) w.truce(x, y); yield* gather(m, 't_pulky', [{ at: 'pulA', on: vzal }, { at: 'pulB', on: vzal }], { label: 'use.pulka', clip: 'search', hold: 1.2 });
  yield* m.use('t_srovnat', 'stul', { r: 1.7, hold: 1, clip: 'use', label: 'use.srovnat' }); konec = true; for (const g of [...bili, ...cerni]) if (g.alive) { g.team = 'none'; m.flee(g, 'venku'); } up(m); m.music('sad', 0.4); yield* m.say('jeden'); m.sfx('clock'); yield* close(m, 'pozvani');
}
/** Obě odběhnou na dané místo a chvíli tam zůstanou. */
function* spolu(m: Mission, A: Actor, I: Actor, a: Spot, b: Spot, sec: number, loop: Actor['loop']): Gen { for (const q of [A, I]) q.ignore = q.noHurt = true; m.fork((function* (): Gen { yield* march(m, I, b, { run: true, max: 4 }); })(), 'ida'); yield* march(m, A, a, { run: true, max: 4 }); yield 0.3; for (const q of [A, I]) { q.still = true; q.loop = loop; q.vx = q.vz = 0; q.shock = sec; q.ignore = q.noHurt = false; } yield sec; for (const q of [A, I]) { q.still = false; q.loop = ''; } }
/** Etapa 2: každá rána patří oběma tělům. */
function* noc(m: Mission): Gen {
  const w = m.w; const [A, I] = dve(m, 'ada', 'ida'); for (const q of [A, I]) { q.ignore = q.still = true; q.loop = 'pose_hero'; q.essential = true; } const ir = m.npc('irma', 'irma', 'irma', { still: true, brave: true, essential: true, loop: 'write' }); ir.noHurt = true; let konec = false, irOk = false;
  yield* begin(m, [{ x: -1.3, z: -6.4, yaw: 0 }, { x: 1.4, z: -6.5, yaw: 0 }], { music: ['boss_duet', 0.6], t: 'ep.s2', talk: 'boj' }); for (const q of [A, I]) { q.ignore = q.still = false; q.loop = ''; q.dmgMul = 0.3; } I.dmgMul = 0.15; m.hint('h_dve', 9);
  // co se stane jedné, stane se oběma
  m.fork((function* (): Gen { let p = A.hp; while (!konec) { const h = Math.min(A.hp, I.hp); if (h < p - 0.5) for (const q of [A, I]) if (q.hp > h + 0.5) { q.hp = h; m.fx('ribbon', q, 1, 0.5, 1.1); } A.hp = I.hp = h; p = h; yield 0.05; } })(), 'zrcadlo');
  const ti = m.task('t_irma2', 'use', { a: ir, r: 1.8, opt: true }); m.thing('odved', 'irma', 'use.odved', () => { irOk = true; m.end(ti); ir.still = false; ir.loop = ''; m.shout('irma_jde'); m.send(ir, 'stranou', { run: true, face: H }); }, { r: 1.9, hold: 0.8, at: ir });
  m.fork((function* (): Gen { yield 24; while (!konec) { if (!m.bars && !m.line) m.shout('natri'); for (let i = 0; i < 6; i++) m.fx('sparks', { x: 0, z: -7 + i * 2.4, y: 0.1, yaw: 0 }, 0.7, 2.4, 0.4); yield 2.6; if (konec) return; m.sfx('laser', [0, 0]); m.sfx('glass', [0, 1]); for (let i = 0; i < 7; i++) m.fx('ribbon', { x: 0, z: -7 + i * 2.1, y: 0.2, yaw: 0 }, 1.8, 0.7, 1); for (const q of w.actors) if (!q.gone && q !== A && q !== I && Math.abs(q.x) < 0.8 && q.z < 6) { if (q === ir) { if (!irOk) { ir.noHurt = ir.essential = false; w.kill(ir, { type: 'cut', src: null, part: 0, x: ir.x, y: 1.1, z: ir.z, force: 120, dx: 1 }); m.guest('irma', false); m.end(ti); w.dropUse('odved'); m.shout('irma_konec'); } } else hurt(m, q, 45, 'cut', { force: 80, dx: 1 }); } yield 15; } })(), 'rez');
  yield* ways(m, A, [
    { id: 'podpis', gen: function* () { yield* m.use('w_podpis', 'stul', { r: 1.8, hold: 1.5, clip: 'write', label: 'use.podpis' }); m.sfx('paper', 'stul'); m.shout('podpis'); yield* spolu(m, A, I, { x: -1.3, z: 0.8 }, { x: 1.3, z: 0.8 }, 3, 'write'); m.sfx('stamp'); } },
    { id: 'cil', gen: function* () { yield* m.use('w_cil', 'matka', { r: 1.7, hold: 1, clip: 'shove', label: 'use.matka' }); m.sfx('glass', 'matka'); m.shout('matka'); yield* spolu(m, A, I, { x: -7, z: 2.1 }, { x: -8.3, z: 2.1 }, 2.6, 'dizzy'); m.sfx('boom', A); for (const q of [A, I]) q.setAct('stagger', 'stagger', 1.4); } },
    { id: 'odpoved', gen: function* () { yield* m.use('w_odpoved', 'tel', { r: 1.7, hold: 1.4, clip: 'phone', label: 'use.zavolat' }); m.sfx('phone', 'tel'); m.shout('vola'); yield 2.6; m.shout('mne'); for (const q of [A, I]) { q.shock = 3; q.setAct('stagger', 'stagger', 1.4); } yield 1; } },
  ], 2); I.exposed = true; A.dmgMul = I.dmgMul = 0.22; m.shout('rozlad'); yield* beat(m, A, { phases: [[0.5, () => { m.shout('pul'); rest(m, 0.5); }]] }); konec = true; kneel(m, I); m.boss = null; up(m); rest(m, 0.8); m.music('sad', 0.5); if (ir.alive) { m.guest('irma', true); m.end(ti); w.dropUse('odved'); }
  m.tele(I, { x: A.x + 0.5 * (A.x > 0 ? -1 : 1) + 0.7, z: A.z, yaw: A.yaw }); I.x = A.x + (A.x > 6 ? -1.1 : 1.1); yield* m.say('jedna'); const f = yield* removal(m, 'duet', A, { talk: 'graft' }); I.noHurt = I.essential = false; if (f === 'spared') { m.sfx('exhale', I); w.kill(I, { type: 'bleed', src: null, part: 0, x: I.x, y: 0.4, z: I.z, force: 2 }); m.flag('duet_zije'); } else w.kill(I, { type: 'cut', src: null, part: 0, x: I.x, y: 0.4, z: I.z, force: 4 }); yield* close(m, 'konec');
}
export const E11 = ep({ n: 11, title: 'Split Custody', guest: 'irma', heroes: ['duet'], text: 'ep11', looks: ['duet2', 'thug1', 'thug2', 'thug3', 'cs_goon1', 'cs_goon2'], stages: [{ id: 'e11_den', level: () => vila('e11_den', false), run: den, music: 'stealth' }, { id: 'e11_noc', level: () => vila('e11_noc', true), run: noc, music: 'boss_duet' }] });
