/** Days are counted from "today": 0 is today, negative is past. Money is GBP. */
export type LatLon = [number, number];

export interface Place {
  name: string;
  at: LatLon;
}

export interface Port {
  id: string;
  name: string;
  country: string;
  at: LatLon;
  /** Days by sea to Bristol. */
  seaDays: number;
}

export interface Farm {
  id: string;
  name: string;
  country: string;
  at: LatLon;
  portId: string;
  pricePerKg: number;
}

export interface Product {
  id: string;
  name: string;
  /** Share of each farm in the beans; the shares add up to 1. */
  blend: Record<string, number>;
  /** Share of all cups made with this coffee. */
  share: number;
}

export interface Cafe {
  id: string;
  name: string;
  city: string;
  at: LatLon;
  managerId: string;
  cupsPerDay: number;
  /** Roasted main blend on the shelf today. */
  stockKg: number;
  /** A delivery fills the shelf up to this. */
  targetKg: number;
  /** Days from today to the next delivery, then weekly. */
  deliveryDay: number;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  /** Null only for the head. */
  managerId: string | null;
}

export interface Shipment {
  id: string;
  ship: string;
  farmId: string;
  departs: number;
  arrives: number;
  kg: number;
  lateDays?: number;
}

export interface Stock {
  /** Green beans at the Bristol roastery, by farm id. */
  greenKg: Record<string, number>;
  /** Roasted main blend at the Leeds warehouse. */
  warehouseKg: number;
  /** Main blend leaving the warehouse for shops and bag orders, per day. */
  otherKgPerDay: number;
}

export interface Month {
  /** YYYY-MM. Financial years run December to November. */
  month: string;
  cafeSales: number;
  bagSales: number;
  wholesaleSales: number;
  costs: number;
  boughtKg: number;
  roastedKg: number;
  lostKg: number;
}

export interface DailySales {
  /** First day, YYYY-MM-DD; one entry per day after it. */
  from: string;
  cupsByCafe: Record<string, number[]>;
  /** Share of the day's drinks sold cold. */
  coldShare: number[];
}

export interface CupPart {
  id: string;
  name: string;
  pence: number;
}

export interface CompanyEvent {
  id: string;
  date: string;
  title: string;
}

export interface Company {
  name: string;
  today: string;
  cupPrice: number;
  cup: CupPart[];
  roastery: Place;
  /** The first one sends beans to the cafés. */
  warehouses: Place[];
  founded: number;
  /** People working at Emberly. */
  staff: number;
  shopsAndOffices: number;
  ports: Port[];
  farms: Farm[];
  products: Product[];
  cafes: Cafe[];
  people: Person[];
  shipments: Shipment[];
  stock: Stock;
  events: CompanyEvent[];
}
