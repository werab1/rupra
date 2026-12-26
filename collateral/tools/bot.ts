/** Bot odehraje díly bez obrazu. Použití: npx vite-node tools/bot.ts -- 1 2 5-8 [--seed n] [--diff story|pro] [--v] [--base] [--full] */
import { Bot } from '../src/sim/bot';
import { Mission, type StageDef } from '../src/sim/mission';
import { epText, T, missing } from '../src/lang';
import { parseTalk, type Script } from '../src/story/talk';
import { EPISODES, episode } from '../src/story/episodes';
import { baseStage } from '../src/story/base';
import { alive, replayState, type StoryState } from '../src/story/state';
import type { EpisodeDef } from '../src/story/episodes/def';

const arg = process.argv.slice(2).filter((x) => x !== '--'); const opt = (k: string, d: string): string => { const i = arg.indexOf('--' + k); return i >= 0 ? (arg[i + 1] ?? d) : d; }; const has = (k: string): boolean => arg.includes('--' + k);
const seed = Number(opt('seed', '1')); const verbose = has('v'); const LIMIT = Number(opt('limit', '900')); const pickN = Number(opt('pick', '-1'));
const nums: number[] = []; for (const x of arg) { const m = /^(\d+)(?:-(\d+))?$/.exec(x); if (!m || arg[arg.indexOf(x) - 1]?.startsWith('--')) continue; for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) nums.push(i); }
export interface Res { ep: number; ok: boolean; sec: number; ms: number; tries: number; notes: string[] }
const strs = (k: string): string => T(k);
function script(e: EpisodeDef, base: boolean): Script { if (!base) return parseTalk(epText(e.text), e.text); const src = epText(e.text); let on = false; const out: string[] = []; for (const l of src.split('\n')) { if (l.startsWith('== ')) on = /^== base(\.|$|\/)/.test(l.trim()); if (on) out.push(l); } return parseTalk(epText('base') + '\n' + out.join('\n'), 'base'); }
export function runStage(s: StoryState, e: EpisodeDef, st: StageDef, i: number, base: boolean, notes: string[]): { end: string; sec: number } {
  const m = new Mission(s, st.level(), script(e, base), strs, (s.seed ^ (e.n * 7919 + i * 131)) >>> 0); m.auto = true; let c = 0; m.choose = (o) => (pickN >= 0 ? Math.min(pickN, o.length - 1) : (s.seed * 31 + c++ * 7) % o.length); const bot = new Bot(); m.start(st.run); let last = ''; let quiet = 0; const n = LIMIT * 60;
  for (let k = 0; k < n; k++) { bot.step(m, 1 / 60); m.step(1 / 60); const w = m.w; for (const q of m.msgs) if (verbose && q.k !== 'hint') notes.push(`  ${m.t.toFixed(0)}s ${q.k}: ${q.text}${q.sub ? ' | ' + q.sub : ''}`); m.msgs.length = 0; w.ev = []; const key = m.tasks.filter((t) => !t.done).map((t) => t.id).join(','); if (key !== last) { if (verbose) notes.push(`  ${m.t.toFixed(0)}s úkoly: ${key || '-'}  hp ${w.crew.map((a) => a.kind + ' ' + Math.round(a.hp)).join(', ')}`); last = key; quiet = 0; } quiet += 1 / 60; if (quiet > 150) { notes.push(`uvázl v etapě ${st.id} u úkolu [${key || 'žádný'}] na ${m.lead.x.toFixed(1)}, ${m.lead.y.toFixed(1)}, ${m.lead.z.toFixed(1)}; živí nepřátelé ${w.actors.filter((a) => a.alive && w.hostile(m.lead, a)).map((a) => `${a.kind}@${a.x.toFixed(0)},${a.z.toFixed(0)}`).slice(0, 5).join(' ')}`); return { end: 'stuck', sec: m.t }; } if (m.done || m.failed) break; }
  notes.push(...bot.log.map((l) => st.id + ': ' + l)); if (m.done) { for (const c2 of m.w.crew) { const p = s.party[c2.kind as keyof StoryState['party']] as StoryState['party']['maggie'] | undefined; if (p) p.hp = Math.max(0.35, c2.hp / c2.maxHp); } } return { end: m.done ? 'done' : m.failed || 'čas', sec: m.t };
}
export function runEp(s: StoryState, e: EpisodeDef, withBase = false): Res {
  const t0 = performance.now(); const notes: string[] = []; let sec = 0, tries = 0; s.ep = e.n; const fixed = e.crew?.(s); if (fixed && fixed.length) { const p = fixed.filter((q) => alive(s, q)); if (p.length >= 2) s.pair = [p[0]!, p[1]!]; else if (p.length === 1) s.pair = [p[0]!, s.pair.find((q) => q !== p[0]) ?? 'theo']; }
  const list: [StageDef, boolean][] = e.stages.map((x) => [x, false]); if (withBase && e.n > 1 && !e.noBase) list.unshift([baseStage(s, e), true]); let i = 0;
  for (const [st, base] of list) { i++; let ok = false; for (let k = 0; k < 4 && !ok; k++) { const snap = structuredClone(s); let r: { end: string; sec: number }; try { r = runStage(s, e, st, i + k * 1000, base, notes); } catch (x) { notes.push(`VÝJIMKA v ${st.id}: ${(x as Error).stack?.split('\n').slice(0, 5).join('\n    ')}`); return { ep: e.n, ok: false, sec, ms: performance.now() - t0, tries, notes }; } sec += r.sec; notes.push(`${st.id}: ${r.end} ${r.sec.toFixed(0)} s`); if (r.end === 'done') ok = true; else { tries++; for (const q of Object.keys(s)) delete (s as never as Record<string, unknown>)[q]; Object.assign(s, snap); if (r.end === 'stuck' || r.end === 'čas') break; } } if (!ok) return { ep: e.n, ok: false, sec, ms: performance.now() - t0, tries, notes }; }
  return { ep: e.n, ok: true, sec, ms: performance.now() - t0, tries, notes };
}
const todo = nums.length ? nums : EPISODES.map((e) => e.n); let bad = 0; let s: StoryState | null = null;
for (const n of todo) { const e = episode(n); if (!e) { console.log(`díl ${n}: není`); bad++; continue; } if (!e.stages.length) { console.log(`díl ${n}: prázdný`); bad++; continue; } if (!s || !has('full')) s = replayState(n, null, seed + n * 13); s.diff = opt('diff', 'pro') as StoryState['diff']; missing.clear(); const r = runEp(s, e, has('base')); if (!r.ok) bad++; console.log(`díl ${n} ${r.ok ? 'OK ' : 'CHYBA'} ${e.title}: ${(r.sec / 60).toFixed(1)} min hry, ${r.tries} opakování, ${(r.ms / 1000).toFixed(1)} s výpočtu, host ${s.guests[e.guest] ?? '?'}`); if (verbose || !r.ok || r.notes.some((q) => /přenos|nemá/.test(q))) for (const q of r.notes) console.log('   ' + q); if (missing.size) console.log('   chybí texty: ' + [...missing].join(' ')); }
if (bad) process.exitCode = 1;
