/** Kontrola obsahu: průchodnost úrovní, texty, odkazy ve skriptech. npx vite-node tools/validate.ts [-- 2 5-8] */
import { readFileSync } from 'node:fs';
import { EPISODES } from '../src/story/episodes';
import { epText, hasT, T } from '../src/lang';
import { parseTalk } from '../src/story/talk';
import { Site } from '../src/sim/site';
import { LevelBuilder } from '../src/sim/builder';
import { KITS } from '../src/data/kits';
import { isClip } from '../src/anim/clips';

const arg = process.argv.slice(2).filter((x) => x !== '--'); const nums = new Set<number>(); for (const x of arg) { const m = /^(\d+)(?:-(\d+))?$/.exec(x); if (m) for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) nums.add(i); }
let bad = 0; const err = (s: string): void => { bad++; console.log('CHYBA ' + s); }; const warn = (s: string): void => console.log('pozor ' + s); const seen = new Set<string>();
for (const e of EPISODES) {
  if (nums.size && !nums.has(e.n)) continue; const tag = `díl ${e.n}`; const nn = String(e.n).padStart(2, '0'); const sc = parseTalk(epText(e.text), e.text); let src = ''; try { src = readFileSync(new URL(`../src/story/episodes/e${nn}.ts`, import.meta.url), 'utf8'); } catch { err(`${tag}: chybí skript e${nn}.ts`); continue; }
  for (const h of e.heroes) if (!(h in KITS)) err(`${tag}: neznámý hrdina ${h}`); for (const h of e.heroes) if (!hasT('name.' + h)) err(`${tag}: hrdina ${h} nemá jméno`);
  const has = (id: string): boolean => sc.talk.has(id); for (const m of src.matchAll(/\b(?:say|chat|shout|talk)(?:\(|: ?)(?:m, )?'([a-z0-9_.]+)'(?! ?\+)/g)) if (!has(m[1]!)) err(`${tag}: chybí rozhovor ${m[1]}`);
  for (const m of src.matchAll(/'((?:t|w|h|f|g)_[a-z0-9_]+)'/g)) { const k = m[1]!; if (/^h_t_/.test(k) || isClip(k)) continue; if (!sc.str.has(k) && !hasT(k)) err(`${tag}: chybí text @${k}`); } for (const m of src.matchAll(/'(use\.[a-z0-9_]+)'/g)) if (!sc.str.has(m[1]!) && !hasT(m[1]!)) err(`${tag}: chybí text @${m[1]}`);
  for (const m of src.matchAll(/toast\('([a-z0-9_]+)'(?! ?\+)/g)) if (!sc.str.has(m[1]!) && !hasT(m[1]!)) err(`${tag}: chybí text @${m[1]}`); if (!sc.str.has('how.' + e.guest) && !hasT('how.' + e.guest)) err(`${tag}: host ${e.guest} nemá záznam o smrti`);
  let lines = 0, words = 0, guest = 0; for (const t of sc.talk.values()) for (const n of t) if (n.k === 'say') { lines++; words += n.text.split(/\s+/).length; if (n.who.some((q) => q.toLowerCase() === e.guest)) guest++; } if (guest < 6) warn(`${tag}: host ${e.guest} má jen ${guest} replik`); if (words < 300) warn(`${tag}: jen ${words} slov`);
  for (const s of e.stages) {
    const d = s.level(); if (seen.has(d.id)) continue; seen.add(d.id); const cl = LevelBuilder.cleaned.get(d.id) ?? []; if (cl.length && arg.includes('v')) warn(`${tag} ${d.id}: ode dveří zmizelo ${cl.join(', ')}`); const site = new Site(d); for (const q of site.doors) site.breakDoor(q.i, 0, 1); const st = d.marks.start; if (!st) { err(`${tag} ${d.id}: chybí značka start`); continue; } const miss: string[] = []; for (const [k, m] of Object.entries(d.marks)) { if (k[0] === '_') continue; const p = site.nav.path(st.x, st.y, st.z, m.x, m.y, m.z); if (!p || Math.hypot(p[p.length - 3]! - m.x, p[p.length - 1]! - m.z) > 1.9 || Math.abs(p[p.length - 2]! - m.y) > 1.2) miss.push(`${k}(${m.x.toFixed(1)},${m.z.toFixed(1)})`); } if (miss.length) warn(`${tag} ${d.id}: ze startu nejde dojít na ${miss.join(' ')}`);
    for (const q of d.doors) { let ok = 0; for (const k of [-1, 1]) { const x = q.x + Math.sin(q.yaw) * 0.8 * k, z = q.z + Math.cos(q.yaw) * 0.8 * k; if (site.nav.node(x, q.y, z, 0.6) >= 0) ok++; } if (ok < 2) warn(`${tag} ${d.id}: dveře ${q.tag || '?'} na ${q.x.toFixed(1)},${q.z.toFixed(1)} jsou zastavěné`); }
    for (const [k, m] of Object.entries(d.marks)) if (m.x < d.bounds[0] || m.x > d.bounds[2] || m.z < d.bounds[1] || m.z > d.bounds[3]) err(`${tag} ${d.id}: značka ${k} je mimo úroveň`);
  }
  if (arg.includes('v')) console.log(`${tag}: ${lines} replik, ${words} slov, host ${guest}`); void T;
}
console.log(bad ? `chyb: ${bad}` : 'v pořádku'); if (bad) process.exitCode = 1;
