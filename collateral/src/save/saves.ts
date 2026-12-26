import { HEROES, MEMBERS, type HeroId, type MemberId } from '../data/kits';
import { MAIN_WEAPONS, type MainWeapon } from '../data/weapons';
import { GUESTS, newStory, seasonOf, type Debt, type StoryState } from '../story/state';
import { delItem, getItem, setItem } from './db';

/** Uložená pozice. Verze 1 a 2 se při načtení převedou. */
export const SCHEMA = 3;
export type SlotId = 'auto' | 's1' | 's2' | 's3';
export const SLOTS: readonly SlotId[] = ['auto', 's1', 's2', 's3'];
export interface SaveFile { app: 'collateral'; v: number; at: number; label: string; thumb: string; state: StoryState }
type J = Record<string, unknown>;
const obj = (v: unknown): J => (v && typeof v === 'object' && !Array.isArray(v) ? (v as J) : {}); const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown, d: number, a = -1e9, b = 1e9): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d); const str = (v: unknown, max = 200): string => (typeof v === 'string' ? v.slice(0, max) : ''); const has = <T extends string>(l: readonly T[], v: unknown): v is T => typeof v === 'string' && (l as readonly string[]).includes(v);
/** Převod starších verzí na současnou. */
export function migrate(raw: J): J { const v = num(raw.v, 1); let s: J = { ...raw }; if (v < 2) { s = { ...s, owned: s.owned ?? s.weapons ?? [], cruelty: s.cruelty ?? 0, v: 2 }; delete s.weapons; } if (num(s.v, 2) < 3) { s = { ...s, crimes: s.crimes ?? [], deathN: s.deathN ?? {}, mode: s.mode ?? 'story', v: 3 }; } return s; }
/** Zkontroluje každou hodnotu. Neznámé zahodí, chybějící doplní. Nic se nespouští. */
export function cleanState(q: unknown): StoryState {
  const o = migrate(obj(q)); const diff = has(['story', 'pro', 'final'] as const, o.diff) ? o.diff : 'pro'; const s = newStory(diff, o.mode === 'final' ? 'final' : 'story', num(o.seed, 1, 0, 4294967295) >>> 0); s.ep = Math.round(num(o.ep, 1, 1, 41)); s.stage = Math.round(num(o.stage, 0, 0, 12)); s.season = seasonOf(Math.min(40, s.ep)); for (const k of ['coh', 'cruelty', 'heat', 'fame', 'money', 'bills'] as const) s[k] = num(o[k], s[k], 0, k === 'coh' ? 100 : k === 'heat' ? 5 : 1e7);
  const pt = obj(o.party); for (const id of MEMBERS) { const p = obj(pt[id]); const m = s.party[id]; if (typeof p.alive === 'boolean') m.alive = p.alive; if (typeof p.joined === 'boolean') m.joined = p.joined; m.died = num(p.died, 0, 0, 40); m.how = str(p.how); m.hp = num(p.hp, 1, 0, 1); m.injury = Math.round(num(p.injury, 0, 0, 3)); m.grime = num(p.grime, 0, 0, 1); m.vice = num(p.vice, m.vice, 0, 5); m.look = num(p.look, 0, 0, 9); if (has(MAIN_WEAPONS, p.weapon)) m.weapon = p.weapon; }
  const pr = arr(o.pair).filter((x): x is MemberId => has(MEMBERS, x)); if (pr.length === 2 && pr[0] !== pr[1]) s.pair = [pr[0]!, pr[1]!]; const hs = obj(o.heroes); for (const id of HEROES) { const f = hs[id]; if (has(['free', 'dead', 'spared', 'gone'] as const, f)) s.heroes[id] = f; } const gs = obj(o.guests); for (const g of GUESTS) { const f = gs[g]; if (f === 'saved' || f === 'dead') s.guests[g] = f; }
  for (const [k, v] of Object.entries(obj(o.flags)).slice(0, 600)) if (/^[\w./-]{1,40}$/.test(k)) s.flags[k] = num(v, 0); for (const [k, v] of Object.entries(obj(o.deathN)).slice(0, 80)) if (/^\w{1,30}$/.test(k)) s.deathN[k] = num(v, 0, 0, 9999);
  s.ledger = arr(o.ledger).slice(0, 4000).map((x) => { const d = obj(x); return { name: str(d.name, 80), ep: num(d.ep, 1, 1, 40), how: str(d.how, 200), via: d.via === 'offset' ? 'offset' : 'hand' } satisfies Debt; }).filter((d) => d.name); const up = obj(o.up); for (const w of MAIN_WEAPONS) { const u = arr(up[w]); if (u.length === 2) s.up[w] = [u[0] === true, u[1] === true]; } const ow = arr(o.owned).filter((x): x is MainWeapon => has(MAIN_WEAPONS, x)); if (ow.length) s.owned = [...new Set(ow)];
  s.grafts = arr(o.grafts).map((x) => { const g = obj(x); return { id: g.id as HeroId, uses: Math.round(num(g.uses, 0, 0, 9)) }; }).filter((g) => has(HEROES, g.id)).slice(0, 45); if (has(HEROES, o.graft)) s.graft = o.graft; s.crimes = arr(o.crimes).slice(0, 14).map((x) => { const c = obj(x); return { level: str(c.level, 40), ep: num(c.ep, 1, 1, 40), marks: arr(c.marks).slice(0, 160).filter((m): m is number[] => Array.isArray(m) && m.length === 4 && m.every((n) => typeof n === 'number' && Number.isFinite(n))) as [number, number, number, number][] }; }).filter((c) => c.level);
  const st = obj(o.stats); for (const k of ['kills', 'fins', 'civ', 'time', 'deaths', 'env'] as const) s.stats[k] = num(st[k], 0, 0); s.done = [...new Set(arr(o.done).filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 40).map(Math.round))]; s.ending = str(o.ending, 20); s.seenAds = arr(o.seenAds).filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 60).slice(0, 60); return s;
}
export const cleanSave = (q: unknown): SaveFile | null => { const o = obj(q); if (o.app !== 'collateral' || !o.state) return null; if (num(o.v, 1) > SCHEMA) return null; const t = str(o.thumb, 400000); return { app: 'collateral', v: SCHEMA, at: num(o.at, 0, 0, 1e14), label: str(o.label, 80), thumb: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]*$/.test(t) ? t : '', state: cleanState(o.state) }; };
export const saveTo = (slot: SlotId, state: StoryState, label: string, thumb: string): Promise<boolean> => setItem('save_' + slot, { app: 'collateral', v: SCHEMA, at: Date.now(), label, thumb, state: structuredClone(state) } satisfies SaveFile);
export const loadSave = async (slot: SlotId): Promise<SaveFile | null> => cleanSave(await getItem('save_' + slot));
export const dropSave = (slot: SlotId): Promise<void> => delItem('save_' + slot);
export const exportSave = (s: SaveFile): string => JSON.stringify(s);
export function importSave(text: string): SaveFile | null { try { return cleanSave(JSON.parse(text)); } catch { return null; } }
/** Trvalé odemčené věci mimo pozice: archiv, rekordy, vlastní výtvory. */
export interface Meta { v: 1; seen: string[]; best: Record<string, number>; endings: string[]; maxEp: number; heroes: unknown[]; episodes: unknown[] }
export const loadMeta = async (): Promise<Meta> => { const o = obj(await getItem('meta')); const b: Record<string, number> = {}; for (const [k, v] of Object.entries(obj(o.best)).slice(0, 300)) if (/^[\w.-]{1,50}$/.test(k)) b[k] = num(v, 0); return { v: 1, seen: arr(o.seen).filter((x): x is string => typeof x === 'string').slice(0, 600), best: b, endings: arr(o.endings).filter((x): x is string => typeof x === 'string').slice(0, 9), maxEp: Math.round(num(o.maxEp, 1, 1, 41)), heroes: arr(o.heroes).slice(0, 60), episodes: arr(o.episodes).slice(0, 60) }; };
export const saveMeta = (m: Meta): Promise<boolean> => setItem('meta', structuredClone(m));
