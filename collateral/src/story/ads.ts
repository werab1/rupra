import adsSrc from '../lang/cs/ads.txt?raw';
/** Falešné reklamy a zprávy: čistá data z lang/cs/ads.txt. */
export interface AdPic { look: string; pose: string; frame: 'face' | 'bust' | 'full' }
export interface AdBeat { d: number; pic: string; side: 'l' | 'r' | 'c'; big: string; small: string }
export interface Ad { n: number; kind: 'ad' | 'news'; style: string; jingle: string; pics: Record<string, AdPic>; beats: AdBeat[]; fine: string; tick: string; brand: string }
export function parseAds(src: string): Map<number, Ad> {
  const out = new Map<number, Ad>(); let a: Ad | null = null; let ln = 0; for (const raw of src.split('\n')) { ln++; const l = raw.trim(); if (!l || l.startsWith('//')) continue; const bad = (w: string): never => { throw new Error(`reklamy, řádek ${ln}: ${w}`); };
    const m = /^== (\d+) (ad|news) (\w+) (\w+)$/.exec(l); if (m) { a = { n: Number(m[1]), kind: m[2] as 'ad', style: m[3]!, jingle: m[4]!, pics: {}, beats: [], fine: '', tick: '', brand: '' }; if (out.has(a.n)) bad('dvakrát stejné číslo'); out.set(a.n, a); continue; } if (!a) { bad('text před hlavičkou'); continue; }
    const p = /^p (\w+) = (\w+):(\w+):(face|bust|full)$/.exec(l); if (p) { a.pics[p[1]!] = { look: p[2]!, pose: p[3]!, frame: p[4] as 'face' }; continue; } const b = /^> ([\d.]+) (\w+|-) ([lrc]) \| (.+?) \| (.+)$/.exec(l); if (b) { if (b[2] !== '-' && !a.pics[b[2]!]) bad('neznámý obrázek ' + b[2]); a.beats.push({ d: Number(b[1]), pic: b[2]!, side: b[3] as 'l', big: b[4]!, small: b[5]! }); continue; }
    const q = /^(fine|tick|brand): (.+)$/.exec(l); if (q) { a[q[1] as 'fine'] = q[2]!; continue; } bad('nerozumím: ' + l); } return out;
}
export const adLength = (a: Ad): number => a.beats.reduce((n, b) => n + b.d, 0);
export const ADS = parseAds(adsSrc);
