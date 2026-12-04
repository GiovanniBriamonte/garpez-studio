/*
 * Let's talk → email (README §5.3).
 * Sends the chat's answers to ciao@garpez.studio through Resend's REST API,
 * with Reply-To set to the visitor, so "Reply" in the inbox answers them.
 * Two kinds: the project brief (default) and "deck", a pitch deck request from
 * the home card (email and an optional line): we reply with the deck by hand.
 * Env: RESEND_API_KEY (required), LETS_TALK_FROM (verified sender,
 * default "Garpez chat <chat@garpez.studio>"), LETS_TALK_TO (default ciao@garpez.studio).
 */

import { pipeline } from '@/src/site/redis';

type Body = {
  kind?: unknown;
  about?: unknown;
  name?: unknown;
  company?: unknown;
  need?: unknown;
  budget?: unknown;
  start?: unknown;
  more?: unknown;
  email?: unknown;
  cheats?: unknown;
  /* honeypot: a hidden field people never fill */
  website?: unknown;
};

const NEEDS = ['Brand identity', 'Website', 'Motion', 'UI/UX', 'Not sure yet'];
const BUDGETS = ['< €10k', '€10–25k', '€25–50k', '€50k+', 'No idea yet'];
const STARTS = ['ASAP', 'Next month', 'In a few months', 'Just exploring'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* 5 messages per hour per address. Kept in Upstash Redis (shared by every serverless
   instance), the address stored only as a hash and gone after the hour. Without Redis:
   in memory, per instance (weak on Vercel, better than nothing), also by hash only.
   The privacy page (components/Privacy.tsx) describes this: keep the two in step. */
const WINDOW = 60 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function limitedHere(id: string) {
  const now = Date.now();
  for (const [k, list] of hits) if (list.every((t) => now - t >= WINDOW)) hits.delete(k);
  const list = (hits.get(id) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(id, list);
  return list.length > LIMIT;
}

async function limited(ip: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`garpez:${ip}`));
  const id = Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
  const key = `garpez:talk:${id}:${Math.floor(Date.now() / WINDOW)}`;
  const r = await pipeline([['INCR', key], ['EXPIRE', key, WINDOW / 1000]]);
  if (!r) return limitedHere(id);
  return Number(r[0]) > LIMIT;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: 'bad-request' }, { status: 400 });
  }

  /* bots fill everything: pretend it worked */
  if (str(body.website, 200)) return Response.json({ ok: true });

  const deck = body.kind === 'deck';
  const about = str(body.about, 300);
  const name = str(body.name, 59);
  const company = str(body.company, 120);
  const email = str(body.email, 200);
  const budget = str(body.budget, 40);
  const start = str(body.start, 40);
  const more = str(body.more, 600);
  const need = Array.isArray(body.need) ? body.need.filter((n): n is string => NEEDS.includes(String(n))) : [];
  const cheats = typeof body.cheats === 'number' ? Math.max(0, Math.min(5, Math.round(body.cheats))) : 0;

  const valid = deck
    ? EMAIL_RE.test(email)
    : name.length >= 2 && EMAIL_RE.test(email) && need.length > 0 && BUDGETS.includes(budget) && STARTS.includes(start);
  if (!valid) {
    return Response.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (await limited(ip)) return Response.json({ ok: false, error: 'rate' }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });

  const lines = deck
    ? ['Pitch deck request', '', `Email: ${email}`, `About: ${about || '—'}`, '', `Cheats found: ${cheats}/5`]
    : [
        `Name: ${name}`,
        `Company: ${company || '—'}`,
        `Need: ${need.join(', ')}`,
        `Budget: ${budget}`,
        `Start: ${start}`,
        `Anything else: ${more || '—'}`,
        `Email: ${email}`,
        '',
        `Cheats found: ${cheats}/5`,
      ];
  const subject = deck ? `Pitch deck · ${email}` : `Let's talk · ${name}${company ? ` · ${company}` : ''}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.LETS_TALK_FROM ?? 'Garpez chat <chat@garpez.studio>',
        to: [process.env.LETS_TALK_TO ?? 'ciao@garpez.studio'],
        reply_to: email,
        subject,
        text: lines.join('\n'),
      }),
    });
    if (!res.ok) return Response.json({ ok: false, error: 'send' }, { status: 502 });
  } catch {
    return Response.json({ ok: false, error: 'send' }, { status: 502 });
  }

  return Response.json({ ok: true });
}
