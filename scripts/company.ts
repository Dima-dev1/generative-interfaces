// Norvane's fixed facts: prices, churn, sales cycles, names and campaigns.
import type { CHANNELS, Plan, Region } from '../src/data/types.ts';
import { NORDICS } from './calendar.ts';

export const BASE_MRR: Record<Plan, number> = { team: 510, business: 2_100, enterprise: 7_900 };
export const PLAN_WEIGHTS = [52, 37, 11];
export const CHURN: Record<Plan, number> = { team: 0.0095, business: 0.0068, enterprise: 0.0035 };
export const CYCLE_DAYS: Record<Plan, number> = { team: 38, business: 68, enterprise: 125 };
export const regionWeights = (index: number) => [
  46,
  24,
  index < NORDICS ? 0 : Math.min(8 + (index - NORDICS), 20),
  26,
];

export const NAME_START = [
  'Alder',
  'Bramble',
  'Cinder',
  'Drift',
  'Ember',
  'Fallow',
  'Gorse',
  'Harbour',
  'Ivory',
  'Juniper',
  'Kestrel',
  'Lantern',
  'Marlow',
  'Nettle',
  'Orchard',
  'Pennant',
  'Quill',
  'Rowan',
  'Sable',
  'Thistle',
  'Umber',
  'Vellum',
  'Willow',
  'Yarrow',
  'Zephyr',
  'Copper',
  'Heron',
  'Larch',
  'Mosaic',
  'Tidal',
];
export const NAME_END = [
  'Analytics',
  'Bank',
  'Cloud',
  'Commerce',
  'Data',
  'Digital',
  'Energy',
  'Freight',
  'Games',
  'Group',
  'Health',
  'Labs',
  'Logistics',
  'Media',
  'Mobility',
  'Networks',
  'Pay',
  'Retail',
  'Robotics',
  'Software',
  'Studios',
  'Systems',
  'Travel',
  'Works',
];
export const PLACE: string[] = ['', ' North', ' Europe', ' Global', ' Partners', ' One'];
export const OWNERS = [
  'Ada Fenwick',
  'Ben Okafor',
  'Carla Niemann',
  'Dev Raman',
  'Elin Sandberg',
  'Finn Gallagher',
  'Greta Vogel',
  'Hugo Marsh',
  'Isla Drummond',
  'Jonas Lind',
  'Kira Baptiste',
  'Leo Hartmann',
];
export const CAMPAIGNS = [
  ['Always-on search', 'search'],
  ['Competitor search', 'search'],
  ['Ops Summit', 'events'],
  ['Regional meetups', 'events'],
  ['Reliability handbook', 'content'],
  ['Partner referrals', 'partners'],
  ['Developer social', 'social'],
] as const satisfies readonly (readonly [string, (typeof CHANNELS)[number]])[];

export interface Account {
  id: string;
  name: string;
  plan: Plan;
  region: Region;
  mrr: number;
  since: number;
  /** The one large customer that leaves in Feb 2026. */
  large?: boolean;
}
