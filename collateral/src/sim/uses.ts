import { BM } from './space';
import { angDiff, hyp, yawOf } from '../core/math';
import type { ClipId } from '../anim/clips';
import type { WeaponId } from '../data/weapons';
import type { Actor } from './actor';
import { slot } from './actor';
import { canFinish, finish } from './finish';
import type { World } from './world';

/** Věc, se kterou jde něco udělat klávesou E. */
export interface Use { id: string; x: number; y: number; z: number; r: number; label: string; hold: number; on: (a: Actor) => void; who: ((a: Actor) => boolean) | null; show: (() => boolean) | null; once: boolean; clip: ClipId; prog: number; off: boolean; /** potřebuje držet nepřítele */ env: boolean; /** patří k úkolu */ obj: boolean; by: Actor | null; /** drží se postavy */ at?: Actor | null }
export type Prompt = { k: 'use'; u: Use } | { k: 'fin'; t: Actor } | { k: 'revive'; t: Actor } | { k: 'door'; i: number; open: boolean; locked: boolean } | { k: 'drop'; i: number } | { k: 'prop'; i: number; pick: string } | { k: 'body'; t: Actor };
const PICK: Record<string, WeaponId> = { light: 'club', heavy: 'heavyprop', sharp: 'shard', bottle: 'bottle' };
/** Nestojí mezi postavou a věcí zeď? */
function reachable(w: World, a: Actor, u: Use, d: number): boolean { if (d < 0.8) return true; const k = Math.max(0, d - 0.5) / d; return w.site.sp.los(a.x, a.y + 1.3, a.z, a.x + (u.x - a.x) * k, u.y + 1.15, a.z + (u.z - a.z) * k, BM.SIGHT); }
/** Co by se stalo po stisku E. */
export function prompt(w: World, a: Actor): Prompt | null {
  if (!a.able || a.busy) return null; const front = (x: number, z: number, m = 1.7) => Math.abs(angDiff(a.yaw, yawOf(x - a.x, z - a.z))) < m || hyp(x - a.x, z - a.z) < 0.6; if (a.held) { for (const u of w.uses) if (!u.off && u.env && hyp(u.x - a.x, u.z - a.z) < u.r && (!u.show || u.show())) return { k: 'use', u }; }
  let ft: Actor | null = null, fd = 2.1; for (const t of w.actors) { if (t === a || !canFinish(w, a, t)) continue; const d = a.dist(t); if (d < fd && front(t.x, t.z, 1.3)) { fd = d; ft = t; } } if (ft) return { k: 'fin', t: ft };
  for (const t of w.actors) if (t !== a && t.st === 'down' && t.team === a.team && !t.gone && a.dist(t) < 1.7) return { k: 'revive', t }; let bu: Use | null = null, bd = 1e9; for (const u of w.uses) { if (u.off || u.env || (u.show && !u.show()) || (u.who && !u.who(a))) continue; const d = hyp(u.x - a.x, u.z - a.z); if (d > u.r || Math.abs(u.y - a.y) > 1.8 || (!front(u.x, u.z, 2.1) && !u.obj)) continue; if (d < bd && reachable(w, a, u, d)) { bd = d; bu = u; } } if (bu) return { k: 'use', u: bu }; if (a.dog) return null;
  let di = -1, dd = 1.5; w.drops.forEach((q, i) => { const d = hyp(q.x - a.x, q.z - a.z); if (d < dd && Math.abs(q.y - a.y) < 1.2) { dd = d; di = i; } }); if (di >= 0) return { k: 'drop', i: di }; for (const q of w.site.doors) { if (q.broken || hyp(q.d.x - a.x, q.d.z - a.z) > 1.55 || Math.abs(q.d.y - a.y) > 1.5 || !front(q.d.x, q.d.z, 1.4)) continue; if (q.locked) return { k: 'door', i: q.i, open: false, locked: true }; return { k: 'door', i: q.i, open: q.to > 0, locked: false }; }
  if (a.wpn.id === 'fists' || a.slots.length < 4) for (const s of w.site.props) { if (s.gone || s.broken || !s.def.pick) continue; if (hyp(s.p.x - a.x, s.p.z - a.z) < 1.25 && Math.abs(s.p.y - a.y) < 1.4 && front(s.p.x, s.p.z, 0.9)) return { k: 'prop', i: s.i, pick: s.def.pick }; } return null;
}
/** Provede E. Vrací true, když se něco děje. */
export function useNow(w: World, a: Actor, p: Prompt, held: number): boolean {
  switch (p.k) {
    case 'fin': return finish(w, a, p.t); case 'revive': p.t.revive = 0.25; p.t.data.rev = (p.t.data.rev ?? 0) + 1 / 60 / (a.kind === 'ruth' ? 1.3 : 2.4); if (a.act !== 'plant') a.loop = 'plant'; if (p.t.data.rev >= 1) { p.t.data.rev = 0; revive(w, p.t); a.loop = ''; } return true;
    case 'use': { const u = p.u; if (u.hold <= 0) { if (held > 0.02) return false; fire(w, a, u); return true; } u.by = a; const sp = a.data.useK ?? 1; u.prog += (1 / 60 / u.hold) * sp; if (a.loop !== u.clip && !a.a) a.loop = u.clip as Actor['loop']; if (u.prog >= 1) { a.loop = ''; fire(w, a, u); } return true; }
    case 'door': if (held > 0.02) return false; if (p.locked) { w.emit({ k: 'sfx', id: 'locked', x: a.x, y: a.y + 1, z: a.z }); a.setAct('use', 'use', 0.4, { cancel: 0.5 }); } else { a.setAct('use', 'use', 0.35, { cancel: 0.3 }); w.site.door(p.i, !p.open, a.x, a.z); } return true;
    case 'drop': { if (held > 0.02) return false; take(w, a, p.i); return true; } case 'prop': if (held > 0.02) return false; a.setAct('pickup', 'use', 0.5, { cancel: 0.8 }); w.site.removeProp(p.i); a.give(slot(PICK[p.pick] ?? 'club')); a.data.prop = p.i; w.emit({ k: 'pickup', a, id: PICK[p.pick] ?? 'club', n: 1 }); return true; default: return false;
  }
}
export function take(w: World, a: Actor, i: number): void { const q = w.drops[i]; if (!q) return; w.drops.splice(i, 1); a.setAct('pickup', 'use', 0.45, { cancel: 0.6 }); if (q.k === 'weapon' && q.s) { a.give(q.s); w.emit({ k: 'pickup', a, id: q.s.id, n: 1 }); } else { if (q.k === 'bandage') a.bandages += q.n; else if (q.k === 'ammo') { for (const s of a.slots) if (s.g && s.res < 900) s.res += Math.ceil(s.g.mag * (s.g.shell ? 1 : 0.8)) * q.n; } w.emit({ k: 'pickup', a, id: q.k, n: q.n }); } }
export function revive(w: World, t: Actor): void { t.st = 'ok'; t.hp = Math.max(38, t.maxHp * 0.38); t.loop = ''; t.bleed = 0; t.inv = 1.2; t.data.rev = 0; t.data.gone = 0; t.body.mend(0.5); t.syncLimp(); t.setAct('getup_f', 'getup', 0.9, { cancel: 1 }); w.emit({ k: 'revive', a: t }); }
function fire(w: World, a: Actor, u: Use): void { u.prog = 0; if (u.once) u.off = true; a.clearAct(); if (u.hold <= 0) a.setAct(u.clip, 'use', 0.5, { cancel: 0.5 }); w.emit({ k: 'sfx', id: 'use', x: u.x, y: u.y + 1, z: u.z, v: 0.5 }); u.on(a); }
export function usesStep(w: World, dt: number): void { for (const u of w.uses) if (u.at) { u.x = u.at.x; u.y = u.at.y; u.z = u.at.z; if (!u.at.alive) u.off = true; } for (const u of w.uses) if (u.prog > 0 && u.hold > 0) { if (!u.by || !u.by.it.use || u.by.dist(u) > u.r + 0.4) { u.prog = Math.max(0, u.prog - dt * 0.7); if (u.by && u.by.loop === u.clip) u.by.loop = ''; u.by = null; } } for (const a of w.actors) if (a.team === 'crew' && a.able && a.loop === 'plant' && !a.it.use) a.loop = ''; }
/** E pro postavu řízenou hráčem nebo botem: volat každý krok. */
export function useTick(w: World, a: Actor): Prompt | null { const p = prompt(w, a); if (a.it.use) { const h = a.data.uh ?? 0; if (p) { if (useNow(w, a, p, h)) a.data.uh = h + 1 / 60; else a.data.uh = h + 1 / 60; } else a.data.uh = h + 1 / 60; } else a.data.uh = 0; return p; }
