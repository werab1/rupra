import type { Mood } from '../sim/leveldata';

const m = (sky: Mood['sky'], fog: Mood['fog'], amb: Mood['amb'], o: Partial<Mood>): Mood => ({ sky, fog, amb, room: 'street', amb1: 'city', ...o });
type F = (o?: Partial<Mood>) => Mood;
/** Nálady: obloha, mlha, počasí a barevnost. */
export const MOOD = {
  rain: ((o) => m([0x080b10, 0x1c232b, 0x3a2a18], [0x1a2026, 0.014], [0x7d92a8, 0.34], { rain: 0.8, wet: 1, wind: 0.3, amb1: 'rain', amb2: 'city', skyline: 1, grade: { con: 1.06, sat: 1.02, vig: 0.32, lift: [0.0, 0.004, 0.01] }, ...o })) as F,
  night: ((o) => m([0x070a10, 0x1a1f2a, 0x4a3218], [0x171a20, 0.011], [0x7788a4, 0.32], { wet: 0.35, stars: 0.3, amb1: 'city', skyline: 1, grade: { con: 1.06, vig: 0.32 }, ...o })) as F,
  dusk: ((o) => m([0x1c2438, 0x6a4a3a, 0xc8703a], [0x4a3a3a, 0.009], [0xb09a98, 0.5], { sun: { d: [-0.8, 0.22, 0.4], c: 0xffa060, i: 1.7 }, wet: 0.2, amb1: 'city', skyline: 1, grade: { con: 1.05, sat: 1.06, vig: 0.28 }, ...o })) as F,
  dawn: ((o) => m([0x4a5a70, 0xa89a94, 0xd8b090], [0x8a8a90, 0.012], [0xb8c0cc, 0.62], { sun: { d: [0.75, 0.25, 0.4], c: 0xffd8b0, i: 1.4 }, wet: 0.45, amb1: 'birds', skyline: 1, grade: { con: 1.02, sat: 0.92, vig: 0.26 }, ...o })) as F,
  day: ((o) => m([0x7a8c9c, 0xa8b0b4, 0xb8b8b0], [0x98a0a4, 0.008], [0xc8d0d8, 0.8], { sun: { d: [0.4, 0.8, 0.3], c: 0xf4f0e4, i: 1.5 }, amb1: 'city', skyline: 1, grade: { con: 1.05, sat: 0.95, vig: 0.24 }, ...o })) as F,
  snow: ((o) => m([0x0c1018, 0x2a3240, 0x5a4a3a], [0x2a323c, 0.016], [0x9ab0cc, 0.42], { snow: 0.8, wind: 0.35, amb1: 'snow', amb2: 'wind', skyline: 1, grade: { con: 1.05, sat: 0.95, vig: 0.3, lift: [0, 0.004, 0.014] }, ...o })) as F,
  snowday: ((o) => m([0x8a98a8, 0xb8c0c8, 0xc8c8c8], [0xa8b2bc, 0.014], [0xc8d4e4, 0.85], { snow: 0.6, wind: 0.25, sun: { d: [0.3, 0.5, 0.5], c: 0xf0f4ff, i: 1 }, amb1: 'snow', skyline: 1, grade: { con: 1.04, sat: 0.9, vig: 0.24 }, ...o })) as F,
  dim: ((o) => m([0x050607, 0x0e1012, 0x181614], [0x14140f, 0.013], [0x8f8a80, 0.3], { room: 'room', amb1: 'hum', dust: 0.4, grade: { con: 1.08, vig: 0.36 }, ...o })) as F,
  warm: ((o) => m([0x050607, 0x14100c, 0x241a10], [0x1a140e, 0.009], [0xa8957c, 0.44], { room: 'room', amb1: 'hum', dust: 0.3, grade: { con: 1.05, sat: 1.04, vig: 0.32 }, ...o })) as F,
  corp: ((o) => m([0x0a1416, 0x1a2c2e, 0x2a4a4a], [0x20302f, 0.006], [0xc4dcdc, 0.72], { room: 'hall', amb1: 'office', mirror: 0, skyline: 1, grade: { con: 1.05, sat: 0.96, vig: 0.24, lift: [0, 0.008, 0.008] }, ...o })) as F,
  neon: ((o) => m([0x07050c, 0x1a1022, 0x3a1a3a], [0x1a1020, 0.01], [0x9a80a8, 0.34], { room: 'hall', amb1: 'crowd', amb2: 'neon', dust: 0.4, grade: { con: 1.08, sat: 1.12, vig: 0.34 }, ...o })) as F,
  hosp: ((o) => m([0x0a0e10, 0x1a2224, 0x2a3432], [0x1c2624, 0.008], [0xb4c8c4, 0.5], { room: 'hall', amb1: 'hospital', amb2: 'hum', grade: { con: 1.06, sat: 0.86, vig: 0.32, lift: [0, 0.008, 0.004] }, ...o })) as F,
  works: ((o) => m([0x0a0d10, 0x1a2024, 0x2a2418], [0x16181a, 0.014], [0x8c949a, 0.3], { room: 'metal', amb1: 'machines', dust: 0.5, grade: { con: 1.08, vig: 0.35 }, ...o })) as F,
  tunnel: ((o) => m([0x020303, 0x080a0a, 0x0e0e0c], [0x101210, 0.022], [0x7a8478, 0.24], { room: 'tunnel', amb1: 'drip', amb2: 'hum', wet: 0.5, grade: { con: 1.1, vig: 0.4 }, ...o })) as F,
  fire: ((o) => m([0x0a0604, 0x3a1c0c, 0x7a3410], [0x3a2214, 0.03], [0xb07850, 0.4], { room: 'room', amb1: 'fire', ash: 0.7, dust: 0.3, grade: { con: 1.1, sat: 1.05, vig: 0.38, gain: [1.06, 0.98, 0.9] }, ...o })) as F,
  stage: ((o) => m([0x040406, 0x0a0a0e, 0x14101a], [0x0e0e12, 0.008], [0x8a8a98, 0.26], { room: 'hall', amb1: 'hum', dust: 0.5, grade: { con: 1.08, sat: 1.04, vig: 0.36 }, ...o })) as F,
  old: ((o) => m([0x0c0a08, 0x2a221a, 0x5a4628], [0x2a231a, 0.013], [0xb09a78, 0.4], { room: 'street', amb1: 'jazz', wet: 0.6, grade: { con: 1.08, sat: 0.55, vig: 0.42, grain: 1.8, gain: [1.05, 1, 0.9] }, ...o })) as F,
  sitcom: ((o) => m([0x6ab0e0, 0xa8d8f0, 0xf0e0b0], [0xd8d8c8, 0.004], [0xf4ecd8, 0.95], { room: 'room', amb1: 'silence', grade: { con: 0.98, sat: 1.25, vig: 0.12, exp: 1.06 }, ...o })) as F,
  storm: ((o) => m([0x04050a, 0x12101a, 0x3a1410], [0x14121a, 0.02], [0x6a7090, 0.24], { rain: 0.9, wet: 1, wind: 0.9, ash: 0.3, amb1: 'rain', amb2: 'wind', skyline: 0, grade: { con: 1.12, sat: 0.9, vig: 0.42, lift: [0.008, 0, 0.008] }, ...o })) as F,
  core: ((o) => m([0x020808, 0x062020, 0x0c3a38], [0x082422, 0.018], [0x6ac8c0, 0.34], { room: 'hall', amb1: 'core', dust: 0.6, grade: { con: 1.1, sat: 0.95, vig: 0.4, lift: [0, 0.012, 0.012] }, ...o })) as F,
};
