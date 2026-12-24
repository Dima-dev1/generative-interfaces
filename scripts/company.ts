// The fixed facts about Emberly. Everything here is made up.
import type { Company } from '../src/contracts/data.ts';

const cafe = (
  id: string,
  name: string,
  city: string,
  at: [number, number],
  manager: string,
  cupsPerDay: number,
  stockDays: number,
  deliveryDay: number,
) => {
  // Kilos of main blend a day: 18 g a cup, six cups in ten.
  const use = cupsPerDay * 0.6 * 0.018;
  return {
    cafe: {
      id,
      name,
      city,
      at,
      managerId: `manager-${id}`,
      cupsPerDay,
      stockKg: Math.round(use * stockDays),
      targetKg: Math.round(use * 10),
      deliveryDay,
    },
    manager: {
      id: `manager-${id}`,
      name: manager,
      role: `Manager, ${name}`,
      managerId: 'cafes-lead',
    },
  };
};

const cafes = [
  cafe('harbour', 'Harbourside', 'Bristol', [51.45, -2.6], 'Maya Collins', 420, 6, 3),
  cafe('bath', 'Abbey Yard', 'Bath', [51.38, -2.36], 'Owen Price', 310, 7, 4),
  cafe('cardiff', 'Arcade', 'Cardiff', [51.48, -3.18], 'Carys Morgan', 290, 8, 5),
  cafe('exeter', 'Quayside', 'Exeter', [50.72, -3.53], 'Leo Marsh', 240, 9, 6),
  cafe('oxford', 'Covered Market', 'Oxford', [51.75, -1.26], 'Hana Sato', 350, 6, 2),
  cafe('birmingham', 'Canal Side', 'Birmingham', [52.48, -1.9], 'Arjun Mehta', 380, 5, 4),
  cafe('manchester', 'Northern Quarter', 'Manchester', [53.48, -2.23], 'Zoe Adeyemi', 400, 7, 1),
  cafe('york', 'Shambles', 'York', [53.96, -1.08], 'Finn Walsh', 260, 8, 5),
];

const person = (id: string, name: string, role: string, managerId: string | null) => ({
  id,
  name,
  role,
  managerId,
});

export const company: Company = {
  name: 'Emberly',
  today: '2026-11-30',
  cupPrice: 4,
  cup: [
    { id: 'tax', name: 'Tax', pence: 67 },
    { id: 'staff', name: 'Staff', pence: 115 },
    { id: 'rent', name: 'Rent', pence: 55 },
    { id: 'milk', name: 'Milk', pence: 30 },
    { id: 'beans', name: 'Beans', pence: 18 },
    { id: 'packaging', name: 'Cup and lid', pence: 15 },
    { id: 'other', name: 'Other', pence: 55 },
    { id: 'profit', name: 'Profit', pence: 45 },
  ],
  roastery: { name: 'Bristol roastery', at: [51.45, -2.59] },
  warehouse: { name: 'Leeds warehouse', at: [53.8, -1.55] },
  ports: [
    { id: 'santos', name: 'Santos', country: 'Brazil', at: [-23.96, -46.33], seaDays: 19 },
    { id: 'cartagena', name: 'Cartagena', country: 'Colombia', at: [10.39, -75.51], seaDays: 16 },
    { id: 'callao', name: 'Callao', country: 'Peru', at: [-12.05, -77.15], seaDays: 24 },
    { id: 'djibouti', name: 'Djibouti', country: 'Djibouti', at: [11.6, 43.15], seaDays: 18 },
  ],
  farms: [
    {
      id: 'boa-vista',
      name: 'Boa Vista',
      country: 'Brazil',
      at: [-21.55, -45.43],
      portId: 'santos',
      pricePerKg: 5.9,
    },
    {
      id: 'la-palma',
      name: 'La Palma',
      country: 'Colombia',
      at: [2.93, -75.28],
      portId: 'cartagena',
      pricePerKg: 7.4,
    },
    {
      id: 'alto-mayo',
      name: 'Alto Mayo',
      country: 'Peru',
      at: [-6.03, -76.97],
      portId: 'callao',
      pricePerKg: 6.6,
    },
    {
      id: 'gedeo',
      name: 'Gedeo Hills',
      country: 'Ethiopia',
      at: [6.16, 38.2],
      portId: 'djibouti',
      pricePerKg: 9.2,
    },
  ],
  // The first product is the main blend, the one the stock model follows.
  products: [
    { id: 'hearth', name: 'Hearth', blend: { 'boa-vista': 0.7, 'la-palma': 0.3 }, share: 0.6 },
    {
      id: 'kindling',
      name: 'Kindling',
      blend: { 'boa-vista': 0.4, 'alto-mayo': 0.6 },
      share: 0.15,
    },
    { id: 'lantern', name: 'Lantern', blend: { 'la-palma': 1 }, share: 0.15 },
    { id: 'wick', name: 'Wick', blend: { gedeo: 1 }, share: 0.1 },
  ],
  cafes: cafes.map((c) => c.cafe),
  people: [
    person('founder', 'Nell Harker', 'Founder', null),
    person('money-lead', 'Priya Nair', 'Head of money', 'founder'),
    person('coffee-lead', 'Tom Avery', 'Head of coffee', 'founder'),
    person('cafes-lead', 'Ruth Okafor', 'Head of cafés', 'founder'),
    person('buyer', 'Inés Duarte', 'Bean buyer', 'coffee-lead'),
    person('roaster', 'Sam Keane', 'Head roaster', 'coffee-lead'),
    person('warehouse-lead', 'Imran Shah', 'Warehouse lead, Leeds', 'coffee-lead'),
    person('technician', 'Jo Bright', 'Machine technician', 'cafes-lead'),
    ...cafes.map((c) => c.manager),
  ],
  shipments: [-12, 2, 16, 30, 44, 58, 72, 86, 100, 114, 128, 142].map((departs, i) => ({
    id: `santos-${i + 1}`,
    ship: ['Marigold', 'Tern', 'Sable'][i % 3],
    farmId: 'boa-vista',
    departs,
    arrives: departs + 19,
    kg: 510,
  })),
  stock: {
    greenKg: { 'boa-vista': 520, 'la-palma': 420, 'alto-mayo': 180, gedeo: 140 },
    warehouseKg: 330,
    otherKgPerDay: 14,
  },
  events: [
    { id: 'frost', date: '2023-07-18', title: 'Frost in Brazil raises the price of beans' },
    { id: 'york', date: '2024-03-02', title: 'The York café opens' },
    { id: 'roaster', date: '2024-10-14', title: 'A bigger roasting drum arrives in Bristol' },
    { id: 'flood', date: '2025-11-09', title: 'Water gets into the Leeds warehouse' },
    { id: 'bags', date: '2026-04-20', title: 'Bags of beans go on sale online' },
  ],
};
