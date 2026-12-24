import { fall } from '../diagrams/domino.ts';
import type { DiagramName, Fact, Scene, SceneItem, SceneLink } from '../contracts/scene.ts';
import * as d from './facts.ts';
import { places } from './home.ts';
import { ASKED, type SceneId } from './questions.ts';

const { company, item, money, percent } = d;

interface Draft {
  diagram: DiagramName;
  /** `{0}` is the number that matters; later values are names. */
  say: [string, ...(string | number)[]];
  items: SceneItem[];
  /** Ids in order, joined one to the next; or explicit links. */
  links?: SceneLink[] | 'line';
  lit?: string[];
  facts?: Fact[];
  next: SceneId[];
  closedDays?: number;
}

const fact = (value: string | number, label: string): Fact => ({ value: String(value), label });
const tree = (boss: string, ids: string[]) => ({
  items: [boss, ...ids].map(d.personItem),
  links: ids.map((id) => ({ from: `person:${boss}`, to: `person:${id}` })),
});

/** The head, their leads and the decider's own people; the way to the decider is lit. */
const organisation = (decider: string) => {
  const head = company.people.find((p) => p.managerId === null)!;
  const shown = company.people.filter(
    (p) => p === head || p.managerId === head.id || p.managerId === decider,
  );
  return {
    items: shown.map((p) => d.personItem(p.id)),
    links: shown
      .filter((p) => p !== head)
      .map((p) => ({
        from: `person:${p.managerId}`,
        to: `person:${p.id}`,
        state: p.id === decider ? ('lit' as const) : undefined,
      })),
  };
};

const santos = d.port('santos');
const countries = new Set(company.farms.map((f) => f.country)).size;

/** Farm to café, with one number under each step. */
const chain = (gap = false): SceneItem[] =>
  [
    item(`farm:${company.farms[0].id}`, company.farms[0].name, company.farms[0].country),
    item('port:santos', santos.name, `${santos.seaDays} days by sea`),
    item(`ship:${d.nextShip.id}`, d.nextShip.ship, `in ${d.nextShip.arrives} days`),
    item('roastery', 'Roastery', `${d.roastedTonnes.toFixed(0)} tonnes a year`),
    item('warehouse', 'Warehouse', `${d.warehouseDays} days of stock`),
    item('cafe:all', 'Cafés', `${company.cafes.length} of them`),
  ].map((it, i) => (gap && i > 2 ? { ...it, state: 'problem' as const } : it));

const cup = (lit: string[], change: Record<string, number> = {}) => ({
  diagram: 'cup' as const,
  items: company.cup.map((p) => item(`cup:${p.id}`, p.name, `${change[p.id] ?? p.pence}p`)),
  lit: lit.map((id) => `cup:${id}`),
});

const cafes = (caption: (c: (typeof company.cafes)[number]) => string, lit: string) => ({
  items: company.cafes.map((c) => d.cafeItem(c, caption(c))),
  lit: [`cafe:${lit}`],
});

const years = [
  item('year:before', 'The year before', money(d.totalBefore)),
  item('year:last', 'Last year', money(d.total)),
];
const farms = (lit: string, caption = (f: (typeof company.farms)[number]) => f.country) => ({
  diagram: 'globe' as const,
  items: places.map((p) => {
    const farm = company.farms.find((f) => `farm:${f.id}` === p.id);
    return farm ? { ...p, caption: caption(farm) } : p;
  }),
  lit: [lit],
});

const choices: SceneItem[] = [
  item('stop', 'Delivery from Brazil stops'),
  item('wait', 'Wait', `first café out on day ${d.closed.firstCafeDay}`),
  item('colombian', 'Use Colombian beans', `+${money(d.substitute.extraPerWeek)} per week`),
  item('fewer', 'Sell fewer blends', 'beans last longer'),
];

const DRAFTS: Record<SceneId, () => Draft> = {
  from: () => ({
    ...farms(`farm:${company.farms[0].id}`),
    say: ['Our coffee comes from {0} farms in {1} countries.', company.farms.length, countries],
    next: ['top-farm', 'far-farm', 'journey'],
  }),
  roast: () => ({
    diagram: 'chain',
    say: ['We roast {0} tonnes of beans a year in Bristol.', d.roastedTonnes.toFixed(0)],
    items: chain(),
    links: 'line',
    lit: ['roastery'],
    next: ['roaster', 'bag'],
  }),
  price: () => ({
    ...cup(['staff']),
    say: ['The biggest part of a £4 cup is staff, at {0}.', asPounds(d.pence('staff'))],
    facts: [fact(`${d.pence('beans')}p`, 'beans'), fact(`${d.pence('profit')}p`, 'profit')],
    next: ['milk', 'money'],
  }),
  journey: () => ({
    diagram: 'chain',
    say: ['Beans from Brazil spend {0} days at sea.', santos.seaDays],
    items: chain(),
    links: 'line',
    lit: ['port:santos'],
    next: ['late-ship', 'order'],
  }),
  'top-farm': () => ({
    ...farms(`farm:${d.topFarm.id}`),
    say: ['{0} of our beans come from {1}.', percent(d.farmShare(d.topFarm.id), 1), d.topFarm.name],
    next: ['far-farm', 'rain'],
  }),
  'far-farm': () => ({
    ...farms(`farm:${d.farFarm.id}`),
    say: [
      '{1} is furthest, {0} km from our roastery.',
      (Math.round(d.distance(d.farFarm.at) / 100) * 100).toLocaleString('en-GB'),
      d.farFarm.name,
    ],
    next: ['journey', 'top-farm'],
  }),
  'top-coffee': () => ({
    diagram: 'compare',
    say: ['{1} is in {0} of the cups we pour.', percent(d.topProduct.share, 1), d.topProduct.name],
    items: company.products.map((p) => item(`product:${p.id}`, p.name, percent(p.share, 1))),
    lit: [`product:${d.topProduct.id}`],
    next: ['top-cafe', 'hot'],
  }),
  port: () => ({
    ...farms('port:santos'),
    items: places.map((p) => (p.id === 'port:santos' ? { ...p, state: 'problem' } : p)),
    say: ['Santos is closed. In {0} days our first café runs out.', d.closed.firstCafeDay!],
    facts: [
      fact(d.closed.shipsWaiting, 'ships waiting'),
      fact(d.closed.weeksInBristol.toFixed(0), 'weeks of beans in Bristol'),
    ],
    closedDays: d.CLOSED_DAYS,
    next: ['port-gap', 'port-choice'],
  }),
  'port-gap': () => ({
    diagram: 'chain',
    say: ['The roastery runs short of Brazilian beans on day {0}.', d.closed.beansOutDay!],
    items: chain(true),
    links: 'line',
    lit: ['roastery'],
    closedDays: d.CLOSED_DAYS,
    next: ['port-fall', 'port-choice'],
  }),
  'port-fall': () => ({
    diagram: 'domino',
    ...fall(company, d.CLOSED_DAYS),
    links: 'line',
    closedDays: d.CLOSED_DAYS,
    next: ['port-choice', 'struggling'],
  }),
  'port-choice': () => ({
    diagram: 'flow',
    say: [
      'Colombian beans keep every café open for {0} more a week.',
      money(d.substitute.extraPerWeek),
    ],
    items: choices,
    links: choices.slice(1).map((c) => ({
      from: 'stop',
      to: c.id,
      state: c.id === 'colombian' ? 'lit' : undefined,
    })),
    lit: ['colombian'],
    closedDays: d.CLOSED_DAYS,
    next: ['port-yes', 'first'],
  }),
  'port-yes': () => ({
    diagram: 'people',
    say: [`{1}, our {2}, has to say yes.`, '', d.decider.name, d.decider.role.toLowerCase()],
    ...organisation(d.decider.id),
    lit: [`person:${d.decider.id}`],
    next: ['supplier', 'risk'],
  }),
  rain: () => ({
    ...farms(`farm:${company.farms[0].id}`),
    say: ['A dry year in Brazil would touch {0} of our beans.', percent(d.brazilShare, 1)],
    next: ['port', 'risk'],
  }),
  'late-ship': () => ({
    diagram: 'timeline',
    say: [
      'The next ship would land in {0} days instead of {1}.',
      d.nextShip.arrives + 10,
      d.nextShip.arrives,
    ],
    items: [
      item('today', 'Today'),
      item(`ship:${d.nextShip.id}`, d.nextShip.ship, `day ${d.nextShip.arrives}`),
      item('ship:late', `${d.nextShip.ship}, late`, `day ${d.nextShip.arrives + 10}`),
    ],
    links: 'line',
    lit: ['ship:late'],
    facts: [fact(d.closed.weeksInBristol.toFixed(0), 'weeks of beans in Bristol')],
    next: ['port', 'today'],
  }),
  milk: () => ({
    ...cup(['milk', 'profit'], {
      milk: d.pence('milk') * 2,
      profit: d.pence('profit') - d.pence('milk'),
    }),
    say: ['Profit on a cup would fall to {0}.', `${d.pence('profit') - d.pence('milk')}p`],
    next: ['price', 'lose'],
  }),
  roaster: () => ({
    diagram: 'domino',
    say: ['The warehouse holds {0} days of roasted beans.', d.warehouseDays],
    items: chain().slice(3),
    links: 'line',
    lit: ['warehouse'],
    next: ['machine', 'leeds'],
  }),
  leeds: () => ({
    diagram: 'domino',
    say: ['The first café would run out after {0} days.', d.shelfDays],
    items: chain().slice(3),
    links: 'line',
    lit: ['cafe:all'],
    next: ['roaster', 'delivery'],
  }),
  struggling: () => ({
    diagram: 'compare',
    ...cafes((c) => `${c.cupsPerDay} cups a day`, d.struggling.id),
    say: ['{1} sold {0} fewer cups in the last eight weeks.', d.drop, d.struggling.name],
    next: ['top-cafe', 'lose'],
  }),
  hot: () => ({
    diagram: 'heatmap',
    say: ['On our hottest days {0} of drinks are cold.', percent(d.hotShare, 1)],
    items: [
      item('product:cold', 'Cold drinks', percent(d.hotShare, 1)),
      item('product:hot', 'Hot drinks', percent(1 - d.hotShare, 1)),
    ],
    lit: ['product:cold'],
    next: ['busy', 'top-coffee'],
  }),
  busy: () => ({
    diagram: 'heatmap',
    say: [
      '{1} is our busiest day, with {0} cups.',
      d.busiest.cups.toLocaleString('en-GB'),
      d.busiest.label,
    ],
    items: d.week.map((w) => item(`day:${w.label}`, w.label, w.cups.toLocaleString('en-GB'))),
    lit: [`day:${d.busiest.label}`],
    next: ['hot', 'top-cafe'],
  }),
  lose: () => ({
    diagram: 'river',
    say: ['Lost beans cost us about {0} last year.', money(d.lostMoney)],
    items: [
      item('bought', 'Bought'),
      item('roastery', 'Roastery'),
      item('lost', 'Lost', `${d.lostKg.toLocaleString('en-GB')} kg`),
    ],
    links: 'line',
    lit: ['lost'],
    next: ['price', 'struggling'],
  }),
  'another-leeds': () => ({
    diagram: 'compare',
    say: [
      'Our Leeds cafés pour {0} cups a day; the average café pours {1}.',
      d.average(d.leeds),
      d.average(company.cafes),
    ],
    items: d.leeds.map((c) => d.cafeItem(c, `${c.cupsPerDay} cups a day`)),
    next: ['top-cafe', 'growing'],
  }),
  'top-cafe': () => ({
    diagram: 'compare',
    ...cafes((c) => `${c.cupsPerDay} cups a day`, d.topCafe.id),
    say: [
      '{1} sold the most: {0} cups in a year.',
      d.cafeYear(d.topCafe.id).toLocaleString('en-GB'),
      d.topCafe.name,
    ],
    next: ['struggling', 'busy'],
  }),
  machine: () => ({
    diagram: 'people',
    say: [`Ask {1}, our {2}.`, '', d.technician.name, d.technician.role.toLowerCase()],
    ...tree(d.technician.managerId!, [d.technician.id]),
    lit: [`person:${d.technician.id}`],
    next: ['delivery', 'supplier'],
  }),
  supplier: () => ({
    diagram: 'people',
    say: [`{1}, our {2}, decides.`, '', d.decider.name, d.decider.role.toLowerCase()],
    ...tree(d.decider.id, [d.buyer.id]),
    lit: [`person:${d.decider.id}`],
    next: ['order', 'risk'],
  }),
  order: () => ({
    diagram: 'chain',
    say: ['After an order, beans from Brazil are {0} days at sea.', santos.seaDays],
    items: chain(),
    links: 'line',
    lit: [`ship:${d.nextShip.id}`],
    next: ['journey', 'bag'],
  }),
  delivery: () => ({
    diagram: 'flow',
    say: [
      'Tell {1}: a café can hold out for at least {0} days.',
      d.shelfDays,
      d.warehouseLead.name,
    ],
    items: [
      item('failed', 'A delivery fails'),
      d.personItem(d.warehouseLead.id),
      item('warehouse', 'Send it again', 'from Leeds'),
    ],
    links: 'line',
    lit: [`person:${d.warehouseLead.id}`],
    next: ['leeds', 'today'],
  }),
  today: () => ({
    diagram: 'timeline',
    say: ['The next ship, {1}, lands in {0} days.', d.nextShip.arrives, d.nextShip.ship],
    items: [
      item('today', 'Today'),
      item(`ship:${d.nextShip.id}`, d.nextShip.ship, `day ${d.nextShip.arrives}`),
    ],
    links: 'line',
    lit: [`ship:${d.nextShip.id}`],
    next: ['late-ship', 'struggling'],
  }),
  bag: () => ({
    diagram: 'chain',
    say: ['A bag passes through {0} steps from the farm to your café.', chain().length],
    items: chain(),
    links: 'line',
    lit: ['cafe:all'],
    next: ['journey', 'delivery'],
  }),
  growing: () => ({
    diagram: 'compare',
    say: [
      'We sold {0} last year, against {1} the year before.',
      money(d.total),
      money(d.totalBefore),
    ],
    items: years,
    lit: ['year:last'],
    next: ['changed', 'money'],
  }),
  risk: () => ({
    diagram: 'points',
    say: ['{0} of our beans come from one country, Brazil.', percent(d.brazilShare, 1)],
    items: [
      item('one-country', 'One country', 'Brazil'),
      item('one-port', 'One port', santos.name),
      item('stock', 'Few weeks of stock', `${d.closed.weeksInBristol.toFixed(0)} weeks`),
    ],
    lit: ['one-country'],
    next: ['port', 'first'],
  }),
  changed: () => ({
    diagram: 'timeline',
    say: ['Sales moved from {1} to {0} in a year.', money(d.total), money(d.totalBefore)],
    items: company.events.slice(-3).map((e) => item(`event:${e.id}`, e.title, e.date.slice(0, 4))),
    links: 'line',
    facts: [fact(d.drop, `fewer cups at ${d.struggling.name}`)],
    next: ['growing', 'struggling'],
  }),
  first: () => ({
    diagram: 'points',
    say: [
      'Line up Colombian beans: {0} a week if Santos closes.',
      money(d.substitute.extraPerWeek),
    ],
    items: [
      item('cup:beans', 'Line up Colombian beans'),
      item(`cafe:${d.struggling.id}`, `Visit ${d.struggling.name}`, `${d.drop} fewer cups`),
      item('warehouse', 'Keep more stock'),
    ],
    lit: ['cup:beans'],
    next: ['risk', 'port-yes'],
  }),
  money: () => ({
    diagram: 'river',
    say: ['Cafés bring in {0} of our sales.', percent(d.channels[0].value, d.total)],
    items: d.channels.map((c) => item(c.id, c.label, money(c.value))),
    lit: ['cafes'],
    next: ['growing', 'price'],
  }),
};

/** Pence of a cup as pounds, as on a price list. */
function asPounds(value: number): string {
  return `£${(value / 100).toFixed(2)}`;
}

export function sceneFor(id: string): Scene | null {
  if (!Object.hasOwn(DRAFTS, id)) return null;
  const draft = DRAFTS[id as SceneId]();
  const [template, ...values] = draft.say;
  const ids = draft.items.map((i) => i.id);
  const lit = draft.lit ?? [];
  return {
    id,
    question: ASKED[id as SceneId],
    diagram: draft.diagram,
    lit,
    sentence: {
      template,
      slots: Object.fromEntries(
        values.map((v, i) => [String(i), { text: String(v), number: i === 0 }]),
      ),
    },
    facts: draft.facts ?? [],
    followUps: draft.next.map((to) => ({ label: ASKED[to], to })),
    source: 'Prepared answer',
    data: {
      items: draft.items.map((i) => (lit.includes(i.id) && !i.state ? { ...i, state: 'lit' } : i)),
      links:
        draft.links === 'line'
          ? ids.slice(1).map((to, i) => ({ from: ids[i], to }))
          : (draft.links ?? []),
      closedDays: draft.closedDays,
    },
  };
}
