/*
 * Unique visits (the counter above the TV on the Landing).
 * GET  → { count }      POST → counts one new visitor, returns { count }
 * The browser posts once, and only after "OK" on the cookie banner.
 * Storage: Upstash Redis over REST (what Vercel's "KV / Redis" integration
 * provides). Without the two env vars the route answers { count: null } and
 * the counter stays hidden.
 */
import { redis } from '@/src/site/redis';

const KEY = 'garpez:visits';

async function count(command: string[]): Promise<number | null> {
  const r = await redis(command);
  if (r === undefined) return null;
  const n = Number(r ?? 0);
  return Number.isFinite(n) ? n : null;
}

export async function GET() {
  return Response.json({ count: await count(['GET', KEY]) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST() {
  return Response.json({ count: await count(['INCR', KEY]) }, { headers: { 'Cache-Control': 'no-store' } });
}
