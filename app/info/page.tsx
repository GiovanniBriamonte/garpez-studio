/* Info · Figma 129:3 (desktop), 279:3249 (mobile). */

import type { Metadata } from 'next';
import { Pill, type Tint } from '@/components/ui';
import { pageMeta } from '@/src/site/seo';


export const metadata: Metadata = pageMeta({
  title: 'Info',
  description: 'Garpez is a small branding studio in Oslo. We work directly with founders: the people you meet are the people who design.',
  path: '/info',
});

const SERVICES: { name: string; tint: string; text: string }[] = [
  { name: 'Brand identity', tint: 'var(--arancio)', text: 'Names, logos, systems and the rules that keep them alive.' },
  { name: 'Websites', tint: 'var(--viola)', text: 'Designed and built by the same two people. No handoff drama.' },
  { name: 'Motion', tint: 'var(--magenta)', text: 'Logos that move, reels, launch films, things for the feed.' },
  { name: 'UI/UX', tint: 'var(--verde)', text: 'Products people understand on the first try.' },
];

const PEOPLE: { name: string; src: string; cx: number; cy: number; head: number; bg: string; roles: [string, Tint][] }[] = [
  { name: 'Gio', src: '/system/gyo.png', cx: 508.9, cy: 485.6, head: 699, bg: 'var(--verde-chiaro)', roles: [['Creative direction', 'giallo'], ['Web', 'blu'], ['Branding', 'magenta']] },
  { name: 'Andrea', src: '/system/andre.png', cx: 514.6, cy: 497, head: 671, bg: 'var(--blu-chiaro)', roles: [['Projects', 'blu'], ['Video', 'magenta'], ['Clients', 'verde']] },
];

export default function InfoPage() {
  return (
    <div className="info">
      <section className="info-top">
        <h1 className="info-title" data-load="decode">
          <span>Two people</span>
          <img className="info-gif" src="/info/portrait.gif" alt="" />
          <span className="c-grigio">making</span>
          <span className="c-arancio">brands,</span>
          <span className="c-viola">websites</span>
          <span className="c-grigio">and</span>
          <span className="c-magenta">motion.</span>
        </h1>
        <div className="info-intro">
          <p data-load="lines">
            Garpez is a small branding studio in Oslo. We work directly with founders: the people you meet are the people who
            design.
          </p>
          <dl className="info-facts" data-load="list">
            <div>
              <dt>Based</dt>
              <dd>Oslo, Norway</dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>Gio &amp; Andrea</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className="info-led" aria-hidden="true" />
                Taking projects
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="info-do" aria-labelledby="do">
        <h2 id="do" className="info-k" data-load="decode">
          What we do
        </h2>
        <ul data-load="list">
          {SERVICES.map((s) => (
            <li key={s.name}>
              <span className="info-do-led" style={{ background: s.tint }} aria-hidden="true" />
              <span className="info-do-name">{s.name}</span>
              <span className="info-do-text">{s.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="info-who" aria-labelledby="who">
        <h2 id="who" className="info-k" data-load="decode">
          Who we are
        </h2>
        <div className="info-persone">
          {PEOPLE.map((p) => (
            <figure key={p.name} className="info-persona">
              <span className="info-foto" style={{ background: p.bg }} data-load="tiles">
                <img
                  src={p.src}
                  alt=""
                  style={{
                    height: `calc(50% * 1024 / ${p.head})`,
                    transform: `translate(${(-p.cx / 1024) * 100}%, ${(-p.cy / 1024) * 100}%)`,
                  }}
                />
              </span>
              <figcaption>
                <span className="info-nome" data-load="decode">{p.name}</span>
                <span className="info-ruoli" data-load="list">
                  {p.roles.map(([r, t]) => (
                    <Pill key={r} tint={t}>
                      {r}
                    </Pill>
                  ))}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
