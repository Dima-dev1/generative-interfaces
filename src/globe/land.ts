import type { LatLon } from '@/contracts/data';

/** Very coarse, hand-drawn continents as [longitude, latitude] rings. */
const RINGS = [
  '-168,66 -125,70 -80,72 -55,50 -80,30 -82,10 -105,20 -125,40 -135,58',
  '-80,8 -60,10 -35,-6 -40,-22 -58,-38 -68,-55 -74,-40 -70,-18 -81,-4',
  '-55,60 -20,72 -25,82 -60,80',
  '-17,15 -5,36 10,37 32,31 43,12 51,11 40,-5 35,-24 18,-35 12,-17 9,4 -8,4',
  '-10,36 -5,48 8,54 5,61 28,71 70,73 140,73 180,66 140,50 122,38 122,25 108,10 100,2 92,22 80,7 70,22 57,25 44,13 35,30 28,37 12,38',
  '-6,50 2,51 -2,58 -6,57',
  '114,-22 130,-12 142,-11 153,-27 146,-39 115,-34',
  '96,5 119,1 141,-3 141,-9 105,-7',
].map((ring) => ring.split(' ').map((p) => p.split(',').map(Number) as [number, number]));

function inside(x: number, y: number, ring: [number, number][]): boolean {
  let hit = false;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring.at(i - 1)!;
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) hit = !hit;
  });
  return hit;
}

const STEP = 3.5;

export const LAND: LatLon[] = [];
for (let lat = -56; lat < 80; lat += STEP) {
  // Fewer dots per row near the poles keeps the spacing even.
  const step = STEP / Math.cos((lat * Math.PI) / 180);
  for (let lon = -180; lon < 180; lon += step) {
    if (RINGS.some((ring) => inside(lon, lat, ring))) LAND.push([lat, lon]);
  }
}
