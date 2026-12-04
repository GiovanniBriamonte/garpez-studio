'use client';

/*
 * Privacy policy: index pills (the current section is filled), smooth jump, 7 sections.
 * It describes what the code really does: keep it in step with app/api/lets-talk
 * (chat + hourly limit), app/api/visits (counter), src/site/consent.ts, Vercel Web
 * Analytics and Speed Insights (app/layout.tsx) and the browser storage keys (garpez-*).
 */
import { useEffect, useState } from 'react';
import { EMAIL } from '@/src/site/links';
import { Pill } from './ui';

const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

/* what the site keeps in the visitor's own browser */
const STORAGE: [string, string][] = [
  ['garpez-cookies', 'your answer to the cookie banner'],
  ['garpez-counted', 'this browser has already been counted'],
  ['garpez-seen', 'the pages you have seen, so each intro plays only once'],
  ['garpez-sound', 'sound on or off'],
  ['garpez-cheats', 'the cheat codes you found'],
  ['garpez-cheats-on', 'the cheats switched on, until you close the tab'],
  ['garpez-waved', 'the chat has said hello, until you close the tab'],
];

const PROVIDERS: [string, string][] = [
  ['Vercel', 'hosts the website, runs the chat and the counter, counts page views and measures loading speed'],
  ['Resend', 'delivers the chat messages to our inbox'],
  ['Upstash', 'a small database for the visit total and the chat’s hourly count'],
];

function List({ rows, code }: { rows: [string, string][]; code?: boolean }) {
  return (
    <ul className="pv-lista">
      {rows.map(([k, v]) => (
        <li key={k}>
          {code ? <code>{k}</code> : <strong>{k}</strong>}
          <span>{v}</span>
        </li>
      ))}
    </ul>
  );
}

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <p>
        Garpez AS (Org. 938725128), Darres gate 12, 0175 Oslo, Norway, runs this website and is responsible for your data.
        Write to {mail} for anything about it.
      </p>
    ),
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    body: (
      <>
        <p>Only what we need to run the site and answer you. Nothing is used to build a profile of you.</p>
        <p>
          <strong>The Let’s talk chat.</strong> What you type: your name, company, what you need, budget, when you want to
          start, anything else you add, and your email. If you ask for our pitch deck, only your email and the line about you,
          if you write one. It reaches us as an email, with your address as the one we reply to. We also see how many cheat
          codes you found, nothing else about your visit. We use it only to answer you and, if we
          work together, for the project. Legal basis: you are asking us for something before a possible contract (GDPR
          art. 6(1)(b)).
        </p>
        <p>
          <strong>Spam protection.</strong> The chat accepts up to five messages an hour from the same internet address. To
          count them we turn your IP address into a short code (a hash) and never keep the address itself; the code is
          deleted after the hour. Legal basis: our legitimate interest in keeping the chat usable (art. 6(1)(f)).
        </p>
        <p>
          <strong>Visit counter.</strong> If you answer OK to the cookie banner, your browser adds one to the “Unique visits”
          number on the home page, once. We store only the total, nothing about you. If you say no, nothing is counted. Legal
          basis: your consent (art. 6(1)(a)).
        </p>
        <p>
          <strong>Visit statistics.</strong> Vercel Web Analytics counts page views, so we know which pages people look at:
          the page, the site you came from, your country, and the type of device, browser and operating system. It uses no
          cookies and keeps nothing in your browser. To tell one visit from another it makes a short code from the request,
          deleted after 24 hours; your IP address is not stored. We only see totals. Legal basis: our legitimate interest in
          knowing how the site is used (art. 6(1)(f)).
        </p>
        <p>
          <strong>Speed.</strong> Vercel Speed Insights measures how fast each page loads and responds on your device (loading
          times, the page, the type of device), so we can fix what is slow. No cookies, nothing about who you are. Legal basis:
          legitimate interest (art. 6(1)(f)).
        </p>
        <p>
          <strong>Hosting.</strong> Like any website, our host receives your IP address and basic technical details (browser,
          page requested) to deliver the pages and keep them secure. Legal basis: legitimate interest (art. 6(1)(f)).
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: (
      <>
        <p>
          No advertising, no tracking across other sites. What the banner calls cookies are a few small notes the site keeps
          in your own browser (local storage). They never leave it:
        </p>
        <List rows={STORAGE} code />
        <p>
          Only the visit counter depends on your answer: say no and the site works the same. To change your answer, clear
          this site’s data in your browser and the banner comes back on the home page.
        </p>
      </>
    ),
  },
  {
    id: 'who-helps-us',
    title: 'Who helps us',
    body: (
      <>
        <p>A few companies process data for us, only to run the site:</p>
        <List rows={PROVIDERS} />
        <p>
          Some of them are based in the United States. Where data leaves the EEA, they process it under data processing
          agreements with the safeguards the GDPR requires.
        </p>
        <p>
          Our fonts are served from this site, with no requests to Google or other font services. The links to Instagram and
          LinkedIn take you to those sites, under their own privacy rules.
        </p>
      </>
    ),
  },
  {
    id: 'how-long',
    title: 'How long',
    body: (
      <>
        <p>
          <strong>Chat messages:</strong> as long as we need them to talk with you, and for the project if we work together.
          Ask us and we delete them sooner.
        </p>
        <p>
          <strong>The code made from your IP address:</strong> one hour.
        </p>
        <p>
          <strong>The visit counter:</strong> only a total, with no personal data in it.
        </p>
        <p>
          <strong>Visit statistics:</strong> the code that tells visits apart, 24 hours. What stays are totals.
        </p>
        <p>
          <strong>The notes in your browser:</strong> until you clear them. The two marked “until you close the tab” go on
          their own.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    body: (
      <p>
        You can ask to see, correct or delete your data, to limit or object to how we use it, and to get a copy you can take
        elsewhere. Where we rely on your consent, you can withdraw it at any time. You can also complain to Datatilsynet, the
        Norwegian data protection authority.
      </p>
    ),
  },
  { id: 'contact', title: 'Contact', body: <p>{mail}</p> },
];

export default function PrivacyBody() {
  const [current, setCurrent] = useState(SECTIONS[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setCurrent(vis[0].target.id);
      },
      { rootMargin: '-20% 0px -60% 0px' },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="pv">
      <header className="pv-head">
        <h1>Privacy policy</h1>
        <Pill>Last updated · December 2026</Pill>
      </header>
      <nav className="pv-indice" aria-label="Sections">
        {SECTIONS.map((s) => (
          <Pill
            key={s.id}
            href={`#${s.id}`}
            active={current === s.id}
            led={false}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(s.id)?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                block: 'start',
              });
              setCurrent(s.id);
            }}
          >
            {s.title}
          </Pill>
        ))}
      </nav>
      <div className="pv-testo">
        {SECTIONS.map((s, i) => (
          <section key={s.id} id={s.id} className="pv-sez">
            <h2>{`${String(i + 1).padStart(2, '0')} · ${s.title}`}</h2>
            {s.body}
          </section>
        ))}
      </div>
    </div>
  );
}
