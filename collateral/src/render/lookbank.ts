import type { CharGeo } from '../geo/figure_build';
import { buildLook } from '../geo/looks';
import type { CharSystem } from './chars';
import LookWorker from './look.worker?worker&inline';

interface Job { look: string; lod: 0 | 1 | 2; id: number }
interface Entry { lods: (CharGeo | null)[]; left: number; done: boolean; wait: (() => void)[]; used: number }
/** Vyrábí vzhledy postav na pozadí. Když prohlížeč nedovolí pracovní vlákno, dělá to po kouscích sám. */
export class LookBank {
  private w: { w: Worker; busy: boolean }[] = []; private q: Job[] = []; private m = new Map<string, Entry>(); private jobs = new Map<number, Job>(); private n = 0; private solo = false; private lods: (0 | 1 | 2)[] = [1, 0, 2]; built = 0; private tick = 0;
  constructor(private chars: CharSystem, hi = true) { if (!hi) this.lods = [1, 2]; try { const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1)); for (let i = 0; i < n; i++) { const w = new LookWorker(); const s = { w, busy: false }; w.onmessage = (e: MessageEvent<{ id: number; g: CharGeo | null }>) => { s.busy = false; const j = this.jobs.get(e.data.id); this.jobs.delete(e.data.id); if (j) { if (e.data.g) this.finish(j, e.data.g); else this.finish(j, buildLook(j.look, j.lod)); } this.pump(); }; w.onerror = () => this.fallback(); this.w.push(s); } } catch { this.fallback(); } }
  private fallback(): void { if (this.solo) return; this.solo = true; for (const s of this.w) s.w.terminate(); this.w = []; this.q.unshift(...this.jobs.values()); this.jobs.clear(); this.pump(); }
  private pump(): void { if (this.solo) { if (!this.tick) this.tick = window.setTimeout(() => { this.tick = 0; const j = this.q.shift(); if (j) { this.finish(j, buildLook(j.look, j.lod)); this.pump(); } }, 0); return; } for (const s of this.w) { if (s.busy) continue; const j = this.q.shift(); if (!j) return; s.busy = true; this.jobs.set(j.id, j); s.w.postMessage(j); } }
  private finish(j: Job, g: CharGeo): void { const e = this.m.get(j.look); if (!e) return; e.lods[this.lods.indexOf(j.lod)] = g; e.left--; this.built++; if (e.left <= 0) { e.done = true; this.put(j.look, e); for (const f of e.wait) f(); e.wait.length = 0; } }
  private put(look: string, e: Entry): void { const l = [...e.lods] as CharGeo[]; const s = this.lods.length === 3 ? [l[1]!, l[0]!, l[2]!] : [l[0]!, l[1]!]; this.chars.addLook(look, s); }
  /** Je vzhled připravený? Když ne, zařadí ho do výroby. */
  ready(look: string): boolean { const e = this.m.get(look); if (e?.done) { e.used = performance.now(); if (!this.chars.has(look)) this.put(look, e); return true; } if (!e) this.enqueue(look); return false; }
  private enqueue(look: string): Entry { const e: Entry = { lods: this.lods.map(() => null), left: this.lods.length, done: false, wait: [], used: performance.now() }; this.m.set(look, e); for (const lod of this.lods) this.q.push({ look, lod, id: ++this.n }); this.pump(); return e; }
  async load(looks: readonly string[], progress: (k: number) => void = () => undefined): Promise<void> { const l = [...new Set(looks)]; let d = 0; await Promise.all(l.map((k) => { const e = this.m.get(k) ?? this.enqueue(k); if (e.done) { this.ready(k); progress(++d / l.length); return Promise.resolve(); } return new Promise<void>((r) => e.wait.push(() => { progress(++d / l.length); r(); })); })); }
  /** Zahodí nejdéle nepoužité vzhledy nad limit. */
  trim(max: number, keep: ReadonlySet<string>): void { const l = [...this.m].filter(([k, e]) => e.done && !keep.has(k)).sort((a, b) => a[1].used - b[1].used); while (this.m.size > max && l.length) this.m.delete(l.shift()![0]); this.chars.prune(new Set([...keep])); }
  dispose(): void { for (const s of this.w) s.w.terminate(); this.w = []; this.m.clear(); }
}
