/* Project page · Figma "Progetto · Template" 128:2 (desktop), 279:3096 (mobile). */
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DISCIPLINE_TINT, PROJECTS, ch, labelOf, projectBySlug } from '@/src/site/projects';
import ProjectHero from '@/components/ProjectHero';
import ProjectGallery, { Stage } from '@/components/ProjectGallery';
import { Pill } from '@/components/ui';
import WaveLink from '@/components/WaveLink';
import { Icon } from '@/components/icons';

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

/* the whole page depends on the slug, so it cannot paint before reading the URL */
export const instant = false;

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug(slug);
  return { title: p ? `${p.name} · Garpez` : 'Garpez' };
}

function Ph({ label, ratio }: { label: string; ratio: string }) {
  return (
    <div className="pj-ph" style={{ aspectRatio: ratio }} data-load="tiles">
      <span className="ph-label">{label}</span>
    </div>
  );
}

export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params;
  const p = projectBySlug(slug);
  if (!p) notFound();
  const i = PROJECTS.indexOf(p);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const more = [next, PROJECTS[(i + 2) % PROJECTS.length]];

  return (
    <article className="pj">
      <nav className="pj-nav" aria-label="Projects" data-load="list">
        <WaveLink href="/work" className="g-sbtn t-ui" data-tint="neutro" data-stile="tinta">
          <Icon name="freccia-sinistra" className="g-sbtn-icon" />
          <span className="g-sbtn-label">All work</span>
        </WaveLink>
        <div className="pj-canali">
          <WaveLink href={`/work/${prev.slug}`} className="g-sbtn g-sbtn--icon t-ui" data-tint="neutro" data-stile="tinta" aria-label="Previous channel">
            <Icon name="freccia-sinistra" className="g-sbtn-icon" />
          </WaveLink>
          <Pill tint="blu" active led={false}>{`${ch(p.channel)} / ${String(PROJECTS.length).padStart(2, '0')}`}</Pill>
          <WaveLink href={`/work/${next.slug}`} className="g-sbtn g-sbtn--icon t-ui" data-tint="neutro" data-stile="tinta" aria-label="Next channel">
            <Icon name="freccia-destra" className="g-sbtn-icon" />
          </WaveLink>
        </div>
      </nav>

      <h1 className="pj-title" data-load="decode">{p.title}</h1>

      {p.heroVideo ? (
        <ProjectHero src={p.heroVideo} />
      ) : p.heroStage?.length ? (
        <Stage items={p.heroStage} hero />
      ) : p.heroImage ? (
        <ProjectHero image={p.heroImage} />
      ) : p.photos?.length ? (
        <div className="pj-row pj-row--2" data-load="children">
          {p.photos.map((src, i) => (
            <img key={`${src}-${i}`} className="pj-still" src={src} alt="" />
          ))}
        </div>
      ) : (
        <ProjectHero />
      )}

      <div className="pj-info">
        <div className="pj-testo">
          <h2 className="pj-k" data-load="decode">About the client</h2>
          <p data-load="lines">{p.about}</p>
          <h2 className="pj-k pj-k--gap" data-load="decode">What we did</h2>
          <p data-load="lines">{p.whatWeDid}</p>
        </div>
        <div className="pj-servizi">
          <h2 className="pj-k" data-load="decode">Services</h2>
          {p.services.map((s) => (
            <ul key={s.group} data-load="list">
              <li className="pj-gruppo">{s.group}</li>
              {s.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          ))}
        </div>
        <dl className="pj-dati" data-load="list">
          {p.year && <><dt className="pj-k">Year</dt><dd>{p.year}</dd></>}
          {p.link && (
            <>
              <dt className="pj-k">Link</dt>
              <dd>
                <a href={p.link} target="_blank" rel="noopener">
                  {new URL(p.link).hostname.replace(/^www\./, '')} ↗
                </a>
              </dd>
            </>
          )}
          <dt className="pj-k">Tags</dt>
          <dd className="pj-tags">
            {p.disciplines.map((d) => (
              <Pill key={d} tint={DISCIPLINE_TINT[d]}>
                {d}
              </Pill>
            ))}
          </dd>
        </dl>
      </div>

      {p.blocks?.length ? (
        <ProjectGallery blocks={p.blocks} />
      ) : (
      <div className="pj-gallery">
        {!p.photos?.length && (
          <div className="pj-row pj-row--2">
            <Ph label="Immagine · 4:3" ratio="4 / 3" />
            <Ph label="Immagine · 4:3" ratio="4 / 3" />
          </div>
        )}
        <Ph label="Immagine o video · 16:9" ratio="16 / 9" />
        <div className="pj-row pj-row--3">
          <Ph label="Immagine · 3:4" ratio="3 / 4" />
          <Ph label="Immagine · 3:4" ratio="3 / 4" />
          <Ph label="Immagine · 3:4" ratio="3 / 4" />
        </div>
      </div>
      )}

      <section className="pj-more" aria-label="Next channel">
        <header className="pj-more-head">
          <span data-load="decode">Next channel</span>
          <WaveLink href="/work">All work →</WaveLink>
        </header>
        <div className="pj-more-row" data-load="children">
          {more.map((m) => (
            <WaveLink key={m.slug} href={`/work/${m.slug}`} className="pj-more-card">
              <span className="pj-more-media">
                {m.cardVideo ? (
                  <video className="card-video" src={m.cardVideo} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
                ) : m.cardImage ? (
                  <img className="card-still" src={m.cardImage} alt="" />
                ) : (
                  <span className="pj-more-img">
                    <span className="ph-label">
                      {m.name}
                      <br />
                      immagine / video
                    </span>
                  </span>
                )}
              </span>
              <span className="pj-more-cap">
                <span>
                  <strong>{m.name}</strong>
                  <span className="work-card-disc">{`  ${labelOf(m)}`}</span>
                </span>
                <span className="work-card-ch">{ch(m.channel)}</span>
              </span>
            </WaveLink>
          ))}
        </div>
      </section>
    </article>
  );
}
