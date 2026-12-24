// Simulates Norvane month by month. Aggregates come from the same customers and deals,
// so the agreements between them hold by construction. No clock, no unseeded randomness.
import { PLANS, REGIONS } from '../src/data/types.ts';
import type { CustomerRow, Dataset, MrrRow, Plan, Region } from '../src/data/types.ts';
import {
  dayIn,
  LOST_CUSTOMER,
  MONTHS,
  monthAt,
  MRR_PATH,
  NORDICS,
  OUTAGE,
  PRICE_CHANGE,
  season,
  SLOWDOWN,
  targetMrr,
} from './calendar.ts';
import { addCampaigns } from './campaigns.ts';
import type { Account } from './company.ts';
import {
  BASE_MRR,
  CHURN,
  NAME_END,
  NAME_START,
  PLACE,
  PLAN_WEIGHTS,
  regionWeights,
} from './company.ts';
import { addPipeline, createDeals } from './deals.ts';
import { createFinance } from './finance.ts';
import { createRandom } from './random.ts';
import { addCustomerRecords } from './records.ts';
import { createSupport } from './support.ts';

const SEED = 20221201;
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
    lostCustomers: [],
    deals: [],
    costs: [],
    headcount: [],
    cash: [],
    support: [],
    campaigns: [],
    product: [],
    events: [],
  };

  const { deal, createdBefore } = createDeals(random, data);

  const finance = createFinance(random, data);
  const tickets = createSupport(random, data);
  const churnDue: Record<Plan, number> = { team: 0, business: 0, enterprise: 0 };

  for (let t = 0; t < MONTHS; t++) {
    const outage = t === OUTAGE;
    const month = monthAt(t);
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
      const { name, plan, region, mrr } = a;
      data.lostCustomers.push({ month, name, plan, region, mrr });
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
    const customers = accounts.length;

    const spend = finance(t, closingMrr + services);

    tickets(t, customers);

    addCampaigns(random, data, month, spend, newCustomers);

    data.product.push({
      month,
      activeAccounts: Math.round(customers * random.between(0.92, 0.97)),
      monitoredHosts: Math.round(closingMrr / 24),
      uptime: outage ? 99.41 : Number(random.between(99.92, 99.99).toFixed(3)),
      incidents: outage ? 7 : random.int(0, 3),
    });
  }

  addPipeline(random, deal, newSize);

  addCustomerRecords(random, data, accounts);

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
