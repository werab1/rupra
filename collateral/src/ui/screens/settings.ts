import type { App, Screen } from '../../app/app';
import { ACTIONS, KEYS, PADS, keyName, padName, type ActionId } from '../../app/input';
import { T } from '../../lang';
import { DEFAULTS, saveSettings } from '../../save/settings';
import { btn, h } from '../dom';
import { choice, para, slider, tabs, toggle } from './parts';

/** Nastavení. Každá změna platí hned. */
export function settingsScreen(app: App, done: () => void, start = 0): Screen {
  const s = app.set; const up = () => { app.apply(); app.onSettings?.(); }; const n = <K extends keyof typeof s>(k: K) => [() => s[k], (v: (typeof s)[K]) => { s[k] = v; up(); }] as const; const T2 = (k: string) => T('set.' + k);
  const sl = (l: string, k: 'scale' | 'dist' | 'gamma' | 'master' | 'music' | 'sfx' | 'voice' | 'amb' | 'sens' | 'psens' | 'assist' | 'subSize' | 'shake' | 'din' | 'dout' | 'dacc' | 'dtime', a: number, b: number) => { const [g, f] = n(k); return slider(T2(l), g, f, a, b); }; const tg = (l: string, k: 'dyn' | 'fps' | 'invY' | 'tAim' | 'tCrouch' | 'subs' | 'subBg' | 'caps' | 'noflash' | 'contrast' | 'limbs' | 'skipGraft' | 'hints') => { const [g, f] = n(k); return toggle(T2(l), g, f); }; const col = (...k: HTMLElement[]) => h('div', '', ...k);
  const game = () => col(choice(T2('blood'), [[1, T2('blood1')], [0, T2('blood0')]] as const, ...n('blood')), tg('limbs', 'limbs'), tg('skipgraft', 'skipGraft'), tg('hints', 'hints'), h('h3', '', T2('diffparts')), sl('din', 'din', 0.25, 2), sl('dout', 'dout', 0.5, 2), sl('dacc', 'dacc', 0.3, 1.5), sl('dtime', 'dtime', 0.75, 3), sl('assist', 'assist', 0, 1));
  const video = () => col(choice(T2('quality'), [[0, T2('q0')], [1, T2('q1')], [2, T2('q2')]] as const, ...n('quality')), tg('dyn', 'dyn'), sl('scale', 'scale', 0.5, 1), sl('fov', 'dist', 0.8, 1.5), sl('gamma', 'gamma', 0.6, 1.6), tg('fps', 'fps'), h('div', 'row', h('span', '', T2('full')), btn(T(document.fullscreenElement ? 'set.off' : 'set.on'), () => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen().catch(() => undefined); }, 'btn sm')));
  const audio = () => col(sl('master', 'master', 0, 1), sl('music', 'music', 0, 1), sl('sfx', 'sfx', 0, 1), sl('voice', 'voice', 0, 1), sl('amb', 'amb', 0, 1));
  const access = () => col(tg('subs', 'subs'), sl('subsize', 'subSize', 0.8, 1.6), tg('subbg', 'subBg'), tg('caps', 'caps'), choice(T2('cb'), [[0, T2('cb0')], [1, T2('cb1')], [2, T2('cb2')], [3, T2('cb3')]] as const, ...n('cb')), sl('shake', 'shake', 0, 1), tg('flash', 'noflash'), tg('contrast', 'contrast'));
  let cap: (() => void) | null = null; const ctrl = () => {
    const el = col(sl('sens', 'sens', 0.2, 3), sl('psens', 'psens', 0.3, 2.5), tg('invy', 'invY'), tg('taim', 'tAim'), tg('tcrouch', 'tCrouch')); const table = h('div', 'binds'); const draw = () => table.replaceChildren(h('b', '', ''), h('b', '', T2('kb')), h('b', '', T2('pad')), ...ACTIONS.flatMap((a) => [h('span', '', T('act.' + a)), bind(a, false), bind(a, true)]));
    const bind = (a: ActionId, pad: boolean) => { const lab = pad ? s.pads[a].map(padName).join(' / ') : s.keys[a].map(keyName).join(' / '); const b = btn(lab || '·', () => { cap?.(); b.textContent = T2('press'); b.classList.add('on'); const take = (code: string, isPad: boolean) => { if (isPad !== pad) { app.input.capture = take; return; } cap = null; if (code !== 'Escape') { if (pad) { const c = Number(code); for (const o of ACTIONS) s.pads[o] = s.pads[o].filter((q) => q !== c); s.pads[a] = [c]; } else { for (const o of ACTIONS) s.keys[o] = s.keys[o].filter((q) => q !== code); s.keys[a] = [code]; } } up(); draw(); }; app.input.capture = take; cap = () => { app.input.capture = null; cap = null; draw(); }; }, ''); return b; };
    draw(); el.append(table, btn(T2('reset'), () => { s.keys = structuredClone(KEYS); s.pads = structuredClone(PADS); up(); draw(); }, 'btn sm')); return el;
  };
  const tb = tabs([[T2('game'), game], [T2('video'), video], [T2('audio'), audio], [T2('controls'), ctrl], [T2('access'), access]], start); const out = () => { if (cap) { cap(); return; } void saveSettings(s); done(); };
  const el = h('div', 'scr full', h('div', 'col wide', h('h2', '', T('menu.settings')), tb.el, h('div', 'foot', btn(T('ui.back'), out), btn(T2('reset'), () => { const keep = { warned: s.warned }; Object.assign(s, structuredClone(DEFAULTS), keep); up(); tb.go(0); }, 'btn sm')))); void para; return { el, back: out, nav: (k) => { if (k === 'tabL') { tb.go(-1); return true; } if (k === 'tabR') { tb.go(1); return true; } return false; } };
}
