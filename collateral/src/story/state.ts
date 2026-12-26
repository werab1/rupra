import type { HeroId, MemberId } from '../data/kits';
import type { MainWeapon } from '../data/weapons';

/** Jediný zdroj pravdy o příběhu. Ukládá se celý. */
export const GUESTS = ['zed', 'dot', 'otto', 'riley', 'libby', 'finch', 'viola', 'eddie', 'artie', 'slade', 'irma', 'mitch', 'dolores', 'will', 'janet', 'quentin', 'xenia', 'rudy', 'boniface', 'lottie', 'naomi', 'hank', 'agnes', 'matt', 'alfred', 'fergus', 'gail', 'dale', 'jasmine', 'pearl', 'boyd', 'eulalie', 'lou', 'caroline', 'minnie', 'oswald', 'wendy', 'pam', 'hollis', 'june'] as const;
export type GuestId = (typeof GUESTS)[number];
export type HeroFate = 'free' | 'dead' | 'spared' | 'gone';
export interface MemberState { alive: boolean; joined: boolean; /** díl, ve kterém padl */ died: number; how: string; hp: number; /** trvalá zranění 0..3 */ injury: number; grime: number; /** závislost (Danny), sluch (Ruth), zbytek Graftu (Bishop) */ vice: number; weapon: MainWeapon | null; look: number }
export interface Debt { name: string; ep: number; how: string; /** přímo, nebo přes Offset */ via: 'hand' | 'offset' }
export interface StoryState {
  v: 3; seed: number; ep: number; stage: number; season: number; diff: 'story' | 'pro' | 'final'; mode: 'story' | 'final'; party: Record<MemberId, MemberState>; pair: [MemberId, MemberId]; coh: number; cruelty: number; heat: number; fame: number; money: number;
  heroes: Partial<Record<HeroId, HeroFate>>; guests: Partial<Record<GuestId, 'saved' | 'dead'>>; flags: Record<string, number>; ledger: Debt[]; up: Partial<Record<MainWeapon, [boolean, boolean]>>; owned: MainWeapon[]; grafts: { id: HeroId; uses: number }[]; graft: HeroId | null; crimes: { level: string; ep: number; marks: [number, number, number, number][] }[]; stats: { kills: number; fins: number; civ: number; time: number; deaths: number; env: number }; done: number[]; ending: string; deathN: Record<string, number>; seenAds: number[]; bills: number;
}
const mem = (joined: boolean): MemberState => ({ alive: true, joined, died: 0, how: '', hp: 1, injury: 0, grime: 0, vice: 0, weapon: null, look: 0 });
export function newStory(diff: StoryState['diff'], mode: StoryState['mode'] = 'story', seed = 1): StoryState { return { v: 3, seed, ep: 1, stage: 0, season: 1, diff, mode, party: { maggie: { ...mem(false), weapon: 'ripper' }, theo: { ...mem(true), weapon: 'nailgun' }, ruth: { ...mem(false), weapon: 'acid' }, danny: { ...mem(false), weapon: 'chain', vice: 1 }, jo: { ...mem(false), weapon: 'cleaver' }, bishop: { ...mem(false), weapon: 'crowbar', vice: 1 }, clause: mem(false) }, pair: ['maggie', 'theo'], coh: 50, cruelty: 0, heat: 0, fame: 0, money: 0, heroes: {}, guests: {}, flags: {}, ledger: [], up: {}, owned: ['ripper', 'nailgun'], grafts: [], graft: null, crimes: [], stats: { kills: 0, fins: 0, civ: 0, time: 0, deaths: 0, env: 0 }, done: [], ending: '', deathN: {}, seenAds: [], bills: 0 }; }
export const seasonOf = (ep: number): number => Math.min(5, Math.floor((ep - 1) / 8) + 1);
export const alive = (s: StoryState, id: MemberId): boolean => s.party[id].joined && s.party[id].alive;
/** První žijící podle pořadníku. */
export function pick(s: StoryState, ...ids: MemberId[]): MemberId { for (const i of ids) if (alive(s, i)) return i; for (const i of ['maggie', 'theo', 'jo', 'danny', 'bishop', 'ruth'] as MemberId[]) if (alive(s, i)) return i; return 'maggie'; }
export const savedGuests = (s: StoryState): number => GUESTS.filter((g) => s.guests[g] === 'saved').length;
export const deadHeroes = (s: StoryState): number => Object.values(s.heroes).filter((h) => h === 'dead').length;
export const ENDINGS = ['everybody', 'return', 'management', 'foreclosure', 'signature'] as const;
export type EndingId = (typeof ENDINGS)[number];
/** Které konce jsou teď dostupné. */
export function endings(s: StoryState): EndingId[] { const o: EndingId[] = ['everybody']; if (alive(s, 'theo') || s.cruelty >= 6) o.push('return'); o.push('management'); const up = s.up.ripper; if ((up?.[0] && up[1]) || deadHeroes(s) >= 9) o.push('foreclosure'); if (savedGuests(s) >= 30) o.push('signature'); return o; }
/** Trvalá smrt člena party. */
export function killMember(s: StoryState, id: MemberId, how: string): boolean { if (id === 'maggie' && s.mode !== 'final') return false; const p = s.party[id]; if (!p.alive || !p.joined) return false; p.alive = false; p.died = s.ep; p.how = how; s.coh = Math.max(0, s.coh - 12); if (s.pair.includes(id)) { const o = (['maggie', 'theo', 'jo', 'danny', 'bishop', 'ruth', 'clause'] as MemberId[]).filter((q) => alive(s, q) && !s.pair.includes(q)); s.pair = s.pair.map((q) => (q === id ? (o.shift() ?? 'maggie') : q)) as [MemberId, MemberId]; } return true; }
/** Kdy se kdo přidá k partě. */
const JOIN: readonly (readonly [MemberId, number])[] = [['maggie', 2], ['ruth', 3], ['danny', 4], ['jo', 5], ['clause', 6], ['bishop', 7]];
export function joins(s: StoryState): void { for (const [m, n] of JOIN) s.party[m].joined = s.ep >= n; }
/** Stav pro hraní libovolného dílu: vychází z rozehrané hry, jen se vrátí v čase. Host dílu n je GUESTS[n - 1]. */
export function replayState(ep: number, from: StoryState | null, seed = (Math.random() * 4e9) >>> 0): StoryState {
  const s = from ? structuredClone(from) : newStory('pro', 'story', seed); if (from && from.ep === ep) return s; s.ep = ep; s.stage = 0; joins(s);
  for (const [m] of JOIN) { const p = s.party[m]; if (p.died >= ep) { p.alive = true; p.died = 0; } } GUESTS.forEach((g, i) => { if (i + 1 >= ep) delete s.guests[g]; }); s.ledger = s.ledger.filter((d) => d.ep < ep); s.done = s.done.filter((d) => d < ep); s.season = seasonOf(ep); return s;
}
