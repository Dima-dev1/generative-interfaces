// Simulates Norvane month by month. Aggregates come from the same customers and deals,
// so the agreements between them hold by construction. No clock, no unseeded randomness.
import {
  CHANNELS,
  DEAL_SOURCES,
  DEPARTMENTS,
  PLANS,
  PRIORITIES,
  REGIONS,
  TOPICS,
} from '../src/data/types.ts';
import type {
  Customer,
  CustomerRow,
  Dataset,
  Deal,
  Department,
  Month,
  MrrRow,
  Plan,
  Region,
} from '../src/data/types.ts';
import { createRandom } from './random.ts';

const SEED = 20221201;
const MONTHS = 48;
const NORDICS = 16; // Apr 2024
const PRICE_CHANGE = 21; // Sep 2024
const OUTAGE = 27; // Mar 2025
const SLOWDOWN = 31; // Jul 2025
const LOST_CUSTOMER = 38; // Feb 2026

/** Month 0 is Dec 2022; negative indexes are earlier. */
const monthAt = (index: number) =>
  new Date(Date.UTC(2022, 11 + index, 1)).toISOString().slice(0, 7) as Month;
const dayIn = (index: number, day: number) => `${monthAt(index)}-${String(day).padStart(2, '0')}`;
const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

/** MRR at the start of the data and at each financial year end. */
const MRR_PATH = [1_550_000, 2_250_000, 3_020_000, 3_820_000, 4_650_000];
/** Quarter ends are strong; August and December are quiet. */
const season = (index: number) => {
  const calendar = Number(monthAt(index).slice(5));
  if (calendar === 8 || calendar === 12) return 0.6;
  return [3, 6, 9, 11].includes(calendar) ? 1.35 : 1;
};
const targetMrr = (index: number) => {
  const year = Math.floor(index / 12);
  const weights = Array.from({ length: 12 }, (_, i) => season(year * 12 + i));
  const done = weights.slice(0, (index % 12) + 1).reduce((a, b) => a + b, 0);
  const all = weights.reduce((a, b) => a + b, 0);
  return MRR_PATH[year] + ((MRR_PATH[year + 1] - MRR_PATH[year]) * done) / all;
};

const BASE_MRR: Record<Plan, number> = { team: 510, business: 2_100, enterprise: 7_900 };
const PLAN_WEIGHTS = [52, 37, 11];
const CHURN: Record<Plan, number> = { team: 0.0095, business: 0.0068, enterprise: 0.0035 };
const CYCLE_DAYS: Record<Plan, number> = { team: 38, business: 68, enterprise: 125 };
const regionWeights = (index: number) => [
  46,
  24,
  index < NORDICS ? 0 : Math.min(8 + (index - NORDICS), 20),
  26,
];

const NAME_START = [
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
const NAME_END = [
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
const PLACE: string[] = ['', ' North', ' Europe', ' Global', ' Partners', ' One'];
const OWNERS = [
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
const CAMPAIGNS = [
  ['Always-on search', 'search'],
  ['Competitor search', 'search'],
  ['Ops Summit', 'events'],
  ['Regional meetups', 'events'],
  ['Reliability handbook', 'content'],
  ['Partner referrals', 'partners'],
  ['Developer social', 'social'],
] as const satisfies readonly (readonly [string, (typeof CHANNELS)[number]])[];

interface Account {
  id: string;
  name: string;
  plan: Plan;
  region: Region;
  mrr: number;
  since: number;
  /** The one large customer that leaves in Feb 2026. */
  large?: boolean;
}

export function simulate(): Dataset {
  const random = createRandom(SEED);
  const noise = (spread: number) => random.between(1 - spread, 1 + spread);

  let accountCount = 0;
  const account = (plan: Plan, region: Region, mrr: number, since: number): Account => {
    const n = accountCount++;
    // Unique for the first NAME_START x NAME_END x PLACE accounts.
    const slot = (n * 1117) % (NAME_START.length * NAME_END.length);
    const round = Math.floor(n / (NAME_START.length * NAME_END.length));
    return {
      id: `C${String(n + 1).padStart(5, '0')}`,
      name: `${NAME_START[slot % NAME_START.length]} ${NAME_END[Math.floor(slot / NAME_START.length)]}${PLACE[round]}`,
      plan,
      region,
      mrr: Math.round(mrr),
      since,
    };
  };
  const newPlan = () => random.weighted(PLANS, PLAN_WEIGHTS);
  // New customers take plans in an even sequence, so the average deal does not swing with luck.
  let sequence = 0;
  const nextPlan = (): Plan => {
    const share = (++sequence * 0.6180339887) % 1;
    return share < 0.52 ? 'team' : share < 0.89 ? 'business' : 'enterprise';
  };
  const newSize = (plan: Plan) => BASE_MRR[plan] * random.between(0.55, 1.45);

  const large = { ...account('enterprise', 'dach', 82_000, -30), large: true };
  let accounts: Account[] = [large];
  let total = large.mrr;
  while (total < MRR_PATH[0]) {
    const plan = newPlan();
    const item = account(
      plan,
      random.weighted(REGIONS, regionWeights(0)),
      newSize(plan),
      -random.int(1, 60),
    );
    accounts.push(item);
    total += item.mrr;
  }

  const data: Dataset = {
    mrr: [],
    customerCounts: [],
    customers: [],
    deals: [],
    costs: [],
    headcount: [],
    cash: [],
    support: [],
    campaigns: [],
    product: [],
    events: [],
  };

  let dealCount = 0;
  const deal = (fields: Omit<Deal, 'id' | 'owner' | 'source'>) =>
    data.deals.push({
      id: `D${String(++dealCount).padStart(5, '0')}`,
      ...fields,
      owner: random.pick(OWNERS),
      source: random.weighted(DEAL_SOURCES, [42, 30, 18, 10]),
    });
  const createdBefore = (closed: string, plan: Plan, region: Region) => {
    const created = addDays(closed, -Math.round(CYCLE_DAYS[plan] * random.between(0.5, 1.5)));
    const opened = dayIn(NORDICS, 1);
    return region === 'nordics' && created < opened ? opened : created;
  };

  let cash = 30_000_000;
  let receivables = 1_900_000;
  const backlog = new Map<string, number>();
  const churnDue: Record<Plan, number> = { team: 0, business: 0, enterprise: 0 };

  for (let t = 0; t < MONTHS; t++) {
    const month = monthAt(t);
    const year = Math.floor(t / 12);
    const mrrRows = new Map<string, MrrRow>();
    const countRows = new Map<string, CustomerRow>();
    for (const plan of PLANS) {
      for (const region of REGIONS) {
        const key = `${plan}/${region}`;
        mrrRows.set(key, {
          month,
          plan,
          region,
          opening: 0,
          added: 0,
          expansion: 0,
          contraction: 0,
          churned: 0,
          closing: 0,
          services: 0,
        });
        countRows.set(key, { month, plan, region, opening: 0, added: 0, lost: 0, closing: 0 });
      }
    }
    const mrrOf = (a: Account) => mrrRows.get(`${a.plan}/${a.region}`)!;
    const countOf = (a: Account) => countRows.get(`${a.plan}/${a.region}`)!;
    for (const a of accounts) {
      mrrOf(a).opening += a.mrr;
      countOf(a).opening += 1;
    }
    const openingMrr = accounts.reduce((sum, a) => sum + a.mrr, 0);
    const priceShock = t >= PRICE_CHANGE && t < PRICE_CHANGE + 3;
    const afterOutage = t > OUTAGE && t <= OUTAGE + 3;

    // Churn
    const gone = new Set<Account>();
    const lose = (a: Account) => {
      gone.add(a);
      mrrOf(a).churned += a.mrr;
      countOf(a).lost += 1;
    };
    for (const plan of PLANS) {
      const pool = accounts.filter((a) => a.plan === plan && !a.large);
      const shock = (afterOutage ? 1.65 : 1) * (priceShock && plan === 'team' ? 2.1 : 1);
      churnDue[plan] += pool.length * CHURN[plan] * shock * noise(0.12);
      for (; churnDue[plan] >= 1; churnDue[plan] -= 1) {
        const left = pool.filter((a) => !gone.has(a));
        lose(random.pick(left));
      }
    }
    if (t === LOST_CUSTOMER) lose(large);
    accounts = accounts.filter((a) => !gone.has(a));

    // Contraction and expansion
    const movable = accounts.filter((a) => !a.large);
    const contract = (pool: Account[], goal: number) => {
      for (let done = 0; done < goal;) {
        const a = random.pick(pool);
        const amount = Math.round(a.mrr * random.between(0.08, 0.25));
        a.mrr -= amount;
        mrrOf(a).contraction += amount;
        done += amount;
      }
    };
    contract(movable, openingMrr * 0.0024 * noise(0.2));
    if (priceShock) {
      const team = movable.filter((a) => a.plan === 'team');
      contract(team, team.reduce((sum, a) => sum + a.mrr, 0) * 0.012);
    }
    const expansionGoal = openingMrr * (0.018 - (0.0035 * t) / MONTHS) * noise(0.12);
    for (let done = 0; done < expansionGoal;) {
      const a = random.pick(movable);
      const amount = Math.round(a.mrr * random.between(0.06, 0.24));
      a.mrr += amount;
      mrrOf(a).expansion += amount;
      done += amount;
    }

    // New customers close the gap to the planned path.
    const current = accounts.reduce((sum, a) => sum + a.mrr, 0);
    const goal = Math.max(targetMrr(t) - current, 30_000 * season(t));
    let added = 0;
    let newCustomers = 0;
    let services = 0;
    while (added < goal) {
      const plan = nextPlan();
      // The first new customers of April 2024 are the Nordics launch.
      const region: Region =
        t === NORDICS && newCustomers < 3 ? 'nordics' : random.weighted(REGIONS, regionWeights(t));
      const a = account(plan, region, newSize(plan) * (t >= PRICE_CHANGE ? 1.24 : 1), t);
      accounts.push(a);
      added += a.mrr;
      newCustomers += 1;
      mrrOf(a).added += a.mrr;
      countOf(a).added += 1;
      const fee = Math.round(a.mrr * random.between(0.3, 0.7));
      mrrOf(a).services += fee;
      services += fee;
      const closed = dayIn(t, random.int(1, 28));
      const base = {
        company: a.name,
        stage: 'won' as const,
        mrr: a.mrr,
        region,
        plan,
        created: createdBefore(closed, plan, region),
        closed,
      };
      deal(base);
    }
    // About three lost deals for every won one.
    const lostDeals = Math.round(newCustomers * random.between(2.5, 3.5));
    for (let i = 0; i < lostDeals; i++) {
      const plan = newPlan();
      const region = random.weighted(REGIONS, regionWeights(t));
      const closed = dayIn(t, random.int(1, 28));
      const company = `${random.pick(NAME_START)} ${random.pick(NAME_END)}`;
      const mrr = Math.round(newSize(plan) * (t >= PRICE_CHANGE ? 1.24 : 1));
      deal({
        company,
        stage: 'lost',
        mrr,
        region,
        plan,
        created: createdBefore(closed, plan, region),
        closed,
      });
    }

    for (const row of mrrRows.values()) {
      row.closing = row.opening + row.added + row.expansion - row.contraction - row.churned;
      data.mrr.push(row);
    }
    for (const row of countRows.values()) {
      row.closing = row.opening + row.added - row.lost;
      data.customerCounts.push(row);
    }
    const closingMrr = accounts.reduce((sum, a) => sum + a.mrr, 0);
    const revenue = closingMrr + services;
    const customers = accounts.length;

    // Headcount: steady hiring, then a slowdown.
    const heads = 150 + 4.8 * Math.min(t, SLOWDOWN - 1) + 1.7 * Math.max(0, t - SLOWDOWN + 1);
    const shares: Record<Department, number> = {
      support: 0.18,
      sales: 0.23,
      marketing: 0.09,
      research: 0.38,
      administration: 0.12,
    };
    const perHead: Record<Department, number> = {
      support: 4_700,
      sales: 6_900,
      marketing: 6_000,
      research: 7_300,
      administration: 5_800,
    };
    const payroll = {} as Record<Department, number>;
    for (const department of DEPARTMENTS) {
      const headcount = Math.round(heads * shares[department]);
      const costPerHead = Math.round(perHead[department] * 1.035 ** year);
      payroll[department] = headcount * costPerHead;
      data.headcount.push({ month, department, headcount, costPerHead });
    }

    // Costs follow a planned operating margin that moves towards break-even.
    const margin = -0.29 + (0.285 * t) / (MONTHS - 1) + random.between(-0.01, 0.01);
    const hosting = Math.round(revenue * 0.165 * noise(0.04));
    const support = payroll.support + Math.round(revenue * 0.022 * noise(0.08));
    const fixed =
      hosting +
      support +
      payroll.sales +
      payroll.marketing +
      payroll.research +
      payroll.administration;
    const other = Math.max(revenue * (1 - margin) - fixed, revenue * 0.1);
    const spend = Math.round(other * 0.36);
    const costs = {
      month,
      hosting,
      support,
      sales: payroll.sales + Math.round(other * 0.21),
      marketing: payroll.marketing + spend,
      research: payroll.research + Math.round(other * 0.19),
      administration: payroll.administration + Math.round(other * 0.24),
    };
    data.costs.push(costs);

    const billed = Math.round(revenue * noise(0.02));
    const collected = Math.round(receivables * 0.8 + billed * 0.15);
    const moneyOut =
      costs.hosting +
      costs.support +
      costs.sales +
      costs.marketing +
      costs.research +
      costs.administration;
    data.cash.push({
      month,
      opening: cash,
      moneyIn: collected,
      moneyOut,
      closing: cash + collected - moneyOut,
      receivablesOpening: receivables,
      billed,
      collected,
      receivablesClosing: receivables + billed - collected,
    });
    cash += collected - moneyOut;
    receivables += billed - collected;

    // Support tickets
    const outage = t === OUTAGE;
    for (const [topicIndex, topic] of TOPICS.entries()) {
      for (const [level, priority] of PRIORITIES.entries()) {
        const key = `${topic}/${priority}`;
        const rate =
          0.9 * [0.3, 0.2, 0.22, 0.13, 0.15][topicIndex] * [0.08, 0.22, 0.45, 0.25][level];
        const opened = Math.round(customers * rate * noise(0.12) * (outage ? 1.7 : 1));
        const before = backlog.get(key) ?? Math.round(opened * 0.15);
        const after = Math.round(opened * (outage ? 0.3 : 0.15) * noise(0.3));
        const resolved = Math.max(0, before + opened - after);
        backlog.set(key, before + opened - resolved);
        const firstReply = [0.7, 2.2, 6.5, 15][level] * noise(0.2) * (outage ? 1.8 : 1);
        data.support.push({
          month,
          topic,
          priority,
          opened,
          resolved,
          backlog: before + opened - resolved,
          firstReplyHours: Number(firstReply.toFixed(2)),
          resolutionHours: Number((firstReply * random.between(5, 7)).toFixed(1)),
          satisfaction: Number(
            (4.35 + random.between(-0.12, 0.12) - (outage ? 0.6 : 0)).toFixed(2),
          ),
        });
      }
    }

    // Campaigns: spend adds up to the non-payroll marketing cost.
    const weights = CAMPAIGNS.map((_, i) => [26, 12, 20, 10, 14, 10, 8][i] * noise(0.25));
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const spends = weights.map((w) => Math.floor((spend * w) / weightSum));
    spends[0] += spend - spends.reduce((a, b) => a + b, 0);
    const wins = CAMPAIGNS.map(() => 0);
    for (let i = 0; i < Math.round(newCustomers * 0.6); i++) {
      wins[random.weighted([...CAMPAIGNS.keys()], weights)] += 1;
    }
    for (const [i, [campaign, channel]] of CAMPAIGNS.entries()) {
      const leads = Math.round((spends[i] / 260) * noise(0.2));
      const qualifiedLeads = Math.max(wins[i], Math.round(leads * random.between(0.22, 0.38)));
      data.campaigns.push({
        month,
        campaign,
        channel,
        spend: spends[i],
        leads: Math.max(leads, qualifiedLeads),
        qualifiedLeads,
        wonCustomers: wins[i],
      });
    }

    data.product.push({
      month,
      activeAccounts: Math.round(customers * random.between(0.92, 0.97)),
      monitoredHosts: Math.round(closingMrr / 24),
      uptime: outage ? 99.41 : Number(random.between(99.92, 99.99).toFixed(3)),
      incidents: outage ? 7 : random.int(0, 3),
    });
  }

  // Open pipeline at the end of the data.
  const stages = ['qualified', 'proposal', 'negotiation'] as const;
  for (let i = 0; i < 180; i++) {
    const plan = newPlan();
    const region = random.weighted(REGIONS, regionWeights(MONTHS - 1));
    const created = addDays('2026-11-30', -random.int(0, CYCLE_DAYS[plan]));
    const company = `${random.pick(NAME_START)} ${random.pick(NAME_END)}`;
    const stage = random.weighted(stages, [50, 30, 20]);
    deal({
      company,
      stage,
      mrr: Math.round(newSize(plan) * 1.24),
      region,
      plan,
      created,
      closed: null,
    });
  }

  data.customers = accounts.map((a): Customer => {
    const usageTrend = Number(random.between(-0.35, 0.45).toFixed(2));
    const openTickets = random.weighted([0, 1, 2, 3, 4, 6], [50, 22, 13, 8, 5, 2]);
    const satisfaction = Number(random.between(3.2, 5).toFixed(1));
    // Renewal is the first contract anniversary after the data ends.
    const anniversary = Number(monthAt(a.since).slice(5));
    const renewalYear = anniversary === 12 ? 2026 : 2027;
    return {
      id: a.id,
      name: a.name,
      plan: a.plan,
      region: a.region,
      mrr: a.mrr,
      since: monthAt(a.since),
      renewalDate: `${renewalYear}-${monthAt(a.since).slice(5)}-${String(random.int(1, 28)).padStart(2, '0')}`,
      health: {
        usageTrend,
        openTickets,
        satisfaction,
        status: 'good',
      },
    };
  });

  // Open tickets are a share of the backlog, so they never exceed what Support reports.
  const lastMonth = monthAt(MONTHS - 1);
  const openBacklog = data.support.reduce((n, r) => n + (r.month === lastMonth ? r.backlog : 0), 0);
  const drawn = data.customers.reduce((n, c) => n + c.health.openTickets, 0);
  const share = Math.min(1, openBacklog / drawn);
  let seen = 0;
  for (const { health } of data.customers) {
    const before = Math.floor(seen * share);
    seen += health.openTickets;
    health.openTickets = Math.floor(seen * share) - before;
    const signals =
      Number(health.usageTrend < -0.15) +
      Number(health.openTickets >= 2) +
      Number(health.satisfaction < 3.8);
    health.status = signals >= 2 ? 'at-risk' : signals === 1 ? 'watch' : 'good';
  }

  // A deal that was not won is a prospect, so it must not carry a customer's name.
  const taken = new Set(data.customers.map((c) => c.name));
  for (const d of data.deals) {
    while (d.stage !== 'won' && taken.has(d.company)) d.company += ' Group';
  }

  data.events = [
    { id: 'nordics', month: monthAt(NORDICS), title: 'Nordics opens' },
    { id: 'price-change', month: monthAt(PRICE_CHANGE), title: 'Price change' },
    { id: 'outage', month: monthAt(OUTAGE), title: 'Serious outage' },
    { id: 'hiring-slowdown', month: monthAt(SLOWDOWN), title: 'Hiring slowdown' },
    { id: 'lost-customer', month: monthAt(LOST_CUSTOMER), title: 'Large customer lost' },
  ];
  return data;
}

/** One file per data set, one row per line: small and readable in a diff. */
export function serialize(data: Dataset): Record<string, string> {
  return Object.fromEntries(
    Object.entries(data).map(([name, rows]) => [
      `${name}.json`,
      `[\n${(rows as unknown[]).map((row) => JSON.stringify(row)).join(',\n')}\n]\n`,
    ]),
  );
}
