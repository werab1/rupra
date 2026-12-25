import type { StyleRef } from '../geo/styles';
import type { Geo } from '../geo/builder';
import type { PropOpts } from '../data/propdef';
import type { PropId } from '../data/props';
import type { Floor } from './space';

export type SignStyle = 'neon' | 'print' | 'corp' | 'stencil' | 'hand' | 'marquee' | 'screen' | 'paper' | 'street' | 'poster' | 'old';
export interface Mood {
  /** zenit, obzor, záře města */ sky: [number, number, number];
  /** barva a hustota mlhy */ fog: [number, number];
  /** základní okolní světlo */ amb: [number, number];
  sun?: { d: [number, number, number]; c: number; i: number };
  rain?: number; snow?: number; ash?: number; dust?: number; wind?: number; wet?: number; stars?: number;
  /** expozice, sytost, kontrast, stíny (rgb), světla (rgb), vinětace, zrno */
  grade?: { exp?: number; sat?: number; con?: number; lift?: [number, number, number]; gain?: [number, number, number]; vig?: number; grain?: number };
  /** prostor pro dozvuk */ room: 'street' | 'room' | 'hall' | 'tunnel' | 'dead' | 'metal' | 'open';
  /** ruch prostředí */ amb1: AmbId; amb2?: AmbId;
  /** hladká podlaha s odrazem ve výšce y */ mirror?: number;
  /** obrysy města na obzoru: 0 žádné */ skyline?: number;
}
export type AmbId = 'rain' | 'city' | 'fire' | 'hum' | 'wind' | 'crowd' | 'sea' | 'machines' | 'hospital' | 'neon' | 'office' | 'park' | 'birds' | 'highway' | 'church' | 'snow' | 'drip' | 'core' | 'silence' | 'jazz';

export interface PropPlace { def: PropId; x: number; y: number; z: number; yaw: number; o: PropOpts; tag: string; s: number; noCol: boolean }
export interface LightDef { x: number; y: number; z: number; c: number; i: number; r: number; flick: number; tag: string; /** kužel: směr a poloviční úhel (cos) */ cone?: [number, number, number, number]; dyn?: boolean; shaft?: boolean }
export interface SignDef { x: number; y: number; z: number; yaw: number; w: number; h: number; text: string; st: SignStyle; c: number; bg: number; glow: number; tag: string; pitch: number }
export interface DoorDef { x: number; y: number; z: number; yaw: number; w: number; h: number; kind: 'swing' | 'dbl' | 'slide' | 'steel' | 'roll'; locked: boolean; s: StyleRef; tag: string }
export interface GlassDef { x: number; y0: number; z: number; w: number; h: number; yaw: number; hp: number; tag: string; tint: number }
export interface ColDef { x: number; z: number; w: number; d: number; y0: number; y1: number; f: number; yaw: number }
export interface Mark { x: number; y: number; z: number; yaw: number }
export interface Rect { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number }
export interface VisFn { x: number; z: number; f: (g: Geo) => void }
export interface DecalDef { x: number; y: number; z: number; yaw: number; w: number; h: number; kind: 'stain' | 'leak' | 'crack' | 'blood' | 'oil' | 'puddle' | 'tag' | 'soot' | 'dryblood'; floor: boolean; c: number }

export interface LevelData {
  id: string; bounds: [number, number, number, number]; mood: Mood;
  floors: Floor[]; cols: ColDef[]; props: PropPlace[]; lights: LightDef[]; signs: SignDef[]; doors: DoorDef[]; glass: GlassDef[]; decals: DecalDef[];
  marks: Record<string, Mark>; zones: Record<string, Rect>; vis: VisFn[];
  /** stropy x0,z0,x1,z1,y (stíní světlo a déšť) */ ceils: [number, number, number, number, number][];
}
