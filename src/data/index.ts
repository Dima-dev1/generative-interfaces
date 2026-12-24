// The committed data set. Server only: the browser must never receive it.
import type { Company, DailySales, Month } from '../contracts/data.ts';
import company from './generated/company.json';
import daily from './generated/daily.json';
import months from './generated/months.json';

export const dataset = {
  company: company as unknown as Company,
  months: months as Month[],
  daily: daily as DailySales,
};
