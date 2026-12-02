/* Info · Figma 129:3 (desktop), 279:3249 (mobile). */
import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { Pill, type Tint } from '@/components/ui';

/* per-group hop: gap between pieces, distance. See components/Reveal.tsx. */
const rise = (step: string, y = '16px'): CSSProperties => ({ '--reveal-step': step, '--reveal-y': y } as CSSProperties);

export const metadata: Metadata = { title: 'Info · Garpez' };

const SERVICES: { name: string; tint: string; text: string }[] = [
  { name: 'Brand identity', tint: 'var(--arancio)', text: 'Names, logos, systems and the rules that keep them alive.' },
  { name: 'Websites', tint: 'var(--viola)', text: 'Designed and built by the same two people. No handoff drama.' },
  { name: 'Motion', tint: 'var(--magenta)', text: 'Logos that move, reels, launch films, things for the feed.' },
  { name: 'UI/UX', tint: 'var(--verde)', text: 'Products people understand on the first try.' },
];

const PEOPLE: { name: string; src: string; cx: number; cy: number; head: number; bg: string; roles: [string, Tint][] }[] = [
  { name: 'Gyo', src: '/system/gyo.png', cx: 508.9, cy: 485.6, head: 699, bg: 'var(--verde-chiaro)', roles: [['Creative direction', 'giallo'], ['Web', 'blu'], ['Branding', 'magenta']] },
  { name: 'Andrea', src: '/system/andre.png', cx: 514.6, cy: 497, head: 671, bg: 'var(--blu-chiaro)', roles: [['Projects', 'blu'], ['Video', 'magenta'], ['Clients', 'verde']] },
];

export default function InfoPage() {
  return (
    <div className="info">
      <section className="info-top">
        <h1 className="info-title" data-reveal="items" style={rise('64ms', '20px')}>
          <span data-reveal-item="">Two people</span>
          {/* TODO(Gyo): your GIF as a muted looping video, square */}
          <span className="info-gif" data-reveal-item="" aria-hidden="true">
            <span className="t-ui">GIF</span>
          </span>
          <span className="c-grigio" data-reveal-item="">making</span>
          <span className="c-arancio" data-reveal-item="">brands,</span>
          <span className="c-viola" data-reveal-item="">websites</span>
          <span className="c-grigio" data-reveal-item="">and</span>
          <span className="c-magenta" data-reveal-item="">motion.</span>
        </h1>
        <div className="info-intro" data-reveal="items" style={rise('90ms')}>
          <p data-reveal-item="">
            Garpez is a small branding studio in Oslo. We work directly with founders: the people you meet are the people who
            design.
          </p>
          <dl className="info-facts">
            <div data-reveal-item="">
              <dt>Based</dt>
              <dd>Oslo, Norway</dd>
            </div>
            <div data-reveal-item="">
              <dt>Team</dt>
              <dd>Gyo &amp; Andrea</dd>
            </div>
            <div data-reveal-item="">
              <dt>Status</dt>
              <dd>
                <span className="info-led" aria-hidden="true" />
                Taking projects
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="info-do" data-reveal="items" style={rise('100ms')} aria-labelledby="do">
        <h2 id="do" className="info-k" data-reveal-item="">
          What we do
        </h2>
        <ul>
          {SERVICES.map((s) => (
            <li key={s.name} data-reveal-item="">
              <span className="info-do-led" style={{ background: s.tint }} aria-hidden="true" />
              <span className="info-do-name">{s.name}</span>
              <span className="info-do-text">{s.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="info-who" aria-labelledby="who">
        <h2 id="who" className="info-k" data-reveal="self" style={rise('0ms')}>
          Who we are
        </h2>
        <div className="info-persone">
          {PEOPLE.map((p) => (
            <figure key={p.name} className="info-persona" data-reveal="items" style={rise('110ms', '24px')}>
              <span className="info-foto" data-reveal-item="" style={{ background: p.bg }}>
                <img
                  src={p.src}
                  alt=""
                  style={{
                    height: `calc(50% * 1024 / ${p.head})`,
                    transform: `translate(${(-p.cx / 1024) * 100}%, ${(-p.cy / 1024) * 100}%)`,
                  }}
                />
              </span>
              <figcaption data-reveal-item="">
                <span className="info-nome">{p.name}</span>
                <span className="info-ruoli">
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
