/** Kosti postavy. Pořadí je pevné, používá ho síť i animace. */
export const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, jaw: 5, uaL: 6, faL: 7, haL: 8, uaR: 9, faR: 10, haR: 11, thL: 12, shL: 13, ftL: 14, thR: 15, shR: 16, ftR: 17, eyL: 18, eyR: 19, ldL: 20, ldR: 21, brL: 22, brR: 23, tlL: 24, tlR: 25, tfL: 26, tfR: 27, c1: 28, c2: 29, x1: 30, x2: 31 } as const;
export const BONES = 32;
export const PARENT: readonly number[] = [-1, 0, 1, 2, 3, 4, 2, 6, 7, 2, 9, 10, 0, 12, 13, 0, 15, 16, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 2, 28, 2, 4];
/** Zvláštní označení: kost se určí podle polohy vrcholu. */
export const AUTO = { torso: 200, tail: 201, cape: 202 } as const;
/** Části těla pro zranění a oddělování. */
export const LIMB = { torso: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5 } as const;
export const LIMB_OF: readonly number[] = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1];
