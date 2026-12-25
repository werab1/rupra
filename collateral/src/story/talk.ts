import type { ClipId } from '../anim/clips';
import { isClip } from '../anim/clips';
import { MEMBERS, type HeroId, type MemberId } from '../data/kits';
import { alive, type GuestId, type StoryState } from './state';

export interface Line { k: 'say'; who: string[]; text: string; if: string; g: ClipId | ''; radio: boolean; /** nálada: šeptem, křik… */ mood: '' | 'whisper' | 'shout' | 'write'; n: number }
export interface Opt { text: string; key: string; if: string }
export interface Choice { k: 'pick'; opts: Opt[]; time: number }
export interface Jump { k: 'jump'; to: string; if: string }
export interface Note { k: 'note'; text: string; if: string }
export type Node = Line | Choice | Jump | Note;
export interface Script { talk: Map<string, Node[]>; str: Map<string, string> }
const MOOD: Record<string, Line['mood']> = { šeptem: 'whisper', křičí: 'shout', křik: 'shout', píše: 'write', lístek: 'write' };
/** Přečte dialogový soubor. Žádný kód, jen data. */
export function parseTalk(src: string, name = ''): Script {
  const out: Script = { talk: new Map(), str: new Map() }; let cur: Node[] | null = null; let n = 0; const err = (m: string): never => { throw new Error(`${name}:${n}: ${m}`); };
  for (const raw of src.split('\n')) {
    n++; const l = raw.trim(); if (!l || l.startsWith('//')) continue; if (l.startsWith('==')) { const id = l.replace(/=/g, '').trim(); if (out.talk.has(id)) err('dvakrát ' + id); cur = []; out.talk.set(id, cur); continue; } if (l.startsWith('@')) { const m = /^@(\S+)\s*=\s*(.*)$/.exec(l); if (!m) { err('špatný text'); continue; } if (out.str.has(m[1]!)) err('dvakrát @' + m[1]); out.str.set(m[1]!, m[2]!); continue; } if (!cur) { err('řádek mimo rozhovor'); continue; }
    if (l.startsWith('->')) { const m = /^->\s*(\S+)\s*(?:\{(.+)\})?$/.exec(l); if (!m) { err('špatný skok'); continue; } cur.push({ k: 'jump', to: m[1]!, if: m[2] ?? '' }); continue; } if (l.startsWith('*')) { const m = /^\*\s*(?:\{([^}]*)\})?\s*(.+)$/.exec(l); if (m) cur.push({ k: 'note', text: m[2]!, if: m[1] ?? '' }); continue; }
    if (l.startsWith('?')) { const m = /^\?(\d+)?\s*(?:\{([^}]*)\})?\s*(.+?)\s*=>\s*(\S+)$/.exec(l); if (!m) { err('špatná volba'); continue; } let last = cur[cur.length - 1]; if (!last || last.k !== 'pick') { last = { k: 'pick', opts: [], time: 0 }; cur.push(last); } if (m[1]) last.time = Number(m[1]); last.opts.push({ text: m[3]!, key: m[4]!, if: m[2] ?? '' }); continue; }
    const m = /^(?:\{([^}]*)\}\s*)?([A-ZÁ-Ž0-9_&+/~.' -]+?)\s*(?:\[([^\]]*)\])?\s*(?:\{([^}]*)\})?\s*:\s*(.+)$/.exec(l); if (!m) { err('nečitelný řádek: ' + l.slice(0, 40)); continue; } let who = m[2]!.trim(); const radio = who.endsWith('~'); if (radio) who = who.slice(0, -1); let g: ClipId | '' = '', mood: Line['mood'] = ''; for (const t of (m[3] ?? '').split(',').map((x) => x.trim()).filter(Boolean)) { if (MOOD[t]) mood = MOOD[t]!; else if (isClip('g_' + t)) g = ('g_' + t) as ClipId; else if (isClip(t)) g = t; else err('neznámé gesto ' + t); } cur.push({ k: 'say', who: who.toLowerCase().split('/').map((x) => x.trim()), text: m[5]!, if: [m[1], m[4]].filter(Boolean).join(' '), g, radio, mood, n });
  } return out;
}
export interface Ctx { s: StoryState; /** kdo je na místě */ here: ReadonlySet<string>; lead: string; vars?: Record<string, number | boolean> }
/** Vyhodnotí podmínku: mezera = a zároveň, | = nebo, ! = ne. */
export function test(cond: string, c: Ctx): boolean { if (!cond) return true; return cond.split('|').some((p) => p.trim().split(/\s+/).every((t) => atom(t, c))); }
function atom(t: string, c: Ctx): boolean {
  if (!t) return true; if (t.startsWith('!')) return !atom(t.slice(1), c); const s = c.s; const cmp = /^(coh|heat|cruelty|kills|civ|money|ep|saved|dead|f\.\w+)(>=|<=|>|<|=)(-?\d+)$/.exec(t); if (cmp) { const v = cmp[1]!.startsWith('f.') ? (s.flags[cmp[1]!.slice(2)] ?? 0) : cmp[1] === 'coh' ? s.coh : cmp[1] === 'heat' ? s.heat : cmp[1] === 'cruelty' ? s.cruelty : cmp[1] === 'kills' ? s.stats.kills : cmp[1] === 'civ' ? s.stats.civ : cmp[1] === 'money' ? s.money : cmp[1] === 'ep' ? s.ep : cmp[1] === 'saved' ? Object.values(s.guests).filter((g) => g === 'saved').length : MEMBERS.filter((m) => s.party[m].joined && !s.party[m].alive).length; const n = Number(cmp[3]); return cmp[2] === '>=' ? v >= n : cmp[2] === '<=' ? v <= n : cmp[2] === '>' ? v > n : cmp[2] === '<' ? v < n : v === n; }
  const [k, v] = t.split(':') as [string, string | undefined]; switch (k) { case 'f': return !!s.flags[v!]; case 'v': return !!c.vars?.[v!]; case 'lead': return c.lead === v; case 'here': return c.here.has(v!); case 'saved': return s.guests[v as GuestId] === 'saved'; case 'lost': return s.guests[v as GuestId] === 'dead'; case 'hero': return s.heroes[v as HeroId] === 'spared' || s.heroes[v as HeroId] === 'free'; case 'slain': return s.heroes[v as HeroId] === 'dead'; case 'diff': return s.diff === v; default: if ((MEMBERS as readonly string[]).includes(k)) return alive(s, k as MemberId); return !!c.vars?.[k] || !!s.flags[k]; }
}
/** Kdo z vypsaných mluvčích větu řekne. Prázdné = větu přeskoč. */
export function speaker(l: Line, c: Ctx): string { for (const w of l.who) { if (w === 'lead') return c.lead; if ((MEMBERS as readonly string[]).includes(w)) { if (c.here.has(w) || (l.radio && alive(c.s, w as MemberId))) return w; if (l.who.length === 1 && l.radio && !alive(c.s, w as MemberId)) return ''; continue; } if (l.radio || c.here.has(w) || l.who.length === 1) return w; } return ''; }
export const words = (t: string): number => (t.match(/[\p{L}\p{N}]+/gu) ?? []).length;
