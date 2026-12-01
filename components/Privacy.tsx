'use client';

/* Privacy policy: index pills (the current section is filled), smooth jump, 5 sections. */
import { useEffect, useState } from 'react';
import { EMAIL } from '@/src/site/links';
import { Pill } from './ui';

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <>
        Garpez AS, Oslo, Norway, runs this website and is responsible for your data. Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> for
        anything about it.
      </>
    ),
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    body: "Only what you tell us in the Let's talk chat (name, company, email, project details), which reaches us as an email, and anonymous visit statistics if you accept cookies. Unlocked cheat codes stay in your browser.",
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: 'We use cookies only to count visits. No advertising, no tracking across other sites. You can say no and the site works the same.',
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    body: 'You can ask us to see, correct or delete your data at any time. Under GDPR you can also complain to Datatilsynet, the Norwegian data protection authority.',
  },
  { id: 'contact', title: 'Contact', body: <a href={`mailto:${EMAIL}`}>{EMAIL}</a> },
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
        <Pill>Last updated · November 2026</Pill>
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
            <p>{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
