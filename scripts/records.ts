// The customers as they stand at the end of the data.
import type { Customer, Dataset } from '../src/data/types.ts';
import { MONTHS, monthAt } from './calendar.ts';
import { NAME_END, PLACE, type Account } from './company.ts';
import type { Random } from './random.ts';

export function addCustomerRecords(random: Random, data: Dataset, accounts: Account[]) {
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

  // A deal that was not won is a prospect, so it must not carry a customer's name. Each such
  // prospect gets its own unused name with the same first word. No random numbers are drawn,
  // so no other data changes.
  const customers = new Set(data.customers.map((c) => c.name));
  const taken = new Set([...customers, ...data.deals.map((d) => d.company)]);
  const renamed = new Map<string, string>();
  for (const d of data.deals) {
    if (d.stage === 'won' || !customers.has(d.company)) continue;
    let name = renamed.get(d.company);
    if (!name) {
      const [start] = d.company.split(' ');
      name = PLACE.flatMap((place) => NAME_END.map((end) => `${start} ${end}${place}`)).find(
        (candidate) => !taken.has(candidate),
      );
      if (!name) throw new Error(`No free name left for ${d.company}`);
      renamed.set(d.company, name);
      taken.add(name);
    }
    d.company = name;
  }
}
