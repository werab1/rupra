import { damp } from '../core/math';
import type { CharGeo } from '../geo/figure_build';
import type { AnimIn } from './animator';
import { eul, mul, putBone, type M } from './pose';

const m3 = (): M => new Float64Array(9);
/** Dron: náklon podle pohybu, vrtule, kamera za cílem, pád po zničení. */
export class DroneAnimator {
  private t: number; private p = 0; private r = 0; private spin = 0; private sp = 1; private pos: number[] = [0, 0, 0]; private fall = 0; private vy = 0; private ro = 0; private R = m3();
  constructor(readonly g: CharGeo, seed = 0) { this.t = seed * 2.1; }
  reset(): void { this.fall = 0; this.vy = 0; }
  update(a: AnimIn & { deadT?: number; gy?: number }, dt: number, row: Float32Array): void {
    this.t += dt; const c = Math.cos(a.yaw), n = Math.sin(a.yaw); const vx = a.vx * c - a.vz * n, vz = a.vx * n + a.vz * c; const dead = (a.deadT ?? 0) > 0; this.p = damp(this.p, dead ? 0.9 : vz * 0.09, 6, dt); this.r = damp(this.r, dead ? 1.2 : -vx * 0.09, 6, dt); this.sp = damp(this.sp, dead ? 0 : 1, 2, dt); this.spin += dt * 62 * this.sp; if (dead) { const gy = (a.gy ?? 0) - 0 > a.y ? a.y - 2 : 0; this.vy -= 9.8 * dt; this.fall += this.vy * dt; const fl = Math.min(gy, 0) + 0.12 - a.y; if (a.y + this.fall < 0.12 + (a.y > 3 ? a.y - 2.4 : 0)) { this.fall = Math.max(this.fall, fl < -a.y ? -a.y + 0.12 : fl); this.vy = 0; } this.ro += dt * 3 * this.sp; }
    const y = a.y + (dead ? this.fall : Math.sin(this.t * 2.3) * 0.05); const Q = eul(m3(), a.yaw + this.ro, this.p, this.r); const P = [a.x + (dead ? 0 : Math.sin(this.t * 1.1) * 0.03), y, a.z]; this.pos = P; this.R = Q; const J = this.g.joints; for (let b = 0; b < 32; b++) { const jx = J[b * 3]!, jy = J[b * 3 + 1]!, jz = J[b * 3 + 2]!; let q = Q; if (b > 0 && b < 5) q = mul(m3(), Q, eul(m3(), this.spin * (b % 2 ? 1 : -1), 0, 0)); else if (b === 5) q = mul(m3(), Q, eul(m3(), 0, a.pitch * -1 + 0.2, 0)); putBone(row, b, q, [P[0]! + Q[0]! * jx + Q[1]! * jy + Q[2]! * jz, P[1]! + Q[3]! * jx + Q[4]! * jy + Q[5]! * jz, P[2]! + Q[6]! * jx + Q[7]! * jy + Q[8]! * jz], J); }
  }
  bone(_b: number): number[] { return this.pos; } headPos(): number[] { return this.pos; }
}
