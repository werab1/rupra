import { yawOf } from '../core/math';
import type { ClipId } from '../anim/clips';
import type { DmgType } from '../data/weapons';
import type { Actor } from './actor';
import type { PartId } from './body';
import { dmg, knock, sever } from './damage';
import type { World } from './world';

/** Pomocník pro naskriptovanou smrt: časová osa nad dvojicí hrdina a oběť. */
class Kill {
  readonly dx: number; readonly dz: number; private ground: number; constructor(readonly w: World, readonly h: Actor, readonly v: Actor) { const l = h.dist(v) || 1; this.dx = (v.x - h.x) / l; this.dz = (v.z - h.z) / l; this.ground = v.gy; }
  at(t: number, f: () => void): this { this.w.later(t, f); return this; }
  hero(id: ClipId, d: number, t = 0): this { return this.at(t, () => { this.h.setAct(id, 'fin', d); }); }
  vic(id: ClipId, d: number, t = 0): this { return this.at(t, () => { this.v.setAct(id, 'finv', d); }); }
  loop(id: Actor['loop'], t = 0): this { return this.at(t, () => { this.v.clearAct(); this.v.loop = id; }); }
  fx(id: string, t = 0, r = 1, y = 1, dur = 0.6): this { return this.at(t, () => this.w.emit({ k: 'power', a: this.h, id, x: this.v.x, y: this.v.y + y, z: this.v.z, r, t: dur })); }
  body(id: string, t = 0, dur = 1): this { return this.at(t, () => this.w.emit({ k: 'fx', id: 'body:' + id, x: this.v.x, y: this.v.y + 1, z: this.v.z, a: this.v, t: dur })); }
  sfx(id: string, t = 0): this { return this.at(t, () => this.w.emit({ k: 'sfx', id, x: this.v.x, y: this.v.y + 1, z: this.v.z })); }
  hurt(type: DmgType, part: PartId, t: number, force = 60): this { return this.at(t, () => this.w.emit({ k: 'hurt', a: this.v, d: this.d(type, part, force), depth: 3, armor: false, hp: 40 })); }
  private d(type: DmgType, part: PartId, force: number) { return dmg({ src: this.h, amt: 60, force, type, part, x: this.v.x, y: this.v.y + (part === 1 ? 1.6 : part > 3 ? 0.5 : 1.15), z: this.v.z, dx: this.dx, dy: 0.2, dz: this.dz }); }
  cut(part: PartId, t: number, force = 100): this { return this.at(t, () => sever(this.w, this.v, part, this.d('cut', part, force))); }
  burst(t: number): this { return this.at(t, () => sever(this.w, this.v, 1, this.d('boom', 1, 180))); }
  /** Zvedne oběť do výšky y během času. */
  lift(y: number, t: number, dur: number): this { return this.at(t, () => { const v = this.v; v.floatH = y; v.data.lift = dur + 0.2; v.data.keepf = 1; }); }
  near(d: number, t: number): this { return this.at(t, () => { const { h, v } = this; h.x = v.x - Math.sin(v.yaw + Math.PI) * d; h.z = v.z - Math.cos(v.yaw + Math.PI) * d; h.yaw = h.it.yaw = yawOf(v.x - h.x, v.z - h.z); }); }
  behind(d: number, t: number): this { return this.at(t, () => { const { h, v } = this; h.x = v.x - Math.sin(v.yaw) * d; h.z = v.z - Math.cos(v.yaw) * d; h.yaw = h.it.yaw = v.yaw; }); }
  bring(d: number, t: number): this { return this.at(t, () => { const { h, v } = this; v.x = h.x + this.dx * d; v.z = h.z + this.dz * d; }); }
  /** Konec: hadrové tělo s rychlostí (vpřed, nahoru, do strany). */
  die(t: number, f = 0, up = 0, side = 0, type: DmgType = 'power'): this { return this.at(t, () => { const { v, w } = this; v.floatH = 0; v.data.keepf = 0; v.essential = v.noHurt = false; const vx = this.dx * f + this.dz * side, vz = this.dz * f - this.dx * side; v.vx = vx; v.vz = vz; v.vy = up; w.emit({ k: 'knock', a: v, dx: vx, dy: up, dz: vz }); v.st = 'dead'; v.hp = 0; v.loop = ''; v.clearAct(); v.killer = this.h.kind; w.emit({ k: 'die', a: v, d: dmg({ src: this.h, amt: 100, force: Math.hypot(f, up, side) * 8, type, x: v.x, y: v.y + 1.1, z: v.z, dx: this.dx, dy: up > 0 ? 0.6 : 0, dz: this.dz }) }); void this.ground; }); }
  gone(t: number): this { return this.at(t, () => { this.v.ghost = true; this.w.emit({ k: 'fx', id: 'body:gone', x: this.v.x, y: this.v.y, z: this.v.z, a: this.v }); }); }
  thing(prop: string, t: number, side: number, v = 24, y = 1): this { return this.at(t, () => { const q = this.v; const x = q.x + this.dz * side, z = q.z - this.dx * side; const sx = Math.sign(side); this.w.throwIt({ kind: 'prop', x, y: q.y + y, z, vx: -this.dz * sx * v, vy: y > 3 ? -v : 0.6, vz: this.dx * sx * v, src: this.h, fuse: 3, p: 0, r: 1, slot: '', prop, grav: 0.3, big: true, onHit: () => undefined }); }); }
  shake(t: number, v = 0.6): this { return this.at(t, () => this.w.emit({ k: 'shake', v })); }
}
type K = (k: Kill) => number;
/** Tři různé smrti pro každého ze sedmnácti. Střídají se podle počitadla v uložené hře. */
export const KILLS: Record<string, readonly K[]> = {
  sovereign: [
    (k) => { k.hero('g_open', 1.2).vic('choke', 1.6).fx('gravwell', 0.1, 1.4, 0).sfx('heart', 0.2).sfx('heart', 0.6).sfx('heart', 0.9).loop('crushed', 1.3).hurt('crush', 0, 1.5, 40).sfx('crack', 1.5).body('crush', 1.5, 0.5).die(2.1, 0, 0); return 2.6; },
    (k) => { k.hero('snap', 1).lift(1.6, 0.1, 1.8).loop('floatz', 0.1).fx('implode', 1.1, 1.2).body('fold', 1.1, 0.5).sfx('crack', 1.15).sfx('crack', 1.3).hurt('crush', 0, 1.4, 120).cut(2, 1.45).cut(5, 1.5).cut(3, 1.55).die(1.75, 0, -4); return 2.6; },
    (k) => { k.hero('g_one', 1).fx('gravup', 0.2, 1.6, 0, 1).loop('floatz', 0.2).lift(2.2, 0.2, 0.9).die(1.1, 0, 17).sfx('whoosh', 1.1); return 3.6; },
  ],
  sunday: [
    (k) => { k.hero('cast2', 1).body('age', 0.3, 1.3).vic('stagger', 1.2, 0.3).fx('age', 0.3, 1.2).loop('beg', 1.2).sfx('clock', 0.3).die(2.0, 0, 0).body('dust', 2.1, 1.4); return 3.2; },
    (k) => { k.hero('snap', 0.6).fx('timestop', 0.1, 6, 1, 0.8).sfx('clockstop', 0.1).hurt('pierce', 0, 0.8, 30).hurt('pierce', 2, 0.84, 30).hurt('pierce', 4, 0.88, 30).hurt('pierce', 1, 0.92, 30).vic('stagger', 0.8, 0.8).die(1.4, 1, 0); return 2.2; },
    (k) => { for (let i = 0; i < 4; i++) { k.fx('time', 0.2 + i * 0.22, 0.8); if (i % 2) k.behind(0.9, 0.2 + i * 0.22); else k.near(0.9, 0.2 + i * 0.22); k.hurt('cut', ([2, 5, 0, 1] as PartId[])[i]!, 0.26 + i * 0.22, 40); } k.hero('o_r2l', 0.4, 0.9).cut(1, 1.25).die(1.35, 0, 0.5); return 2.2; },
  ],
  panopticon: [
    (k) => { k.hero('cast2', 0.8).fx('glassnova', 0.4, 2.5).sfx('glass', 0.4).hurt('cut', 0, 0.45, 60).hurt('cut', 1, 0.5, 60).cut(2, 0.55).cut(3, 0.62).vic('stagger', 0.7, 0.45).die(1.2, 2, 1); return 2.2; },
    (k) => { k.hero('g_point', 1.2).vic('choke', 1.4).sfx('glasscreak', 0.2).fx('glass', 1.1, 0.8, 1.2).hurt('pierce', 0, 1.1, 90).hurt('pierce', 0, 1.2, 90).burst(1.35).die(1.45, 0, 0); return 2.4; },
    (k) => { k.hero('g_hush', 1).fx('mirror', 0.2, 1.2, 1, 1).at(0.2, () => k.w.onSummon?.(k.h, 'decoy', 1, 1.6, 'glass')).hurt('cut', 0, 0.9, 60).vic('hit_b', 0.5, 0.9).hurt('cut', 1, 1.2, 60).cut(1, 1.25).die(1.35, 1.5, 0); return 2.3; },
  ],
  motherrot: [
    (k) => { k.hero('g_open', 1.4).vic('choke', 1.2).body('rot', 0.2, 1.6).sfx('squelch', 0.5).loop('kneel_hands', 1.1).fx('spores', 1.6, 1.4, 1.5).hurt('acid', 1, 1.6, 50).burst(1.75).die(1.9, 0, 0); return 2.8; },
    (k) => { k.hero('slam', 1).fx('roots', 0.45, 1.6, 0, 2).vic('stagger', 0.6, 0.45).cut(5, 0.9).loop('crawl', 1).body('sink', 1.2, 1.4).hurt('crush', 0, 1.6, 40).sfx('squelch', 1.4).die(2.5, 0, 0).gone(2.6); return 3.2; },
    (k) => { k.hero('cast2', 1).body('swell', 0.3, 1.3).loop('dizzy', 0.3).sfx('gas', 0.4).fx('spores', 1.6, 2.4).cut(2, 1.6).cut(3, 1.6).cut(4, 1.62).burst(1.62).shake(1.6).die(1.68, 0, 4); return 2.6; },
  ],
  duet: [
    (k) => { k.hero('push', 1.3).bring(1, 0.1).loop('choke', 0.1).sfx('strain', 0.3).cut(2, 1.0).cut(3, 1.12).hurt('cut', 0, 1.15, 90).cut(4, 1.4).die(1.5, 0, 0); return 2.5; },
    (k) => { k.hero('dodge_f', 0.4).fx('ribbon', 0.1, 1.5).behind(1.4, 0.3).hurt('cut', 0, 0.3, 50).vic('stagger', 0.9, 0.3).near(1.2, 0.7).fx('ribbon', 0.7, 1.5).cut(1, 0.75).die(1.0, 0, 0.5); return 2; },
    (k) => { k.behind(0.6, 0.15).hero('fa_fis_neck', 1.6, 0.2).vic('fv_fis_neck', 1.6, 0.2).sfx('hum2', 0.2).sfx('crack', 0.98).die(1.2, 0, 0); return 2.1; },
  ],
  encore: [
    (k) => { k.near(1, 0.05); for (const t of [0.2, 0.75, 1.3]) k.hero('f_heavy', 0.6, t).vic('hit_head', 0.45, t + 0.3).hurt('blunt', 1, t + 0.3, 80).fx('echo', t + 0.3, 0.8, 1.5); k.sfx('crack', 1.62).burst(1.62).die(1.7, 5, 2); return 2.6; },
    (k) => { k.hero('snap', 0.5).at(0.2, () => knock(k.w, k.v, k.dx * 5, 2, k.dz * 5)).sfx('rewind', 1).at(1.1, () => { k.v.data.kd = 0; k.v.clearAct(); }).fx('echo', 1.1).at(1.3, () => knock(k.w, k.v, k.dx * 5, 2, k.dz * 5)).sfx('rewind', 2).at(2.1, () => { k.v.data.kd = 0; k.v.clearAct(); }).fx('echo', 2.1).hurt('blunt', 0, 2.3, 120).sfx('crack', 2.3).die(2.3, 8, 3); return 3.4; },
    (k) => { k.hero('g_bow', 0.8).fx('echo', 0.3, 1.6).hurt('shot', 0, 0.6, 60).hurt('shot', 0, 0.75, 60).hurt('shot', 1, 0.9, 60).vic('stagger', 0.8, 0.6).sfx('shotgun', 0.6).sfx('shotgun', 0.75).sfx('shotgun', 0.9).die(1.1, 4, 1); return 2.1; },
  ],
  karat: [
    (k) => { k.hero('pose_up', 1).body('gold', 0.2, 1.2).vic('surrender', 1.4).at(1.2, () => { k.v.stiff = 1; }).sfx('gild', 0.3).hero('f_kick', 0.6, 1.5).fx('gold', 1.8, 1.4).cut(3, 1.8).cut(1, 1.84).die(1.86, 4, 1); return 2.8; },
    (k) => { k.hero('cast', 1); for (let i = 0; i < 6; i++) k.hurt('shot', ([0, 2, 0, 5, 3, 1] as PartId[])[i]!, 0.25 + i * 0.09, 45).fx('gold', 0.25 + i * 0.09, 0.4, 0.6 + i * 0.18); k.vic('stagger', 0.8, 0.25).sfx('coins', 0.25).die(1.05, 4, 1.5); return 2; },
    (k) => { k.near(1, 0.05).hero('f_heavy', 0.9, 0.15).vic('fv_fis_knee', 1.4, 0.1).hurt('blunt', 1, 0.6, 150).sfx('crack', 0.6).burst(0.62).shake(0.6).die(0.7, 11, 3); return 2; },
  ],
  hearsay: [
    (k) => { k.behind(0.7, 0.1).hero('g_hush', 1.4, 0.15).vic('choke', 1.4, 0.2).sfx('whisper', 0.3).hurt('boom', 1, 1.3, 30).hurt('boom', 1, 1.45, 30).fx('sound', 1.3, 0.8, 1.6).die(1.7, 0, 0); return 2.6; },
    (k) => { k.hero('roar', 1.2).fx('scream', 0.4, 5).sfx('scream', 0.4).hurt('boom', 0, 0.5, 100).sfx('crack', 0.55).sfx('crack', 0.65).cut(2, 0.6).die(0.6, 14, 4); return 2.2; },
    (k) => { k.hero('g_point', 1).sfx('whisper', 0.1); ['chair', 'crate', 'toolbox', 'crate_metal'].forEach((p, i) => k.thing(p, 0.4 + i * 0.16, i % 2 ? 6 : -6, 22, 0.8 + i * 0.3).hurt('blunt', ([4, 0, 3, 1] as PartId[])[i]!, 0.66 + i * 0.16, 90)); k.vic('stagger', 0.8, 0.6).die(1.3, 0, 1, 3); return 2.2; },
  ],
  understudy: [
    (k) => { k.near(0.7, 0.1).hero('g_hush', 1, 0.1).loop('sleep', 0.7).fx('sleep', 0.5, 1).hero('fa_fis_stomp', 1.6, 1.3).hurt('crush', 1, 2.25, 120).sfx('crack', 2.25).die(2.3, 0, 0); return 3.2; },
    (k) => { k.hero('slam', 1.1).fx('mask', 0.1).fx('quake', 0.55, 4, 0).shake(0.55).hurt('crush', 4, 0.6, 140).cut(4, 0.62).cut(5, 0.66).die(0.7, 2, 7); return 2.2; },
    (k) => { k.hero('g_open', 1.2).fx('mask', 0.1).lift(2.4, 0.2, 1).loop('floatz', 0.2).fx('comet', 1.1, 1.4).hurt('burn', 0, 1.1, 90).die(1.2, 12, -2); return 2.4; },
  ],
  null: [
    (k) => { k.hero('cast', 0.8).fx('null', 0.3, 1).sfx('off', 0.3).at(0.35, () => { k.v.clearAct(); }).die(0.45, 0, 0); return 2; },
    (k) => { k.hero('g_open', 1.4).body('erase', 0.3, 1.6).vic('stagger', 1.6, 0.3).cut(3, 0.8).cut(4, 1.2).sfx('nullhum', 0.3).die(1.7, 0, 0).gone(2.2); return 2.9; },
    (k) => { k.near(0.6, 0.1).hero('g_hug', 1.6, 0.15).loop('choke', 0.2).sfx('crack', 0.9).sfx('crack', 1.1).hurt('crush', 0, 1.1, 60).die(1.6, 0, 0); return 2.4; },
  ],
  threshold: [
    (k) => { k.hero('shove', 0.6).fx('door', 0.2, 1.2, 0, 1).sfx('dooropen', 0.2).sfx('doorslam', 0.8).fx('doorcut', 0.8, 1.2, 0).cut(4, 0.82).cut(5, 0.82).hurt('cut', 0, 0.84, 150).die(0.86, 0, 0); return 2; },
    (k) => { k.hero('slam', 0.8).fx('door', 0.3, 1.2, 0, 0.6).sfx('dooropen', 0.3).body('sink', 0.35, 0.4).at(0.8, () => { k.v.gy = k.v.y = k.v.gy + 12; k.v.vy = -6; }).fx('doorsky', 0.8, 1.4, 11).sfx('whoosh', 0.8).hurt('fall', 0, 1.75, 160).sfx('crack', 1.75).shake(1.75).die(0.82, 0, -6); return 3; },
    (k) => { k.hero('cast2', 1).fx('door', 0.2, 1.6, 0, 1.6).fx('water', 0.35, 4).sfx('flood', 0.3).loop('choke', 0.4).hurt('drown', 0, 1, 20).die(1.4, 9, 2); return 2.6; },
  ],
  luckygus: [
    (k) => { k.hero('g_shrug', 1).sfx('coin', 0.1).vic('fv_cha_swing', 2.8, 0.4).at(0.4, () => { k.v.actT = 0.5; }).sfx('slip', 0.5).hurt('fall', 1, 1.4, 90).sfx('crack', 1.4).die(1.45, 0, 0); return 2.4; },
    (k) => { k.hero('g_look', 1.2).sfx('creak', 0.2).fx('warn:accident', 0.2, 1.2, 0, 0.9).thing('safe', 0.75, 0.01, 18, 9).hurt('crush', 1, 1.15, 200).fx('accident', 1.15, 1.6, 0).shake(1.15, 0.9).burst(1.15).cut(2, 1.17).die(1.2, 0, 0); return 2.2; },
    (k) => { k.hero('smoke', 1.4).sfx('pistol', 0.2).sfx('ricochet', 0.28).sfx('ricochet', 0.44).sfx('ricochet', 0.6).hurt('shot', 1, 0.72, 60).vic('hit_head', 0.5, 0.72).die(1, 1, 0.5); return 2; },
  ],
  morning: [
    (k) => { k.hero('read', 1.6).sfx('page', 0.1).fx('headline', 0.3, 1).thing('newsstack', 1.0, 0.01, 18, 9).hurt('crush', 1, 1.4, 160).sfx('crack', 1.4).shake(1.4).die(1.42, 0, 0); return 2.4; },
    (k) => { k.hero('dodge_l', 0.4, 0.2).vic('o_heavy', 0.9, 0.1).sfx('page', 0.1).hurt('pierce', 0, 0.75, 70).vic('hit_gut', 0.6, 0.75).loop('downed', 1.3).die(1.9, 0, 0); return 2.7; },
    (k) => { k.hero('cast2', 1).fx('papermill', 0.3, 1.1, 1.4, 1.4).loop('choke', 0.35).sfx('page', 0.3); for (let i = 0; i < 6; i++) k.hurt('cut', i % 2 ? 1 : 0, 0.5 + i * 0.13, 30); k.cut(1, 1.45).die(1.5, 0, 0); return 2.4; },
  ],
  monument: [
    (k) => { k.near(0.9, 0.1).hero('g_hug', 1, 0.1).vic('surrender', 1).sfx('flash', 0.3).cut(3, 0.9).sfx('crack', 0.85).hero('cb_heavy', 1, 1.0).die(1.45, 17, 6); return 3; },
    (k) => { k.near(1, 0.05).hero('slam', 1.2, 0.1).fx('quake', 0.65, 2.4, 0).shake(0.65, 0.9).hurt('crush', 1, 0.65, 200).body('crush', 0.65, 0.2).cut(4, 0.68).cut(5, 0.68).sfx('crack', 0.66).die(0.75, 0, 0); return 2.3; },
    (k) => { k.near(0.75, 0.1).hero('g_clap', 0.9, 0.3).vic('surrender', 0.7, 0.1).hurt('crush', 1, 0.62, 200).burst(0.63).sfx('clap', 0.62).die(0.75, 0, 0); return 2.1; },
  ],
  wake: [
    (k) => { k.hero('cast2', 1.2).fx('grave', 0.3, 1.4, 0, 2).vic('stagger', 0.8, 0.4).hurt('cut', 4, 0.6, 40).hurt('cut', 5, 0.8, 40).loop('crawl', 1).body('sink', 1.1, 1.6).sfx('choir', 0.3).die(2.6, 0, 0).gone(2.7); return 3.3; },
    (k) => { k.hero('cast', 1.4).fx('breath', 0.3, 1.2, 1.5, 1).loop('choke', 0.2).body('age', 0.6, 1).sfx('exhale', 0.4).die(1.7, 0, 0); return 2.5; },
    (k) => { k.hero('g_pray', 1.6).fx('grave', 0.2, 2, 0, 1).loop('surrender', 0.3).at(0.3, () => k.w.onSummon?.(k.h, 'risen', 2, 6, 'grave')).cut(2, 1.1).cut(3, 1.3).hurt('cut', 0, 1.4, 90).cut(1, 1.6).die(1.65, 0, 0); return 2.6; },
  ],
  gridlock: [
    (k) => { k.hero('g_sign2', 0.9).sfx('horn', 0.2).thing('oldcar', 0.5, -9, 30, 0.3).hurt('crush', 0, 0.8, 200).cut(4, 0.8).sfx('carcrash', 0.8).shake(0.8, 1).die(0.82, 1, 4, 15); return 2.4; },
    (k) => { k.hero('shove', 0.8, 0.4).fx('halt', 0.1, 1.4, 1, 0.6).at(0.1, () => { k.v.dizzy = 2; }).fx('kinetic', 0.7, 3).hurt('boom', 0, 0.7, 200).shake(0.7).cut(3, 0.72).die(0.72, 24, 3); return 2.2; },
    (k) => { k.hero('snap', 0.8, 0.8).fx('halt', 0.1, 1.4, 1, 0.9).at(0.1, () => { k.v.stiff = 1; k.v.dizzy = 3; }).sfx('crack', 0.95).fx('kinetic', 1, 1.4).cut(2, 1).cut(3, 1).cut(4, 1.02).cut(5, 1.02).burst(1.04).die(1.06, 0, 5); return 2.2; },
  ],
  kidcomet: [
    (k) => { k.near(0.6, 0.15).hero('g_hug', 1.8, 0.2).loop('choke', 0.3).sfx('strain', 0.5).sfx('crack', 1.1).hurt('crush', 0, 1.2, 80).hero('g_cry', 1.4, 2).die(1.9, 0, 0); return 3; },
    (k) => { k.near(1, 0.1).hero('f_jab', 0.5, 0.4).vic('g_open', 0.8, 0.1).fx('comet', 0.6, 1).cut(3, 0.62).sfx('clap', 0.6).hero('dodge_f', 0.5, 1.1).fx('comet', 1.15, 1.8).cut(1, 1.25).die(1.27, 12, 2); return 2.4; },
    (k) => { k.near(0.8, 0.1).hero('cb_heavy', 0.8, 0.15).fx('comet', 0.5, 1.4).die(0.5, 1, 24).sfx('whoosh', 0.5).sfx('twinkle', 1.9); return 3.2; },
  ],
};
/** Spustí smrt č. n. Vrací její délku. */
export function heroKill(w: World, h: Actor, v: Actor, n: number): number { const l = KILLS[h.kind] ?? KILLS.sovereign!; if (v.held) w.release(v); if (v.heldBy) w.release(v.heldBy); v.data.kd = 0; v.clearAct(); h.clearAct(); v.ignore = true; v.vx = v.vz = 0; h.yaw = h.it.yaw = yawOf(v.x - h.x, v.z - h.z); v.yaw = v.it.yaw = yawOf(h.x - v.x, h.z - v.z); w.stopFor = null; w.cine = true; w.emit({ k: 'hero', hero: h, victim: v, id: h.kind }); return l[n % l.length]!(new Kill(w, h, v)); }
