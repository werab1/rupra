import { motel } from '../../levels/e02';
import { pawnshop } from '../../levels/base';
import type { Actor } from '../../sim/actor';
import type { Gen, Mission } from '../../sim/mission';
import { HackMini } from '../minis/hack';
import { beat, dismiss, haul, left, removal, rest } from '../kit';
import { ep } from './def';

const PI = Math.PI, PI2 = PI / 2;
/** Etapa 1: motel, recepční a hrdina, u kterého je každá rána ve slevě. */
function* repo(m: Mission): Gen {
  const w = m.w; m.fade = 1; m.fadeTo = 0; const [M, T] = m.crew('start', ['maggie', 'theo'], { weapons: { maggie: ['ripper', 'fists'], theo: ['crowbar'] } }) as [Actor, Actor]; m.tele(T, 'start2'); m.music('stealth', 0.3); const dot = m.npc('dot', 'dot', 'dot', { still: true, brave: true, h: 1.62, essential: true }); m.pose(dot, 'write'); m.npc('soused', 'civ_4', 'soused', { still: true }); m.pose(m.npc('soused2', 'old_2', 'soused2', { still: true }), 'phone');
  const cou = m.hero('coupon', 'coupon', { tag: 'coupon' }); cou.ignore = true; cou.noHurt = true; cou.still = true; cou.loop = 'phone'; yield 0.8; m.title('ep.t', 'ep.s1'); yield* m.say('dodavka'); m.hint('h_swap', 8);
  // klíč od dvanáctky: zaplatit, vyhrožovat, nebo upravit rezervaci
  yield* m.goto('t_recepce', 'pult', { r: 1.8 }); m.lookAt(dot, M); let key = ''; for (let i = 0; !key; i++) { const c = yield* m.say(i ? 'dot_znovu' : 'dot_uvod'); if (c === 'plati') { m.s.money -= 48; m.toast('paid', { n: 48 }); key = 'plati'; } else if (c === 'hrozba') { m.coh(-3); m.heat(0.3); key = 'hrozba'; } else if (yield* m.play1(new HackMini(m.rng.int(1, 9999), 5, 4, 32, m.t9('hack_dot')), 't_hack')) key = 'hack'; else m.toast('hack_fail'); }
  m.flag('e2_' + key); yield* m.say('klic_' + key); m.w.site.unlock('r12'); m.toast('key12'); m.pose(dot, 'write'); yield* m.goto('t_dvanact', 'uDvanact', { r: 2 }); yield* m.say('dvere', { cam: 'free' }); yield* m.goto('t_dovnitr', [23.4, 5.7], { r: 1.3 });
  // Captain Coupon
  m.lookAt(cou, m.lead); cou.loop = 'pose_hero'; m.music('boss', 0.4); m.sfx('jin_shop'); yield* m.say('coupon'); cou.ignore = cou.noHurt = cou.still = false; cou.loop = ''; let hits = 0, said = 0; const un = (h: Actor): void => { hits++; if (hits % 4 === 1) m.toast('sale' + (1 + (Math.floor(hits / 4) % 4))); w.emit({ k: 'fx', id: 'coupon', x: h.x, y: h.y + 1, z: h.z, r: 1.2 }); };
  const hp0 = cou.maxHp; cou.maxHp = cou.hp = 420; let last = cou.hp; const cnt = m.fork((function* (): Gen { for (;;) { if (cou.hp < last - 6) { un(cou); } last = cou.hp; if (hits > 5 && said < 1) { said = 1; m.shout('sleva1'); } if (hits > 14 && said < 2) { said = 2; m.shout('sleva2'); } yield 0.05; } })(), 'slevy');
  yield* beat(m, cou, { id: 't_coupon', at: 0.3 }); cnt.end = true; void hp0; m.vars.hits = Math.max(24, hits); cou.team = 'none'; m.music('stealth', 0.4); yield* m.say('spoutany'); cou.loop = 'tied'; cou.essential = true; cou.noHurt = true;
  // obklíčení
  m.sfx('siren', 'b'); m.sfx('crowdup', 'c'); m.music('siege', 0.6); w.site.setLight('volno', 0); yield* m.say('obklicen', { cam: 'free' }); let safe = false; const dT = m.task('t_dot', 'use', { ...m.at('roleta'), r: 1.8, opt: true }); m.thing('roleta', 'roleta', 'use.shutter', () => { safe = true; m.end(dT); m.sfx('rolldoor', dot); m.tele(dot, { x: -20.6, z: 10.4, yaw: 0 }); m.pose(dot, 'cower'); m.chat('dot_roleta'); }, { r: 1.9, hold: 0.8, clip: 'lever' });
  rest(m); m.foes('obl', [['guard', 'b'], ['guard', 'a'], ['guard', 'b']], { alert: true }); const hl = m.fork(haul(m, 't_van', cou, 'van', { r: 2.6, onLift: () => m.shout('nese') }), 'nese'); const s0 = m.t; yield () => hl.end || (left(m, 'obl') <= 1 && !!cou.rides) || m.t - s0 > 45;
  yield 2; rest(m); const glu = m.hero('gluehound', 'glue', { tag: 'gluehound', exposed: true }); glu.maxHp = glu.hp = 230; glu.dmgMul = 0.6; m.sfx('squelch', glu); m.shout('glue_vstup');  let gone = false; m.fork((function* (): Gen { glu.essential = true; yield () => glu.hp < glu.maxHp * 0.66 || glu.st !== 'ok'; gone = true; glu.st = 'ok'; glu.noHurt = true; glu.brain = null; m.shout('glue_utek'); w.emit({ k: 'fx', id: 'glue', x: glu.x, y: 0.2, z: glu.z, r: 2 }); m.sfx('rip', glu); yield 1.1; w.remove(glu); if (!hl.end) m.foes('obl', [['riot', 'c'], ['guard', 'd']], { alert: true }); })(), 'glue');
  // kdo nestihl roletu, toho trefí zbloudilá kulka
  m.fork((function* (): Gen { yield 42; if (safe) return; m.end(dT); w.dropUse('roleta'); m.sfx('smg', dot); m.sfx('glass', dot); yield 0.4; dot.essential = false; dot.noHurt = false; w.kill(dot, { type: 'shot', src: null, x: dot.x, y: 1.3, z: dot.z, force: 40, dz: 1 }); m.shout('dot_padla'); })(), 'dot');
  yield () => hl.end; m.bot = null; if (!safe && dot.alive) { safe = true; m.tele(dot, 'dot'); } m.end(dT); w.dropUse('roleta');
  // účet: všechny odložené rány přijdou najednou
  m.free = false; const by = cou.rides ?? M; m.bear(by, null, 0, { x: -21.6, z: -3.6, yaw: PI2 }); m.pose(cou, 'tied'); if (!gone) { w.remove(glu); } dismiss(m, 'obl'); m.guest('dot', safe && dot.alive); m.music('siege', 0.2); let hitter: Actor = M; if (dot.alive) { hitter = dot; m.pose(dot, '', false); m.tele(dot, { x: -20.4, z: -1.0, yaw: PI }); m.send(dot, { x: -21.4, z: -2.5 }, { near: 0.35 }); yield 1.1; yield* m.say(key === 'plati' ? 'ucet_zaplaceno' : 'ucet'); } else { m.tele(M, { x: -21.3, z: -2.5, yaw: PI }); yield* m.say('ucet_maggie'); }
  hitter.yaw = hitter.it.yaw = Math.atan2(cou.x - hitter.x, cou.z - hitter.z); m.bars = true; m.cut([-19.4, 1.5, -2.2], [-21.5, 1.0, -3.2], 38); m.play(hitter, 'g_slap', 0.7); yield 0.28; m.sfx('slap', cou); yield 0.9; m.music('siege', 0); yield* m.say('ticho', { cam: 'keep' }); cou.noHurt = false; for (let i = 0; i < 26; i++) { m.sfx(m.rng.pick(['fist', 'meat', 'bone', 'fist']), cou); w.emit({ k: 'fx', id: i % 5 ? 'coupon' : 'bone', x: cou.x, y: cou.y + 0.9, z: cou.z, r: 1 }); cou.bloodOn = Math.min(1, cou.bloodOn + 0.05); cou.setAct(i % 2 ? 'hit_l' : 'hit_r', 'cine', 0.2); if (i % 6 === 0) m.toast('due', { n: 1 + i * 4 }); yield Math.max(0.05, 0.24 - i * 0.011); }
  m.sfx('bonebig', cou); cou.noHurt = true; cou.loop = 'lie'; yield 0.8; yield* m.say('odjezd', { cam: 'keep' }); m.fadeTo = 1; yield 1.2;
}

/** Etapa 2: zadní místnost zastavárny a první operace. */
function* table(m: Mission): Gen {
  m.fade = 1; m.fadeTo = 0; const [M, T] = m.crew('operace', ['maggie', 'theo'], { weapons: { maggie: ['fists'], theo: ['fists'] } }) as [Actor, Actor]; m.music('sad', 0.3); const p = m.at('operace'); const cou = m.hero('coupon', { x: p.x, z: p.z, yaw: 0 }, { tag: 'coupon' }); cou.ignore = cou.noHurt = cou.essential = true; cou.brain = null; cou.bloodOn = 0.45; m.lay(cou, { x: p.x + 1.1, z: p.z + 0.9, yaw: PI2 }, 'lie'); m.tele(T, { x: p.x - 0.8, z: p.z - 0.6, yaw: 0.6 }); yield 0.8; m.title('ep.s2'); yield* m.say('stul'); m.hint('h_graft', 9);
  yield* removal(m, 'coupon', cou, { talk: 'graft', noChoice: 'dead' }); yield 0.8; m.music('base', 0.3); m.lookAt(M, T); const c = yield* m.say('offset'); m.flag('e2_' + c); if (c === 'jdu') m.coh(4); m.s.money += 180; m.flag('repo'); m.toast('joined'); yield* m.goto('t_out2', 'pult', { r: 1.8 }); yield* m.say('zed'); m.fadeTo = 1; yield 1.2;
}

export const E02 = ep({ n: 2, title: 'Repo', guest: 'dot', heroes: ['coupon', 'gluehound'], text: 'ep02', noBase: true, crew: () => ['maggie', 'theo'], looks: ['gluehound', 'hg_guard1', 'hg_guard2', 'hg_guard3', 'hg_riot', 'hg_handler', 'hound', 'drone'], stages: [{ id: 'e02_motel', level: motel, run: repo, music: 'stealth' }, { id: 'e02_stul', level: () => pawnshop('e02_stul', {}), run: table, music: 'base' }] });
