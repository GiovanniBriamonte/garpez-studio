/*
 * Upstash Redis over REST, for the server routes (visits counter, chat rate limit).
 * Env: KV_REST_API_URL + KV_REST_API_TOKEN (Vercel "KV / Redis" integration)
 * or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
 * Calls answer undefined when Redis is missing or fails, so callers can fall back
 * (null is a real answer: the key does not exist).
 */
const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

type Result = { result?: unknown; error?: string };

async function call(path: string, body: unknown): Promise<unknown> {
  if (!URL_ || !TOKEN) return undefined;
  try {
    const res = await fetch(URL_.replace(/\/$/, '') + path, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    return res.ok ? await res.json() : undefined;
  } catch {
    return undefined;
  }
}

/** One command, e.g. ['INCR', 'key']. */
export async function redis(command: (string | number)[]): Promise<unknown> {
  const data = (await call('', command)) as Result | undefined;
  return data && !data.error ? (data.result ?? null) : undefined;
}

/** Several commands in one round trip; undefined if any failed. */
export async function pipeline(commands: (string | number)[][]): Promise<unknown[] | undefined> {
  const data = (await call('/pipeline', commands)) as Result[] | undefined;
  if (!Array.isArray(data) || data.some((r) => r.error)) return undefined;
  return data.map((r) => r.result ?? null);
}
