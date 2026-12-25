import type { Geo } from '../geo/builder';

export type PropMat = 'wood' | 'metal' | 'glass' | 'stone' | 'cloth' | 'flesh' | 'plastic' | 'paper' | 'plant' | 'water';
export interface PropOpts {
  seed: number; /** hlavní a vedlejší barva */ c?: number; c2?: number; /** varianta tvaru */ v?: number;
  text?: string; on?: boolean; len?: number; w?: number; h?: number; d?: number;
}
export interface PropDef {
  size: readonly [number, number, number];
  mat: PropMat;
  /** false = bez kolize */ solid?: boolean;
  /** vlastní kolizní kvádry [x, y0, z, šířka, výška, hloubka] */ cols?: readonly (readonly [number, number, number, number, number, number])[];
  /** dá se stát nahoře */ top?: boolean;
  /** true = nebrání výhledu, i když je vysoká */ see?: boolean;
  /** výdrž; po ní se rozbije */ hp?: number;
  /** samostatný objekt (hýbe se, rozbíjí, mění stav) */ dyn?: boolean;
  /** vestavěné světlo */ light?: { x?: number; y: number; z?: number; c: number; i: number; r: number; flick?: number };
  /** po rozbití vybuchne */ boom?: { r: number; p: number };
  /** po rozbití hoří / teče */ spill?: 'fire' | 'acid' | 'water' | 'oil' | 'steam';
  /** improvizovaná zbraň při sebrání */ pick?: 'light' | 'heavy' | 'sharp' | 'bottle';
  model(g: Geo, o: PropOpts): void;
}
export const defProps = <T extends Record<string, PropDef>>(t: T): T => t;
