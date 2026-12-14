import type { D1Database } from './d1';

const MINUTES = 24 * 60;
export const historySchema = `CREATE TABLE IF NOT EXISTS bot_status_minutes (
  slot INTEGER PRIMARY KEY,
  minute INTEGER NOT NULL,
  services TEXT NOT NULL,
  cpu REAL,
  memory REAL
)`;

interface Sample {
  minute: number;
  services: string;
  cpu: number | null;
  memory: number | null;
}

function percent(value?: number) {
  return value !== undefined && value >= 0 && value <= 100 ? value : null;
}

export async function saveMinute(db: D1Database, now: number,
  services: Record<string, { online: boolean; login: boolean }>,
  hardware: { cpuLoad?: number; memoryLoad?: number } | null) {
  const minute = Math.floor(now / 60);
  const states = Object.fromEntries(Object.entries(services).map(([key, row]) => [key, row.online && row.login]));
  // 循环覆盖固定的 1440 个槽位，重报同一分钟只保留最后一次。
  await db.prepare(`INSERT INTO bot_status_minutes (slot,minute,services,cpu,memory) VALUES (?,?,?,?,?)
    ON CONFLICT(slot) DO UPDATE SET minute=excluded.minute, services=excluded.services, cpu=excluded.cpu, memory=excluded.memory
    WHERE excluded.minute >= bot_status_minutes.minute`)
    .bind(minute % MINUTES, minute, JSON.stringify(states), percent(hardware?.cpuLoad), percent(hardware?.memoryLoad)).run();
}

export async function readHistory(db: D1Database, now: number) {
  const end = Math.floor(now / 60);
  const start = end - MINUTES + 1;
  const { results = [] } = await db.prepare('SELECT minute,services,cpu,memory FROM bot_status_minutes WHERE minute BETWEEN ? AND ? ORDER BY minute')
    .bind(start, end).all<Sample>();
  const buckets = () => Array.from({length: 24}, () => ({ seen: 0, up: 0 }));
  const services = new Map<string, ReturnType<typeof buckets>>();
  const events: { id: string; at: number; online: boolean }[] = [];
  let previous: Record<string, boolean> = {};
  let last = -1;
  for (const sample of results) {
    const states: Record<string, boolean> = JSON.parse(sample.services);
    for (const [id, online] of Object.entries(states)) {
      if (!services.has(id)) services.set(id, buckets());
      const block = services.get(id)![Math.floor((sample.minute - start) / 60)];
      block.seen++;
      if (online) block.up++;
      if (sample.minute === last + 1 && Object.hasOwn(previous, id) && previous[id] !== online) {
        events.push({ id, at: sample.minute * 60, online });
      }
    }
    last = sample.minute;
    previous = states;
  }
  const trend = Array.from({length:60}, () => ({ cpu:null, memory:null } as Pick<Sample,'cpu'|'memory'>));
  for (const {minute, cpu, memory} of results) {
    if (minute > end - 60) trend[minute - end + 59] = {cpu, memory};
  }
  return { end: end * 60, services: Object.fromEntries(services), events: events.slice(-8).reverse(), trend };
}
