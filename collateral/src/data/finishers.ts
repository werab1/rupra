import type { ClipId } from '../anim/clips';
import type { MainWeapon, WeaponId } from './weapons';

/** Co se v okamžiku stane: zvuk, krev a případné oddělení části těla. */
export type FinWhat = 'thud' | 'stab' | 'cut' | 'crack' | 'rip' | 'shot' | 'nail' | 'acid' | 'spark' | 'smoke' | 'boom' | 'punch' | 'chain' | 'servo' | 'choke' | 'grab' | 'toss' | 'sever' | 'burst' | 'bite';
export interface Finisher { id: string; n: string; a: ClipId; v: ClipId; d: number; dist: number; /** oběť stojí zády */ back?: boolean; /** kdy přejde do hadrového těla */ kill: number; /** odhození v soustavě útočníka: bok, výška, vpřed */ out: readonly [number, number, number]; type: 'cut' | 'blunt' | 'shot' | 'acid' | 'shock' | 'boom' | 'pierce' | 'crush'; ev: readonly (readonly [number, FinWhat, number?])[] }
const f = (id: string, n: string, d: number, dist: number, kill: number, type: Finisher['type'], out: [number, number, number], ev: [number, FinWhat, number?][], back = false): Finisher => ({ id, n, a: `fa_${id}` as ClipId, v: `fv_${id}` as ClipId, d, dist, kill, type, out, ev, back });
/** part: 0 trup, 1 hlava, 2 levá ruka, 3 pravá ruka, 4 levá noha, 5 pravá noha */
export const FIN: Record<string, Finisher> = Object.fromEntries([
  f('rip_spine', 'Páteř', 2.6, 1.0, 0.78, 'crush', [0, 0.6, 1.6], [[0.14, 'thud', 5], [0.34, 'stab', 0], [0.48, 'servo'], [0.62, 'crack', 0], [0.74, 'rip', 0]], true),
  f('rip_jaw', 'Čelist', 2.4, 1.02, 0.7, 'crush', [0.4, 0.4, 1.2], [[0.3, 'stab', 1], [0.44, 'servo'], [0.6, 'crack', 1], [0.62, 'rip', 1], [0.7, 'cut', 1]]),
  f('rip_lift', 'Výtah', 3.0, 1.0, 0.86, 'crush', [1.6, -1, 2.4], [[0.25, 'stab', 0], [0.38, 'servo'], [0.72, 'crack', 0], [0.73, 'rip', 0], [0.85, 'thud', 0]]),
  f('sho_mouth', 'Otevři', 2.3, 1.12, 0.66, 'shot', [0, 0.4, 2.2], [[0.14, 'thud', 5], [0.42, 'crack', 1], [0.63, 'shot', 1], [0.635, 'burst', 1]]),
  f('sho_knee', 'Koleno a dost', 2.7, 1.2, 0.8, 'shot', [0, 0.2, 0.8], [[0.13, 'shot', 5], [0.135, 'sever', 5], [0.5, 'punch', 1], [0.78, 'shot', 0], [0.785, 'rip', 0]]),
  f('sho_under', 'Pod bradu', 2.0, 0.92, 0.6, 'shot', [0, 3.4, 1.4], [[0.34, 'thud', 1], [0.56, 'shot', 1], [0.565, 'burst', 1]]),
  f('nai_hands', 'Přibitý', 2.7, 0.86, 0.94, 'pierce', [0, 0, 0.3], [[0.12, 'thud', 5], [0.3, 'nail', 3], [0.46, 'nail', 2], [0.77, 'nail', 1], [0.8, 'nail', 1]]),
  f('nai_row', 'Knoflíky', 2.2, 0.84, 0.78, 'pierce', [0, 0.8, 2.4], [[0.24, 'nail', 0], [0.31, 'nail', 0], [0.37, 'nail', 0], [0.43, 'nail', 0], [0.49, 'nail', 0], [0.55, 'nail', 0], [0.62, 'nail', 1], [0.74, 'thud', 0]]),
  f('nai_eyes', 'Dvě světla', 2.3, 0.72, 0.76, 'pierce', [0.8, 0, 0.6], [[0.16, 'grab'], [0.44, 'nail', 1], [0.58, 'nail', 1], [0.72, 'thud', 0]]),
  f('cle_collar', 'Klíční kost', 2.5, 0.88, 0.67, 'cut', [0, 0.6, 2.6], [[0.24, 'cut', 0], [0.245, 'crack', 0], [0.42, 'crack', 0], [0.63, 'rip', 0], [0.64, 'thud', 0]]),
  f('cle_wrist', 'Ruku a dost', 2.4, 0.92, 0.8, 'cut', [0.6, 0.2, 0.3], [[0.14, 'grab'], [0.26, 'cut', 3], [0.262, 'sever', 3], [0.62, 'cut', 1], [0.622, 'sever', 1]]),
  f('cle_back', 'Zezadu', 2.6, 0.8, 0.8, 'cut', [0, 0.1, 1.2], [[0.22, 'cut', 5], [0.36, 'grab'], [0.6, 'cut', 1], [0.62, 'rip', 1], [0.76, 'thud', 0]], true),
  f('cha_neck', 'Přes rameno', 3.0, 0.62, 0.78, 'blunt', [0.4, -0.5, -0.4], [[0.22, 'chain'], [0.36, 'choke'], [0.52, 'chain'], [0.73, 'crack', 1]], true),
  f('cha_swing', 'Strhnout a dorazit', 2.8, 1.5, 0.74, 'blunt', [0, 0.4, 0.3], [[0.2, 'chain'], [0.36, 'thud', 0], [0.56, 'chain'], [0.68, 'punch', 1], [0.685, 'burst', 1]]),
  f('cha_fist', 'Omotaná pěst', 2.6, 0.78, 0.76, 'blunt', [0, 0.3, 1.4], [[0.1, 'grab'], [0.18, 'punch', 1], [0.34, 'punch', 1], [0.5, 'punch', 1], [0.72, 'punch', 1], [0.722, 'crack', 1]]),
  f('cro_temple', 'Spánek', 2.4, 1.05, 0.67, 'blunt', [0, 0.3, 0.2], [[0.27, 'punch', 1], [0.272, 'crack', 1], [0.64, 'punch', 1], [0.642, 'burst', 1]]),
  f('cro_hook', 'Pod koleno', 2.6, 1.15, 0.82, 'pierce', [0, 0, 0], [[0.24, 'thud', 4], [0.3, 'crack', 4], [0.42, 'thud', 0], [0.62, 'stab', 0], [0.63, 'crack', 0], [0.8, 'rip', 0]]),
  f('cro_pry', 'Páka', 2.7, 0.98, 0.74, 'pierce', [0.5, 0.2, 0.6], [[0.24, 'stab', 0], [0.4, 'servo'], [0.57, 'crack', 0], [0.58, 'crack', 0], [0.7, 'rip', 0]]),
  f('aci_face', 'Do obličeje', 2.6, 0.9, 0.9, 'acid', [0, 0, 0.5], [[0.14, 'grab'], [0.33, 'acid', 1], [0.42, 'acid', 1], [0.5, 'acid', 1], [0.7, 'smoke', 1]]),
  f('aci_mask', 'Pod límec', 2.5, 0.86, 0.84, 'acid', [0, 0.2, 0.6], [[0.14, 'grab'], [0.36, 'acid', 0], [0.44, 'acid', 0], [0.52, 'acid', 0], [0.64, 'thud', 0], [0.76, 'smoke', 0]]),
  f('aci_drink', 'Na zdraví', 2.9, 0.82, 0.92, 'acid', [0, 0, 0.5], [[0.12, 'thud', 5], [0.36, 'acid', 1], [0.46, 'acid', 1], [0.56, 'acid', 1], [0.72, 'choke'], [0.84, 'rip', 0], [0.86, 'smoke', 0]]),
  f('exp_belt', 'Opasek', 2.6, 0.86, 0.69, 'boom', [0, 1.2, 6.5], [[0.26, 'grab'], [0.48, 'thud', 0], [0.65, 'thud', 0], [0.98, 'boom', 0]]),
  f('exp_catch', 'Chytej', 3.2, 2.1, 0.9, 'boom', [0, 3, 2], [[0.18, 'toss'], [0.25, 'grab'], [0.88, 'boom', 0]]),
  f('exp_kick', 'Do límce', 2.4, 0.86, 0.6, 'boom', [0, 2, 6], [[0.15, 'grab'], [0.28, 'grab'], [0.56, 'thud', 0], [0.96, 'boom', 0]]),
  f('cab_neck', 'Smyčka', 3.0, 0.6, 0.88, 'shock', [0, 0, 0.8], [[0.23, 'choke'], [0.38, 'spark', 1], [0.48, 'spark', 1], [0.58, 'spark', 1], [0.68, 'spark', 1], [0.76, 'smoke', 1]], true),
  f('cab_teeth', 'Přikousni', 2.7, 0.92, 0.84, 'shock', [0, 0, 0.6], [[0.14, 'grab'], [0.26, 'crack', 1], [0.46, 'spark', 1], [0.54, 'spark', 1], [0.62, 'spark', 1], [0.7, 'smoke', 1], [0.72, 'rip', 1]]),
  f('cab_puddle', 'Spánky', 2.8, 0.98, 0.82, 'shock', [0, 0, 0], [[0.13, 'thud', 0], [0.24, 'thud', 0], [0.42, 'spark', 1], [0.52, 'spark', 1], [0.62, 'spark', 1], [0.72, 'smoke', 1]]),
  f('hoo_jaw', 'Na háku', 2.7, 0.78, 0.7, 'pierce', [3, 0.2, 1.2], [[0.25, 'stab', 1], [0.44, 'choke'], [0.66, 'rip', 1], [0.68, 'crack', 1]]),
  f('hoo_rib', 'Žebra', 2.4, 0.84, 0.8, 'pierce', [-0.8, 0, 0.3], [[0.23, 'stab', 0], [0.4, 'crack', 0], [0.6, 'rip', 0], [0.61, 'crack', 0]]),
  f('hoo_drag', 'Přitáhnout', 2.8, 0.95, 0.77, 'pierce', [0, 0.1, 0.4], [[0.21, 'stab', 0], [0.41, 'punch', 1], [0.415, 'crack', 1], [0.71, 'stab', 1], [0.715, 'crack', 1]]),
  f('fis_neck', 'Vaz', 2.0, 0.6, 0.62, 'blunt', [0.3, 0, 0.6], [[0.2, 'choke'], [0.47, 'crack', 1]], true),
  f('fis_stomp', 'Podpatek', 2.2, 0.9, 0.64, 'crush', [0, 0, 0], [[0.14, 'thud', 5], [0.28, 'thud', 0], [0.58, 'punch', 1], [0.585, 'crack', 1]]),
  f('fis_knee', 'Koleno', 2.0, 0.78, 0.68, 'blunt', [0, 0.6, 2.2], [[0.18, 'grab'], [0.4, 'punch', 1], [0.405, 'crack', 1], [0.64, 'punch', 1]]),
  f('gun_point', 'Zblízka', 1.8, 1.05, 0.63, 'shot', [0, 0.3, 1.6], [[0.18, 'thud', 5], [0.595, 'shot', 1], [0.6, 'rip', 1]]),
].map((x) => [x.id, x]));
export const DOGFIN: Finisher = { id: 'dog', n: 'Hrdlo', a: '' as ClipId, v: 'fv_dog', d: 2.4, dist: 0.95, kill: 0.9, type: 'cut', out: [0, 0, 0], ev: [[0.14, 'bite', 1], [0.28, 'thud', 0], [0.42, 'bite', 1], [0.56, 'rip', 1], [0.7, 'bite', 1]] };
const MAIN: Record<MainWeapon, readonly string[]> = { ripper: ['rip_spine', 'rip_jaw', 'rip_lift'], shotgun: ['sho_mouth', 'sho_knee', 'sho_under'], nailgun: ['nai_hands', 'nai_row', 'nai_eyes'], cleaver: ['cle_collar', 'cle_wrist', 'cle_back'], chain: ['cha_neck', 'cha_swing', 'cha_fist'], crowbar: ['cro_temple', 'cro_hook', 'cro_pry'], acid: ['aci_face', 'aci_mask', 'aci_drink'], explosives: ['exp_belt', 'exp_catch', 'exp_kick'], cable: ['cab_neck', 'cab_teeth', 'cab_puddle'], hook: ['hoo_jaw', 'hoo_rib', 'hoo_drag'] };
/** Dorážečky, které jde zbraní udělat. */
export function finishersOf(w: WeaponId): readonly string[] { const m = (MAIN as Partial<Record<WeaponId, readonly string[]>>)[w]; if (m) return m; switch (w) { case 'pistol': case 'smg': case 'rifle': case 'sniper': case 'revolver': case 'tommy': case 'taser': case 'flamer': return ['gun_point', 'fis_stomp', 'fis_knee']; case 'knife': case 'axe': case 'shard': case 'bottle': case 'claws': return ['cle_collar', 'cle_back', 'fis_knee']; case 'baton': case 'pipe': case 'club': case 'stunrod': return ['fis_knee', 'cle_collar', 'fis_stomp']; case 'bat': case 'sledge': case 'heavyprop': case 'saw': return ['cro_temple', 'cro_pry']; default: return ['fis_neck', 'fis_stomp', 'fis_knee']; } }
