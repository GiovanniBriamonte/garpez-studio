/*
 * Unique visits (the counter above the TV on the Landing).
 * GET  → { count }      POST → counts one new visitor, returns { count }
 * The browser posts once, and only after "OK" on the cookie banner.
 * Storage: Upstash Redis over REST (what Vercel's "KV / Redis" integration
 * provides). Without the two env vars the route answers { count: null } and
 * the counter stays hidden.
 */
const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'garpez:visits';

async function redis(command: string[]): Promise<number | null> {
  if (!URL_ || !TOKEN) return null;
  try {
    const res = await fetch(URL_, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | number | null };
    const n = Number(data.result ?? 0);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function GET() {
  return Response.json({ count: await redis(['GET', KEY]) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST() {
  return Response.json({ count: await redis(['INCR', KEY]) }, { headers: { 'Cache-Control': 'no-store' } });
}
