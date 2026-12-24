/** Millions with one decimal, thousands under a million, whole pounds under a thousand. */
export function money(pounds: number): string {
  const size = Math.abs(pounds);
  const sign = pounds < 0 ? '−' : '';
  if (Math.round(size / 1000) >= 1000) return `${sign}£${(size / 1_000_000).toFixed(1)}m`;
  if (Math.round(size) >= 1000) return `${sign}£${Math.round(size / 1000)}k`;
  return `${sign}£${Math.round(size)}`;
}
