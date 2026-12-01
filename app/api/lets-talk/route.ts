/*
 * Let's talk → email (README §5.3).
 * Sends the chat's answers to ciao@garpez.studio through Resend's REST API,
 * with Reply-To set to the visitor, so "Reply" in the inbox answers them.
 * Env: RESEND_API_KEY (required), LETS_TALK_FROM (verified sender,
 * default "Garpez chat <chat@garpez.studio>"), LETS_TALK_TO (default ciao@garpez.studio).
 */

type Body = {
  name?: unknown;
  company?: unknown;
  need?: unknown;
  budget?: unknown;
  start?: unknown;
  email?: unknown;
  cheats?: unknown;
  /* honeypot: a hidden field people never fill */
  website?: unknown;
};

const NEEDS = ['Brand identity', 'Website', 'Motion', 'UI/UX', 'Not sure yet'];
const BUDGETS = ['< €10k', '€10–25k', '€25–50k', '€50k+', 'No idea yet'];
const STARTS = ['ASAP', 'Next month', 'In a few months', 'Just exploring'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* best effort: 5 messages per hour per address (per server instance) */
const WINDOW = 60 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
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

  const name = str(body.name, 59);
  const company = str(body.company, 120);
  const email = str(body.email, 200);
  const budget = str(body.budget, 40);
  const start = str(body.start, 40);
  const need = Array.isArray(body.need) ? body.need.filter((n): n is string => NEEDS.includes(String(n))) : [];
  const cheats = typeof body.cheats === 'number' ? Math.max(0, Math.min(5, Math.round(body.cheats))) : 0;

  if (name.length < 2 || !EMAIL_RE.test(email) || !need.length || !BUDGETS.includes(budget) || !STARTS.includes(start)) {
    return Response.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return Response.json({ ok: false, error: 'rate' }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ok: false, error: 'not-configured' }, { status: 503 });

  const lines = [
    `Name: ${name}`,
    `Company: ${company || '—'}`,
    `Need: ${need.join(', ')}`,
    `Budget: ${budget}`,
    `Start: ${start}`,
    `Email: ${email}`,
    '',
    `Cheats found: ${cheats}/5`,
  ];

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.LETS_TALK_FROM ?? 'Garpez chat <chat@garpez.studio>',
        to: [process.env.LETS_TALK_TO ?? 'ciao@garpez.studio'],
        reply_to: email,
        subject: `Let's talk · ${name}${company ? ` · ${company}` : ''}`,
        text: lines.join('\n'),
      }),
    });
    if (!res.ok) return Response.json({ ok: false, error: 'send' }, { status: 502 });
  } catch {
    return Response.json({ ok: false, error: 'send' }, { status: 502 });
  }

  return Response.json({ ok: true });
}
