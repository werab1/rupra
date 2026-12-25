import * as THREE from 'three';
import type { RawGeo } from '../geo/builder';
import { Geo } from '../geo/builder';
import { PROPS, type PropId } from '../data/props';
import type { PropOpts } from '../data/propdef';

export function toBG(r: RawGeo): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3)); const n = new Int8Array((r.nor.length / 3) * 4); for (let i = 0, j = 0; i < r.nor.length; i += 3, j += 4) { n[j] = r.nor[i]! * 127; n[j + 1] = r.nor[i + 1]! * 127; n[j + 2] = r.nor[i + 2]! * 127; }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(r.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(r.col, 4, true)); g.setAttribute('mat', new THREE.BufferAttribute(r.mat, 4)); g.setIndex(new THREE.BufferAttribute(r.pos.length / 3 < 65536 ? new Uint16Array(r.idx) : r.idx, 1)); g.computeBoundingSphere(); return g;
}
export const geoOf = (f: (g: Geo) => void): THREE.BufferGeometry => { const g = new Geo(); f(g); return toBG(g.build()); };
/** Mezipaměť geometrií rekvizit, aby se stejná věc nevyráběla dvakrát. */
export class PropCache {
  private m = new Map<string, THREE.BufferGeometry>();
  get(id: PropId, o: PropOpts): THREE.BufferGeometry { const k = `${id}|${o.seed % 3}|${o.c ?? ''}|${o.c2 ?? ''}|${o.v ?? ''}|${o.on ?? ''}|${o.len ?? ''}|${o.w ?? ''}|${o.h ?? ''}|${o.d ?? ''}|${o.text ?? ''}`; let g = this.m.get(k); if (!g) { g = geoOf((e) => PROPS[id].model(e, { ...o, seed: o.seed % 3 })); this.m.set(k, g); } return g; }
  dispose(): void { for (const g of this.m.values()) g.dispose(); this.m.clear(); }
}
