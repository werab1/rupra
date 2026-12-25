import { angDiff, turnTo, wrap, yawOf } from '../core/math';
import { DOGFIN, FIN, finishersOf, type Finisher } from '../data/finishers';
import type { Actor } from './actor';
import type { PartId } from './body';
import { blast, dmg, sever } from './damage';
import { BM } from './space';
import type { World } from './world';

/** Lze nepřítele teď dorazit? */
export function canFinish(w: World, a: Actor, t: Actor): boolean { if (!t.alive || t.gone || t.hero || t.ghost || t.drone || t.dog || t.heldBy || t.a?.k === 'finv' || t.essential || t.noHurt || !w.hostile(a, t) || Math.abs(t.y - a.y) > 0.8) return false; if (t.maxPoise >= 120 && t.hp > t.maxHp * 0.2) return false; return t.st === 'wounded' || (t.a?.k === 'stagger' && t.hp < t.maxHp * 0.7) || (t.stunned && t.hp < t.maxHp * 0.75) || (w.aware(t) < 0.5 && Math.abs(angDiff(t.yaw, yawOf(t.x - a.x, t.z - a.z))) < 1.1); }
/** Provede zakončení. Dvojice se srovná, oběť hraje svou část a přejde do hadrového těla. */
export function finish(w: World, a: Actor, t: Actor, force?: string): boolean {
  if (a.busy) return false; const wid = a.slot.id; let f: Finisher; if (a.dog) f = DOGFIN; else { const list = finishersOf(wid); const behind = Math.abs(angDiff(t.yaw, yawOf(t.x - a.x, t.z - a.z))) < 1.2; const key = 'fi_' + wid; let n = a.data[key] ?? Math.floor(w.rng.next() * list.length); if (behind) { const b = list.findIndex((id) => FIN[id]!.back); if (b >= 0 && w.aware(t) < 0.6) n = b; } f = FIN[force ?? list[n % list.length]!]!; a.data[key] = n + 1; }
  if (a.slot.g && (f.type === 'shot' || f.type === 'pierce' || f.type === 'acid' || f.type === 'boom') && a.slot.ammo > 0) a.slot.ammo = Math.max(0, a.slot.ammo - (f.type === 'acid' ? 8 : 1)); const yaw = yawOf(t.x - a.x, t.z - a.z); const sp = w.site.sp; let ax = t.x - Math.sin(yaw) * f.dist, az = t.z - Math.cos(yaw) * f.dist; if (!sp.free(ax, az, t.y, 0.25)) { ax = a.x; az = a.z; } const sx = a.x, sz = a.z, sy = a.yaw, vy = t.yaw, tx = t.x, tz = t.z; const vyaw = f.back ? yaw : yaw + Math.PI; t.clearAct(); a.loop = ''; t.loop = ''; t.guard = false; t.data.kd = 0; t.vx = t.vz = a.vx = a.vz = 0; a.inv = f.d + 0.3; const was = t.ignore; t.ignore = true; let ei = 0, dead = false;
  const kill = () => { if (dead) return; dead = true; t.ignore = was; t.act = f.v; const s = Math.sin(yaw), c = Math.cos(yaw); const [ox, oy, oz] = f.out; const vx = ox * c + oz * s, vz = -ox * s + oz * c; t.vx = vx; t.vz = vz; w.st.fins++; w.kill(t, { src: a, type: f.type === 'boom' ? 'blunt' : f.type, part: 0, force: 20 + Math.hypot(vx, oy, vz) * 6, dx: vx, dy: oy, dz: vz, wpn: wid }); };
  a.setAct(f.a, 'fin', f.d, { tgt: t, cancel: 1, tick: (_q, u) => {
    const k = Math.min(1, u * f.d / 0.2); a.x = sx + (ax - sx) * k; a.z = sz + (az - sz) * k; a.yaw = turnTo(sy, yaw, k * 3.2); if (!dead) { t.x = tx; t.z = tz; t.yaw = wrap(vy + wrap(vyaw - vy) * k); t.actT = u * f.d; }
    while (ei < f.ev.length && f.ev[ei]![0] <= u) { const [, what, p] = f.ev[ei++]!; const part = (p ?? 0) as PartId; w.emit({ k: 'finev', a, b: t, id: f.id, what, arg: part }); if (what === 'sever') sever(w, t, part, dmg({ src: a, amt: 60, force: 90, type: f.type === 'shot' ? 'shot' : 'cut', part, x: t.x, y: t.y + 1.1, z: t.z, dx: Math.sin(yaw), dy: 0.4, dz: Math.cos(yaw), wpn: wid })); else if (what === 'burst') sever(w, t, 1, dmg({ src: a, amt: 90, force: 160, type: 'boom', part: 1, x: t.x, y: t.y + 1.5, z: t.z, dx: Math.sin(yaw), dy: 0.7, dz: Math.cos(yaw), wpn: wid })); else if (what === 'boom') { kill(); const q = w.actors.includes(t) ? t : a; w.later(0, () => blast(w, q.x + Math.sin(yaw) * (q === a ? 3 : 0), q.y + 0.6, q.z + Math.cos(yaw) * (q === a ? 3 : 0), 2.8 * a.slot.mul.boom, 80, a, 'fire', wid)); if (!t.body.p[4]!.gone) sever(w, t, 4, dmg({ src: a, amt: 60, force: 120, type: 'boom', part: 4, x: t.x, y: t.y + 0.6, z: t.z, dy: 1 })); if (!t.body.p[2]!.gone) sever(w, t, 2, dmg({ src: a, amt: 60, force: 120, type: 'boom', part: 2, x: t.x, y: t.y + 1.2, z: t.z, dy: 1 })); } else if (what === 'shot') w.noise(a.x, a.z, 34, a); }
    if (u >= f.kill) kill();
  }, end: () => { if (!dead) { t.ignore = was; if (t.alive) kill(); } a.inv = Math.min(a.inv, 0.4); } });
  t.setAct(f.v, 'finv', f.d + 0.2, { cancel: 1 }); t.st = t.st === 'ok' ? 'wounded' : t.st; w.emit({ k: 'fin', a, b: t, id: f.id }); w.noise(a.x, a.z, 6, a); void BM; return true;
}
