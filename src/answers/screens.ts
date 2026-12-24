// The prepared layouts: plain data, drawn by the dashboard renderer.
import type { Block, BlockSize, Screen } from '../dashboard/types.ts';

const block = (type: string, source: string, size: BlockSize, title: string): Block => ({
  type,
  source,
  size,
  title,
});
const selecting = (...args: Parameters<typeof block>): Block => ({
  ...block(...args),
  selects: true,
});

const headlines = block('figures', 'headlines', 'full', 'Headline figures today');
const history = block('trend', 'arr-history', 'full', 'Annual recurring revenue, 48 months');

export const screens: Screen[] = [
  {
    id: 'support-9',
    blocks: [
      selecting('months', 'customers-lost', 'two-thirds', 'Customers lost by month'),
      block('list', 'who-left', 'third', 'Who left'),
      block('months', 'uptime', 'medium', 'Uptime by month'),
      block('months', 'tickets-by-month', 'medium', 'Support tickets by month'),
      headlines,
    ],
  },
  {
    id: 'management-4',
    blocks: [
      headlines,
      block('months', 'net-retention', 'medium', 'Net revenue retention, 12 months to date'),
      selecting('months', 'revenue-movements', 'medium', 'Monthly revenue gained and lost'),
      block('list', 'largest-losses', 'full', 'Largest losses'),
    ],
  },
  {
    id: 'management-6',
    blocks: [
      headlines,
      block('months', 'cash-by-month', 'medium', 'Cash by month'),
      block('months', 'cash-flow', 'medium', 'Money in against money out'),
    ],
  },
  {
    id: 'management-7',
    blocks: [
      selecting('bars', 'region-growth', 'third', 'Growth by region'),
      block('months', 'arr-by-region', 'two-thirds', 'Annual recurring revenue by region'),
      block('bars', 'customers-by-plan', 'medium', 'Customers by plan'),
      block('breakdown', 'revenue-by-region', 'medium', 'Revenue by region'),
      history,
    ],
  },
  {
    id: 'management-2',
    blocks: [
      history,
      block('years', 'revenue-by-year', 'medium', 'Revenue by financial year'),
      block('months', 'new-against-lost', 'medium', 'New against lost monthly revenue'),
    ],
  },
  {
    id: 'finance-3',
    blocks: [
      selecting('bars', 'cost-lines', 'third', 'Costs by line, year on year'),
      block('months', 'costs-by-month', 'two-thirds', 'Costs by month'),
      block('months', 'revenue-against-costs', 'medium', 'Revenue against costs'),
      block('years', 'revenue-by-year', 'medium', 'Revenue by financial year'),
      headlines,
    ],
  },
  {
    id: 'sales-2',
    blocks: [
      block('bars', 'pipeline-by-stage', 'third', 'Open pipeline by stage'),
      selecting('bars', 'pipeline-by-region', 'third', 'Open pipeline by region'),
      block('bars', 'pipeline-by-plan', 'third', 'Open pipeline by plan'),
      block('list', 'open-deals', 'full', 'Largest open deals'),
      history,
    ],
  },
  {
    id: 'sales-3',
    blocks: [
      block('bars', 'win-rate-by-year', 'third', 'Win rate by financial year'),
      block('bars', 'win-rate-by-plan', 'third', 'Win rate by plan'),
      block('bars', 'win-rate-by-source', 'third', 'Win rate by source'),
      block('months', 'won-and-lost', 'full', 'Deals won and lost by month'),
      history,
    ],
  },
  {
    id: 'support-6',
    blocks: [
      selecting('bars', 'tickets-by-topic', 'third', 'Tickets by topic'),
      block('months', 'tickets-by-month', 'two-thirds', 'Support tickets by month'),
      block('months', 'resolution-time', 'medium', 'Time to resolve a ticket'),
      block('months', 'satisfaction', 'medium', 'Customer satisfaction'),
      headlines,
    ],
  },
  {
    id: 'marketing-5',
    blocks: [
      selecting('bars', 'cost-per-lead', 'third', 'Cost per qualified lead'),
      block('list', 'channel-table', 'two-thirds', 'Channels'),
      block('months', 'spend-by-month', 'medium', 'Campaign spend by month'),
      block('months', 'leads-by-month', 'medium', 'Qualified leads by month'),
      headlines,
    ],
  },
];

/** Each shares a source with the screen it follows, so that a block travels between the two. */
export const followUps: Record<string, string[]> = {
  'support-9': ['management-4', 'support-6', 'management-6'],
  'management-4': ['management-6', 'support-9'],
  'management-6': ['management-4', 'finance-3'],
  'management-7': ['management-2', 'sales-2'],
  'management-2': ['management-7', 'finance-3', 'sales-3'],
  'finance-3': ['management-6', 'management-2'],
  'sales-2': ['sales-3', 'management-7'],
  'sales-3': ['sales-2', 'management-2'],
  'support-6': ['support-9', 'management-4'],
  'marketing-5': ['management-6', 'management-4'],
};
