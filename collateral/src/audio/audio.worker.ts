import { Rng } from '../core/rng';
import { ambBuf, hash } from './amb';
import { SFX } from './sfx';
import { SFX2 } from './sfx2';
import { renderStem } from './music';
import { grunt, speak } from './voice';

/** Vedlejší vlákno: počítá zvuky, aby hra neškubala. */
export type AudioJob = { n: number; k: 'sfx'; id: string; v: number } | { n: number; k: 'amb'; id: string } | { n: number; k: 'mus'; id: string; s: 0 | 1 | 2 } | { n: number; k: 'say'; text: string; who: string; sec: number; mood: string; fx: string } | { n: number; k: 'grunt'; id: string; who: string; seed: number };
const run = (j: AudioJob): Float32Array[] => { if (j.k === 'sfx') { const f = SFX[j.id] ?? SFX2[j.id]; if (!f) throw new Error('zvuk ' + j.id); return [f(new Rng(hash(j.id) + j.v * 977))]; } if (j.k === 'amb') { const b = ambBuf(j.id); if (!b) throw new Error('podklad ' + j.id); return [b]; } if (j.k === 'mus') { const q = renderStem(j.id, j.s); return [q.l, q.r]; } if (j.k === 'say') return [speak(j.text, j.who, j.sec, j.mood, j.fx)]; return [grunt(j.id, j.who, j.seed)]; };
self.onmessage = (e: MessageEvent<AudioJob>) => { try { const b = run(e.data); (self as unknown as Worker).postMessage({ n: e.data.n, b }, b.map((x) => x.buffer as ArrayBuffer)); } catch (er) { (self as unknown as Worker).postMessage({ n: e.data.n, er: String(er) }); } };
