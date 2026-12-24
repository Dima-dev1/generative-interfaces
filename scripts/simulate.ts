// Four years of months and one year of days, from a fixed seed.
import type { DailySales, Month } from '../src/contracts/data.ts';
import { company } from './company.ts';
import { createRandom } from './random.ts';

const DAY = 86_400_000;

export function simulate() {
  const random = createRandom(2026);
  const start = Date.UTC(2025, 11, 1);
  const length = (Date.parse(company.today) - start) / DAY + 1;

  const daily: DailySales = { from: '2025-12-01', cupsByCafe: {} };
  for (const cafe of company.cafes) {
    daily.cupsByCafe[cafe.id] = Array.from({ length }, (_, i) => {
      const weekend = [0, 6].includes(new Date(start + i * DAY).getUTCDay());
      return Math.round(cafe.cupsPerDay * (weekend ? 1.2 : 0.92) * random.between(0.88, 1.12));
    });
  }

  const greenNow = Object.values(company.stock.greenKg).reduce((a, b) => a + b, 0);
  const cupsADay = company.cafes.reduce((sum, c) => sum + c.cupsPerDay, 0);
  let stock = 0;
  const months: Month[] = Array.from({ length: 48 }, (_, i) => {
    const first = new Date(Date.UTC(2022, 11 + i, 1));
    const offset = (first.getTime() - start) / DAY;
    const days = new Date(Date.UTC(2022, 12 + i, 0)).getUTCDate();
    const growth = 0.7 + (0.3 * i) / 47;
    const winter = first.getUTCMonth() === 11 ? 1.12 : 1;
    // The last twelve months are the sum of the daily sales.
    const cups =
      offset >= 0
        ? Object.values(daily.cupsByCafe)
            .flatMap((list) => list.slice(offset, offset + days))
            .reduce((a, b) => a + b, 0)
        : Math.round(cupsADay * days * growth * winter * random.between(0.96, 1.04));
    const cafeSales = cups * company.cupPrice;
    const bagSales = Math.round(cafeSales * (i < 40 ? 0.05 : 0.11) * random.between(0.9, 1.1));
    const wholesaleSales = Math.round(cafeSales * 0.18 * random.between(0.9, 1.1));
    const sales = cafeSales + bagSales + wholesaleSales;
    const roastedKg = Math.round(((cups * 0.018) / 0.84) * 1.25);
    const lostKg = Math.round(roastedKg * random.between(0.008, 0.014));
    const closing = i === 47 ? greenNow : Math.round(greenNow * random.between(0.85, 1.35));
    const boughtKg = roastedKg + lostKg + closing - stock;
    stock = closing;
    return {
      month: first.toISOString().slice(0, 7),
      cafeSales,
      bagSales,
      wholesaleSales,
      costs: Math.round(sales * random.between(0.86, 0.92)),
      boughtKg,
      roastedKg,
      lostKg,
    };
  });

  return { company, months, daily };
}

export function serialize(data: ReturnType<typeof simulate>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(data).map(([name, value]) => [`${name}.json`, `${JSON.stringify(value)}\n`]),
  );
}
