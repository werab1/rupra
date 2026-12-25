import { clamp } from '../core/math';
import { BLEED, HEAD, TORSO, type PartId } from './body';
import type { Actor } from './actor';
import type { Dmg } from './events';
import type { World } from './world';

/** Vytvoří popis zásahu s rozumnými výchozími hodnotami. */
export function dmg(o: Partial<Dmg> & { amt: number; type: Dmg['type'] }): Dmg { return { src: null, force: o.amt * 1.2, part: TORSO, x: 0, y: 1, z: 0, dx: 0, dy: 0, dz: 1, wpn: '', ...o }; }

/** Zásah postavy. Prochází háčky mise, krytím, zbrojí a vrstvami těla. */
export function damage(w: World, t: Actor, d: Dmg): boolean {
  if (t.gone || t.ghost || t.ignore) return false; for (const h of w.on.damage) { const q = h(t, d); if (q === null) return false; if (q) d = q; }
  if (t.st === 'dead') { corpse(w, t, d); return true; } if (t.inv > 0 && !d.fin) return false;
  if (t.hero && !t.exposed && d.src && !d.fin) { w.heroHit(t, d.src, d); return false; }
  const src = d.src; const melee = d.type === 'blunt' || d.type === 'cut' || d.type === 'pierce' || d.type === 'crush'; const K = w.diff;
  if (src && !d.noBlock && !d.fin && t.able && !t.stunned) {
    const fx = src.x - t.x, fz = src.z - t.z, l = Math.hypot(fx, fz) || 1; const front = (Math.sin(t.yaw) * fx + Math.cos(t.yaw) * fz) / l;
    if (melee && t.parry > 0 && front > 0.2 && l < 3.2) { t.parry = 0; t.stam = Math.min(100, t.stam + 20); t.setAct('parry', 'hit', 0.34, { cancel: 0.4 }); w.emit({ k: 'blocked', a: t, by: src, parry: true, x: d.x, y: d.y, z: d.z }); stagger(w, src, 1.1); return false; }
    if (t.guard && front > 0.25) { const sh = t.wpn.shield; if (melee || (sh && d.type === 'shot') || (sh && d.type === 'acid')) { const heavy = d.force > 60 && !sh; t.stam -= clamp(d.force * (sh ? 0.18 : 0.42), 4, 60); w.emit({ k: 'blocked', a: t, by: src, parry: false, x: d.x, y: d.y, z: d.z }); if (t.stam <= 0 || heavy) { t.stam = Math.max(0, t.stam); t.guard = false; stagger(w, t, 0.9); } else if (t.a?.k !== 'atk') t.setAct('blocked', 'hit', 0.24, { cancel: 0.3 }); d = { ...d, amt: d.amt * (heavy ? 0.4 : 0.08), force: d.force * 0.2 }; if (!heavy) return false; } }
  }
  let amt = d.amt; if (t.team === 'crew') amt *= K.in * (t.ctl < 0 ? 0.55 : 1) * (src && src.team === 'crew' ? 0.25 : 1); else if (src?.team === 'crew') amt *= K.out * (src.ctl < 0 ? 0.6 : 1); if (t.weak > 0 && src) amt *= 1.8; if (d.crit) amt *= 1.7; if (src) amt *= src.dmgMul; if (t.asleep) amt *= 2; const r = t.body.hit(d.part, amt, d.type);
  let hp = r.hp; if (t.numb > 0) { t.bank += hp * 0.55; hp *= 0.15; } if (!t.noHurt) t.hp -= hp; t.bleed = Math.min(9, t.bleed + hp * BLEED[d.type] * 0.045 * (r.armor ? 0.3 : 1)); t.lastHurt = w.t; if (src) t.lastBy = src; if (d.stun && !t.hero) { t.shock = Math.max(t.shock, d.stun); } if (d.fire) t.burn = Math.max(t.burn, 3.2);
  if (d.type === 'acid') t.acid = Math.max(t.acid, 1.4); t.asleep = false; w.emit({ k: 'hurt', a: t, d, depth: r.depth, armor: r.armor, hp }); t.syncLimp(); if (src?.team === 'crew') { w.st.dealt += hp; } if (r.depth > 0) stainClothes(t, src, d, hp, r.depth);
  if (!t.essential && t.body.severs(d.part, d.force, d.type)) sever(w, t, d.part, d);
  if (t.brain?.alert) t.brain.alert(t, src, src ? src.x : d.x - d.dx * 4, src ? src.z : d.z - d.dz * 4, 1);
  if (t.hp <= 0) { if (t.noHurt || t.essential) { t.hp = 1; if (t.essential && t.st === 'ok') fall(w, t); } else die(w, t, d); return true; }
  const imm = (t.data.imm ?? 0) > w.t; t.poise -= d.force * (t.st === 'wounded' ? 1.5 : 1) * (imm ? 0.35 : 1); const heavyAct = t.a?.k === 'fin' || (t.a?.heavy && (t.hero || imm)) || (imm && t.team !== 'crew' && t.a?.k === 'atk' && d.force < 60); if (t.poise <= 0 && !heavyAct) { t.poise = t.maxPoise; if (d.force > 46 * t.scaleK && t.maxPoise < 150) knock(w, t, d.dx * d.force * 0.06, 1.6 + d.force * 0.012, d.dz * d.force * 0.06); else stagger(w, t, 0.95); } else if (d.force > t.maxPoise * 0.14 && !heavyAct && t.a?.k !== 'stagger' && !(t.a?.k === 'atk' && d.force < t.maxPoise * 0.4) && t.a?.k !== 'dodge' && t.a?.k !== 'finv' && !(t.ctl >= 0 && t.a?.k === 'reload' && d.force < 14)) react(t, d);
  if (!t.body.canStand && t.st === 'ok' && !t.hero) wound(w, t); else if (t.st === 'ok' && t.hp < t.maxHp * 0.24 && t.team !== 'crew' && !t.hero && !t.dog && !t.drone && t.maxPoise < 120) wound(w, t); return true;
}
/** Krev na šatech oběti i toho, kdo stál moc blízko. */
function stainClothes(t: Actor, src: Actor | null, d: Dmg, hp: number, depth: number): void { if (d.type === 'shock' || d.type === 'power') return; t.bloodOn = Math.min(1, t.bloodOn + (hp / t.maxHp) * (d.type === 'blunt' ? 0.25 : 0.55)); if (src && !src.gone && depth > 1 && src.dist(t) < 2.3 && d.type !== 'burn' && d.type !== 'acid') src.bloodOn = Math.min(1, src.bloodOn + (d.type === 'blunt' ? 0.025 : 0.06) * depth * 0.6); }
/** Krátká reakce podle směru a místa zásahu. */
function react(t: Actor, d: Dmg): void { const c = Math.cos(t.yaw), s = Math.sin(t.yaw); const lx = d.dx * c - d.dz * s, lz = d.dx * s + d.dz * c; const id = d.part === HEAD && d.force > 12 ? 'hit_head' : d.part === TORSO && d.type === 'blunt' && lz < -0.4 && d.force > 14 ? 'hit_gut' : Math.abs(lx) > Math.abs(lz) ? (lx > 0 ? 'hit_r' : 'hit_l') : lz > 0 ? 'hit_b' : 'hit_f'; t.setAct(id, 'hit', id === 'hit_gut' ? 0.5 : id === 'hit_head' ? 0.42 : 0.3, { cancel: t.ctl >= 0 ? 0.35 : 0.8, vx: d.dx * Math.min(2.4, d.force * 0.05), vz: d.dz * Math.min(2.4, d.force * 0.05) }); }
export function stagger(w: World, t: Actor, dur: number): void { if (!t.able || t.hero) { if (!t.hero || !t.able) return; } t.held && w.release(t); t.setAct('stagger', 'stagger', dur, { cancel: 1 }); t.guard = false; t.data.imm = w.t + dur + 1.7; }
/** Srazí postavu k zemi (hadrové tělo), po chvíli se zvedne. */
export function knock(w: World, t: Actor, vx: number, vy: number, vz: number): void { if (!t.alive || t.drone || t.heldBy) return; w.release(t); t.guard = false; t.setAct('', 'finv', 1.25 + (t.ctl >= 0 ? -0.35 : w.rng.next() * 0.5), { vx: vx * 0.55, vz: vz * 0.55, cancel: 1 }); t.data.kd = 1; t.data.imm = w.t + 3.4; w.emit({ k: 'knock', a: t, dx: vx, dy: vy, dz: vz }); }
/** Těžce zraněný: kulhá, plazí se, prosí nebo předstírá smrt. */
export function wound(w: World, t: Actor): void { if (t.st !== 'ok') return; t.st = 'wounded'; const legs = !t.body.canStand; const q = w.rng.next(); t.data.wm = legs ? (q < 0.55 ? 1 : q < 0.8 ? 2 : 3) : q < 0.3 ? 0 : q < 0.5 ? 1 : q < 0.72 ? 2 : q < 0.86 ? 3 : 4; t.data.wt = 0; if (legs || t.data.wm === 1 || t.data.wm === 3) knock(w, t, 0, 0.5, 0); w.emit({ k: 'bark', a: t, id: 'wound' }); }
/** Člen party nebo důležitá postava klesne na kolena. */
export function fall(w: World, t: Actor): void { if (t.st === 'down' || t.st === 'dead') return; w.release(t); t.st = 'down'; t.hp = 1; t.downT = w.diff.bleedout; t.revive = 0; t.clearAct(); t.loop = 'downed'; t.bleed = 0; t.burn = 0; t.guard = false; w.emit({ k: 'down', a: t }); for (const h of w.on.down) h(t); }
export function sever(w: World, t: Actor, part: PartId, d: Dmg): void { const q = t.body.p[part]!; if (q.gone) return; q.gone = true; q.bone = q.muscle = q.skin = 0; t.bleed = 9; t.syncLimp(); t.syncHold(); w.st.sever++; w.emit({ k: 'sever', a: t, part, d }); for (const o of w.actors) if (o !== t && !o.gone && o.dist(t) < 2.1) o.bloodOn = Math.min(1, o.bloodOn + 0.22); t.bloodOn = Math.min(1, t.bloodOn + 0.4); if (part === HEAD) t.hp = 0; else if (t.st !== 'dead') { t.hp = Math.min(t.hp, t.maxHp * 0.16); if (part === 3) { const s = t.drop(); if (s && s.id !== 'fists') w.dropWeapon(s, t.x, t.y, t.z); } } }
export function die(w: World, t: Actor, d: Dmg | null, quiet = false): void {
  if (t.st === 'dead') return; if (t.team === 'crew' && !(d && d.fin && d.type === 'power')) { if (w.on.crewDeath && d && w.on.crewDeath(t, d)) return; fall(w, t); return; }
  w.release(t); if (t.heldBy) w.release(t.heldBy); t.st = 'dead'; t.hp = 0; t.guard = false; t.loop = ''; t.burn = Math.min(t.burn, 4); const fin = t.a?.k === 'finv'; if (!fin) t.clearAct(); t.killer = d?.wpn ?? ''; if (d?.src) t.lastBy = d.src; w.emit({ k: 'die', a: t, d, quiet }); const by = d?.src ?? t.lastBy; if (by?.team === 'crew' && t.team !== 'civ') w.st.kills++; if (by?.team === 'crew' && t.team === 'civ') w.st.civ++;
  for (const s of t.slots) if (s.id !== 'fists' && !t.dog && !t.drone && w.rng.chance(0.8)) { w.dropWeapon(s, t.x, t.y, t.z); break; } for (const h of w.on.death) h(t, d); w.alertDeath(t);
}
/** Zásah mrtvého těla: krev a další zranění, nic víc. */
function corpse(w: World, t: Actor, d: Dmg): void { const r = t.body.hit(d.part, d.amt, d.type); w.emit({ k: 'hurt', a: t, d, depth: Math.max(1, r.depth), armor: false, hp: 0 }); if (t.body.severs(d.part, d.force, d.type)) sever(w, t, d.part, d); }
/** Výbuch: poškodí postavy, skla, rekvizity a dveře v dosahu. */
export function blast(w: World, x: number, y: number, z: number, r: number, p: number, src: Actor | null, kind: 'fire' | 'gas' | 'power' | 'flash' = 'fire', wpn: Dmg['wpn'] = ''): void {
  w.emit({ k: 'boom', x, y, z, r, kind }); w.noise(x, z, kind === 'power' ? 26 : 60, src); w.emit({ k: 'shake', v: Math.min(1, p / 110), x, z }); const sp = w.site.sp;
  for (const a of [...w.actors]) { if (a.gone) continue; const dx = a.x - x, dz = a.z - z, dy = a.y + 0.9 * a.scaleK - y; const l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > r + 0.3) continue; const seen = sp.los(x, y + 0.2, z, a.x, a.y + 1, a.z, 4, (c) => c.kind !== 'wall' && c.kind !== 'door'); const k = (1 - l / (r + 0.3)) * (seen ? 1 : 0.2); const n = Math.hypot(dx, dz) || 1; if (kind === 'flash') { if (seen && a !== src) { a.dizzy = Math.max(a.dizzy, 2.6 * k + 0.4); a.blindT = Math.max(a.blindT, 3 * k); } continue; } const part = (l < r * 0.3 ? (w.rng.chance(0.5) ? 4 : 5) : w.rng.pick([0, 0, 2, 3, 4, 5])) as PartId; const self = a.team === 'crew' && src?.team === 'crew' ? 0.45 : 1; damage(w, a, dmg({ src, amt: p * k * self, force: p * 1.5 * k, type: kind === 'power' ? 'power' : 'boom', part, x: a.x, y: a.y + 0.9, z: a.z, dx: dx / n, dy: 0.5, dz: dz / n, wpn, noBlock: true })); if (a.alive && k > 0.25 && !a.hero && a.inv <= 0) knock(w, a, (dx / n) * 7 * k, 4 * k, (dz / n) * 7 * k); }
  for (const g of w.site.glass) if (!g.broken && Math.hypot(g.d.x - x, g.d.z - z) < r * 2.2) w.site.breakGlass(g.i, g.d.x - x, g.d.z - z); for (const q of w.site.doors) if (!q.broken && Math.hypot(q.d.x - x, q.d.z - z) < r * 0.75) { q.hp -= p; if (q.hp <= 0) w.site.breakDoor(q.i, q.d.x - x, q.d.z - z); } if (kind !== 'flash') for (const s of w.site.props) if (!s.broken && !s.gone && Number.isFinite(s.hp) && Math.hypot(s.p.x - x, s.p.z - z) < r && Math.abs(s.p.y - y) < 3) { s.hp -= p; if (s.hp <= 0) w.later(0.05 + w.rng.next() * 0.2, () => w.site.breakProp(s.i, s.p.x - x, s.p.z - z)); }
}
