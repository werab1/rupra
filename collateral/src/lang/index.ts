import { parseTalk } from '../story/talk';
import names from './cs/names.txt?raw';
import ui from './cs/ui.txt?raw';
import deaths from './cs/deaths.txt?raw';
import hub from './cs/hub.txt?raw';
import story from './cs/story.txt?raw';

/** Všechny společné texty. Dialogy dílů mají vlastní soubory. */
const table = new Map<string, string>(); const add = (src: string, name: string): void => { for (const [k, v] of parseTalk(src, name).str) { if (table.has(k)) throw new Error('text dvakrát: ' + k); table.set(k, v); } };
add(names, 'names'); add(ui, 'ui'); add(deaths, 'deaths'); add(hub, 'hub'); add(story, 'story');
export const missing = new Set<string>();
/** Text podle klíče, {x} nahradí hodnotou. Neznámý klíč vrátí sám sebe a zapíše ho. */
export function T(k: string, v?: Record<string, string | number>): string { let s = table.get(k); if (s === undefined) { missing.add(k); s = k; } if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', String(b)); return s; }
export const hasT = (k: string): boolean => table.has(k);
export const addTexts = add;
export const allTexts = (): ReadonlyMap<string, string> => table;

/** Texty dílů a základny. */
const EP = import.meta.glob<string>('./cs/{base,ep*,mode*}.txt', { query: '?raw', import: 'default', eager: true });
export function epText(id: string): string { const t = EP[`./cs/${id}.txt`]; if (t === undefined) throw new Error('chybí text ' + id); return t; }
export const epFiles = (): string[] => Object.keys(EP).map((k) => k.slice(5, -4));
