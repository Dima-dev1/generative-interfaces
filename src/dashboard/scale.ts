// Axis values and positions for the charts. Positions are percentages of the plot.

/** Round values from zero to just above `max`; `whole` keeps them integers, for counts. */
export function ticks(max: number, count = 4, whole = false) {
  if (!(max > 0)) return [0, 1];
  const rough = whole ? Math.max(1, max / count) : max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step =
    power *
    [1, 2, 2.5, 5, 10].find((m) => m * power >= rough && (!whole || Number.isInteger(m * power)))!;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

export const across = (index: number, length: number) =>
  length > 1 ? (100 * index) / (length - 1) : 0;

export const line = (values: number[], min: number, max: number) =>
  values
    .map(
      (value, i) =>
        `${i ? 'L' : 'M'}${across(i, values.length).toFixed(2)} ${(100 - (100 * (value - min)) / (max - min || 1)).toFixed(2)}`,
    )
    .join('');
