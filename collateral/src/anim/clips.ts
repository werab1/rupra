import { compile, type Clip, type ClipDef } from './clip';
import { COMBAT } from './clips/combat';
import { LIFE } from './clips/life';
import { FINISH1 } from './clips/finish1';
import { FINISH2 } from './clips/finish2';

export const CLIP_DEFS = { ...COMBAT, ...LIFE, ...FINISH1, ...FINISH2 } as const;
export type ClipId = keyof typeof CLIP_DEFS;
const cache = new Map<string, Clip>();
/** Přeložený klip podle jména. */
export function clip(id: ClipId): Clip { let c = cache.get(id); if (!c) { c = compile(CLIP_DEFS[id] as ClipDef); cache.set(id, c); } return c; }
export const isClip = (id: string): id is ClipId => Object.prototype.hasOwnProperty.call(CLIP_DEFS, id);
