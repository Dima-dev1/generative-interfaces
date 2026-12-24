// The data contract. Money is whole GBP; a month is 'YYYY-MM'.

export type Month = `${number}-${number}`;

export const PLANS = ['team', 'business', 'enterprise'] as const;
export const REGIONS = ['uk-ie', 'dach', 'nordics', 'na'] as const;
export const DEPARTMENTS = ['support', 'sales', 'marketing', 'research', 'administration'] as const;
export const DEAL_STAGES = ['qualified', 'proposal', 'negotiation', 'won', 'lost'] as const;
export const DEAL_SOURCES = ['inbound', 'outbound', 'partner', 'event'] as const;
export const TOPICS = ['alerts', 'integrations', 'performance', 'billing', 'access'] as const;
export const PRIORITIES = ['urgent', 'high', 'normal', 'low'] as const;
export const CHANNELS = ['search', 'events', 'content', 'partners', 'social'] as const;

export type Plan = (typeof PLANS)[number];
export type Region = (typeof REGIONS)[number];
export type Department = (typeof DEPARTMENTS)[number];
export type DealStage = (typeof DEAL_STAGES)[number];
export type DealSource = (typeof DEAL_SOURCES)[number];
export type Topic = (typeof TOPICS)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Channel = (typeof CHANNELS)[number];

/** closing = opening + added + expansion - contraction - churned. */
export interface MrrRow {
  month: Month;
  plan: Plan;
  region: Region;
  opening: number;
  added: number;
  expansion: number;
  contraction: number;
  churned: number;
  closing: number;
  /** One-off services revenue recognised this month. */
  services: number;
}

/** closing = opening + added - lost. */
export interface CustomerRow {
  month: Month;
  plan: Plan;
  region: Region;
  opening: number;
  added: number;
  lost: number;
  closing: number;
}

/** A customer at the end of the last month. */
export interface Customer {
  id: string;
  name: string;
  plan: Plan;
  region: Region;
  mrr: number;
  since: Month;
  /** 'YYYY-MM-DD'. */
  renewalDate: string;
  health: {
    /** Change in usage over three months, -1..1. */
    usageTrend: number;
    openTickets: number;
    satisfaction: number;
    status: 'good' | 'watch' | 'at-risk';
  };
}

export interface Deal {
  id: string;
  company: string;
  stage: DealStage;
  /** Monthly recurring value; a won deal adds exactly this to MRR. */
  mrr: number;
  owner: string;
  region: Region;
  plan: Plan;
  source: DealSource;
  /** 'YYYY-MM-DD'. */
  created: string;
  /** 'YYYY-MM-DD' for won and lost deals, otherwise null. */
  closed: string | null;
}

/** Totals per line, payroll included. */
export interface CostRow {
  month: Month;
  hosting: number;
  support: number;
  sales: number;
  marketing: number;
  research: number;
  administration: number;
}

export interface HeadcountRow {
  month: Month;
  department: Department;
  headcount: number;
  costPerHead: number;
}

/** closing = opening + moneyIn - moneyOut; receivables + billed - collected; moneyIn = collected. */
export interface CashRow {
  month: Month;
  opening: number;
  moneyIn: number;
  moneyOut: number;
  closing: number;
  receivablesOpening: number;
  billed: number;
  collected: number;
  receivablesClosing: number;
}

/** backlog = previous backlog + opened - resolved. */
export interface SupportRow {
  month: Month;
  topic: Topic;
  priority: Priority;
  opened: number;
  resolved: number;
  backlog: number;
  firstReplyHours: number;
  resolutionHours: number;
  /** 1..5. */
  satisfaction: number;
}

export interface CampaignRow {
  month: Month;
  campaign: string;
  channel: Channel;
  spend: number;
  leads: number;
  qualifiedLeads: number;
  wonCustomers: number;
}

export interface ProductRow {
  month: Month;
  activeAccounts: number;
  monitoredHosts: number;
  /** Percent, e.g. 99.95. */
  uptime: number;
  incidents: number;
}

export interface StoryEvent {
  id: 'nordics' | 'price-change' | 'outage' | 'hiring-slowdown' | 'lost-customer';
  month: Month;
  title: string;
}

/** A customer who left, with the monthly revenue that went with them. */
export interface LostCustomer {
  month: Month;
  name: string;
  plan: Plan;
  region: Region;
  mrr: number;
}

export interface Dataset {
  mrr: MrrRow[];
  customerCounts: CustomerRow[];
  customers: Customer[];
  lostCustomers: LostCustomer[];
  deals: Deal[];
  costs: CostRow[];
  headcount: HeadcountRow[];
  cash: CashRow[];
  support: SupportRow[];
  campaigns: CampaignRow[];
  product: ProductRow[];
  events: StoryEvent[];
}
