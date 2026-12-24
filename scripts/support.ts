import { PRIORITIES, TOPICS } from '../src/data/types.ts';
import type { Dataset } from '../src/data/types.ts';
import { monthAt, OUTAGE } from './calendar.ts';
import type { Random } from './random.ts';

export function createSupport(random: Random, data: Dataset) {
  const noise = (spread: number) => random.between(1 - spread, 1 + spread);
  const backlog = new Map<string, number>();
  return (t: number, customers: number) => {
    const month = monthAt(t);
    // Support tickets
    const outage = t === OUTAGE;
    for (const [topicIndex, topic] of TOPICS.entries()) {
      for (const [level, priority] of PRIORITIES.entries()) {
        const key = `${topic}/${priority}`;
        const rate =
          0.9 * [0.3, 0.2, 0.22, 0.13, 0.15][topicIndex] * [0.08, 0.22, 0.45, 0.25][level];
        const opened = Math.round(customers * rate * noise(0.12) * (outage ? 1.7 : 1));
        const before = backlog.get(key) ?? Math.round(opened * 0.15);
        const after = Math.round(opened * (outage ? 0.3 : 0.15) * noise(0.3));
        const resolved = Math.max(0, before + opened - after);
        backlog.set(key, before + opened - resolved);
        const firstReply = [0.7, 2.2, 6.5, 15][level] * noise(0.2) * (outage ? 1.8 : 1);
        data.support.push({
          month,
          topic,
          priority,
          opened,
          resolved,
          backlog: before + opened - resolved,
          firstReplyHours: Number(firstReply.toFixed(2)),
          resolutionHours: Number((firstReply * random.between(5, 7)).toFixed(1)),
          satisfaction: Number(
            (4.35 + random.between(-0.12, 0.12) - (outage ? 0.6 : 0)).toFixed(2),
          ),
        });
      }
    }
  };
}
