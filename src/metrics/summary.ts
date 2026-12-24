// One plain sentence about the month.
import { isLongRunway, type Figure } from './changes.ts';
import { format } from './format.ts';

export function summary(figures: Figure[], runwayMonths: number | null) {
  const byId = (id: Figure['id']) => figures.find((f) => f.id === id)!;
  const arr = byId('arr');
  const year = arr.changes.find((c) => c.against === 'last year');
  const movement =
    !year || year.tone === 'flat'
      ? ''
      : `, ${year.tone === 'good' ? 'up' : 'down'} ${year.text.slice(1)} on a year earlier`;
  const result = byId('result').value;
  const outcome = `the month made ${result < 0 ? 'an operating loss' : 'an operating profit'} of ${format(Math.abs(result), 'money')}`;
  const cash =
    runwayMonths === null
      ? 'cash is not falling'
      : isLongRunway(runwayMonths)
        ? 'there is more than 5 years of cash'
        : `cash runway is ${Math.floor(runwayMonths)} months`;
  return `Annual recurring revenue is ${format(arr.value, 'money')}${movement}; ${outcome} and ${cash}.`;
}
