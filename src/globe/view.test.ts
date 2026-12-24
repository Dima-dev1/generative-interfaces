import { describe, expect, it } from 'vitest';
import { LAND } from './land';
import { arc, BRISTOL, spot } from './view';

const frame = { r: 100, cx: 0, cy: 0 };

describe('globe view', () => {
  it('hides the far side', () => {
    expect(spot([0, 0], [0, 0], frame)).toEqual([0, 0]);
    expect(spot([0, 180], [0, 0], frame)).toBeNull();
    expect(arc([0, 170], [10, 175], [0, 0], frame)).toBe('');
    expect(arc([-24, -46], BRISTOL, [15, -26], frame)).toMatch(/^M.+L/);
  });

  it('has land in Brazil and none in the middle of the Atlantic', () => {
    const near = (lat: number, lon: number) =>
      LAND.some(([a, b]) => Math.abs(a - lat) < 4 && Math.abs(b - lon) < 4);
    expect(near(-15, -48)).toBe(true);
    expect(near(20, -40)).toBe(false);
  });
});
