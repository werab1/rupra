import { buildDog, DOGS } from '../dog';
import { buildDrone, DRONES } from '../drone';
import { buildFigure, type CharGeo } from '../figure_build';
import type { LookFn } from './kit';
import { MAIN } from './heroes_main';
import { MIDS, SMALLS } from './heroes_side';
import { civLook, isCiv } from './civ';
import { FOEL } from './foes';
import { GUESTL, NPCS } from './npcs';
import { PARTY } from './party';

export const LOOKS: Record<string, LookFn> = { ...PARTY, ...MAIN, ...MIDS, ...SMALLS, ...NPCS, ...GUESTL, ...FOEL };
export const isLook = (id: string): boolean => id in LOOKS || isCiv(id) || id in DOGS || DRONES.includes(id);
export function buildLook(id: string, lod: 0 | 1 | 2): CharGeo {
  if (id in DOGS) return buildDog(DOGS[id]!, lod); if (DRONES.includes(id)) return buildDrone(id); const f = LOOKS[id] ?? (isCiv(id) ? civLook(id) : LOOKS.theo!); return buildFigure(f(), lod);
}
