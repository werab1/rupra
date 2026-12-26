import { Animator, type AnimIn } from '../anim/animator';
import type { ClipId } from '../anim/clips';
import { DogAnimator } from '../anim/dog';
import { LevelBuilder } from '../sim/builder';
import type { Mood } from '../sim/leveldata';
import type { CharSystem } from './chars';
import type { LookBank } from './lookbank';
import { defaultFx } from './post';
import type { Stage } from './stage';

export interface FaceOpt { key?: string; pose?: ClipId; /** 'face' hlava, 'bust' poprsí, 'full' celá postava */ frame?: 'face' | 'bust' | 'full'; bg?: number; w?: number; h?: number; yaw?: number; key2?: number; brow?: number; /** vystřihnout z pozadí */ cut?: boolean }
const studio = (bg: number, cut = false): Mood => ({ sky: [bg, bg, 0x000000], fog: [bg, 0.02], amb: [0xb8c0c8, 0.5], room: 'dead', amb1: 'hum', grade: cut ? { grain: 0, vig: 0, con: 1.05 } : { grain: 0.015, vig: 0.15, con: 1.05 } });
export const rest = (): AnimIn => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, hold: 'none', mode: 'n', crouch: 0, air: 0, act: '', actT: 0, actD: 0, loop: '', limpL: 0, limpR: 0, tired: 0, float: 0, sway: 0, stiff: 0, gaze: null, talk: 0, brow: 0, recoil: 0, grip: null, blind: false, scale: 1, drunk: 0 });
/** Z dvojice snímků na černém a šedém pozadí spočítá průhlednost. */
function cutout(a: HTMLCanvasElement, b: HTMLCanvasElement): void {
  const w = a.width, h = a.height; const A = a.getContext('2d')!.getImageData(0, 0, w, h).data; const x = b.getContext('2d')!; const I = x.getImageData(0, 0, w, h); const B = I.data; let ref = 1; for (const [px, py] of [[2, 2], [w - 3, 2]] as const) { const i = (py * w + px) * 4; ref = Math.max(ref, B[i]! + B[i + 1]! + B[i + 2]! - A[i]! - A[i + 1]! - A[i + 2]!); }
  for (let i = 0; i < B.length; i += 4) { let al = 1 - (B[i]! + B[i + 1]! + B[i + 2]! - A[i]! - A[i + 1]! - A[i + 2]!) / ref; al = Math.max(0, Math.min(1, (al - 0.1) / 0.72)); const k = al > 0.02 ? 1 / Math.max(al, 0.35) : 0; B[i] = Math.min(255, A[i]! * k); B[i + 1] = Math.min(255, A[i + 1]! * k); B[i + 2] = Math.min(255, A[i + 2]! * k); B[i + 3] = al * 255; } x.putImageData(I, 0, 0);
}
/** Fotograf: vyrábí portréty postav pro HUD, plakáty, polaroidy a archiv. */
export class Faces {
  readonly m = new Map<string, HTMLCanvasElement>(); private url = new Map<string, string>(); private cuts = new Set<string>(); constructor(private st: Stage, private chars: CharSystem, private bank: LookBank) {}
  has(key: string): boolean { return this.m.has(key); }
  get(key: string): HTMLCanvasElement | null { return this.m.get(key) ?? null; }
  src(key: string): string { let u = this.url.get(key); if (u) return u; const c = this.m.get(key); if (!c) return ''; u = this.cuts.has(key) ? c.toDataURL('image/webp', 0.9) : c.toDataURL('image/jpeg', 0.86); this.url.set(key, u); return u; }
  /** Vyfotí, co ještě chybí. Volat jen při načítání, na chvíli si půjčí celé plátno. */
  async make(list: readonly { id: string; o?: FaceOpt }[], prog: (k: number) => void = () => undefined): Promise<void> {
    const todo = list.filter((q) => !this.m.has(q.o?.key ?? q.id)); if (!todo.length) return; await this.bank.load(todo.map((q) => q.id), (k) => prog(k * 0.7)); const st = this.st; const w0 = st.canvas.width, h0 = st.canvas.height, s0 = st.scale; const fx = st.fx, lights = st.lights; st.fx = defaultFx(); st.scale = 1; let bg = -1; let lw = 0, lh = 0; const black = new Map<string, HTMLCanvasElement>(); const shots = [...todo.filter((q) => !q.o?.cut).map((q) => ({ q, b: -1 })), ...todo.filter((q) => q.o?.cut).map((q) => ({ q, b: 0 })), ...todo.filter((q) => q.o?.cut).map((q) => ({ q, b: 0x8a8a8a }))];
    for (const [i, { q, b: cb }] of shots.entries()) { const o = q.o ?? {}; const W = o.w ?? 256, H = o.h ?? 320; if (W !== lw || H !== lh) { st.resize(W, H); lw = W; lh = H; } const b = cb >= 0 ? cb : (o.bg ?? 0x2b3436); if (b !== bg) { bg = b; const L = new LevelBuilder('foto', [-4, -4, 4, 4], studio(b, cb >= 0)); if (cb < 0) L.floor(-6, -6, 6, 6, 'concrete'); L.light(1.7, 2.5, 2.4, o.key2 ?? 0xffe4c4, 6.5, 9).light(-2.1, 1.9, 1.5, 0x9ac4ff, 3, 8).light(-0.8, 2.5, -1.9, 0xfff0e0, 7, 7).light(1.5, 2.2, -1.7, 0x68c8ff, 5, 7); st.load(L.done()); if (cb >= 0) { const f = defaultFx(); f.grainK = 0; st.fx = f; } }
      const c = this.chars.create(q.id); if (!c) continue; const g = this.chars.geo(q.id)!; const n = rest(); n.yaw = o.yaw ?? 0.32; n.brow = o.brow ?? 0; if (o.pose) n.loop = o.pose; const dog = g.stance === 'dog'; const A = dog ? new DogAnimator(g, 3) : new Animator(g, 3); if (o.pose && /^(g_|dodge|f_|cast|slam|roar)/.test(o.pose)) { n.loop = ''; n.act = o.pose; n.actD = 1.2; n.actT = 0.6; } const fr = o.frame ?? 'face'; const hd = (): number[] => A.headPos(); for (let k = 0; k < 50; k++) A.update(n, 1 / 60, c.row); const p = hd(); const cam = st.cam; const dist = fr === 'face' ? 1.05 : fr === 'bust' ? 1.7 : 3.9; const y = fr === 'full' ? p[1]! * 0.52 : fr === 'bust' ? p[1]! - 0.2 : p[1]! - 0.02; cam.fov = 28; cam.aspect = W / H; const s = dog ? 0.8 : 1; const cx = fr === 'full' ? 0 : p[0]!, cz = fr === 'full' ? 0 : p[2]!; cam.position.set(cx + 0.12 * dist, y + 0.05 * dist, cz + dist * s); cam.lookAt(cx, y, cz); cam.updateProjectionMatrix(); n.gaze = [cam.position.x, cam.position.y, cam.position.z]; for (let k = 0; k < 26; k++) A.update(n, 1 / 60, c.row); c.x = 0; c.y = 1; c.z = 0; c.r = 1.6; c.visible = true; c.hi = true; st.focus.set(0, 0, 0); this.chars.update(cam, st.focus); st.lights = []; st.frame = 0; st.render(1 / 60); this.chars.update(cam, st.focus); st.render(1 / 60); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d')!.drawImage(st.canvas, 0, 0, W, H); if (cb === 0) black.set(o.key ?? q.id, cv); else if (cb > 0) { cutout(black.get(o.key ?? q.id)!, cv); this.m.set(o.key ?? q.id, cv); this.cuts.add(o.key ?? q.id); } else this.m.set(o.key ?? q.id, cv); this.chars.release(c); prog(0.7 + (0.3 * (i + 1)) / todo.length); if (i % 3 === 2) await new Promise((r) => setTimeout(r, 0)); }
    st.unload(); st.scale = s0; st.resize(w0, h0); st.fx = fx; st.lights = lights;
  }
  drop(key: string): void { this.cuts.delete(key); this.m.delete(key); this.url.delete(key); }
}
