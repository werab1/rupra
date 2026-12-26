import type { Msg, StageDef } from '../sim/mission';
import { clamp } from '../core/math';
import { MEMBERS, type MemberId } from '../data/kits';
import { hasT, T, epText } from '../lang';
import { loadMeta, saveMeta, saveTo, type Meta, type SaveFile } from '../save/saves';
import { ADS } from '../story/ads';
import { baseStage } from '../story/base';
import { episode, EPISODES } from '../story/episodes';
import type { EpisodeDef } from '../story/episodes/def';
import { MENU_STAGE } from '../story/menuscene';
import { alive, newStory, seasonOf, type StoryState } from '../story/state';
import { parseTalk, type Script } from '../story/talk';
import { armsScreen, barScreen, opScreen, pairScreen, wallScreen } from '../ui/screens/hub';
import { cardsScreen, confirmScreen, failScreen, menuScreen, savesScreen, textScreen, warnScreen } from '../ui/screens/menu';
import { settingsScreen } from '../ui/screens/settings';
import { billScreen, cutScreen, pauseScreen, recapScreen, type PauseRes, type Tally } from '../ui/screens/story';
import { dropAd, prepAd, tvScreen } from '../ui/screens/tv';
import type { App, StageEnd } from './app';
import type { Session } from './session';

export const VERSION = '1.0';
/** Co zrovna běží: kvůli pauze a uložení. */
export interface Running { title: string; snap: StoryState | null; label: string; restart: boolean; skip?: boolean }
export type ModeRun = (f: Flow) => Promise<void>;
/** Cesta hrou: menu, příběh, režimy. Každá obrazovka se jen zeptá a vrátí odpověď. */
export class Flow {
  meta!: Meta; run: Running = { title: '', snap: null, label: '', restart: true }; private pausing = false; private toLoad: SaveFile | null = null; modes: Record<string, ModeRun> = {}; menuBusy = false; private scripts = new Map<string, Script>();
  constructor(readonly app: App) {}
  async start(): Promise<void> {
    const a = this.app; this.meta = await loadMeta(); a.onPause = () => { void this.pause(); }; a.onSettings = () => { void this.settings(); }; a.onMsg = (m) => this.msg(m); a.onPanel = (p) => { void this.panel(p); };
    if (!a.set.warned) { const r = await a.ask<'ok' | 'set'>((d) => warnScreen(a, d)); a.set.warned = true; a.apply(true); if (r === 'set') await this.settings(4); } for (;;) await this.menu();
  }
  script(id: string, extra = ''): Script { const k = id + '|' + extra; let s = this.scripts.get(k); if (!s) { s = parseTalk(epText(id) + '\n' + extra, id); this.scripts.set(k, s); } return s; }
  settings(tab = 0): Promise<number> { return this.app.ask<number>((d) => settingsScreen(this.app, () => d(0), tab)); }
  // ---- hlavní menu
  async menu(): Promise<void> {
    const a = this.app; const bg = a.play({ state: newStory('pro'), stage: MENU_STAGE, script: this.script('base'), seed: 7, hud: false, driver: { step: () => undefined } }); await this.until(() => a.playing); let go: (() => Promise<void>) | null = null;
    while (!go) { const auto = await this.hasSave(); const r = await a.ask<string>((d) => menuScreen([{ id: 'story', label: T('menu.story') }, { id: 'modes', label: T('menu.modes') }, { id: 'archive', label: T('menu.archive') }, { id: 'editor', label: T('menu.editor') }, { id: 'settings', label: T('menu.settings') }, { id: 'credits', label: T('menu.credits') }], d, { logo: true, live: true, sub: T('menu.sub'), ver: 'v' + VERSION })); if (r === 'story') go = await this.storyMenu(auto); else if (r === 'settings') await this.settings(); else if (r === 'credits') await a.ask<number>((d) => textScreen(T('menu.credits'), T('credits').split('|'), () => d(0))); else if (this.modes[r]) { const m = this.modes[r]!; go = () => m(this); } }
    a.finish('quit'); await bg; await go();
  }
  private async hasSave(): Promise<SaveFile | null> { const { loadSave } = await import('../save/saves'); return loadSave('auto'); }
  private async storyMenu(auto: SaveFile | null): Promise<(() => Promise<void>) | null> {
    const a = this.app; for (;;) { const r = await a.ask<string>((d) => menuScreen([{ id: 'cont', label: T('menu.cont'), sub: auto ? auto.label : T('ui.empty'), off: !auto }, { id: 'new', label: T('menu.new') }, { id: 'load', label: T('menu.load') }, { id: 'eps', label: T('menu.episodes'), sub: T('menu.eps.d') }], d, { title: T('menu.story'), back: T('ui.back'), live: true })); if (r === 'back') return null; if (r === 'cont' && auto) return () => this.story(auto.state);
      if (r === 'new') { const q = await a.ask<string>((d) => menuScreen((['story', 'pro', 'final'] as const).map((x) => ({ id: x, label: T('diff.' + x), sub: T('diff.' + x + '.d') })), d, { title: T('menu.new'), back: T('ui.back'), live: true })); if (q !== 'back') return () => this.story(newStory(q as StoryState['diff'], 'story', (Math.random() * 4e9) >>> 0)); }
      if (r === 'load') { const s = await a.ask<SaveFile | null>((d) => savesScreen(a, 'load', null, d)); if (s) return () => this.story(s.state); }
      if (r === 'eps') { const mx = Math.max(1, this.meta.maxEp); const id = await a.ask<string | null>((d) => cardsScreen(T('menu.episodes'), EPISODES.map((e) => ({ id: String(e.n), t: `${e.n}. ${e.n <= mx ? e.title : '???'}`, d: e.n <= mx ? T('logline.' + e.n) : T('menu.eps.lock'), off: e.n > mx })), d, T('menu.eps.d'))); if (id) return () => this.story(replayState(Number(id), auto?.state ?? null)); } }
  }
  // ---- příběh
  label(s: StoryState): string { const e = episode(s.ep); return e ? `${T('ui.episode')} ${s.ep} · ${e.title}` : T('ui.epilogue'); }
  /** Celý příběh od uloženého místa. */
  async story(s: StoryState): Promise<void> {
    for (;;) { const e = episode(s.ep); if (!e) { await this.epilogue(s); return; } s.season = seasonOf(s.ep); const r = await this.episode(s, e); if (this.toLoad) { s = this.toLoad.state; this.toLoad = null; continue; } if (r === 'quit') return; }
  }
  /** Jeden díl: základna, reklama, etapy, účtenka. */
  async episode(s: StoryState, e: EpisodeDef, o: { solo?: boolean } = {}): Promise<StageEnd> {
    const a = this.app; const save = async () => { if (!o.solo) await saveTo(s.mode === 'final' ? 's3' : 'auto', s, this.label(s), a.thumb()); }; if (s.stage === 0) { const f = s.flags; f['t.l'] = s.ledger.length; f['t.m'] = s.money; f['t.c'] = s.coh; f['t.h'] = s.heat; f['t.k'] = s.stats.kills; if (!e.noBase && e.n > 1 && !o.solo) { const fixed = e.crew?.(s); if (fixed && fixed.length >= 2) s.pair = [fixed[0]!, fixed[1]!]; const r = await this.stage(s, e, baseStage(s, e), 0); if (r !== 'done') return r; } s.stage = 1; await save(); }
    const fixed = e.crew?.(s); if (fixed && fixed.length) { const p = fixed.filter((m) => alive(s, m)); if (p.length >= 2) s.pair = [p[0]!, p[1]!]; else if (p.length === 1) s.pair = [p[0]!, s.pair.find((q) => q !== p[0]) ?? 'theo']; }
    while (s.stage <= e.stages.length) { const st = e.stages[s.stage - 1]!; const r = await this.stage(s, e, st, s.stage); if (r !== 'done') return r; s.stage++; await save(); }
    const pay = Math.round(180 + e.n * 14 + (s.stats.kills - (s.flags['t.k'] ?? 0)) * 9 + (s.guests[e.guest] === 'saved' ? 150 : 0)); s.money += pay; s.done = [...new Set([...s.done, e.n])]; s.fame += 1; const q: Tally = { was: { ledger: s.flags['t.l'] ?? 0, money: s.flags['t.m'] ?? 0, coh: s.flags['t.c'] ?? 50, heat: s.flags['t.h'] ?? 0, kills: s.flags['t.k'] ?? 0 }, pay }; a.audio.menu('grave'); await a.ask<number>((d) => billScreen(a, s, e, q, () => d(0)));
    s.heat = clamp(s.heat - 0.8, 0, 5); for (const m of MEMBERS) { const p = s.party[m]; if (alive(s, m)) p.hp = Math.min(1, p.hp + 0.35); } s.ep++; s.stage = 0; s.season = seasonOf(Math.min(40, s.ep)); const mt = this.meta; mt.maxEp = Math.max(mt.maxEp, s.ep); for (const h of e.heroes) if (!mt.seen.includes(h)) mt.seen.push(h); if (!mt.seen.includes('g_' + e.guest)) mt.seen.push('g_' + e.guest); await saveMeta(mt); if (!o.solo) await save(); return 'done';
  }
  /** Jedna etapa, s opakováním po smrti. */
  async stage(s: StoryState, e: EpisodeDef, st: StageDef, i: number): Promise<StageEnd> {
    const a = this.app; const snap = structuredClone(s); const title = `${T('ui.episode')} ${e.n} · ${e.title}`; let first = true;
    for (;;) {
      this.run = { title, snap, label: this.label(snap), restart: i > 0 }; const ad = first && i === 1 && ADS.has(e.n) ? ADS.get(e.n)! : null; let wait: Promise<unknown> | undefined; if (ad) { const l = a.loading([`${T('season.' + s.season)}`, `${T('ui.episode')} ${e.n}`]); await prepAd(a, ad); l.done(); wait = a.ask<number>((d) => tvScreen(a, ad, () => d(0))).then(() => { dropAd(a, ad); if (!s.seenAds.includes(e.n)) s.seenAds.push(e.n); }); }
      const base = i === 0; const faces = [...(e.cuts ?? []).map(([look, pose]) => ({ id: look, o: { key: 'cut_' + look, pose: pose as never, frame: 'bust' as const, w: 720, h: 720, cut: true, yaw: 0.3 } })), ...(base ? Object.keys(s.guests).map((g) => ({ id: g, o: { key: 'g_' + g, w: 256, h: 300, frame: 'bust' as const } })) : [{ id: e.guest, o: { key: 'g_' + e.guest, w: 256, h: 300, frame: 'bust' as const } }]), ...(base ? MEMBERS.filter((m) => alive(s, m)).map((m) => ({ id: m })) : [])];
      const r = await a.play({ state: s, stage: st, script: base ? this.script('base', epBase(e.text)) : this.script(e.text), seed: (s.seed ^ (e.n * 7919 + i * 131)) >>> 0, looks: e.looks, faces, wait, card: [base ? T('ui.base') : `${e.n} · ${e.title}`, base ? T('season.' + s.season) : T('logline.' + e.n)], onEnd: (q) => this.keep(s, q) }); first = false; if (r === 'done' || r === 'quit') return r; const why = a.ses.m?.failed ?? ''; const deaths = s.stats.deaths, dn = s.deathN; const back = structuredClone(snap); Object.assign(s, back); s.stats.deaths = deaths; s.deathN = dn; if (r === 'restart') continue;
      if (s.mode === 'final') { await a.ask<string>((d) => failScreen(T('fail_final'), T('final.over', { n: e.n }), (x) => d(x), false)); return 'fail'; } const tip = why === 'fail_hero' ? T('fail.hero') : T('fail.t' + (deaths % 5)); const c = await a.ask<'retry' | 'easy' | 'quit'>((d) => failScreen(a.ses.m?.t9(why) ?? T(why), tip, d, s.diff !== 'story')); if (c === 'quit') return 'quit'; if (c === 'easy') { s.diff = 'story'; snap.diff = 'story'; }
    }
  }
  /** Po etapě si parta odnese zranění, špínu a statistiky. */
  private keep(s: StoryState, q: Session): void { const m = q.m; if (!m || !m.done) return; const st = m.w.st; s.stats.kills += st.kills; s.stats.civ += st.civ; s.stats.fins += st.fins; s.stats.env += st.env; s.stats.time += m.t; for (const c of m.w.crew) { const id = c.kind as MemberId; if (!MEMBERS.includes(id)) continue; const p = s.party[id]; p.hp = clamp(c.hp / c.maxHp, 0.3, 1); p.grime = clamp(Math.max(p.grime * 0.9, c.dirt, c.bloodOn), 0, 1); if ((c.data.downs ?? 0) > 0) p.injury = Math.min(3, p.injury + 1); } }
  async epilogue(s: StoryState): Promise<void> { const a = this.app; if (s.ending && !this.meta.endings.includes(s.ending)) { this.meta.endings.push(s.ending); await saveMeta(this.meta); } a.audio.menu('home'); await a.ask<number>((d) => textScreen(T('end.' + (s.ending || 'everybody')), T('end.' + (s.ending || 'everybody') + '.t').split('|'), () => d(0))); await a.ask<number>((d) => recapScreen(a, s, () => d(0))); await a.ask<number>((d) => textScreen(T('menu.credits'), T('credits').split('|'), () => d(0))); }
  // ---- pauza, zprávy, panely
  async pause(): Promise<void> {
    if (this.pausing || !this.app.playing) return; this.pausing = true; const a = this.app; const th = a.thumb(); a.audio.ui('tick'); try { for (;;) { const r = await a.ask<PauseRes>((d) => pauseScreen(a, this.run.title, { save: !!this.run.snap, restart: this.run.restart, skip: this.run.skip }, d)); if (r === 'settings') { await this.settings(); continue; } if (r === 'save' && this.run.snap) { const q = await a.ask<SaveFile | null>((d) => savesScreen(a, 'save', { state: this.run.snap!, label: this.run.label, thumb: th }, d)); if (q) { this.toLoad = q; a.finish('quit'); return; } continue; } if (r === 'quit') { if (!(await a.ask<boolean>((d) => confirmScreen(T('menu.saveq'), T('ui.yes'), T('ui.no'), d)))) continue; a.finish('quit'); return; } if (r === 'restart') a.finish('restart'); else if (r === 'skip') a.finish('done'); return; } } finally { this.pausing = false; }
  }
  private msg(m: Msg): boolean { const a = this.app; if (m.k === 'cut') { const d = m.data ?? {}; let s = null as ReturnType<typeof cutScreen> | null; s = cutScreen(a, m.text, m.sub ?? '', String(d.look), String(d.snd), m.t ?? 5.2, () => { if (s) a.pop(s); const q = a.ses.m; if (q) q.cutting = false; }); a.push(s); return true; } return false; }
  private async panel(p: { id: string; data?: unknown; res: string | null }): Promise<void> {
    const a = this.app; const s = a.cur!.state; const e = p.data as EpisodeDef; if (p.id === 'arms') p.res = await a.ask<string>((d) => armsScreen(a, s, () => d('ok'))); else if (p.id === 'op') p.res = await a.ask<string>((d) => opScreen(a, s, () => d('ok'))); else if (p.id === 'bar') p.res = (await a.ask<string | null>((d) => barScreen(a, s, d))) ?? ''; else if (p.id === 'pair') p.res = (await a.ask<string | null>((d) => pairScreen(a, s, `${e.n}. ${e.title}`, d))) ?? ''; else if (p.id === 'wall') { const r = await a.ask<'ok' | 'recap'>((d) => wallScreen(a, s, d)); if (r === 'recap') await a.ask<number>((d) => recapScreen(a, s, () => d(0))); p.res = 'ok'; } else p.res = 'ok';
  }
  until(f: () => boolean): Promise<void> { return new Promise((r) => { const q = () => { if (f()) r(); else setTimeout(q, 30); }; q(); }); }
}
/** Texty základny k dílu: konverzace začínající „base“ z jeho souboru. */
function epBase(id: string): string { const src = epText(id); const out: string[] = []; let on = false; for (const l of src.split('\n')) { if (l.startsWith('== ')) on = /^== base(\.|$|\/)/.test(l.trim()); if (on) out.push(l); } return out.join('\n'); }
/** Stav pro opakování staršího dílu: vychází z rozehrané hry, jen se vrátí v čase. */
export function replayState(ep: number, from: StoryState | null): StoryState { const s = from ? structuredClone(from) : newStory('pro', 'story', (Math.random() * 4e9) >>> 0); if (from && from.ep === ep) return s; s.ep = ep; s.stage = 0; const J: [MemberId, number][] = [['maggie', 2], ['ruth', 3], ['danny', 4], ['jo', 5], ['clause', 6], ['bishop', 7]]; for (const [m, n] of J) { const p = s.party[m]; p.joined = ep >= n; if (p.died >= ep) { p.alive = true; p.died = 0; } } for (const g of Object.keys(s.guests)) if (EPISODES.some((e) => e.guest === g && e.n >= ep)) delete s.guests[g as never]; s.ledger = s.ledger.filter((d) => d.ep < ep); s.done = s.done.filter((d) => d < ep); s.season = seasonOf(ep); return s; }
export const loglineOf = (n: number): string => (hasT('logline.' + n) ? T('logline.' + n) : '');
