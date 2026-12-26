import { STREET } from './props/street';
import { VEHICLES } from './props/vehicles';
import { INTERIOR } from './props/interior';
import { INDUSTRY } from './props/industry';
import { VENUE } from './props/venue';
import { STORYPROPS } from './props/story';
import type { PropDef } from './propdef';

const ALL = { ...STREET, ...VEHICLES, ...INTERIOR, ...INDUSTRY, ...VENUE, ...STORYPROPS };
export type PropId = keyof typeof ALL;
export const PROPS: Record<PropId, PropDef> = ALL;
export const PROP_IDS = Object.keys(ALL) as PropId[];
