'use client';

/*
 * Work (Figma 125:106 grid, 188:309 list, 278:2892 mobile).
 * Filters by discipline; Grid / List on desktop only (no List on mobile, decided 1/12).
 */
import { useEffect, useRef, useState } from 'react';
import { DISCIPLINE_TINT, PROJECTS, ch, labelOf, type Discipline, type Project } from '@/src/site/projects';
import { openChat } from './Navbar';
import { Pill } from './ui';
import WaveLink from './WaveLink';

const FILTERS: Discipline[] = ['Brand identity', 'Website', 'Motion', 'UI/UX'];

/* the media of a card: preview video, preview still, or the Figma placeholder */
function CardMedia({ p }: { p: Project }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.5 && !reduce) v.play().catch(() => {});
      else v.pause();
    }, { threshold: [0, 0.5] });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  if (p.cardVideo) {
    return <video ref={video} className="card-video" src={p.cardVideo} muted loop playsInline preload="metadata" aria-hidden="true" />;
  }
  if (p.cardImage) return <img className="card-still" src={p.cardImage} alt="" />;
  return (
    <span className="card-ph" style={{ aspectRatio: `${p.card.media[0]} / ${p.card.media[1]}` }}>
      <span className="ph-label">
        {p.name}
        <br />
        immagine / video
      </span>
    </span>
  );
}

/* each discipline in its own span: KONAMI mode colours them one by one */
function Disciplines({ p }: { p: Project }) {
  if (p.label) return <span style={{ ['--k' as string]: `var(--${DISCIPLINE_TINT[p.disciplines[0]]})` }}>{p.label}</span>;
  return (
    <>
      {p.disciplines.map((d, i) => (
        <span key={d}>
          {i ? ', ' : ''}
          <span style={{ ['--k' as string]: `var(--${DISCIPLINE_TINT[d]})` }}>{d}</span>
        </span>
      ))}
    </>
  );
}

function Card({ p, lead = false }: { p: Project; lead?: boolean }) {
  return (
    <article className={lead ? 'work-card work-card--lead' : 'work-card'} data-media={p.cardVideo ? 'video' : 'image'}>
      <WaveLink
        href={`/work/${p.slug}`}
        className="work-card-media"
        style={{
          ['--ar' as string]: `626 / ${p.card.h}`,
          ['--ar-m' as string]: `350 / ${p.mobileH}`,
          ['--k' as string]: `var(--${p.arcade})`,
        }}
        aria-label={`${p.name}, ${labelOf(p)}`}
      >
        <CardMedia p={p} />
      </WaveLink>
      <p className="work-card-label">
        <span>
          <strong>{p.name}</strong>
          <span className="work-card-disc">
            {'  '}
            <Disciplines p={p} />
          </span>
        </span>
        <span className="work-card-ch">{ch(p.channel)}</span>
      </p>
    </article>
  );
}

function YourProject() {
  return (
    <article className="work-card work-card--you">
      <button type="button" className="work-you" onClick={openChat}>
        <span className="work-you-title">
          Your project <br className="br-desk" />
          right here.
        </span>
        <span className="work-you-title-m">
          Your project
          <br />
          here
        </span>
        <svg className="work-you-down" width="135" height="201" viewBox="0 0 135 201" fill="none" aria-hidden="true">
          <path
            d="M81 0V172.125H54L54 0L81 0ZM135 114.75V143.438H108V114.75H135ZM108 143.438L108 172.125H81V143.438H108ZM81 172.125L81 200.812H54V172.125H81ZM54 143.438V172.125H27V143.438H54ZM27 114.75L27 143.438H0V114.75L27 114.75Z"
            fill="currentColor"
          />
        </svg>
        <svg className="work-you-right" width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <path d="M0 8H24V12H0V8ZM16 0H20V4H16V0ZM20 4H24V8H20V4ZM24 8H28V12H24V8ZM20 12H24V16H20V12ZM16 16H20V20H16V16Z" fill="currentColor" />
        </svg>
      </button>
      <p className="work-card-label work-card-label--you">
        <span>
          <strong>Your project</strong>
          <span className="work-card-disc">{"  Let's talk"}</span>
        </span>
        <span className="work-card-ch">{ch(PROJECTS.length + 1)}</span>
      </p>
    </article>
  );
}

const SCREENS = [220, 280, 200, 240, 260, 300];

function ListRow({ p, index }: { p: Project; index: number }) {
  return (
    <li className="work-row">
      <WaveLink href={`/work/${p.slug}`} className="work-row-link">
        <span className="work-row-num">{String(index + 1).padStart(2, '0')}</span>
        <svg className="work-row-in" width="42" height="30" viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <path d="M0 8H24V12H0V8ZM16 0H20V4H16V0ZM20 4H24V8H20V4ZM24 8H28V12H24V8ZM20 12H24V16H20V12ZM16 16H20V20H16V16Z" fill="currentColor" />
        </svg>
        <span className="work-row-name">{p.name}</span>
        <span className="work-row-disc">
          {p.disciplines.map((d) => (
            <Pill key={d} tint={DISCIPLINE_TINT[d]}>
              {d}
            </Pill>
          ))}
        </span>
        <svg className="work-row-arrow" width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
          <path d="M0 8H24V12H0V8ZM16 0H20V4H16V0ZM20 4H24V8H20V4ZM24 8H28V12H24V8ZM20 12H24V16H20V12ZM16 16H20V20H16V16Z" fill="currentColor" />
        </svg>
      </WaveLink>
      {p.frames?.length ? (
        <div className="work-row-strip" aria-hidden="true">
          <div className="work-row-strip-in">
            {SCREENS.map((h, i) => (
              <figure className="work-row-shot" key={i}>
                <figcaption className="t-ui">{String(i + 1).padStart(2, '0')}</figcaption>
                {p.frames?.[i] ? <img src={p.frames[i]} alt="" style={{ height: h }} /> : <span style={{ height: h }} />}
              </figure>
            ))}
          </div>
        </div>
      ) : null}
    </li>
  );
}

export default function WorkIndex() {
  const [filter, setFilter] = useState<Discipline | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const shown = filter ? PROJECTS.filter((p) => p.disciplines.includes(filter)) : PROJECTS;

  return (
    <div className="work">
      <div className="work-bar">
        <div className="work-filtri" role="group" aria-label="Filter by discipline">
          <Pill tint="blu" active={!filter} led={false} onClick={() => setFilter(null)}>
            {`All (${PROJECTS.length})`}
          </Pill>
          {FILTERS.map((d) => (
            <Pill key={d} tint={DISCIPLINE_TINT[d]} active={filter === d} led={false} onClick={() => setFilter(filter === d ? null : d)}>
              {d}
            </Pill>
          ))}
        </div>
        <div className="work-vista" role="group" aria-label="View">
          <Pill tint={view === 'grid' ? 'blu' : 'neutro'} active={view === 'grid'} led={false} onClick={() => setView('grid')}>
            Grid
          </Pill>
          <Pill tint={view === 'list' ? 'blu' : 'neutro'} active={view === 'list'} led={false} onClick={() => setView('list')}>
            List
          </Pill>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="work-grid" data-reveal="children">
          {shown.map((p, i) => (
            <Card key={p.slug} p={p} lead={i === 0} />
          ))}
          <YourProject />
        </div>
      ) : (
        <ol className="work-list">
          {shown.map((p) => (
            <ListRow key={p.slug} p={p} index={PROJECTS.indexOf(p)} />
          ))}
        </ol>
      )}
    </div>
  );
}
