import type { Team } from '../sim/actor';
import type { ArmorId } from '../sim/body';
import type { WeaponId } from './weapons';

/** Způsob boje. Každý má vlastní chování v sim/ai. */
export type Style = 'shoot' | 'rush' | 'shield' | 'heavy' | 'snipe' | 'medic' | 'handler' | 'drone' | 'sneak' | 'breach' | 'throw' | 'swarm' | 'risen' | 'boss' | 'dog';
export interface FoeDef { look: readonly string[]; team: Team; hp: number; poise: number; armor: ArmorId; h?: number; scale?: number; run?: number; weapons: readonly WeaponId[]; style: Style; acc: number; /** sada replik */ voice: string; dog?: boolean; drone?: boolean; float?: number; /** vydrží bez obvazu, neprosí */ grit?: boolean; money?: number }
const f = (look: string[], team: Team, hp: number, poise: number, armor: ArmorId, weapons: WeaponId[], style: Style, acc: number, voice: string, o: Partial<FoeDef> = {}): FoeDef => ({ look, team, hp, poise, armor, weapons, style, acc, voice, ...o });
export const FOES = {
  // Halcyon
  guard: f(['hg_guard1', 'hg_guard2', 'hg_guard3'], 'halcyon', 85, 45, 'vest', ['pistol', 'baton'], 'shoot', 0.5, 'guard'),
  riot: f(['hg_riot'], 'halcyon', 110, 85, 'riot', ['shield'], 'shield', 0.4, 'guard', { run: 4.2 }),
  enforcer: f(['hg_heavy'], 'halcyon', 210, 125, 'plate', ['shotgun'], 'heavy', 0.55, 'heavy', { scale: 1.1, run: 3.4, grit: true }),
  sniper: f(['hg_sniper'], 'halcyon', 70, 40, 'vest', ['sniper', 'pistol'], 'snipe', 0.9, 'cold'),
  medic: f(['hg_medic'], 'halcyon', 80, 45, 'vest', ['stunrod'], 'medic', 0.4, 'medic'),
  handler: f(['hg_handler'], 'halcyon', 80, 45, 'vest', ['taser', 'baton'], 'handler', 0.6, 'cold'),
  drone: f(['drone'], 'halcyon', 34, 10, 'vest', ['taser'], 'drone', 0.6, 'drone', { drone: true, run: 5, h: 0.5 }),
  cleaner: f(['hg_cleaner1', 'hg_cleaner2'], 'halcyon', 105, 60, 'guard', ['smg', 'knife'], 'sneak', 0.62, 'cold', { run: 5.6, grit: true }),
  breacher: f(['hg_breacher'], 'halcyon', 130, 80, 'guard', ['shotgun', 'sledge'], 'breach', 0.5, 'heavy', { run: 5 }),
  suit: f(['hg_suit1', 'hg_suit2'], 'halcyon', 80, 45, 'cloth', ['pistol'], 'shoot', 0.55, 'suit'),
  nurse: f(['hg_nurse'], 'halcyon', 70, 40, 'cloth', ['stunrod'], 'rush', 0.4, 'medic'),
  // zákon
  cop: f(['law_cop1', 'law_cop2', 'law_cop3'], 'law', 85, 45, 'vest', ['pistol', 'baton'], 'shoot', 0.5, 'cop'),
  swat: f(['law_swat'], 'law', 120, 70, 'guard', ['rifle', 'pistol'], 'shoot', 0.66, 'cop', { run: 5 }),
  // lovci odměn
  hunter_revolver: f(['bh_cowgirl'], 'hunter', 150, 80, 'leather', ['revolver', 'knife'], 'sneak', 0.8, 'hunter', { grit: true, run: 5.6 }),
  hunter_saw: f(['bh_saw'], 'hunter', 190, 120, 'leather', ['saw'], 'rush', 0.4, 'hunter', { grit: true, scale: 1.08 }),
  hunter_trap: f(['bh_trapper'], 'hunter', 130, 70, 'leather', ['nailgun', 'axe'], 'breach', 0.6, 'hunter', { grit: true }),
  hound: f(['hound'], 'hunter', 45, 25, 'none', ['teeth'], 'dog', 0.5, 'dog', { dog: true, run: 7, h: 0.62 }),
  // The Remainder
  rem_pipe: f(['rem_pipe1', 'rem_pipe2'], 'remainder', 80, 45, 'cloth', ['pipe'], 'rush', 0.4, 'rem'),
  rem_molotov: f(['rem_kid'], 'remainder', 65, 35, 'cloth', ['molotov', 'knife'], 'throw', 0.6, 'rem'),
  rem_rifle: f(['rem_mother'], 'remainder', 75, 40, 'cloth', ['rifle'], 'shoot', 0.6, 'rem'),
  rem_fireman: f(['rem_fireman'], 'remainder', 160, 110, 'leather', ['axe', 'flamer'], 'heavy', 0.5, 'rem', { scale: 1.05, grit: true }),
  // fanoušci, gang, hosté
  fan: f(['fan1', 'fan2', 'fan3'], 'gang', 55, 28, 'cloth', ['fists'], 'swarm', 0.3, 'fan', { run: 5.2 }),
  fan_bat: f(['fan4'], 'gang', 65, 35, 'cloth', ['bat'], 'swarm', 0.3, 'fan', { run: 5 }),
  thug: f(['thug1', 'thug2'], 'gang', 75, 40, 'leather', ['knife'], 'rush', 0.4, 'thug'),
  thug_gun: f(['thug3'], 'gang', 75, 40, 'leather', ['pistol', 'pipe'], 'shoot', 0.42, 'thug'),
  stuntman: f(['st_stunt1', 'st_stunt2'], 'gang', 90, 55, 'leather', ['smg', 'cleaver'], 'sneak', 0.55, 'thug'),
  butcher: f(['ch_butcher'], 'gang', 110, 75, 'leather', ['cleaver'], 'rush', 0.4, 'heavy'),
  goon: f(['cs_goon1', 'cs_goon2'], 'gang', 100, 65, 'vest', ['pistol', 'fistsBig'], 'shoot', 0.55, 'thug', { run: 4.8 }),
  // rok 1931
  mob_tommy: f(['m31_tommy'], 'mob', 85, 50, 'cloth', ['tommy'], 'shoot', 0.48, 'mob'),
  mob_bat: f(['m31_bat'], 'mob', 90, 55, 'cloth', ['bat'], 'rush', 0.4, 'mob'),
  mob_boss: f(['m31_boss'], 'mob', 150, 80, 'cloth', ['revolver', 'baton'], 'sneak', 0.65, 'mob', { grit: true }),
  // mrtví a výrůstky
  risen: f(['risen1', 'risen2', 'risen3'], 'dead', 75, 60, 'none', ['claws'], 'risen', 0.3, 'dead', { run: 3.1, grit: true }),
  rotling: f(['rotling'], 'gang', 45, 30, 'none', ['claws'], 'swarm', 0.3, 'dead', { run: 4.6, scale: 0.8, grit: true }),
  ancestor: f(['ancestor1', 'ancestor2', 'ancestor3'], 'hero', 60, 60, 'none', ['revolver', 'baton'], 'shoot', 0.6, 'mob', { float: 0.6, grit: true }),
  follower: f(['fan1', 'fan2', 'fan3'], 'gang', 45, 25, 'cloth', ['fists'], 'swarm', 0.3, 'follower', { run: 5 }),
  // druhá liga: slabé pláště s jednou drobnou schopností
  cape_spark: f(['cape_spark'], 'hero', 120, 60, 'cloth', ['fists'], 'boss', 0.5, 'cape'),
  cape_brick: f(['cape_brick'], 'hero', 180, 120, 'leather', ['fistsBig'], 'boss', 0.4, 'cape', { scale: 1.06 }),
  cape_wind: f(['cape_wind'], 'hero', 100, 50, 'cloth', ['fists'], 'boss', 0.5, 'cape', { float: 0.3 }),
} as const satisfies Record<string, FoeDef>;
export type FoeId = keyof typeof FOES;
export const isFoe = (id: string): id is FoeId => Object.prototype.hasOwnProperty.call(FOES, id);
