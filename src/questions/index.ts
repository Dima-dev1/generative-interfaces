// The questions people will ask of the dashboard, with the data each one needs.
import type { Dataset } from '../data/types.ts';

export const QUESTION_DEPARTMENTS = [
  'Management',
  'Finance',
  'Sales',
  'Support',
  'Marketing',
] as const;

export const COMPARISONS = [
  'previous-month',
  'same-month-last-year',
  'last-12-months',
  'year-on-year',
  'financial-years',
  'latest-month',
] as const;

export type QuestionDepartment = (typeof QUESTION_DEPARTMENTS)[number];
export type Comparison = (typeof COMPARISONS)[number];

export type DataNeed = {
  [K in keyof Dataset]: { dataset: K; fields: (keyof Dataset[K][number])[] };
}[keyof Dataset];

export interface Question {
  id: string;
  department: QuestionDepartment;
  text: string;
  needs: DataNeed[];
  comparison: Comparison;
}

function need<K extends keyof Dataset>(dataset: K, ...fields: (keyof Dataset[K][number])[]) {
  return { dataset, fields } as DataNeed;
}

type Entry = [text: string, comparison: Comparison, ...needs: DataNeed[]];

const list: Record<QuestionDepartment, Entry[]> = {
  Management: [
    ['How much annual recurring revenue do we have?', 'previous-month', need('mrr', 'closing')],
    [
      'How fast is recurring revenue growing?',
      'financial-years',
      need('mrr', 'opening', 'closing'),
    ],
    [
      'Are we getting closer to break-even?',
      'last-12-months',
      need('mrr', 'closing', 'services'),
      need('costs', 'hosting', 'support', 'sales', 'marketing', 'research', 'administration'),
    ],
    [
      'Do we keep the revenue of existing customers?',
      'year-on-year',
      need('mrr', 'opening', 'expansion', 'contraction', 'churned'),
    ],
    ['How many customers do we have?', 'same-month-last-year', need('customerCounts', 'closing')],
    [
      'How long will the cash last?',
      'previous-month',
      need('cash', 'closing', 'moneyIn', 'moneyOut'),
    ],
    [
      'Which regions drive growth?',
      'year-on-year',
      need('mrr', 'region', 'added', 'expansion', 'closing'),
    ],
    [
      'Which large customers need attention now?',
      'latest-month',
      need('customers', 'name', 'mrr', 'renewalDate', 'health'),
    ],
  ],
  Finance: [
    [
      'What was revenue, split into subscriptions and services?',
      'same-month-last-year',
      need('mrr', 'closing', 'services'),
    ],
    [
      'What is the gross margin?',
      'financial-years',
      need('mrr', 'closing', 'services'),
      need('costs', 'hosting', 'support'),
    ],
    [
      'Where does the money go?',
      'year-on-year',
      need('costs', 'hosting', 'support', 'sales', 'marketing', 'research', 'administration'),
    ],
    [
      'How does payroll develop by department?',
      'last-12-months',
      need('headcount', 'department', 'headcount', 'costPerHead'),
    ],
    ['How much cash came in and went out?', 'previous-month', need('cash', 'moneyIn', 'moneyOut')],
    [
      'How much are customers still to pay us?',
      'same-month-last-year',
      need('cash', 'receivablesClosing'),
    ],
    ['Do we collect what we bill?', 'last-12-months', need('cash', 'billed', 'collected')],
    [
      'What does it cost to win a customer?',
      'financial-years',
      need('costs', 'sales', 'marketing'),
      need('customerCounts', 'added'),
    ],
  ],
  Sales: [
    ['How much new recurring revenue did we win?', 'previous-month', need('mrr', 'added')],
    ['What is in the pipeline, by stage?', 'latest-month', need('deals', 'stage', 'mrr')],
    ['What is our win rate?', 'financial-years', need('deals', 'stage', 'closed')],
    [
      'How long does a sale take on each plan?',
      'year-on-year',
      need('deals', 'plan', 'created', 'closed'),
    ],
    [
      'Who is closing the most?',
      'last-12-months',
      need('deals', 'owner', 'stage', 'mrr', 'closed'),
    ],
    [
      'Which sources bring won deals?',
      'year-on-year',
      need('deals', 'source', 'stage', 'mrr', 'closed'),
    ],
    [
      'How large is a typical new deal?',
      'same-month-last-year',
      need('deals', 'plan', 'mrr', 'stage', 'closed'),
    ],
    [
      'How much do existing customers expand or shrink?',
      'last-12-months',
      need('mrr', 'plan', 'expansion', 'contraction'),
    ],
  ],
  Support: [
    [
      'How many tickets were opened and resolved?',
      'previous-month',
      need('support', 'opened', 'resolved'),
    ],
    ['Is the backlog growing?', 'last-12-months', need('support', 'backlog')],
    [
      'How quickly do we first reply, by priority?',
      'same-month-last-year',
      need('support', 'priority', 'firstReplyHours'),
    ],
    [
      'How long does it take to resolve a ticket?',
      'year-on-year',
      need('support', 'priority', 'resolutionHours'),
    ],
    ['How satisfied are customers?', 'financial-years', need('support', 'satisfaction')],
    ['Which topics cause the most tickets?', 'last-12-months', need('support', 'topic', 'opened')],
    ['Was the service up?', 'financial-years', need('product', 'uptime', 'incidents')],
    ['Which customers are at risk?', 'latest-month', need('customers', 'name', 'health')],
    [
      'Why did more customers leave in spring 2025?',
      'financial-years',
      need('customerCounts', 'opening', 'lost'),
      need('lostCustomers', 'name', 'mrr'),
      need('product', 'uptime', 'incidents'),
      need('support', 'opened', 'satisfaction'),
    ],
  ],
  Marketing: [
    ['How much did we spend on campaigns?', 'previous-month', need('campaigns', 'spend')],
    ['How many leads did we get?', 'same-month-last-year', need('campaigns', 'leads')],
    ['How many leads qualify?', 'last-12-months', need('campaigns', 'leads', 'qualifiedLeads')],
    ['Which channels win customers?', 'year-on-year', need('campaigns', 'channel', 'wonCustomers')],
    [
      'What does a qualified lead cost by channel?',
      'last-12-months',
      need('campaigns', 'channel', 'spend', 'qualifiedLeads'),
    ],
    [
      'Which campaigns performed best?',
      'latest-month',
      need('campaigns', 'campaign', 'wonCustomers'),
    ],
    [
      'What share of new customers comes from campaigns?',
      'financial-years',
      need('campaigns', 'wonCustomers'),
      need('customerCounts', 'added'),
    ],
    [
      'How is marketing cost split between campaigns and people?',
      'year-on-year',
      need('campaigns', 'spend'),
      need('costs', 'marketing'),
      need('headcount', 'department', 'headcount', 'costPerHead'),
    ],
  ],
};

export const questions: Question[] = QUESTION_DEPARTMENTS.flatMap((department) =>
  list[department].map(([text, comparison, ...needs], index) => ({
    id: `${department.toLowerCase()}-${index + 1}`,
    department,
    text,
    needs,
    comparison,
  })),
);

/** The content of docs/questions.md. */
export function questionsMarkdown() {
  const sections = QUESTION_DEPARTMENTS.map((department) => {
    const lines = questions
      .filter((q) => q.department === department)
      .map((q) => {
        const needs = q.needs.map((n) => `${n.dataset} (${n.fields.join(', ')})`).join('; ');
        return `- \`${q.id}\` ${q.text} Needs: ${needs}. Compare: ${q.comparison}.`;
      });
    return `## ${department}\n\n${lines.join('\n')}\n`;
  });
  return `# Questions\n\nGenerated from \`src/questions/index.ts\`; a test keeps them equal.\n\n${sections.join('\n')}`;
}
