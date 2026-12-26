import type { Msg, StageDef } from '../sim/mission';
import { Stage } from '../render/stage';
import { View } from '../render/view';
import { Faces, type FaceOpt } from '../render/faces';
import { Hud } from '../ui/hud';
import { h, moveFocus } from '../ui/dom';
import { T } from '../lang';
import type { StoryState } from '../story/state';
import type { Script } from '../story/talk';
import { saveSettings, type Settings } from '../save/settings';
import { AudioEngine } from '../audio/engine';
import { Director } from '../audio/director';
import { Input, type NavKey } from './input';
import { MiniUI } from '../ui/minis';
import { Session, tickFrame, type Driver } from './session';

/** Obrazovka nad hrou: nabídka, reklama, účtenka. */
export interface Screen { el: HTMLElement; /** zavřít klávesou zpět */ back?: () => void; nav?: (k: NavKey) => boolean | void; frame?: (dt: number) => void; /** hra pod ní běží dál */ live?: boolean; off?: () => void }
export type StageEnd = 'done' | 'fail' | 'quit' | 'restart';
export interface PlayOpt { state: StoryState; stage: StageDef; script: Script; seed: number; looks?: readonly string[]; card?: [string, string]; driver?: Driver | null; prep?: (s: Session) => void; hud?: boolean; onEnd?: (s: Session) => void; /** nahrávat potichu pod jinou obrazovkou a začít až po ní */ wait?: Promise<unknown>; /** portréty, které etapa potřebuje */ faces?: readonly { id: string; o?: FaceOpt }[] }
/** Celá aplikace: vlastní vykreslovač, vstup, obrazovky a smyčku. */
export class App {
  readonly ui: HTMLElement; readonly st: Stage; readonly view: View; readonly faces: Faces; readonly input: Input; readonly hud: Hud; readonly ses: Session; readonly audio = new Director(new AudioEngine()); readonly screens: Screen[] = []; private end: ((r: StageEnd) => void) | null = null; private lt = 0; private dynT = 0; private dynN = 0; dyn = 1; time = 0; cur: PlayOpt | null = null; onPause: () => void = () => undefined; onFrame: ((dt: number) => void) | null = null; private endT = -1; manual = false; errors: string[] = []; onMsg: ((m: Msg) => boolean) | null = null; playing = false; back: ((dt: number) => void) | null = null; onSettings: (() => void) | null = null; onPanel: ((p: { id: string; data?: unknown; res: string | null }) => void) | null = null; private panelRef: unknown = null; readonly minis: MiniUI;
  constructor(readonly canvas: HTMLCanvasElement, ui: HTMLElement, public set: Settings, tex = 0) {
    this.ui = ui; const q = set.quality; this.st = new Stage(canvas, { quality: q, tex: tex || (q === 2 ? 1024 : q === 1 ? 512 : 256) }); this.view = new View(this.st, q > 0); this.faces = new Faces(this.st, this.view.chars, this.view.bank); this.st.portrait = (id) => this.faces.get('p_' + id); this.input = new Input(canvas); this.hud = new Hud(ui, this.faces, this.input); this.hud.show(false); this.minis = new MiniUI(this); this.ses = new Session(this.st, this.view, this.input); this.view.onSound = (e, v) => this.audio.ev(e, v); this.audio.caps = (t, k) => this.hud.caption(t, k); const un = () => this.audio.au.unlock(); for (const k of ['pointerdown', 'keydown', 'touchstart']) addEventListener(k, un, { passive: true }); this.input.onPress = un; document.addEventListener('visibilitychange', () => this.audio.au.pause(document.hidden)); this.hud.onMsg = (m) => this.onMsg?.(m) ?? false; this.apply(); addEventListener('resize', () => this.resize()); this.resize(); this.input.onNav = (k) => this.nav(k); this.input.onLost = () => { if (this.playing && !this.screens.length && !this.ses.driver) this.onPause(); };
  }
  resize(): void { this.st.resize(Math.max(320, innerWidth), Math.max(180, innerHeight)); }
  /** Promítne nastavení do všech částí hry. */
  apply(save = false): void { const s = this.set; this.st.setQuality(s.quality); this.view.setOpt({ blood: s.blood, dismember: s.limbs, shake: s.shake, noflash: s.noflash, gamma: s.gamma, cb: s.cb }); this.view.cam.distK = s.dist; const i = this.input; i.sens = s.sens; i.padSens = s.psens; i.invY = s.invY; i.keys = s.keys; i.pads = s.pads; for (const c of this.ses.ctl) { c.toggleAim = s.tAim; c.toggleCrouch = s.tCrouch; c.assist = s.assist; } Object.assign(this.audio.au.vol, { master: s.master, music: s.music, sfx: s.sfx, voice: s.voice, amb: s.amb }); this.audio.au.volumes(); Object.assign(this.hud.opt, { subs: s.subs, subBg: s.subBg, caps: s.caps, hints: s.hints, fps: s.fps, contrast: s.contrast }); this.ui.style.setProperty('--sub', String(s.subSize)); if (!s.dyn) this.dyn = 1; this.st.setScale(s.scale * this.dyn); if (save) void saveSettings(s); }
  // ---- obrazovky
  push(s: Screen): Screen { this.screens.push(s); this.ui.append(s.el); this.sync(); const f = s.el.querySelector<HTMLElement>('[autofocus],button:not(:disabled)'); if (f && this.input.device === 'pad') f.focus(); return s; }
  pop(s?: Screen): void { const q = s ?? this.screens[this.screens.length - 1]; if (!q) return; const i = this.screens.indexOf(q); if (i < 0) return; this.screens.splice(i, 1); q.off?.(); q.el.remove(); this.sync(); }
  get top(): Screen | null { return this.screens[this.screens.length - 1] ?? null; }
  /** Otevře obrazovku a počká na odpověď. */
  ask<R>(make: (done: (r: R) => void) => Screen): Promise<R> { return new Promise((res) => { let s: Screen | null = null; let out: { r: R } | null = null; const done = (r: R) => { if (out) return; out = { r }; if (s) { this.pop(s); res(r); } }; s = make(done); if (out) { res((out as { r: R }).r); return; } this.push(s); }); }
  private sync(): void { const blocked = this.screens.some((s) => !s.live); this.ses.paused = blocked && this.playing; this.input.setWant(this.playing && !blocked && !this.ses.driver); }
  private nav(k: NavKey): void { const s = this.top; if (!s) return; if (s.nav?.(k)) return; if (k === 'back') { s.back?.(); return; } if (k === 'up') moveFocus(s.el, 0, -1); else if (k === 'down') moveFocus(s.el, 0, 1); else if (k === 'left' || k === 'right') { const e = document.activeElement; if (e instanceof HTMLInputElement && e.type === 'range') { if (this.input.device === 'pad') { e.value = String(Number(e.value) + Number(e.step || 1) * (k === 'left' ? -1 : 1)); e.dispatchEvent(new Event('input', { bubbles: true })); } return; } moveFocus(s.el, k === 'left' ? -1 : 1, 0); } else if (k === 'ok' && this.input.device === 'pad') (document.activeElement as HTMLElement | null)?.click(); }
  // ---- etapa
  /** Přehraje jednu etapu a řekne, jak dopadla. */
  async play(o: PlayOpt): Promise<StageEnd> {
    this.cur = o; this.playing = false; this.hud.show(false); this.hud.reset(); const load = o.wait ? { set: () => undefined, done: () => undefined } : this.loading(o.card); const s = this.ses; const s0 = this.set; const level = o.stage.level(); const post = [...new Set(level.signs.filter((q) => q.st === 'poster').map((q) => q.text.split('|')[0]!))]; const crew = [...new Set(Object.keys(o.state.party))]; await this.faces.make([...post.map((id) => ({ id, o: { key: 'p_' + id, w: 320, h: 400, frame: 'bust' as const, bg: 0x24524e } })), ...crew.filter((c) => o.state.pair.includes(c as never) || c === 'theo' || c === 'maggie' || !!o.looks?.includes(c)).map((id) => ({ id })), ...(o.faces ?? [])], (k) => load.set(k * 0.3)).catch((e: unknown) => this.err(e)); s.driver = o.driver ?? null;
    await s.open({ state: o.state, stage: o.stage, level, script: o.script, strs: T, seed: o.seed, looks: o.looks, tune: { din: s0.din, dout: s0.dout, dacc: s0.dacc, dtime: s0.dtime } }, (k) => load.set(0.3 + k * 0.7)); o.prep?.(s); s.m!.skipGraft = this.set.skipGraft; if (o.wait) { if (!this.manual) { s.frame(1 / 60, false); } await o.wait; } this.playing = true; this.hud.show(o.hud !== false); this.sync(); this.endT = -1; await tickFrame(); if (!this.manual) { s.frame(1 / 60, false); await tickFrame(); s.frame(1 / 60, false); } load.done();
    return new Promise((r) => { this.end = (q) => { this.end = null; o.onEnd?.(s); if (q === 'done') s.keepScene(); this.playing = false; this.audio.reset(); this.sync(); r(q); }; });
  }
  /** Malý náhled současného obrazu pro uloženou pozici. */
  thumb(w = 384, hh = 216): string { try { this.st.render(0); const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d')!; const s = this.canvas; const k = Math.max(w / s.width, hh / s.height); x.drawImage(s, (w - s.width * k) / 2, (hh - s.height * k) / 2, s.width * k, s.height * k); return c.toDataURL('image/jpeg', 0.72); } catch { return ''; } }
  finish(r: StageEnd): void { this.end?.(r); }
  loading(card?: [string, string]): { set: (k: number) => void; done: () => void } { const bar = h('div', 'lod'); const el = h('div', 'scr full load', h('div', 'col', card ? h('h2', '', card[0]) : h('h2', '', T('ui.loading')), card ? h('p', 'type', card[1]) : null), bar); el.style.background = '#050506'; const s = this.push({ el }); return { set: (k) => { bar.style.width = `${Math.round(k * 100)}%`; }, done: () => { el.style.transition = 'opacity .45s'; el.style.opacity = '0'; el.style.pointerEvents = 'none'; const i = this.screens.indexOf(s); if (i >= 0) this.screens.splice(i, 1); this.sync(); setTimeout(() => el.remove(), 480); } }; }
  err(e: unknown): void { const m = e instanceof Error ? `${e.message}\n${e.stack ?? ''}` : String(e); this.errors.push(m); console.error(m); }
  // ---- smyčka
  start(): void { this.lt = performance.now(); const f = (t: number) => { requestAnimationFrame(f); if (this.manual) return; const dt = Math.min(0.1, Math.max(0.001, (t - this.lt) / 1000)); this.lt = t; this.frame(dt); }; requestAnimationFrame(f); }
  frame(dt: number): void {
    this.time += dt; const i = this.input; i.poll(dt); const s = this.ses; const top = this.top; try {
      if (this.playing && !top && i.hit('pause') && !s.driver) this.onPause(); for (const q of [...this.screens]) q.frame?.(dt); if (this.playing || s.ready) { s.frame(dt, !this.screens.length || !!this.screens.every((q) => q.live)); if (this.playing) { this.hud.update(s, s.paused ? 0 : dt); const m = s.m; this.hud.bossOf = m?.boss?.a ?? null; this.hud.steps = m?.boss?.steps ?? []; if (m && m.panel !== this.panelRef) { this.panelRef = m.panel; if (m.panel) this.onPanel?.(m.panel); } if (m && (m.done || m.failed)) { if (this.endT < 0) this.endT = m.failed ? 2.1 : 0.25; this.endT -= dt; if (this.endT <= 0) { this.endT = -1; this.end?.(m.done ? 'done' : 'fail'); } } } } else if (this.back) this.back(dt); this.minis.frame(dt); if (this.playing) this.audio.frame(dt, s.m, this.view, s.paused); else this.audio.frame(dt, null, this.view, true); this.onFrame?.(dt);
    } catch (e) { this.err(e); if (this.errors.length > 40) this.manual = true; }
    i.end(); this.adapt(dt);
  }
  /** Dynamické rozlišení: drží plynulost na slabších kartách. */
  private adapt(dt: number): void { if (!this.set.dyn || !this.playing || this.ses.paused || document.hidden) return; this.dynT += dt; this.dynN++; if (this.dynT < 0.8) return; const fps = this.dynN / this.dynT; this.dynT = 0; this.dynN = 0; let d = this.dyn; if (fps < 50) d = Math.max(0.5, d - (fps < 35 ? 0.12 : 0.05)); else if (fps > 58) d = Math.min(1, d + 0.03); if (Math.abs(d - this.dyn) > 0.02) { this.dyn = d; this.st.setScale(this.set.scale * d); } }
}
