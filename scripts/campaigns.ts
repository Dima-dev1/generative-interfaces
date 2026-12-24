import type { Dataset, Month } from '../src/data/types.ts';
import { CAMPAIGNS } from './company.ts';
import type { Random } from './random.ts';

export function addCampaigns(
  random: Random,
  data: Dataset,
  month: Month,
  spend: number,
  newCustomers: number,
) {
  const noise = (spread: number) => random.between(1 - spread, 1 + spread);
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
}
