import { buildLook } from '../geo/looks';

self.onmessage = (e: MessageEvent<{ id: number; look: string; lod: 0 | 1 | 2 }>) => {
  const { id, look, lod } = e.data; try { const g = buildLook(look, lod); (self as unknown as Worker).postMessage({ id, g }, [g.pos.buffer, g.nor.buffer, g.col.buffer, g.mat.buffer, g.idx.buffer, g.ski.buffer, g.skw.buffer, g.limb.buffer, g.joints.buffer] as Transferable[]); } catch { (self as unknown as Worker).postMessage({ id, g: null }); }
};
