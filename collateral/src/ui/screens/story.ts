import type { App, Screen } from '../../app/app';
import { T, hasT } from '../../lang';
import { alive, savedGuests, type StoryState } from '../../story/state';
import type { EpisodeDef } from '../../story/episodes/def';
import { MARQUEE, MEMBERS, type HeroId } from '../../data/kits';
import { btn, h } from '../dom';
import { polaroid } from './parts';

export const money = (n: number): string => n.toLocaleString('cs-CZ').replace(/\u00a0/g, ' ') + ' $';
export interface Tally { was: { ledger: number; money: number; coh: number; heat: number; kills: number }; pay: number }
/** Účet mrtvých po dílu: jména všech, které jsi zabil přímo i přes Offset. */
export function billScreen(app: App, s: StoryState, e: EpisodeDef, q: Tally, done: () => void): Screen {
  const l = s.ledger.slice(q.was.ledger); const off = l.filter((d) => d.via === 'offset'), hand = l.filter((d) => d.via === 'hand'); const list = h('div', 'list'); let n = 0; const row = (a: string, b: string, sm = '') => { const r = h('div', 'l', h('div', '', h('b', '', a), sm ? h('small', '', sm) : null), h('b', '', b)); r.style.animationDelay = `${0.7 + n++ * 0.05}s`; list.append(r); }; const head = (t: string) => { const r = h('div', 'l hd', h('b', '', t)); r.style.animationDelay = `${0.7 + n++ * 0.05}s`; list.append(r); };
  if (off.length) { head(T('bill.offset')); for (const d of off) row(d.name, T('bill.you'), d.how); } if (hand.length) { head(T('bill.hand')); const by = new Map<string, { n: number; how: string }>(); for (const d of hand) { const o = by.get(d.name); if (o) o.n++; else by.set(d.name, { n: 1, how: d.how }); } for (const [k, v] of by) row(k + (v.n > 1 ? ` ×${v.n}` : ''), '', v.how); } if (!l.length) row(T('bill.none'), '—', T('bill.none2'));
  const sum = h('div', 'sum', h('div', '', T('bill.total')), h('div', '', String(l.length))); const rec = h('div', 'rec pap', h('div', 'ttlb', 'STRAND PAWN & REPO'), h('div', 'subb', `${T('ui.episode')} ${e.n} · ${e.title}`), list, sum, h('div', 'subb', T('bill.foot', { n: s.ledger.length })));
  const g = s.guests[e.guest]; const row2 = (t: string, a: number, b: number, inv = false) => { const d = Math.round(b - a); return h('div', 'dl' + (d ? (d > 0) !== inv ? ' up' : ' dn' : ''), h('span', '', t), h('b', '', `${Math.round(b * 10) / 10}${d ? ` (${d > 0 ? '+' : ''}${d})` : ''}`)); };
  const side = h('div', 'side', polaroid(app.faces.src('g_' + e.guest), T('name.' + e.guest), { stamp: g === 'dead' ? T('bill.lost') : g === 'saved' ? T('bill.saved') : '', tilt: 4, w: '19rem' }), h('div', 'stats', h('div', 'dl up', h('span', '', T('bill.pay')), h('b', '', '+' + money(q.pay))), row2(T('bill.coh'), q.was.coh, s.coh), row2(T('bill.heat'), q.was.heat, s.heat, true)), btn(T('ui.next'), done));
  list.addEventListener('wheel', (ev) => { list.scrollTop += ev.deltaY; }, { passive: true }); return { el: h('div', 'scr bill', rec, side), nav: (k) => { if (k === 'up') { list.scrollTop -= 90; return true; } if (k === 'down') { list.scrollTop += 90; return true; } return false; }, back: done };
}
export type PauseRes = 'resume' | 'restart' | 'settings' | 'save' | 'quit' | 'skip';
/** Pauza: přehled úkolů a dění, uložit, začít etapu znovu. */
export function pauseScreen(app: App, title: string, o: { save: boolean; restart: boolean; skip?: boolean }, done: (r: PauseRes) => void): Screen {
  const m = app.ses.m; const tasks = m ? m.tasks.filter((t) => !t.done).map((t) => h('div', 'task tape', t.text)) : []; const c = h('div', 'col', h('h2', '', T('ui.paused')), h('p', 'type', title), btn(T('ui.resume'), () => done('resume'), 'btn sm2'), o.save ? btn(T('ui.save'), () => done('save'), 'btn sm2') : null, o.restart ? btn(T('ui.restart'), () => done('restart'), 'btn sm2') : null, btn(T('menu.settings'), () => done('settings'), 'btn sm2'), o.skip ? btn(T('ui.skipstage'), () => done('skip'), 'btn sm2') : null, btn(T('ui.quit'), () => done('quit'), 'btn sm2')); const i = app.input; const K = (a: Parameters<typeof i.label>[0], t: string) => h('div', 'kl', h('span', 'key', i.label(a, 0)), T(t));
  return { el: h('div', 'scr dim menu', c, h('div', 'pside', tasks.length ? h('h3', '', T('ui.tasks')) : null, ...tasks, h('h3', '', T('ui.keys')), h('div', 'kgrid', K('attack', 'act.attack'), K('aim', 'act.aim'), K('heavy', 'act.heavy'), K('dodge', 'act.dodge'), K('use', 'act.use'), K('grab', 'act.grab'), K('sk1', 'act.sk1'), K('sk2', 'act.sk2'), K('ult', 'act.ult'), K('heal', 'act.heal'), K('swap', 'act.swap'), K('cmd', 'act.cmd'), K('crouch', 'act.crouch'), K('reload', 'act.reload')))), back: () => done('resume') };
}
/** Offset: obyčejný člověk uprostřed obyčejné chvíle a potom účet. */
export function cutScreen(app: App, name: string, how: string, look: string, snd: string, sec: number, done: () => void): Screen {
  const im = h('div', 'cpic'); const u = app.faces.src('cut_' + look); if (u) im.style.backgroundImage = `url(${u})`; const nm = h('div', 'cn', h('b', '', name), h('span', 'type', how)); const el = h('div', 'cutin', im, h('div', 'cfl'), nm); let t = 0, st = 0, over = false; app.audio.au.duck = 1;
  return { el, live: true, frame: (dt) => { t += dt; if (st === 0 && t > 1.25) { st = 1; el.classList.add('hit'); app.audio.ui(snd, 1); app.audio.ui('heart', 0.8); } if (st === 1 && t > 1.9) { st = 2; el.classList.add('say'); app.audio.ui('typew', 0.7); } if (!over && (t > sec || (t > 2.6 && (app.input.hit('use') || app.input.hit('skip'))))) { over = true; done(); } } };
}
/** Shrnutí příběhu podle voleb. */
export function recapScreen(app: App, s: StoryState, done: () => void): Screen {
  const out: HTMLElement[] = []; const P = (t: string) => out.push(h('p', '', t)); const H = (t: string) => out.push(h('h3', '', t)); H(T('rec.crew')); for (const id of MEMBERS) { const p = s.party[id]; if (!p.joined) continue; P(p.alive ? T('rec.alive', { n: T('name.' + id) }) + (p.injury ? ' ' + T('rec.hurt' + p.injury) : '') : T('rec.dead', { n: T('name.' + id), ep: p.died, how: p.how })); } H(T('rec.heroes')); const f = (x: string) => MARQUEE.filter((k) => s.heroes[k as HeroId] === x).map((k) => T('name.' + k)); const d = f('dead'), sp = f('spared'); P(d.length ? T('rec.hdead', { l: d.join(', ') }) : T('rec.hnone')); if (sp.length) P(T('rec.hspared', { l: sp.join(', ') })); H(T('rec.guests')); P(T('rec.saved', { n: savedGuests(s), of: Object.keys(s.guests).length })); const gd = Object.entries(s.guests).filter(([, v]) => v === 'dead').map(([k]) => T('name.' + k)); if (gd.length) P(T('rec.gdead', { l: gd.join(', ') })); const ch = Object.keys(s.flags).filter((k) => s.flags[k] && hasT('rec.f.' + k)); if (ch.length) { H(T('rec.choices')); for (const k of ch) P(T('rec.f.' + k)); } H(T('rec.bill')); P(T('rec.sum', { n: s.ledger.length, o: s.ledger.filter((x) => x.via === 'offset').length })); void alive; void app;
  return { el: h('div', 'scr full', h('div', 'col wide', h('h2', '', T('rec.title')), h('div', 'tabb prose', ...out), h('div', 'foot', btn(T('ui.back'), done)))), back: done };
}
