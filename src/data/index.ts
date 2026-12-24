// The committed data set. Server only: the browser must never receive it.
import mrr from './generated/mrr.json';
import customerCounts from './generated/customerCounts.json';
import customers from './generated/customers.json';
import lostCustomers from './generated/lostCustomers.json';
import deals from './generated/deals.json';
import costs from './generated/costs.json';
import headcount from './generated/headcount.json';
import cash from './generated/cash.json';
import support from './generated/support.json';
import campaigns from './generated/campaigns.json';
import product from './generated/product.json';
import events from './generated/events.json';
import type { Dataset } from './types.ts';

export const dataset = {
  mrr,
  customerCounts,
  customers,
  lostCustomers,
  deals,
  costs,
  headcount,
  cash,
  support,
  campaigns,
  product,
  events,
} as unknown as Dataset;
